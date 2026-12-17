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
 * Stylized third-person student explorer avatar inspired by ash-in-shibuya:
 * VCET #10 athletic jersey, dark trousers, sneakers, crossbody bag, and smooth limb animation.
 */
export const CampusAvatar: React.FC<CampusAvatarProps> = ({
  groupRef,
  speedRef,
  groundedRef,
  visible,
}) => {
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0);

  const mats = useMemo(
    () => ({
      skin: new THREE.MeshStandardMaterial({ color: '#eab38f', roughness: 0.75 }),
      hair: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.8 }),
      jersey: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.55 }),
      jerseyAccent: new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.4 }),
      pants: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 }),
      shoe: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }),
      bag: new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.6 }),
    }),
    []
  );

  useFrame((_, delta) => {
    if (!visible) return;
    const speed = speedRef.current;
    const isMoving = speed > 0.35;
    const dt = Math.min(delta, 0.05);

    if (isMoving && groundedRef.current) {
      phaseRef.current += dt * Math.max(6, speed * 1.45);
    } else if (!groundedRef.current) {
      phaseRef.current += dt * 3;
    }

    const amp = groundedRef.current ? Math.min(0.85, speed / 9.5) : 0.3;
    const swing = isMoving ? Math.sin(phaseRef.current) * amp : 0;
    const bob = isMoving && groundedRef.current ? Math.abs(Math.cos(phaseRef.current)) * 0.06 * amp : 0;

    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.85;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.85;
    if (torsoRef.current) {
      torsoRef.current.position.y = 0.88 + bob;
      torsoRef.current.rotation.x = isMoving ? Math.min(0.14, speed * 0.014) : 0;
    }
  });

  return (
    <group ref={groupRef} visible={visible}>
      {/* Torso + Upper Body */}
      <group ref={torsoRef} position={[0, 0.88, 0]}>
        {/* Main VCET #10 Jacket / Jersey */}
        <mesh position={[0, 0.25, 0]} castShadow material={mats.jersey}>
          <boxGeometry args={[0.46, 0.56, 0.26]} />
        </mesh>
        {/* Cyan Shoulder / Chest Stripe */}
        <mesh position={[0, 0.38, 0]} material={mats.jerseyAccent}>
          <boxGeometry args={[0.47, 0.08, 0.27]} />
        </mesh>
        {/* Back Badge #10 */}
        <mesh position={[0, 0.24, 0.14]} material={mats.shoe}>
          <boxGeometry args={[0.18, 0.18, 0.02]} />
        </mesh>

        {/* Crossbody Bag */}
        <mesh position={[0.16, 0.1, 0.15]} rotation={[0, 0, -0.35]} castShadow material={mats.bag}>
          <boxGeometry args={[0.24, 0.18, 0.12]} />
        </mesh>
        <mesh position={[0, 0.28, 0]} rotation={[0, 0, 0.65]} material={mats.bag}>
          <boxGeometry args={[0.05, 0.62, 0.29]} />
        </mesh>

        {/* Head & Hair */}
        <group position={[0, 0.68, 0]}>
          <mesh castShadow material={mats.skin}>
            <boxGeometry args={[0.26, 0.28, 0.26]} />
          </mesh>
          <mesh position={[0, 0.09, 0.02]} castShadow material={mats.hair}>
            <boxGeometry args={[0.28, 0.14, 0.29]} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.3, 0.45, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow material={mats.jersey}>
            <boxGeometry args={[0.13, 0.44, 0.14]} />
          </mesh>
          <mesh position={[0, -0.47, 0]} material={mats.skin}>
            <boxGeometry args={[0.11, 0.1, 0.11]} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.3, 0.45, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow material={mats.jersey}>
            <boxGeometry args={[0.13, 0.44, 0.14]} />
          </mesh>
          <mesh position={[0, -0.47, 0]} material={mats.skin}>
            <boxGeometry args={[0.11, 0.1, 0.11]} />
          </mesh>
        </group>
      </group>

      {/* Left Leg */}
      <group ref={leftLegRef} position={[-0.12, 0.62, 0]}>
        <mesh position={[0, -0.26, 0]} castShadow material={mats.pants}>
          <boxGeometry args={[0.16, 0.52, 0.18]} />
        </mesh>
        <mesh position={[0, -0.56, -0.04]} castShadow material={mats.shoe}>
          <boxGeometry args={[0.17, 0.12, 0.26]} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={rightLegRef} position={[0.12, 0.62, 0]}>
        <mesh position={[0, -0.26, 0]} castShadow material={mats.pants}>
          <boxGeometry args={[0.16, 0.52, 0.18]} />
        </mesh>
        <mesh position={[0, -0.56, -0.04]} castShadow material={mats.shoe}>
          <boxGeometry args={[0.17, 0.12, 0.26]} />
        </mesh>
      </group>
    </group>
  );
};
