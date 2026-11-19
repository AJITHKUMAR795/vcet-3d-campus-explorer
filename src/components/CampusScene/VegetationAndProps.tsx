'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { TreeItem } from '@/types/campus';

interface VegetationAndPropsProps {
  isNight: boolean;
  trees?: TreeItem[];
  selectedTreeId?: string | null;
  onSelectTree?: (id: string) => void;
  isEditorOpen?: boolean;
}

export const VegetationAndProps: React.FC<VegetationAndPropsProps> = ({
  isNight,
  trees = [],
  selectedTreeId,
  onSelectTree,
  isEditorOpen = false,
}) => {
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
      [-95, 0, 80], // near Gate 3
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
      {/* 1. Dynamic & Movable Campus Trees */}
      {trees.map((tree) => {
        const isSelected = tree.id === selectedTreeId;
        const scale = tree.scale || 1.0;
        return (
          <group
            key={tree.id}
            position={[tree.position[0], tree.position[1], tree.position[2]]}
            scale={[scale, scale, scale]}
            onClick={(e) => {
              if (isEditorOpen && onSelectTree) {
                e.stopPropagation();
                onSelectTree(tree.id);
              }
            }}
          >
            {/* Trunk */}
            <mesh position={[0, 2.2, 0]} geometry={trunkGeo} material={trunkMat} castShadow />
            {/* Foliage Canopy */}
            <mesh position={[0, 5, 0]} geometry={foliageGeo1} material={foliageMat1} castShadow />
            <mesh position={[0.4, 6.4, 0.2]} geometry={foliageGeo2} material={foliageMat2} castShadow />

            {/* Glowing Selection Indicator in Editor Mode */}
            {isSelected && isEditorOpen && (
              <mesh position={[0, 3.5, 0]}>
                <cylinderGeometry args={[2.2, 2.2, 7.5, 16, 1, true]} />
                <meshBasicMaterial color="#10b981" wireframe transparent opacity={0.8} />
              </mesh>
            )}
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
