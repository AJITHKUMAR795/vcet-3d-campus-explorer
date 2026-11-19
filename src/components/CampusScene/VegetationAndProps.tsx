'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { TreeItem } from '@/types/campus';

interface VegetationAndPropsProps {
  isNight?: boolean;
  trees?: TreeItem[];
}

export const VegetationAndProps: React.FC<VegetationAndPropsProps> = ({
  isNight = false,
  trees = [],
}) => {
  // Shared geometry & materials for performance
  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.35, 0.55, 4.5, 8), []);
  const trunkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.9 }),
    []
  );

  const foliageGeo1 = useMemo(() => new THREE.DodecahedronGeometry(2.6, 1), []);
  const foliageGeo2 = useMemo(() => new THREE.DodecahedronGeometry(2.0, 1), []);

  const foliageMat1 = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#166534',
        roughness: 0.8,
        flatShading: true,
      }),
    []
  );
  const foliageMat2 = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#15803d',
        roughness: 0.75,
        flatShading: true,
      }),
    []
  );

  // Streetlight geometry and materials
  const lampPoleGeo = useMemo(() => new THREE.CylinderGeometry(0.08, 0.1, 5.5, 8), []);
  const lampPoleMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.8, roughness: 0.3 }),
    []
  );
  const lampFixtureMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isNight ? '#fef08a' : '#94a3b8',
        emissive: isNight ? '#fef08a' : '#000000',
        emissiveIntensity: isNight ? 1.5 : 0,
      }),
    [isNight]
  );

  // Realistic Lamp Posts Along Main Campus Avenues
  const lampPositions: [number, number, number][] = useMemo(
    () => [
      // Along Front Highway
      [-120, 0, 93],
      [-90, 0, 93],
      [-60, 0, 93],
      [-30, 0, 93],
      [0, 0, 93],
      [30, 0, 93],
      [60, 0, 93],
      [90, 0, 93],
      [120, 0, 93],
      // Main Entrance Avenue (to Main Block)
      [24, 0, 75],
      [24, 0, 50],
      [24, 0, 25],
      [32, 0, 75],
      [32, 0, 50],
      [32, 0, 25],
      // Western Driveway to Sports
      [-15, 0, 60],
      [-15, 0, 30],
      [-15, 0, 0],
      // North spine road
      [16, 0, -60],
      [16, 0, -90],
      [16, 0, -120],
      [16, 0, -150],
    ],
    []
  );

  return (
    <group>
      {/* 1. Campus Trees */}
      {trees.map((tree) => {
        const scale = tree.scale || 1.0;
        return (
          <group
            key={tree.id}
            position={[tree.position[0], tree.position[1], tree.position[2]]}
            scale={[scale, scale, scale]}
          >
            {/* Trunk */}
            <mesh position={[0, 2.2, 0]} geometry={trunkGeo} material={trunkMat} castShadow />
            {/* Foliage Canopy */}
            <mesh position={[0, 5, 0]} geometry={foliageGeo1} material={foliageMat1} castShadow />
            <mesh position={[0.4, 6.4, 0.2]} geometry={foliageGeo2} material={foliageMat2} castShadow />
          </group>
        );
      })}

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
    </group>
  );
};
