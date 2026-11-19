'use client';

import React from 'react';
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

      {/* Dynamic Roadways & Walkways */}
      {roads.map((road) => {
        const isSelected = road.id === selectedRoadId;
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
                    : road.color || (road.isPedestrian ? '#cbd5e1' : '#334155')
                }
                roughness={road.isPedestrian ? 0.6 : 0.7}
              />
            </mesh>

            {/* Selection Outline when in Arrange Mode */}
            {isSelected && isEditorOpen && (
              <lineSegments position={[0, 0, 0.02]}>
                <edgesGeometry
                  args={[new (require('three').PlaneGeometry)(road.width + 0.6, road.length + 0.6)]}
                />
                <lineBasicMaterial color="#ffffff" linewidth={2} />
              </lineSegments>
            )}
          </group>
        );
      })}

      {/* Highway White Center Dashes */}
      {[-140, -100, -60, -20, 20, 60, 100, 140].map((dx, i) => (
        <mesh key={`hw-dash-${i}`} position={[dx, 0.04, 88]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 0.3]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Zebra Crosswalk in front of Gate 1 & Gate 2 */}
      <group position={[25, 0.04, 88]}>
        {[-3, -1.8, -0.6, 0.6, 1.8, 3].map((zOff, i) => (
          <mesh key={`zk1-${i}`} position={[0, 0, zOff]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6, 0.7]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>

      <group position={[-55, 0.04, 88]}>
        {[-3, -1.8, -0.6, 0.6, 1.8, 3].map((zOff, i) => (
          <mesh key={`zk2-${i}`} position={[0, 0, zOff]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6, 0.7]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>
    </group>
  );
};
