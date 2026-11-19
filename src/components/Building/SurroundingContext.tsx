'use client';

import React from 'react';
import { Html } from '@react-three/drei';

export const SurroundingContext: React.FC = () => {
  return (
    <group>
      {/* 1. VET Arts & Science (Immediately behind VCET Main Block with twin barrel roofs) */}
      <group position={[-10, 0, -68]}>
        <mesh position={[0, 6, 0]} castShadow receiveShadow>
          <boxGeometry args={[65, 12, 28]} />
          <meshStandardMaterial color="#64748b" transparent opacity={0.4} roughness={0.9} />
        </mesh>
        {/* Barrel / Curved Roofs as shown in drone video */}
        {[-16, 16].map((bx, i) => (
          <mesh key={`vet-roof-${i}`} position={[bx, 13, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[8, 8, 28, 16, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#94a3b8" transparent opacity={0.45} />
          </mesh>
        ))}
        <Html position={[0, 18, 0]} center distanceFactor={100}>
          <div className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-[10px] text-slate-300 font-medium whitespace-nowrap pointer-events-none">
            VET Institute of Arts and Science (Surrounding Context)
          </div>
        </Html>
      </group>

      {/* 2. Vellalar College For Women (East Neighbor) */}
      <group position={[185, 0, -20]}>
        <mesh position={[0, 7, 0]} castShadow receiveShadow>
          <boxGeometry args={[75, 14, 120]} />
          <meshStandardMaterial color="#475569" transparent opacity={0.3} roughness={0.9} />
        </mesh>
        <Html position={[0, 18, 0]} center distanceFactor={110}>
          <div className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-[10px] text-slate-400 font-medium whitespace-nowrap pointer-events-none">
            Vellalar College For Women (Surrounding Context)
          </div>
        </Html>
      </group>

      {/* 3. Bharathi Vidya Bhavan School (Far North) */}
      <group position={[30, 0, -210]}>
        <mesh position={[0, 5, 0]} castShadow receiveShadow>
          <boxGeometry args={[80, 10, 50]} />
          <meshStandardMaterial color="#475569" transparent opacity={0.3} roughness={0.9} />
        </mesh>
        <Html position={[0, 14, 0]} center distanceFactor={110}>
          <div className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-[10px] text-slate-400 font-medium whitespace-nowrap pointer-events-none">
            Bharathi Vidya Bhavan Hr. Sec. School (Surrounding Context)
          </div>
        </Html>
      </group>
    </group>
  );
};
