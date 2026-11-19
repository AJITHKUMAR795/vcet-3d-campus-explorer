'use client';

import React from 'react';
import { Sky } from '@react-three/drei';

interface CampusLightingProps {
  isNight: boolean;
}

export const CampusLighting: React.FC<CampusLightingProps> = ({ isNight }) => {
  return (
    <>
      {/* Dynamic Sky */}
      <Sky
        distance={450000}
        sunPosition={isNight ? [0, -10, -50] : [80, 100, 60]}
        inclination={isNight ? 0.95 : 0.49}
        azimuth={isNight ? 0.25 : 0.25}
        turbidity={isNight ? 10 : 3}
        rayleigh={isNight ? 0.2 : 0.7}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />

      {/* Atmospheric Fog */}
      <fog
        attach="fog"
        args={[isNight ? '#0b132b' : '#cce5ff', 80, 520]}
      />

      {/* Ambient Light */}
      <ambientLight
        intensity={isNight ? 0.22 : 0.65}
        color={isNight ? '#3b82f6' : '#ffffff'}
      />

      {/* Main Directional Sun / Moonlight */}
      <directionalLight
        position={isNight ? [40, 70, 40] : [80, 110, 60]}
        intensity={isNight ? 0.35 : 1.4}
        color={isNight ? '#93c5fd' : '#fffbeb'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={400}
        shadow-camera-left={-160}
        shadow-camera-right={160}
        shadow-camera-top={180}
        shadow-camera-bottom={-180}
        shadow-bias={-0.0005}
      />

      {/* Secondary Fill Hemisphere Light */}
      <hemisphereLight
        args={[
          isNight ? '#1e293b' : '#e0f2fe',
          isNight ? '#020617' : '#14532d',
          isNight ? 0.25 : 0.5,
        ]}
      />
    </>
  );
};
