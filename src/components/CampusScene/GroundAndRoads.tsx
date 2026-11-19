'use client';

import React from 'react';
import * as THREE from 'three';

export const GroundAndRoads: React.FC = () => {
  return (
    <group>
      {/* 1. Base Campus Ground / Grass Plane */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[450, 480]} />
        <meshStandardMaterial
          color="#1b382b"
          roughness={0.9}
          metalness={0.05}
        />
      </mesh>

      {/* 2. Campus Core Campus Ground Infill (Landscaped green) */}
      <mesh position={[10, 0.01, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[260, 360]} />
        <meshStandardMaterial
          color="#24513b"
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>

      {/* 3. Asphalt Internal Campus Road Network */}
      {/* South-to-North Main Spine Road (From Entrance Gate up to Girls Hostel!) */}
      <mesh position={[24, 0.03, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 320]} />
        <meshStandardMaterial color="#2d3748" roughness={0.7} />
      </mesh>

      {/* South Entrance Gate Avenue */}
      <mesh position={[40, 0.03, 150]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 50]} />
        <meshStandardMaterial color="#2d3748" roughness={0.7} />
      </mesh>

      {/* Connector Avenue to Canteen and L-Block (East-West) */}
      <mesh position={[45, 0.03, 110]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 9]} />
        <meshStandardMaterial color="#2d3748" roughness={0.7} />
      </mesh>

      {/* East-West Road between Square Block and L-Block/Auditorium */}
      <mesh position={[25, 0.03, 45]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[95, 8]} />
        <meshStandardMaterial color="#2d3748" roughness={0.7} />
      </mesh>

      {/* North Connector Road passing between Workshops and Girls Hostel */}
      <mesh position={[12, 0.03, -100]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 70]} />
        <meshStandardMaterial color="#2d3748" roughness={0.7} />
      </mesh>

      {/* Girls Hostel Access Road Loop */}
      <mesh position={[12, 0.03, -145]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 8]} />
        <meshStandardMaterial color="#2d3748" roughness={0.7} />
      </mesh>

      {/* 4. Pedestrian Paver Walkways (Light stone color) */}
      {/* Walkway to Square Block Central Portal */}
      <mesh position={[0, 0.04, 22]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 40]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>

      {/* Walkway from Square Block East to Sports Courts & Auditorium */}
      <mesh position={[45, 0.04, 15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[35, 4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>

      {/* Walkway to Sports Ground (West) */}
      <mesh position={[-35, 0.04, -5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[45, 4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>

      {/* 5. Road Markings & White Divider Dashes */}
      {[-80, -40, 0, 40, 80, 120].map((zPos, idx) => (
        <mesh key={`dash-${idx}`} position={[24, 0.04, zPos]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.3, 5]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Entrance Zebra Crosswalk */}
      <group position={[40, 0.04, 130]}>
        {[-3, -1.8, -0.6, 0.6, 1.8, 3].map((xOff, i) => (
          <mesh key={`zebra-${i}`} position={[xOff, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.7, 4]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>
    </group>
  );
};
