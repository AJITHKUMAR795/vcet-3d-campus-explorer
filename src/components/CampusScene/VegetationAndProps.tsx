'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';

interface VegetationAndPropsProps {
  isNight: boolean;
}

export const VegetationAndProps: React.FC<VegetationAndPropsProps> = ({ isNight }) => {
  // Trees along avenues, courtyards, and perimeters
  const treePositions: [number, number, number, number][] = useMemo(
    () => [
      // Along Main Entrance Avenue (Royal Palms & Shade Trees)
      [18, 0, 75, 1.2],
      [32, 0, 75, 1.1],
      [18, 0, 55, 1.2],
      [32, 0, 55, 1.3],
      [18, 0, 35, 1.1],
      [32, 0, 35, 1.2],
      [10, 0, 25, 1.0],

      // In Front of Main Block & Courtyard
      [-10, 0, 35, 1.2],
      [-22, 0, 35, 1.1],
      [0, 0, -2, 1.3],
      [10, 0, -5, 1.1],
      [-10, 0, -5, 1.2],

      // Around IT Park & Front Parking
      [-42, 0, 75, 1.1],
      [-42, 0, 55, 1.2],
      [-95, 0, 70, 1.0],
      [-95, 0, 50, 1.1],

      // Around Basketball Court & Playground perimeter
      [-32, 0, 15, 1.1],
      [-32, 0, -5, 1.2],
      [-32, 0, -25, 1.3],
      [-32, 0, -55, 1.2],
      [-115, 0, -20, 1.3],
      [-115, 0, -50, 1.2],
      [-100, 0, -75, 1.1],

      // Girls Hostel perimeter
      [-55, 0, -140, 1.2],
      [5, 0, -140, 1.1],
      [-30, 0, -170, 1.3],
      [10, 0, -170, 1.1],
    ],
    []
  );

  // Streetlights
  const lampPositions: [number, number, number][] = useMemo(
    () => [
      [22, 0, 80],
      [22, 0, 45],
      [-50, 0, 80],
      [-75, 0, 45],
      [-25, 0, 30],
      [-25, 0, -15],
      [-25, 0, -60],
      [-85, 0, 30],
      [-85, 0, -20],
      [-30, 0, -110],
      [55, 0, 0],
    ],
    []
  );

  // Shared geometries
  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.35, 0.5, 4.5, 7), []);
  const trunkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 }),
    []
  );

  const foliageGeo1 = useMemo(() => new THREE.DodecahedronGeometry(2.6, 1), []);
  const foliageGeo2 = useMemo(() => new THREE.DodecahedronGeometry(2.0, 1), []);
  const foliageMat1 = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.8 }),
    []
  );
  const foliageMat2 = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.8 }),
    []
  );

  const lampPoleGeo = useMemo(() => new THREE.CylinderGeometry(0.08, 0.12, 5.5, 8), []);
  const lampPoleMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8 }),
    []
  );
  const lampFixtureMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isNight ? '#fef08a' : '#ffffff',
        emissive: isNight ? '#fbbf24' : '#000000',
        emissiveIntensity: isNight ? 1.0 : 0.0,
      }),
    [isNight]
  );

  return (
    <group>
      {/* 1. Campus Trees */}
      {treePositions.map(([x, y, z, scale], idx) => (
        <group key={`tree-${idx}`} position={[x, y, z]} scale={[scale, scale, scale]}>
          <mesh position={[0, 2.2, 0]} geometry={trunkGeo} material={trunkMat} castShadow />
          <mesh position={[0, 5, 0]} geometry={foliageGeo1} material={foliageMat1} castShadow />
          <mesh position={[0.4, 6.4, 0.2]} geometry={foliageGeo2} material={foliageMat2} castShadow />
        </group>
      ))}

      {/* 2. Campus Streetlights */}
      {lampPositions.map(([lx, ly, lz], lidx) => (
        <group key={`lamp-${lidx}`} position={[lx, ly, lz]}>
          <mesh position={[0, 2.75, 0]} geometry={lampPoleGeo} material={lampPoleMat} castShadow />
          <mesh position={[0.4, 5.4, 0]} castShadow>
            <boxGeometry args={[0.9, 0.15, 0.15]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.8, 5.25, 0]} material={lampFixtureMat}>
            <sphereGeometry args={[0.3, 10, 10]} />
          </mesh>
          {isNight && (
            <pointLight position={[0.8, 5.0, 0]} intensity={25} distance={28} color="#fef08a" decay={2} />
          )}
        </group>
      ))}

      {/* 3. Parked College Buses along Playground Perimeter (as seen in drone video) */}
      {[
        [-40, 1.6, -60, 0.3],
        [-48, 1.6, -65, 0.2],
        [-56, 1.6, -70, 0.1],
        [-64, 1.6, -72, 0],
      ].map(([bx, by, bz, rotY], bidx) => (
        <group key={`bus-${bidx}`} position={[bx, by, bz]} rotation={[0, rotY, 0]}>
          {/* Yellow Bus Body */}
          <mesh castShadow>
            <boxGeometry args={[3, 2.8, 8.5]} />
            <meshStandardMaterial color="#eab308" roughness={0.4} metalness={0.2} />
          </mesh>
          {/* Dark Glass Windows */}
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[3.1, 1.2, 7.8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.1} />
          </mesh>
        </group>
      ))}

      {/* 4. Parked Student & Staff Vehicles at Gate 2 Parking */}
      <group position={[-55, 0, 84]}>
        {[-14, -8, -2, 4, 10].map((vx, i) => (
          <mesh key={`car-${i}`} position={[vx, 0.7, 0]} castShadow>
            <boxGeometry args={[2.1, 1.2, 4.2]} />
            <meshStandardMaterial
              color={['#f8fafc', '#1e293b', '#dc2626', '#2563eb', '#64748b'][i % 5]}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
