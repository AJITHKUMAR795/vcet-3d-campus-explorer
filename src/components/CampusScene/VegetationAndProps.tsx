'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';

interface VegetationAndPropsProps {
  isNight: boolean;
}

export const VegetationAndProps: React.FC<VegetationAndPropsProps> = ({ isNight }) => {
  // Tree locations around avenues, courtyards, and campus perimeters
  const treePositions: [number, number, number, number][] = useMemo(() => [
    // [x, y, z, scale]
    // Along Main Spine Road
    [16, 0, 140, 1.1],
    [32, 0, 140, 1.0],
    [16, 0, 100, 1.2],
    [32, 0, 100, 1.1],
    [16, 0, 60, 1.0],
    [32, 0, 60, 1.3],
    [16, 0, 20, 1.2],
    [32, 0, 20, 1.1],
    [16, 0, -20, 1.1],
    [32, 0, -20, 1.0],
    [16, 0, -60, 1.2],
    [32, 0, -60, 1.1],
    [5, 0, -100, 1.0],
    [20, 0, -100, 1.2],
    [5, 0, -135, 1.1],
    [28, 0, -135, 1.0],

    // Around Canteen Plaza & L-Block
    [35, 0, 130, 0.9],
    [65, 0, 125, 1.0],
    [75, 0, 120, 1.1],
    [95, 0, 110, 1.0],
    [95, 0, 80, 1.2],

    // Around Square Block
    [-38, 0, 30, 1.2],
    [-38, 0, 0, 1.3],
    [-38, 0, -30, 1.1],
    [0, 0, 48, 1.0],
    [25, 0, 48, 1.1],
    [-25, 0, 48, 1.2],

    // Around Sports Ground perimeter
    [-35, 0, -50, 1.3],
    [-35, 0, 10, 1.2],
    [-135, 0, -50, 1.1],
    [-135, 0, 10, 1.2],

    // Girls Hostel perimeter
    [-20, 0, -145, 1.1],
    [45, 0, -145, 1.2],
    [12, 0, -180, 1.3],
    [-15, 0, -170, 1.1],
    [35, 0, -170, 1.0],
  ], []);

  // Lamppost locations along roads
  const lampPositions: [number, number, number][] = useMemo(() => [
    [22, 0, 150],
    [22, 0, 110],
    [22, 0, 70],
    [22, 0, 30],
    [22, 0, -10],
    [22, 0, -50],
    [14, 0, -90],
    [14, 0, -130],
    [42, 0, 130],
    [68, 0, 115],
    [50, 0, 40],
  ], []);

  // Shared geometries and materials for performance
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
          {/* Trunk */}
          <mesh position={[0, 2.2, 0]} geometry={trunkGeo} material={trunkMat} castShadow />
          {/* Foliage Cluster 1 */}
          <mesh position={[0, 5, 0]} geometry={foliageGeo1} material={foliageMat1} castShadow />
          {/* Foliage Cluster 2 */}
          <mesh position={[0.4, 6.4, 0.2]} geometry={foliageGeo2} material={foliageMat2} castShadow />
        </group>
      ))}

      {/* 2. Campus Streetlights */}
      {lampPositions.map(([lx, ly, lz], lidx) => (
        <group key={`lamp-${lidx}`} position={[lx, ly, lz]}>
          {/* Post */}
          <mesh position={[0, 2.75, 0]} geometry={lampPoleGeo} material={lampPoleMat} castShadow />
          {/* Arm & Fixture */}
          <mesh position={[0.4, 5.4, 0]} castShadow>
            <boxGeometry args={[0.9, 0.15, 0.15]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.8, 5.25, 0]} material={lampFixtureMat}>
            <sphereGeometry args={[0.3, 10, 10]} />
          </mesh>

          {/* Night Point Light */}
          {isNight && (
            <pointLight
              position={[0.8, 5.0, 0]}
              intensity={25}
              distance={28}
              color="#fef08a"
              decay={2}
            />
          )}
        </group>
      ))}

      {/* 3. Parked Vehicles in Parking Area */}
      <group position={[-10, 0, 135]}>
        {[-18, -10, -2, 6, 14].map((vx, i) => (
          <group key={`car-${i}`} position={[vx, 0.7, -7]}>
            <mesh castShadow>
              <boxGeometry args={[2.2, 1.2, 4.4]} />
              <meshStandardMaterial
                color={['#f8fafc', '#334155', '#dc2626', '#2563eb', '#475569'][i % 5]}
                metalness={0.7}
                roughness={0.3}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
