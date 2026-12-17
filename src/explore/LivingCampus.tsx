'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { WaypointTarget } from './types';
import {
  getDrivableCarOBB,
  getTrafficOBB,
  resolveCircleAgainstOBB,
  setActiveTrafficCount,
  setTrafficOBB,
} from './vehicleCollision';

interface LivingCampusProps {
  crowdDensity: number;
  trafficDensity: number;
  isNight: boolean;
  waypoint: WaypointTarget | null;
}

interface PedestrianAgent {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  progress: number;
  speed: number;
  dir: 1 | -1;
  colorIdx: number;
  pantsIdx: number;
  bobOffset: number;
}

interface TrafficAgent {
  lane: 'highway-eb' | 'highway-wb' | 'promenade' | 'connector';
  pos: number;
  speed: number;
  isBus: boolean;
  colorIdx: number;
}

const MAX_CROWD = 36;
const MAX_TRAFFIC = 10;

const WALK_LANES: Array<[number, number, number, number]> = [
  [-26.2, 76, -26.2, -42], // Central Promenade West Sidewalk (off active road lane)
  [-26.2, -48, -26.2, -120], // North Spine West Sidewalk to Girls Hostel
  [-102, 86, -36, 86], // West Campus Front Sidewalk (between Gate 3 and Gate 2)
  [-2, 86, 50, 86], // East Front Sidewalk (between Gate 2 and Canteen)
  [-110, 42, -26, 42], // West Spine Road (IT Park / Mech)
  [-16, 27.2, 108, 27.2], // Front Connector North Sidewalk (off active road lane)
  [52, 70, 52, 36], // Open Plaza between Student Lounge and Canteen / L-Block
  [-82, 36, -34, 36], // Basketball Court South Walkway
  [18, -10, 38, -10], // Inside Main Block Open Courtyard Garden
  [-40, -115, 10, -115], // Girls Hostel Access Loop Road
];

const CAR_PALETTE = ['#e2e8f0', '#dc2626', '#2563eb', '#475569', '#0ea5e9'];
const PED_SHIRT_PALETTE = ['#3b82f6', '#f59e0b', '#10b981', '#e11d48', '#8b5cf6', '#f8fafc'];
const PED_PANTS_PALETTE = ['#1e293b', '#0f172a', '#334155', '#172554'];

/**
 * Animated Campus Crowd (articulated multi-limb walking students grounded on sidewalks/paths),
 * Detailed AI Traffic (sculpted sedans & VCET shuttle buses with wheels, glass & lights),
 * and glowing 3D GPS Waypoint Beacon.
 */
