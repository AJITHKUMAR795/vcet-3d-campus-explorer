'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { WaypointTarget } from './types';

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
  bobOffset: number;
}

interface TrafficAgent {
  lane: 'highway-eb' | 'highway-wb' | 'promenade' | 'connector';
  pos: number; // along lane axis
  speed: number;
  isBus: boolean;
  colorIdx: number;
}

const MAX_CROWD = 36;
const MAX_TRAFFIC = 10;

const WALK_LANES: Array<[number, number, number, number]> = [
  [-21, 78, -21, -55], // Central Promenade N-S
  [-21, -55, -21, -130], // North Spine Road to Girls Hostel
  [-120, 89, 120, 89], // Front Campus Sidewalk along Highway
  [-110, 42, -20, 42], // West Spine Road (IT Park / Mech)
  [-20, 33, 112, 33], // Front Connector Avenue (Main Block / L-Block)
  [28, 82, 28, 22], // Main Block Approach Plaza
  [78, 82, 118, 45], // Canteen / L-Block / Gate 1 Path
  [-58, 40, -58, -5], // Basketball Court Perimeter Walk
  [16, -24, 40, -24], // Inside Main Block Courtyard
  [30, -135, -10, -135], // Girls Hostel Approach Loop
];

/**
 * Animated Campus Crowd (walking students), AI Traffic (cars & VCET buses on highway/avenues),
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

  const pedBodyRef = useRef<THREE.InstancedMesh>(null);
  const pedHeadRef = useRef<THREE.InstancedMesh>(null);
  const carBodyRef = useRef<THREE.InstancedMesh>(null);
  const carCabinRef = useRef<THREE.InstancedMesh>(null);
  const beaconRef = useRef<THREE.Group>(null);

  const pedBodyGeo = useMemo(() => new THREE.BoxGeometry(0.42, 0.96, 0.26), []);
  const pedHeadGeo = useMemo(() => new THREE.BoxGeometry(0.24, 0.26, 0.24), []);
  const pedBodyMat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.7 }), []);
  const pedHeadMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#eab38f', roughness: 0.75 }), []);

  const carBodyGeo = useMemo(() => new THREE.BoxGeometry(2.0, 0.85, 4.5), []);
  const carCabinGeo = useMemo(() => new THREE.BoxGeometry(1.75, 0.6, 2.4), []);
  const carBodyMat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.6 }), []);
  const carCabinMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.15 }), []);

  const peds = useMemo<PedestrianAgent[]>(() => {
    const out: PedestrianAgent[] = [];
    for (let i = 0; i < MAX_CROWD; i++) {
      const lane = WALK_LANES[i % WALK_LANES.length];
      out.push({
        x0: lane[0] + ((i % 3) - 1) * 1.4,
        z0: lane[1] + (((i + 1) % 3) - 1) * 1.2,
        x1: lane[2] + ((i % 3) - 1) * 1.4,
        z1: lane[3] + (((i + 1) % 3) - 1) * 1.2,
        progress: (i * 0.173) % 1,
        speed: 1.4 + (i % 5) * 0.22,
        dir: i % 2 === 0 ? 1 : -1,
        colorIdx: i % 6,
        bobOffset: i * 1.7,
      });
    }
    return out;
  }, []);

  const traffic = useMemo<TrafficAgent[]>(() => {
    const out: TrafficAgent[] = [];
    const lanes: TrafficAgent['lane'][] = ['highway-eb', 'highway-wb', 'highway-eb', 'highway-wb', 'promenade', 'connector'];
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      out.push({
        lane: lanes[i % lanes.length],
        pos: -140 + ((i * 53) % 270),
        speed: i % 4 === 0 ? 8.5 : 12 + (i % 3) * 2.5,
        isBus: i % 4 === 0,
        colorIdx: i % 5,
      });
    }
    return out;
  }, []);

  useEffect(() => {
    const pedColors = ['#3b82f6', '#f59e0b', '#10b981', '#e11d48', '#8b5cf6', '#f8fafc'];
    const carColors = ['#eab308', '#f8fafc', '#dc2626', '#2563eb', '#64748b'];
    const c = new THREE.Color();

    if (pedBodyRef.current) {
      peds.forEach((p, i) => {
        c.set(pedColors[p.colorIdx]);
        pedBodyRef.current!.setColorAt(i, c);
      });
      if (pedBodyRef.current.instanceColor) pedBodyRef.current.instanceColor.needsUpdate = true;
    }

    if (carBodyRef.current) {
      traffic.forEach((t, i) => {
        c.set(t.isBus ? '#facc15' : carColors[t.colorIdx]);
        carBodyRef.current!.setColorAt(i, c);
      });
      if (carBodyRef.current.instanceColor) carBodyRef.current.instanceColor.needsUpdate = true;
    }
  }, [peds, traffic]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = clock.getElapsedTime();

    // Animate Pedestrian Crowd
    if (pedBodyRef.current && pedHeadRef.current && activeCrowd > 0) {
      for (let i = 0; i < activeCrowd; i++) {
        const p = peds[i];
        const dist = Math.hypot(p.x1 - p.x0, p.z1 - p.z0) || 1;
        p.progress += (p.speed * dt * p.dir) / dist;
        if (p.progress > 1) {
          p.progress = 1;
          p.dir = -1;
        } else if (p.progress < 0) {
          p.progress = 0;
          p.dir = 1;
        }

        const px = p.x0 + (p.x1 - p.x0) * p.progress;
        const pz = p.z0 + (p.z1 - p.z0) * p.progress;
        const yaw = Math.atan2((p.x1 - p.x0) * p.dir, (p.z1 - p.z0) * p.dir);
        const bob = Math.abs(Math.sin(elapsed * 7 + p.bobOffset)) * 0.07;

        dummy.position.set(px, 0.72 + bob, pz);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pedBodyRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(px, 1.38 + bob, pz);
        dummy.updateMatrix();
        pedHeadRef.current.setMatrixAt(i, dummy.matrix);
      }
      pedBodyRef.current.instanceMatrix.needsUpdate = true;
      pedHeadRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate AI Traffic & Campus Buses
    if (carBodyRef.current && carCabinRef.current && activeTraffic > 0) {
      for (let i = 0; i < activeTraffic; i++) {
        const t = traffic[i];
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
          t.pos += (t.speed * 0.65) * dt;
          if (t.pos > 72) t.pos = -35;
          x = -21;
          z = t.pos;
          yaw = 0;
        } else {
          t.pos += (t.speed * 0.65) * dt;
          if (t.pos > 110) t.pos = -12;
          x = t.pos;
          z = 33;
          yaw = Math.PI / 2;
        }

        const scaleX = t.isBus ? 1.2 : 1.0;
        const scaleY = t.isBus ? 2.1 : 1.0;
        const scaleZ = t.isBus ? 1.85 : 1.0;

        dummy.position.set(x, 0.5 * scaleY, z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(scaleX, scaleY, scaleZ);
        dummy.updateMatrix();
        carBodyRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, t.isBus ? 1.8 : 1.08, z);
        dummy.scale.set(scaleX * 0.95, t.isBus ? 1.1 : 1.0, scaleZ * 0.95);
        dummy.updateMatrix();
        carCabinRef.current.setMatrixAt(i, dummy.matrix);
      }
      carBodyRef.current.instanceMatrix.needsUpdate = true;
      carCabinRef.current.instanceMatrix.needsUpdate = true;
    }

    // Pulse GPS Waypoint Beacon
    if (beaconRef.current && waypoint) {
      beaconRef.current.rotation.y = elapsed * 1.4;
      const pulse = 1 + Math.sin(elapsed * 4) * 0.14;
      beaconRef.current.children[1]?.scale.set(pulse, 1, pulse);
    }
  });

  return (
    <group>
      {/* Walking Student Crowd */}
      {activeCrowd > 0 && (
        <>
          <instancedMesh
            ref={pedBodyRef}
            args={[pedBodyGeo, pedBodyMat, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
          <instancedMesh
            ref={pedHeadRef}
            args={[pedHeadGeo, pedHeadMat, activeCrowd]}
            castShadow
            userData={{ noCollide: true }}
          />
        </>
      )}

      {/* AI Traffic Cars & Campus Shuttle Buses */}
      {activeTraffic > 0 && (
        <>
          <instancedMesh
            ref={carBodyRef}
            args={[carBodyGeo, carBodyMat, activeTraffic]}
            castShadow
            userData={{ noCollide: true }}
          />
          <instancedMesh
            ref={carCabinRef}
            args={[carCabinGeo, carCabinMat, activeTraffic]}
            castShadow
            userData={{ noCollide: true }}
          />
        </>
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
