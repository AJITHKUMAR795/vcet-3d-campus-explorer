'use client';

import React from 'react';
import { Html } from '@react-three/drei';

export const SurroundingContext: React.FC = () => {
  return (
    <group>
      {/* 1. VET Institute of Arts & Science (West of VCET Main Block with barrel roofs & athletics field) */}
      <group position={[-125, 0, -30]}>
        <mesh position={[0, 6, 0]} castShadow receiveShadow>
          <boxGeometry args={[75, 12, 35]} />
          <meshStandardMaterial color="#64748b" transparent opacity={0.35} roughness={0.9} />
        </mesh>
        {/* Barrel / Curved Roofs as shown in satellite & drone video */}
        {[-20, 20].map((bx, i) => (
          <mesh key={`vet-roof-${i}`} position={[bx, 13, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[9, 9, 35, 16, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#94a3b8" transparent opacity={0.4} />
          </mesh>
        ))}
        <Html position={[0, 18, 0]} center distanceFactor={110}>
          <div className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-[10px] text-slate-300 font-medium whitespace-nowrap pointer-events-none">
            VET Institute of Arts and Science (Neighbor Context)
          </div>
        </Html>
      </group>

      {/* 2. Vellalar College For Women (East Neighbor with elongated academic blocks) */}
      <group position={[130, 0, -50]}>
        <mesh position={[0, 7, 0]} castShadow receiveShadow>
          <boxGeometry args={[65, 14, 130]} />
          <meshStandardMaterial color="#475569" transparent opacity={0.3} roughness={0.9} />
        </mesh>
        <Html position={[0, 20, 0]} center distanceFactor={115}>
          <div className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-[10px] text-slate-400 font-medium whitespace-nowrap pointer-events-none">
            Vellalar College For Women (Neighbor Context)
          </div>
        </Html>
      </group>

      {/* 3. Bharathi Vidya Bhavan Hr. Mat. School (North-East Neighbor) */}
      <group position={[60, 0, -180]}>
        <mesh position={[0, 6, 0]} castShadow receiveShadow>
          <boxGeometry args={[85, 12, 55]} />
          <meshStandardMaterial color="#475569" transparent opacity={0.3} roughness={0.9} />
        </mesh>
        <Html position={[0, 16, 0]} center distanceFactor={115}>
          <div className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-[10px] text-slate-400 font-medium whitespace-nowrap pointer-events-none">
            Bharathi Vidya Bhavan Hr. Mat. School (Neighbor Context)
          </div>
        </Html>
      </group>
    </group>
  );
};