export const LivingCampus: React.FC<LivingCampusProps> = ({
  crowdDensity,
  trafficDensity,
  isNight,
  waypoint,
}) => {
  const activeCrowd = Math.round(MAX_CROWD * Math.max(0, Math.min(1, crowdDensity)));
  const activeTraffic = Math.round(MAX_TRAFFIC * Math.max(0, Math.min(1, trafficDensity)));

  // Instanced pedestrian limb refs
  const pedTorsoRef = useRef<THREE.InstancedMesh>(null);
  const pedLeftLegRef = useRef<THREE.InstancedMesh>(null);
  const pedRightLegRef = useRef<THREE.InstancedMesh>(null);
  const pedLeftArmRef = useRef<THREE.InstancedMesh>(null);
  const pedRightArmRef = useRef<THREE.InstancedMesh>(null);
  const pedHeadRef = useRef<THREE.InstancedMesh>(null);
  const pedHairRef = useRef<THREE.InstancedMesh>(null);

  // Per-vehicle group refs (+Z forward in LivingCampus coordinates)
  const vehicleRefs = useRef<Array<THREE.Group | null>>([]);
  const beaconRef = useRef<THREE.Group>(null);

  // Shared pedestrian geometries (legs & arms offset from their pivot joint!)
  const pedGeos = useMemo(() => {
    const torso = new THREE.BoxGeometry(0.4, 0.56, 0.24);
    const leg = new THREE.BoxGeometry(0.14, 0.72, 0.16);
    leg.translate(0, -0.36, 0); // pivot at hip (y = 0.72), bottom rests cleanly at y = 0.0
    const arm = new THREE.BoxGeometry(0.11, 0.46, 0.12);
    arm.translate(0, -0.21, 0); // pivot at shoulder
    const head = new THREE.BoxGeometry(0.22, 0.23, 0.22);
    const hair = new THREE.BoxGeometry(0.24, 0.1, 0.24);
    return { torso, leg, arm, head, hair };
  }, []);

  const pedMats = useMemo(
    () => ({
      torso: new THREE.MeshStandardMaterial({ roughness: 0.68 }),
      pants: new THREE.MeshStandardMaterial({ roughness: 0.85 }),
      arm: new THREE.MeshStandardMaterial({ roughness: 0.7 }),
      skin: new THREE.MeshStandardMaterial({ color: '#eab38f', roughness: 0.74 }),
      hair: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.82 }),
    }),
    []
  );

  // Shared vehicle materials
  const vehMats = useMemo(
    () => ({
      carPaints: CAR_PALETTE.map(
        (color) => new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.28 })
      ),
      busYellow: new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.25, roughness: 0.4 }),
      busStripe: new THREE.MeshStandardMaterial({ color: '#1d4ed8', metalness: 0.2, roughness: 0.45 }),
      trim: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.65 }),
      glass: new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.12 }),
      tire: new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.92 }),
      rim: new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.8, roughness: 0.22 }),
      headlight: new THREE.MeshStandardMaterial({
        color: '#fef9c3',
        emissive: '#fef08a',
        emissiveIntensity: isNight ? 2.2 : 0.7,
      }),
      taillight: new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#dc2626',
        emissiveIntensity: isNight ? 2.2 : 0.8,
      }),
      roofPod: new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.5 }),
    }),
    [isNight]
  );

  const peds = useMemo<PedestrianAgent[]>(() => {
    const out: PedestrianAgent[] = [];
    for (let i = 0; i < MAX_CROWD; i++) {
      const lane = WALK_LANES[i % WALK_LANES.length];
      out.push({
        x0: lane[0] + ((i % 3) - 1) * 0.9,
        z0: lane[1] + (((i + 1) % 3) - 1) * 0.8,
        x1: lane[2] + ((i % 3) - 1) * 0.9,
        z1: lane[3] + (((i + 1) % 3) - 1) * 0.8,
        progress: (i * 0.173) % 1,
        speed: 1.45 + (i % 5) * 0.2,
        dir: i % 2 === 0 ? 1 : -1,
        colorIdx: i % PED_SHIRT_PALETTE.length,
        pantsIdx: i % PED_PANTS_PALETTE.length,
        bobOffset: i * 1.7,
      });
    }
    return out;
  }, []);

  const traffic = useMemo<TrafficAgent[]>(() => {
    const out: TrafficAgent[] = [];
    const lanes: TrafficAgent['lane'][] = [
      'highway-eb',
      'highway-wb',
      'highway-eb',
      'highway-wb',
      'promenade',
      'connector',
    ];
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      out.push({
        lane: lanes[i % lanes.length],
        pos: -140 + ((i * 53) % 270),
        speed: i % 4 === 0 ? 8.8 : 12.2 + (i % 3) * 2.3,
        isBus: i % 4 === 0,
        colorIdx: i % CAR_PALETTE.length,
      });
    }
    return out;
  }, []);

  useEffect(() => {
    const c = new THREE.Color();
    if (pedTorsoRef.current && pedLeftArmRef.current && pedRightArmRef.current) {
      peds.forEach((p, i) => {
        if (i >= activeCrowd) return;
        c.set(PED_SHIRT_PALETTE[p.colorIdx]);
        pedTorsoRef.current!.setColorAt(i, c);
        pedLeftArmRef.current!.setColorAt(i, c);
        pedRightArmRef.current!.setColorAt(i, c);
      });
      if (pedTorsoRef.current.instanceColor) pedTorsoRef.current.instanceColor.needsUpdate = true;
      if (pedLeftArmRef.current.instanceColor) pedLeftArmRef.current.instanceColor.needsUpdate = true;
      if (pedRightArmRef.current.instanceColor) pedRightArmRef.current.instanceColor.needsUpdate = true;
    }

    if (pedLeftLegRef.current && pedRightLegRef.current) {
      peds.forEach((p, i) => {
        if (i >= activeCrowd) return;
        c.set(PED_PANTS_PALETTE[p.pantsIdx]);
        pedLeftLegRef.current!.setColorAt(i, c);
        pedRightLegRef.current!.setColorAt(i, c);
      });
      if (pedLeftLegRef.current.instanceColor) pedLeftLegRef.current.instanceColor.needsUpdate = true;
      if (pedRightLegRef.current.instanceColor) pedRightLegRef.current.instanceColor.needsUpdate = true;
    }
  }, [peds, activeCrowd]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const _right = useMemo(() => new THREE.Vector3(), []);
  const _fwd = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.033);
    const elapsed = clock.getElapsedTime();

    // Animate AI Traffic Cars & VCET Shuttle Buses FIRST so OBBs are fresh for crowd avoidance
    setActiveTrafficCount(activeTraffic);
    for (let i = 0; i < activeTraffic; i++) {
      const t = traffic[i];
      const grp = vehicleRefs.current[i];

      let x = 0;
      let z = 0;
      let yaw = 0;

      if (t.lane === 'highway-eb') {
        t.pos += t.speed * dt;
        if (t.pos > 142) t.pos = -168;
        x = t.pos;
        z = 101.5;
        yaw = Math.PI / 2;
      } else if (t.lane === 'highway-wb') {
        t.pos -= t.speed * dt;
        if (t.pos < -168) t.pos = 142;
        x = t.pos;
        z = 94.5;
        yaw = -Math.PI / 2;
      } else if (t.lane === 'promenade') {
        t.pos += t.speed * 0.65 * dt;
        if (t.pos > 72) t.pos = -35;
        x = -21;
        z = t.pos;
        yaw = 0;
      } else {
        t.pos += t.speed * 0.65 * dt;
        if (t.pos > 110) t.pos = -12;
        x = t.pos;
        z = 33;
        yaw = Math.PI / 2;
      }

      setTrafficOBB(i, x, z, yaw, t.isBus ? 1.28 : 1.04, t.isBus ? 3.92 : 2.28);
      if (grp) {
        grp.position.set(x, 0, z);
        grp.rotation.set(0, yaw, 0);
      }
    }

    // Animate Articulated Grounded Pedestrian Crowd (with strict vehicle OBB collision/yield)
    if (
      activeCrowd > 0 &&
      pedTorsoRef.current &&
      pedLeftLegRef.current &&
      pedRightLegRef.current &&
      pedLeftArmRef.current &&
      pedRightArmRef.current &&
      pedHeadRef.current &&
      pedHairRef.current
    ) {
      const drivableOBB = getDrivableCarOBB();
      for (let i = 0; i < activeCrowd; i++) {
        const p = peds[i];
        const dist = Math.hypot(p.x1 - p.x0, p.z1 - p.z0) || 1;
        const nextProgress = p.progress + (p.speed * dt * p.dir) / dist;
        const clampedNext = Math.max(0, Math.min(1, nextProgress));
        let px = p.x0 + (p.x1 - p.x0) * clampedNext;
        let pz = p.z0 + (p.z1 - p.z0) * clampedNext;

        // Check if next position contacts drivable car or any live AI vehicle
        let blockedByVehicle = false;
        [px, pz, blockedByVehicle] = resolveCircleAgainstOBB(px, pz, 0.48, drivableOBB);
        for (let ti = 0; ti < activeTraffic; ti++) {
          const [vx, vz, hit] = resolveCircleAgainstOBB(px, pz, 0.48, getTrafficOBB(ti));
          if (hit) {
            px = vx;
            pz = vz;
            blockedByVehicle = true;
          }
        }

        let isWalking = !blockedByVehicle;
        if (!blockedByVehicle) {
          p.progress = nextProgress;
          if (p.progress > 1) {
            p.progress = 1;
            p.dir = -1;
          } else if (p.progress < 0) {
            p.progress = 0;
            p.dir = 1;
          }
          px = p.x0 + (p.x1 - p.x0) * p.progress;
          pz = p.z0 + (p.z1 - p.z0) * p.progress;
        } else {
          // Reverse cleanly away from parked vehicles so crowd never gets stuck pushing a bumper
          p.dir = p.dir === 1 ? -1 : 1;
          isWalking = false;
        }

        const yaw = Math.atan2((p.x1 - p.x0) * p.dir, (p.z1 - p.z0) * p.dir);
        const phase = elapsed * (p.speed * 4.2) + p.bobOffset;
        const stride = isWalking ? Math.sin(phase) * 0.48 : 0;
        const bob = isWalking ? Math.abs(Math.cos(phase)) * 0.035 : 0;

        const sinY = Math.sin(yaw);
        const cosY = Math.cos(yaw);
        _fwd.set(sinY, 0, cosY);
        _right.set(cosY, 0, -sinY);

        // Torso (spans y = 0.70 .. 1.26)
        dummy.position.set(px, 0.98 + bob, pz);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pedTorsoRef.current.setMatrixAt(i, dummy.matrix);

        // Left Leg (pivots from hip y = 0.72 down to ground y = 0)
        dummy.position.set(px - _right.x * 0.1, 0.72 + bob * 0.5, pz - _right.z * 0.1);
        dummy.rotation.set(stride, yaw, 0);
        dummy.rotation.order = 'YXZ';
        dummy.updateMatrix();
        pedLeftLegRef.current.setMatrixAt(i, dummy.matrix);

        // Right Leg
        dummy.position.set(px + _right.x * 0.1, 0.72 + bob * 0.5, pz + _right.z * 0.1);
        dummy.rotation.set(-stride, yaw, 0);
        dummy.updateMatrix();
        pedRightLegRef.current.setMatrixAt(i, dummy.matrix);

        // Left Arm (pivots from shoulder y = 1.21)
        dummy.position.set(px - _right.x * 0.27, 1.21 + bob, pz - _right.z * 0.27);
        dummy.rotation.set(-stride * 0.8, yaw, 0);
        dummy.updateMatrix();
        pedLeftArmRef.current.setMatrixAt(i, dummy.matrix);

        // Right Arm
        dummy.position.set(px + _right.x * 0.27, 1.21 + bob, pz + _right.z * 0.27);
        dummy.rotation.set(stride * 0.8, yaw, 0);
        dummy.updateMatrix();
        pedRightArmRef.current.setMatrixAt(i, dummy.matrix);

        // Head (connected directly on torso shoulders at y = 1.37)
        dummy.position.set(px, 1.37 + bob, pz);
        dummy.rotation.set(0, yaw, 0);
        dummy.rotation.order = 'XYZ';
        dummy.updateMatrix();
        pedHeadRef.current.setMatrixAt(i, dummy.matrix);

        // Hair cap
        dummy.position.set(px - _fwd.x * 0.015, 1.46 + bob, pz - _fwd.z * 0.015);
        dummy.rotation.set(0, yaw, 0);
        dummy.updateMatrix();
        pedHairRef.current.setMatrixAt(i, dummy.matrix);
      }

      pedTorsoRef.current.instanceMatrix.needsUpdate = true;
      pedLeftLegRef.current.instanceMatrix.needsUpdate = true;
      pedRightLegRef.current.instanceMatrix.needsUpdate = true;
      pedLeftArmRef.current.instanceMatrix.needsUpdate = true;
      pedRightArmRef.current.instanceMatrix.needsUpdate = true;
      pedHeadRef.current.instanceMatrix.needsUpdate = true;
      pedHairRef.current.instanceMatrix.needsUpdate = true;
    }

    // Pulse GPS Waypoint Beacon
    if (beaconRef.current && waypoint) {
      beaconRef.current.rotation.y = elapsed * 1.4;
      const pulse = 1 + Math.sin(elapsed * 4) * 0.14;
      beaconRef.current.children[1]?.scale.set(pulse, 1, pulse);
    }
  });

  return (
    <group userData={{ noCollide: true }}>
      {/* Walking Articulated Student Crowd */}
      {activeCrowd > 0 && (
        <>
          <instancedMesh
            ref={pedTorsoRef}
            args={[pedGeos.torso, pedMats.torso, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
          <instancedMesh
            ref={pedLeftLegRef}
            args={[pedGeos.leg, pedMats.pants, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
          <instancedMesh
            ref={pedRightLegRef}
            args={[pedGeos.leg, pedMats.pants, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
          <instancedMesh
            ref={pedLeftArmRef}
            args={[pedGeos.arm, pedMats.arm, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
          <instancedMesh
            ref={pedRightArmRef}
            args={[pedGeos.arm, pedMats.arm, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
          <instancedMesh
            ref={pedHeadRef}
            args={[pedGeos.head, pedMats.skin, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
          <instancedMesh
            ref={pedHairRef}
            args={[pedGeos.hair, pedMats.hair, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
        </>
      )}

      {/* Detailed AI Traffic Sedans & VCET Shuttle Buses (+Z is forward) */}
      {traffic.slice(0, activeTraffic).map((t, idx) =>
        t.isBus ? (
          <group
            key={`traffic-bus-${idx}`}
            ref={(el) => {
              vehicleRefs.current[idx] = el;
            }}
            userData={{ noCollide: true }}
          >
            {/* Main Yellow VCET Bus Body */}
            <mesh position={[0, 1.48, 0]} castShadow receiveShadow material={vehMats.busYellow}>
              <boxGeometry args={[2.32, 2.22, 7.6]} />
            </mesh>
            {/* Blue Institutional Stripe */}
            <mesh position={[0, 1.15, 0]} material={vehMats.busStripe}>
              <boxGeometry args={[2.36, 0.28, 7.62]} />
            </mesh>
            {/* Side Passenger Windows Strip */}
            <mesh position={[0, 1.95, -0.25]} material={vehMats.glass}>
              <boxGeometry args={[2.35, 0.72, 6.4]} />
            </mesh>
            {/* Panoramic Front Windshield (+Z forward) */}
            <mesh position={[0, 1.9, 3.81]} material={vehMats.glass}>
              <boxGeometry args={[2.08, 0.88, 0.05]} />
            </mesh>
            {/* Front & Rear Bumpers */}
            <mesh position={[0, 0.45, 3.82]} material={vehMats.trim}>
              <boxGeometry args={[2.34, 0.28, 0.14]} />
            </mesh>
            <mesh position={[0, 0.45, -3.82]} material={vehMats.trim}>
              <boxGeometry args={[2.34, 0.28, 0.14]} />
            </mesh>
            {/* Roof AC Units */}
            <mesh position={[0, 2.66, 0.8]} material={vehMats.roofPod}>
              <boxGeometry args={[1.4, 0.16, 1.6]} />
            </mesh>
            <mesh position={[0, 2.66, -1.6]} material={vehMats.roofPod}>
              <boxGeometry args={[1.4, 0.16, 1.4]} />
            </mesh>
            {/* Headlights (+Z) & Taillights (-Z) */}
            {[-0.82, 0.82].map((lx, li) => (
              <React.Fragment key={`bus-l-${li}`}>
                <mesh position={[lx, 0.72, 3.81]} material={vehMats.headlight}>
                  <boxGeometry args={[0.32, 0.16, 0.06]} />
                </mesh>
                <mesh position={[lx, 0.72, -3.81]} material={vehMats.taillight}>
                  <boxGeometry args={[0.3, 0.18, 0.06]} />
                </mesh>
              </React.Fragment>
            ))}
            {/* 4 Bus Wheels resting cleanly on y = 0 */}
            {(
              [
                [-1.12, 0.44, 2.25],
                [1.12, 0.44, 2.25],
                [-1.12, 0.44, -2.2],
                [1.12, 0.44, -2.2],
              ] as Array<[number, number, number]>
            ).map(([wx, wy, wz], wi) => (
              <group key={`bw-${wi}`} position={[wx, wy, wz]}>
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow material={vehMats.tire}>
                  <cylinderGeometry args={[0.44, 0.44, 0.28, 16]} />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]} material={vehMats.rim}>
                  <cylinderGeometry args={[0.24, 0.24, 0.3, 12]} />
                </mesh>
              </group>
            ))}
          </group>
        ) : (
          <group
            key={`traffic-car-${idx}`}
            ref={(el) => {
              vehicleRefs.current[idx] = el;
            }}
            userData={{ noCollide: true }}
          >
            {/* Sculpted Sedan Lower Body */}
            <mesh position={[0, 0.52, 0]} castShadow receiveShadow material={vehMats.carPaints[t.colorIdx]}>
              <boxGeometry args={[1.88, 0.52, 4.32]} />
            </mesh>
            {/* Front & Rear Bumpers */}
            <mesh position={[0, 0.3, 2.18]} material={vehMats.trim}>
              <boxGeometry args={[1.86, 0.2, 0.12]} />
            </mesh>
            <mesh position={[0, 0.3, -2.18]} material={vehMats.trim}>
              <boxGeometry args={[1.86, 0.2, 0.12]} />
            </mesh>
            {/* Front Grille */}
            <mesh position={[0, 0.48, 2.17]} material={vehMats.trim}>
              <boxGeometry args={[0.92, 0.2, 0.05]} />
            </mesh>
            {/* Cabin Roof & Glass Greenhouse (shifted slightly toward rear -Z so hood is longer) */}
            <mesh position={[0, 0.96, -0.22]} castShadow material={vehMats.carPaints[t.colorIdx]}>
              <boxGeometry args={[1.54, 0.42, 2.02]} />
            </mesh>
            <mesh position={[0, 0.94, -0.22]} material={vehMats.glass}>
              <boxGeometry args={[1.58, 0.34, 1.88]} />
            </mesh>
            {/* Sloped Front Windshield & Rear Glass (+Z front) */}
            <mesh position={[0, 0.88, 0.84]} rotation={[0.56, 0, 0]} material={vehMats.glass}>
              <boxGeometry args={[1.48, 0.06, 0.62]} />
            </mesh>
            <mesh position={[0, 0.88, -1.26]} rotation={[-0.58, 0, 0]} material={vehMats.glass}>
              <boxGeometry args={[1.48, 0.06, 0.58]} />
            </mesh>
            {/* Side Mirrors */}
            <mesh position={[-0.99, 0.78, 0.55]} material={vehMats.trim}>
              <boxGeometry args={[0.16, 0.09, 0.12]} />
            </mesh>
            <mesh position={[0.99, 0.78, 0.55]} material={vehMats.trim}>
              <boxGeometry args={[0.16, 0.09, 0.12]} />
            </mesh>
            {/* Headlights (+Z Front) & Taillights (-Z Rear) */}
            {[-0.66, 0.66].map((lx, li) => (
              <React.Fragment key={`car-l-${li}`}>
                <mesh position={[lx, 0.55, 2.17]} material={vehMats.headlight}>
                  <boxGeometry args={[0.32, 0.12, 0.05]} />
                </mesh>
                <mesh position={[lx, 0.56, -2.17]} material={vehMats.taillight}>
                  <boxGeometry args={[0.34, 0.12, 0.05]} />
                </mesh>
              </React.Fragment>
            ))}
            {/* 4 Wheels with Rims resting cleanly on y = 0 */}
            {(
              [
                [-0.88, 0.31, 1.3],
                [0.88, 0.31, 1.3],
                [-0.88, 0.31, -1.3],
                [0.88, 0.31, -1.3],
              ] as Array<[number, number, number]>
            ).map(([wx, wy, wz], wi) => (
              <group key={`cw-${wi}`} position={[wx, wy, wz]}>
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow material={vehMats.tire}>
                  <cylinderGeometry args={[0.31, 0.31, 0.22, 16]} />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]} material={vehMats.rim}>
                  <cylinderGeometry args={[0.19, 0.19, 0.24, 10]} />
                </mesh>
              </group>
            ))}
          </group>
        )
      )}

      {/* Glowing Shibuya-style Waypoint Light Pillar */}
      {waypoint && (
        <group ref={beaconRef} position={[waypoint.x, 0, waypoint.z]}>
          <mesh position={[0, 32, 0]} userData={{ noCollide: true }}>
            <cylinderGeometry args={[0.45, 0.9, 64, 16, 1, true]} />
            <meshBasicMaterial
              color="#f97316"
              transparent
              opacity={isNight ? 0.38 : 0.28}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noCollide: true }}>
            <ringGeometry args={[1.6, 2.3, 32]} />
            <meshBasicMaterial color="#fb923c" transparent opacity={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
};
