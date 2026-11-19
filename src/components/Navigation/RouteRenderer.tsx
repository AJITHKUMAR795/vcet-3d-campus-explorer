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
  const pulseRingRef = useRef<THREE.MeshBasicMaterial>(null);

  // Generate 3D curve from path nodes with tight tension to hug pedestrian paths
  const { curve, points, startPoint, endPoint } = useMemo(() => {
    if (!route || route.pathNodes.length < 2) {
      return { curve: null, points: [], startPoint: null, endPoint: null };
    }

    const pts = route.pathNodes.map(
      (n) => new THREE.Vector3(n.localX, 0.45, n.localZ)
    );

    // Centripetal Catmull-Rom with zero tension to avoid swinging wide past road corners
    const crv = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.0);
    return {
      curve: crv,
      points: pts,
      startPoint: pts[0],
      endPoint: pts[pts.length - 1],
    };
  }, [route]);

  // Pulsating glow animations
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (lineMatRef.current) {
      lineMatRef.current.emissiveIntensity = 0.8 + Math.sin(t * 4) * 0.35;
    }
    if (pulseRingRef.current) {
      pulseRingRef.current.opacity = 0.4 + Math.sin(t * 3) * 0.3;
    }
  });

  if (!route || !curve || points.length < 2) return null;

  return (
    <group>
      {/* 3D Glowing Walking Path Ribbon */}
      <mesh receiveShadow>
        <tubeGeometry args={[curve, Math.max(points.length * 16, 64), 0.5, 8, false]} />
        <meshStandardMaterial
          ref={lineMatRef}
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.9}
          roughness={0.2}
          metalness={0.4}
        />
      </mesh>

      {/* Flat Ground Pathway Underlay (Dark contrast backing on roads) */}
      <mesh position={[0, -0.05, 0]}>
        <tubeGeometry args={[curve, Math.max(points.length * 16, 64), 0.7, 6, false]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.6} />
      </mesh>

      {/* Intermediate Waypoint Markers */}
      {points.slice(1, -1).map((pt, i) => (
        <group key={`waypoint-${i}`} position={[pt.x, 0.45, pt.z]}>
          <mesh>
            <cylinderGeometry args={[0.45, 0.45, 0.12, 16]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {/* Start Pin & Beacon (Marker A - Emerald Green) */}
      {startPoint && (
        <group position={[startPoint.x, 0, startPoint.z]}>
          {/* Ground Beacon Rings */}
          <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.5, 2.2, 32]} />
            <meshBasicMaterial ref={pulseRingRef} color="#10b981" transparent opacity={0.6} />
          </mesh>
          <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.2, 32]} />
            <meshBasicMaterial color="#059669" transparent opacity={0.4} />
          </mesh>

          {/* 3D Map Pin */}
          <group position={[0, 3.2, 0]}>
            <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]} castShadow>
              <coneGeometry args={[1.2, 2.6, 16]} />
              <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[0, 1.4, 0]} castShadow>
              <sphereGeometry args={[1.1, 16, 16]} />
              <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.5} />
            </mesh>
            <mesh position={[0, 1.4, 0]}>
              <sphereGeometry args={[0.5, 16, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Start Tag Label */}
          <Html position={[0, 6.2, 0]} center distanceFactor={85}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-black shadow-2xl border-2 border-emerald-300 whitespace-nowrap pointer-events-none">
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              <span>START: {route.pathNodes[0].name}</span>
            </div>
          </Html>
        </group>
      )}

      {/* Destination Pin & Beacon (Marker B - Crimson Rose) */}
      {endPoint && (
        <group position={[endPoint.x, 0, endPoint.z]}>
          {/* Ground Beacon Rings */}
          <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.5, 2.2, 32]} />
            <meshBasicMaterial color="#f43f5e" transparent opacity={0.6} />
          </mesh>
          <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.2, 32]} />
            <meshBasicMaterial color="#e11d48" transparent opacity={0.4} />
          </mesh>

          {/* 3D Map Pin */}
          <group position={[0, 3.2, 0]}>
            <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]} castShadow>
              <coneGeometry args={[1.2, 2.6, 16]} />
              <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.7} />
            </mesh>
            <mesh position={[0, 1.4, 0]} castShadow>
              <sphereGeometry args={[1.1, 16, 16]} />
              <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[0, 1.4, 0]}>
              <sphereGeometry args={[0.5, 16, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Destination Tag Label */}
          <Html position={[0, 6.2, 0]} center distanceFactor={85}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-600 text-white text-xs font-black shadow-2xl border-2 border-rose-300 whitespace-nowrap pointer-events-none">
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              <span>DESTINATION: {route.pathNodes[route.pathNodes.length - 1].name}</span>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
};
