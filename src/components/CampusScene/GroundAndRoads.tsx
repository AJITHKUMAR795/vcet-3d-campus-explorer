'use client';

import React from 'react';

export const GroundAndRoads: React.FC = () => {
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

      {/* 3. Main Front Highway (Perundurai Road SH-96) */}
      <mesh position={[-15, 0.03, 88]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[320, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>

      {/* Highway White Center Dashes */}
      {[-140, -100, -60, -20, 20, 60, 100, 140].map((dx, i) => (
        <mesh key={`hw-dash-${i}`} position={[dx, 0.04, 88]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 0.3]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Gate 1 Main Entrance Avenue (North-South into Main Block) */}
      <mesh position={[25, 0.03, 50]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 65]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Gate 2 Entrance Road (Connecting to IT Park & West Campus) */}
      <mesh position={[-55, 0.03, 72]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 25]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* West Spine Road: Passes IT Park, Civil & Mech Block, Men's Hostel */}
      <mesh position={[-85, 0.03, 20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 90]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Central Campus Promenade (Between Main Block and Basketball Court/Playground) */}
      <mesh position={[-25, 0.03, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 110]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Connector Avenue in front of Main Block portico */}
      <mesh position={[-15, 0.03, 45]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[75, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* North Road toward Girls Hostel */}
      <mesh position={[-30, 0.03, -95]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 80]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      {/* Girls Hostel Access Loop */}
      <mesh position={[-30, 0.03, -140]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Pedestrian Stone Walkway to Main Block Portico */}
      <mesh position={[0, 0.04, 25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 35]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>

      {/* Pedestrian Walkway to East L-Block */}
      <mesh position={[40, 0.04, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[35, 4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>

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
