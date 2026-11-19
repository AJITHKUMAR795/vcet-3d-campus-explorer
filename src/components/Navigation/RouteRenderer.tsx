'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { NavigationRoute } from '@/types/campus';

interface RouteRendererProps {
  route: NavigationRoute | null;
}

export const RouteRenderer: React.FC<RouteRendererProps> = ({ route }) => {
  const lineMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Generate 3D curve from path nodes
  const { curve, points, startPoint, endPoint } = useMemo(() => {
    if (!route || route.pathNodes.length < 2) {
      return { curve: null, points: [], startPoint: null, endPoint: null };
    }

    const pts = route.pathNodes.map(
      (n) => new THREE.Vector3(n.localX, 0.4, n.localZ)
    );

    const crv = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1);
    return {
      curve: crv,
      points: pts,
      startPoint: pts[0],
      endPoint: pts[pts.length - 1],
    };
  }, [route]);

  // Pulsating glow animation
  useFrame(({ clock }) => {
    if (lineMatRef.current) {
      const t = clock.getElapsedTime();
      lineMatRef.current.emissiveIntensity = 0.7 + Math.sin(t * 4) * 0.3;
    }
  });

  if (!route || !curve || points.length < 2) return null;

  return (
    <group>
      {/* 3D Glowing Walking Path Ribbon */}
      <mesh>
        <tubeGeometry args={[curve, 64, 0.6, 8, false]} />
        <meshStandardMaterial
          ref={lineMatRef}
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.8}
          roughness={0.2}
          metalness={0.5}
        />
      </mesh>

      {/* Waypoint Waymarkers */}
      {points.map((pt, i) => (
        <mesh key={`pt-${i}`} position={[pt.x, 0.4, pt.z]}>
          <cylinderGeometry args={[0.5, 0.5, 0.15, 16]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      ))}

      {/* Start Pin (Marker A) */}
      {startPoint && (
        <group position={[startPoint.x, 2, startPoint.z]}>
          <mesh rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[1.2, 2.8, 16]} />
            <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.5} />
          </mesh>
          <Html position={[0, 2.5, 0]} center distanceFactor={80}>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-xl border border-emerald-400 whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              START: {route.pathNodes[0].name}
            </div>
          </Html>
        </group>
      )}

      {/* Destination Pin (Marker B) */}
      {endPoint && (
        <group position={[endPoint.x, 2, endPoint.z]}>
          <mesh rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[1.2, 2.8, 16]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.6} />
          </mesh>
          <Html position={[0, 2.5, 0]} center distanceFactor={80}>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold shadow-xl border border-rose-400 whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              DESTINATION: {route.pathNodes[route.pathNodes.length - 1].name}
            </div>
          </Html>
        </group>
      )}
    </group>
  );
};
