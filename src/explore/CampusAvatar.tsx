'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface CampusAvatarProps {
  groupRef: React.RefObject<THREE.Group>;
  speedRef: React.MutableRefObject<number>;
  groundedRef: React.MutableRefObject<boolean>;
  visible: boolean;
}

/**
 * Connected third-person student explorer avatar for "Ajith in VCET":
 * Full continuous anatomy (sneakers, articulated knees & thighs, pelvis/waist,
 * VCET #10 hoodie-jacket torso, connected shoulders/arms/hands, neck, head & hair).
 * Forward direction is -Z; back facing third-person camera is +Z.
 */
export const CampusAvatar: React.FC<CampusAvatarProps> = ({
  groupRef,
  speedRef,
  groundedRef,
  visible,
}) => {
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0);

  const mats = useMemo(
    () => ({
      skin: new THREE.MeshStandardMaterial({ color: '#eab38f', roughness: 0.72 }),
      hair: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.78 }),
      eye: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 }),
      jersey: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.55 }),
      jerseyTrim: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 }),
      jerseyAccent: new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.35 }),
      pants: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 }),
      belt: new THREE.MeshStandardMaterial({ color: '#0b1120', roughness: 0.7 }),
      shoeUpper: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }),
      shoeSole: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 }),
      bag: new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.6 }),
    }),
    []
  );

  useFrame((_, delta) => {
    if (!visible) return;
    const speed = speedRef.current;
    const isMoving = speed > 0.35;
    const dt = Math.min(delta, 0.033);

    if (isMoving && groundedRef.current) {
      phaseRef.current += dt * Math.max(6, speed * 1.4);
    } else if (!groundedRef.current) {
      phaseRef.current += dt * 3;
    }

    const amp = groundedRef.current ? Math.min(0.82, speed / 9.8) : 0.28;
    const swing = isMoving ? Math.sin(phaseRef.current) * amp : 0;
    const bob =
      isMoving && groundedRef.current ? Math.abs(Math.cos(phaseRef.current)) * 0.04 * amp : 0;

    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;

    // Natural knee flexion when leg swings backward or lifts forward
    if (leftKneeRef.current) {
      leftKneeRef.current.rotation.x = isMoving ? Math.max(0, -swing) * 0.65 + 0.06 : 0;
    }
    if (rightKneeRef.current) {
      rightKneeRef.current.rotation.x = isMoving ? Math.max(0, swing) * 0.65 + 0.06 : 0;
    }

    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.85;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.85;

    if (pelvisRef.current) {
      pelvisRef.current.position.y = 0.86 + bob * 0.5;
    }
    if (torsoRef.current) {
      torsoRef.current.position.y = 0.86 + bob;
      torsoRef.current.rotation.x = isMoving ? Math.min(0.14, speed * 0.012) : 0;
    }
  });

  return (
    <group ref={groupRef} visible={visible}>
      {/* Connected Pelvis / Hip & Waist Block (bridges legs and torso seamlessly) */}
      <group ref={pelvisRef} position={[0, 0.86, 0]}>
        <mesh position={[0, 0.01, 0]} castShadow material={mats.pants}>
          <boxGeometry args={[0.42, 0.16, 0.24]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} castShadow material={mats.belt}>
          <boxGeometry args={[0.43, 0.05, 0.25]} />
        </mesh>
      </group>

      {/* Upper Body / Torso (pivots around waist y = 0.86) */}
      <group ref={torsoRef} position={[0, 0.86, 0]}>
        {/* Lower Jacket Hem overlapping pelvis cleanly */}
        <mesh position={[0, 0.08, 0]} castShadow material={mats.jerseyTrim}>
          <boxGeometry args={[0.45, 0.12, 0.265]} />
        </mesh>
        {/* Main VCET #10 Jacket / Jersey */}
        <mesh position={[0, 0.32, 0]} castShadow material={mats.jersey}>
          <boxGeometry args={[0.46, 0.46, 0.27]} />
        </mesh>
        {/* Cyan Chest / Shoulder Stripe */}
        <mesh position={[0, 0.43, 0]} material={mats.jerseyAccent}>
          <boxGeometry args={[0.47, 0.075, 0.28]} />
        </mesh>
        {/* Collar / Hoodie Rim */}
        <mesh position={[0, 0.55, 0.02]} castShadow material={mats.jerseyTrim}>
          <boxGeometry args={[0.26, 0.07, 0.22]} />
        </mesh>
        {/* Back Badge #10 (+Z faces camera) */}
        <mesh position={[0, 0.29, 0.14]} material={mats.shoeSole}>
          <boxGeometry args={[0.17, 0.17, 0.02]} />
        </mesh>

        {/* Crossbody Bag & Strap */}
        <mesh position={[0.15, 0.14, 0.155]} rotation={[0, 0, -0.32]} castShadow material={mats.bag}>
          <boxGeometry args={[0.23, 0.17, 0.11]} />
        </mesh>
        <mesh position={[0, 0.31, 0]} rotation={[0, 0, 0.65]} material={mats.bag}>
          <boxGeometry args={[0.045, 0.6, 0.295]} />
        </mesh>

        {/* Solid Neck bridging collar and head */}
        <mesh position={[0, 0.6, 0]} castShadow material={mats.skin}>
          <cylinderGeometry args={[0.07, 0.082, 0.14, 10]} />
        </mesh>

        {/* Head, Ears, Face & Hair */}
        <group position={[0, 0.75, 0]}>
          <mesh castShadow material={mats.skin}>
            <boxGeometry args={[0.25, 0.26, 0.25]} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.132, -0.01, 0]} material={mats.skin}>
            <boxGeometry args={[0.03, 0.07, 0.05]} />
          </mesh>
          <mesh position={[0.132, -0.01, 0]} material={mats.skin}>
            <boxGeometry args={[0.03, 0.07, 0.05]} />
          </mesh>
          {/* Stylized Eyes (-Z forward) */}
          <mesh position={[-0.055, 0.01, -0.127]} material={mats.eye}>
            <boxGeometry args={[0.032, 0.026, 0.01]} />
          </mesh>
          <mesh position={[0.055, 0.01, -0.127]} material={mats.eye}>
            <boxGeometry args={[0.032, 0.026, 0.01]} />
          </mesh>
          {/* Hair Cap + Back + Sides */}
          <mesh position={[0, 0.105, 0.01]} castShadow material={mats.hair}>
            <boxGeometry args={[0.27, 0.11, 0.275]} />
          </mesh>
          <mesh position={[0, 0.01, 0.11]} castShadow material={mats.hair}>
            <boxGeometry args={[0.26, 0.2, 0.055]} />
          </mesh>
          <mesh position={[-0.12, 0.04, 0.03]} material={mats.hair}>
            <boxGeometry args={[0.03, 0.11, 0.17]} />
          </mesh>
          <mesh position={[0.12, 0.04, 0.03]} material={mats.hair}>
            <boxGeometry args={[0.03, 0.11, 0.17]} />
          </mesh>
        </group>

        {/* Left Shoulder + Arm */}
        <group ref={leftArmRef} position={[-0.295, 0.48, 0]}>
          {/* Shoulder bridge connecting into torso */}
          <mesh position={[0.03, 0.0, 0]} castShadow material={mats.jersey}>
            <boxGeometry args={[0.16, 0.14, 0.17]} />
          </mesh>
          <mesh position={[0, -0.21, 0]} castShadow material={mats.jersey}>
            <boxGeometry args={[0.13, 0.42, 0.14]} />
          </mesh>
          <mesh position={[0, -0.42, 0]} material={mats.jerseyTrim}>
            <boxGeometry args={[0.135, 0.045, 0.145]} />
          </mesh>
          <mesh position={[0, -0.48, 0]} castShadow material={mats.skin}>
            <boxGeometry args={[0.105, 0.1, 0.11]} />
          </mesh>
        </group>

        {/* Right Shoulder + Arm */}
        <group ref={rightArmRef} position={[0.295, 0.48, 0]}>
          <mesh position={[-0.03, 0.0, 0]} castShadow material={mats.jersey}>
            <boxGeometry args={[0.16, 0.14, 0.17]} />
          </mesh>
          <mesh position={[0, -0.21, 0]} castShadow material={mats.jersey}>
            <boxGeometry args={[0.13, 0.42, 0.14]} />
          </mesh>
          <mesh position={[0, -0.42, 0]} material={mats.jerseyTrim}>
            <boxGeometry args={[0.135, 0.045, 0.145]} />
          </mesh>
          <mesh position={[0, -0.48, 0]} castShadow material={mats.skin}>
            <boxGeometry args={[0.105, 0.1, 0.11]} />
          </mesh>
        </group>
      </group>

      {/* Left Leg (pivots from hip at y = 0.86 down to sole bottom at y = 0.00) */}
      <group ref={leftLegRef} position={[-0.115, 0.86, 0]}>
        {/* Hip socket embedded cleanly inside pelvis */}
        <mesh position={[0, -0.01, 0]} material={mats.pants}>
          <boxGeometry args={[0.17, 0.14, 0.19]} />
        </mesh>
        {/* Thigh */}
        <mesh position={[0, -0.21, 0]} castShadow material={mats.pants}>
          <boxGeometry args={[0.165, 0.4, 0.18]} />
        </mesh>
        {/* Articulated Knee + Shin + Sneaker */}
        <group ref={leftKneeRef} position={[0, -0.4, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow material={mats.pants}>
            <boxGeometry args={[0.15, 0.38, 0.165]} />
          </mesh>
          <mesh position={[0, -0.395, -0.03]} castShadow material={mats.shoeUpper}>
            <boxGeometry args={[0.165, 0.09, 0.24]} />
          </mesh>
          <mesh position={[0, -0.448, -0.035]} castShadow material={mats.shoeSole}>
            <boxGeometry args={[0.175, 0.025, 0.26]} />
          </mesh>
        </group>
      </group>

      {/* Right Leg (pivots from hip at y = 0.86 down to sole bottom at y = 0.00) */}
      <group ref={rightLegRef} position={[0.115, 0.86, 0]}>
        <mesh position={[0, -0.01, 0]} material={mats.pants}>
          <boxGeometry args={[0.17, 0.14, 0.19]} />
        </mesh>
        <mesh position={[0, -0.21, 0]} castShadow material={mats.pants}>
          <boxGeometry args={[0.165, 0.4, 0.18]} />
        </mesh>
        <group ref={rightKneeRef} position={[0, -0.4, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow material={mats.pants}>
            <boxGeometry args={[0.15, 0.38, 0.165]} />
          </mesh>
          <mesh position={[0, -0.395, -0.03]} castShadow material={mats.shoeUpper}>
            <boxGeometry args={[0.165, 0.09, 0.24]} />
          </mesh>
          <mesh position={[0, -0.448, -0.035]} castShadow material={mats.shoeSole}>
            <boxGeometry args={[0.175, 0.025, 0.26]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
