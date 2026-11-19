'use client';

import React from 'react';
import * as THREE from 'three';
import { RoadSegment } from '@/types/campus';

interface GroundAndRoadsProps {
  roads?: RoadSegment[];
  selectedRoadId?: string | null;
  onSelectRoad?: (id: string) => void;
  isEditorOpen?: boolean;
}

export const GroundAndRoads: React.FC<GroundAndRoadsProps> = ({
  roads = [],
  selectedRoadId,
  onSelectRoad,
  isEditorOpen = false,
}) => {
  return (
    <group>
      {/* 1. Base Terrain Plane */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[480, 520]} />
        <meshStandardMaterial color="#1a2e23" roughness={0.9} metalness={0.05} />
      </mesh>

      {/* 2. Campus Core Ground (Grass & landscaped soil) */}
      <mesh position={[-15, 0.01, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 380]} />
        <meshStandardMaterial color="#22543d" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Dynamic Roadways, Walkways, and Movable Zebra Crossings */}
      {roads.map((road) => {
        const isSelected = road.id === selectedRoadId;

        // Custom rendering for movable zebra crosswalks
        if (road.category === 'crosswalk') {
          const stripesCount = 6;
          const stripeGap = road.length / stripesCount;
          return (
            <group
              key={road.id}
              position={[road.position[0], road.position[1], road.position[2]]}
              rotation={[-Math.PI / 2, 0, road.rotationY || 0]}
              onClick={(e) => {
                if (isEditorOpen && onSelectRoad) {
                  e.stopPropagation();
                  onSelectRoad(road.id);
                }
              }}
            >
              {/* Backing asphalt for crosswalk */}
              <mesh receiveShadow>
                <planeGeometry args={[road.width, road.length]} />
                <meshStandardMaterial
                  color={isSelected && isEditorOpen ? '#f59e0b' : '#1e293b'}
                  roughness={0.8}
                />
              </mesh>

              {/* White alternating reflective zebra bars */}
              {Array.from({ length: stripesCount }).map((_, si) => {
                const zPos = -road.length / 2 + stripeGap * (si + 0.5);
                return (
                  <mesh key={`stripe-${si}`} position={[0, zPos, 0.015]}>
                    <planeGeometry args={[road.width * 0.88, stripeGap * 0.55]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                );
              })}

              {/* Selection outline in editor mode */}
              {isSelected && isEditorOpen && (
                <lineSegments position={[0, 0, 0.03]}>
                  <edgesGeometry
                    args={[new THREE.PlaneGeometry(road.width + 0.4, road.length + 0.4)]}
                  />
                  <lineBasicMaterial color="#3b82f6" linewidth={2} />
                </lineSegments>
              )}
            </group>
          );
        }

        // Standard roads and walkways
        return (
          <group
            key={road.id}
            position={[road.position[0], road.position[1], road.position[2]]}
            rotation={[-Math.PI / 2, 0, road.rotationY || 0]}
            onClick={(e) => {
              if (isEditorOpen && onSelectRoad) {
                e.stopPropagation();
                onSelectRoad(road.id);
              }
            }}
          >
            {/* Road Surface */}
            <mesh receiveShadow>
              <planeGeometry args={[road.width, road.length]} />
              <meshStandardMaterial
                color={
                  isSelected && isEditorOpen
                    ? '#f59e0b'
                    : road.color || '#334155'
                }
                roughness={0.7}
              />
            </mesh>

            {/* Selection Outline when in Arrange Mode */}
            {isSelected && isEditorOpen && (
              <lineSegments position={[0, 0, 0.02]}>
                <edgesGeometry
                  args={[new THREE.PlaneGeometry(road.width + 0.6, road.length + 0.6)]}
                />
                <lineBasicMaterial color="#ffffff" linewidth={2} />
              </lineSegments>
            )}
          </group>
        );
      })}

      {/* Highway White Center Dashes */}
      {[-140, -100, -60, -20, 20, 60, 100, 140].map((dx, i) => (
        <mesh key={`hw-dash-${i}`} position={[dx, 0.04, 98]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 0.3]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
};
