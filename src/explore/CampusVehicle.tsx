'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface CampusVehicleProps {
  groupRef: React.RefObject<THREE.Group>;
  speedRef: React.MutableRefObject<number>;
  steerRef: React.MutableRefObject<number>;
  inCar: boolean;
  isNight: boolean;
}

/**
 * Drivable Shibuya-style white GT-R sports coupe with dark cabin glass,
 * rear wing, red brake accents, glowing taillights, and headlights.
 */
export const CampusVehicle: React.FC<CampusVehicleProps> = ({
  groupRef,
  speedRef,
  steerRef,
  inCar,
  isNight,
}) => {
  const wheelFL = useRef<THREE.Group>(null);
  const wheelFR = useRef<THREE.Group>(null);
  const wheelRL = useRef<THREE.Group>(null);
  const wheelRR = useRef<THREE.Group>(null);
  const spinRef = useRef(0);

  const mats = useMemo(
    () => ({
      paint: new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.75, roughness: 0.2 }),
      trim: new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.4 }),
      glass: new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.9, roughness: 0.1 }),
      tire: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 }),
      rim: new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 }),
      caliper: new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 }),
      headlight: new THREE.MeshStandardMaterial({
        color: '#fef9c3',
        emissive: '#fef08a',
        emissiveIntensity: inCar || isNight ? 1.8 : 0.3,
      }),
      taillight: new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#dc2626',
        emissiveIntensity: inCar || isNight ? 2.1 : 0.5,
      }),
    }),
    [inCar, isNight]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    spinRef.current += (speedRef.current / 0.36) * dt;
    const steer = steerRef.current * 0.45;

    if (wheelFL.current) {
      wheelFL.current.rotation.y = steer;
      wheelFL.current.children[0].rotation.x = -spinRef.current;
    }
    if (wheelFR.current) {
      wheelFR.current.rotation.y = steer;
      wheelFR.current.children[0].rotation.x = -spinRef.current;
    }
    if (wheelRL.current) wheelRL.current.children[0].rotation.x = -spinRef.current;
    if (wheelRR.current) wheelRR.current.children[0].rotation.x = -spinRef.current;
  });

  const WheelMesh = () => (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow material={mats.tire}>
        <cylinderGeometry args={[0.36, 0.36, 0.26, 16]} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mats.rim}>
        <cylinderGeometry args={[0.23, 0.23, 0.27, 12]} />
      </mesh>
      <mesh position={[0, 0.08, 0]} material={mats.caliper}>
        <boxGeometry args={[0.28, 0.14, 0.14]} />
      </mesh>
    </group>
  );

  return (
    <group ref={groupRef}>
      {/* Main Aerodynamic Lower Body */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow material={mats.paint}>
        <boxGeometry args={[1.95, 0.62, 4.45]} />
      </mesh>
      {/* Front Splitter & Grill */}
      <mesh position={[0, 0.28, -2.2]} castShadow material={mats.trim}>
        <boxGeometry args={[1.92, 0.16, 0.22]} />
      </mesh>
      <mesh position={[0, 0.48, -2.23]} material={mats.trim}>
        <boxGeometry args={[1.15, 0.26, 0.06]} />
      </mesh>
      {/* Sloped Cabin & Glass */}
      <mesh position={[0, 1.05, 0.22]} castShadow material={mats.paint}>
        <boxGeometry args={[1.56, 0.48, 2.15]} />
      </mesh>
      <mesh position={[0, 1.02, 0.22]} material={mats.glass}>
        <boxGeometry args={[1.6, 0.38, 1.98]} />
      </mesh>
      {/* Rear Spoiler Wing */}
      <mesh position={[0, 1.02, 2.04]} castShadow material={mats.trim}>
        <boxGeometry args={[1.82, 0.08, 0.32]} />
      </mesh>
      {[-0.58, 0.58].map((sx, i) => (
        <mesh key={`wing-strut-${i}`} position={[sx, 0.91, 2.04]} material={mats.trim}>
          <boxGeometry args={[0.08, 0.22, 0.22]} />
        </mesh>
      ))}

      {/* Headlights (-Z Front) */}
      {[-0.72, 0.72].map((hx, i) => (
        <mesh key={`hl-${i}`} position={[hx, 0.58, -2.23]} material={mats.headlight}>
          <boxGeometry args={[0.34, 0.14, 0.06]} />
        </mesh>
      ))}

      {/* Quad Circular Taillights (+Z Rear) */}
      {[-0.74, -0.48, 0.48, 0.74].map((tx, i) => (
        <mesh key={`tl-${i}`} position={[tx, 0.62, 2.23]} rotation={[Math.PI / 2, 0, 0]} material={mats.taillight}>
          <cylinderGeometry args={[0.09, 0.09, 0.05, 12]} />
        </mesh>
      ))}

      {/* Headlight & Taillight Glow Pools when Active / Night */}
      {(inCar || isNight) && (
        <>
          <pointLight position={[0, 0.7, -3.4]} intensity={inCar ? 18 : 8} distance={20} color="#fef9c3" decay={2} />
          <pointLight position={[0, 0.6, 2.7]} intensity={inCar ? 8 : 4} distance={10} color="#ef4444" decay={2} />
        </>
      )}

      {/* Wheels */}
      <group ref={wheelFL} position={[-0.92, 0.36, -1.35]}>
        <WheelMesh />
      </group>
      <group ref={wheelFR} position={[0.92, 0.36, -1.35]}>
        <WheelMesh />
      </group>
      <group ref={wheelRL} position={[-0.92, 0.36, 1.38]}>
        <WheelMesh />
      </group>
      <group ref={wheelRR} position={[0.92, 0.36, 1.38]}>
        <WheelMesh />
      </group>
    </group>
  );
};
