'use client';

import React from 'react';
import { Html } from '@react-three/drei';

export const SurroundingContext: React.FC = () => {
  return (
    <group>
      {/* 1. Vellalar College For Women (East Neighbor) */}
      <group position={[175, 0, -40]}>
        <mesh position={[0, 6, 0]} castShadow receiveShadow>
          <boxGeometry args={[70, 12, 110]} />
          <meshStandardMaterial
            color="#475569"
            transparent
            opacity={0.35}
            roughness={0.9}
          />
        </mesh>
        <Html position={[0, 16, 0]} center distanceFactor={110}>
          <div className="px-2.5 py-1 rounded bg-slate-900/70 border border-slate-700 text-[10px] text-slate-400 font-medium whitespace-nowrap pointer-events-none">
            Vellalar College For Women (Surrounding Context)
          </div>
        </Html>
      </group>

      {/* 2. VET Institute of Arts and Science (West Neighbor) */}
      <group position={[-180, 0, -35]}>
        <mesh position={[0, 6, 0]} castShadow receiveShadow>
          <boxGeometry args={[65, 12, 95]} />
          <meshStandardMaterial
            color="#475569"
            transparent
            opacity={0.35}
            roughness={0.9}
          />
        </mesh>
        <Html position={[0, 16, 0]} center distanceFactor={110}>
          <div className="px-2.5 py-1 rounded bg-slate-900/70 border border-slate-700 text-[10px] text-slate-400 font-medium whitespace-nowrap pointer-events-none">
            VET Institute of Arts & Science (Surrounding Context)
          </div>
        </Html>
      </group>

      {/* 3. Bharathi Vidya Bhavan School (North Neighbor) */}
      <group position={[60, 0, -225]}>
        <mesh position={[0, 5, 0]} castShadow receiveShadow>
          <boxGeometry args={[90, 10, 55]} />
          <meshStandardMaterial
            color="#475569"
            transparent
            opacity={0.35}
            roughness={0.9}
          />
        </mesh>
        <Html position={[0, 14, 0]} center distanceFactor={110}>
          <div className="px-2.5 py-1 rounded bg-slate-900/70 border border-slate-700 text-[10px] text-slate-400 font-medium whitespace-nowrap pointer-events-none">
            Bharathi Vidya Bhavan Hr. Sec. School (Surrounding Context)
          </div>
        </Html>
      </group>

      {/* Campus Boundary Fence Lines / Outlines */}
      <mesh position={[10, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[270, 360]} />
        <meshBasicMaterial color="#1e293b" wireframe transparent opacity={0.12} />
      </mesh>
    </group>
  );
};
