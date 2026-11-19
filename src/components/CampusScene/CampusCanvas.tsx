'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { CampusLighting } from '@/components/Lighting/CampusLighting';
import { GroundAndRoads } from './GroundAndRoads';
import { VegetationAndProps } from './VegetationAndProps';
import { SurroundingContext } from '@/components/Building/SurroundingContext';
import { BuildingMesh } from '@/components/Building/BuildingMesh';
import { RouteRenderer } from '@/components/Navigation/RouteRenderer';
import { CameraController } from '@/components/CameraControls/CameraController';
import { Building, NavigationRoute } from '@/types/campus';

interface CampusCanvasProps {
  buildings: Building[];
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  onSelectBuilding: (id: string) => void;
  onHoverBuilding: (id: string | null) => void;
  isNight: boolean;
  cameraTargetState: {
    position: [number, number, number];
    target: [number, number, number];
    duration?: number;
  } | null;
  activeRoute: NavigationRoute | null;
  isTouring: boolean;
}

export const CampusCanvas: React.FC<CampusCanvasProps> = ({
  buildings,
  selectedBuildingId,
  hoveredBuildingId,
  onSelectBuilding,
  onHoverBuilding,
  isNight,
  cameraTargetState,
  activeRoute,
  isTouring,
}) => {
  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        shadows
        camera={{
          position: [-20, 160, 220],
          fov: 45,
          near: 1,
          far: 2000,
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
        }}
      >
        <Suspense fallback={null}>
          {/* Lighting & Environment */}
          <CampusLighting isNight={isNight} />

          {/* Terrain & Roadways */}
          <GroundAndRoads />

          {/* Trees, Streetlights, Vehicles */}
          <VegetationAndProps isNight={isNight} />

          {/* Simplified Surrounding Institutions (VCW, VET, BVB) */}
          <SurroundingContext />

          {/* Campus Buildings */}
          {buildings.map((b) => (
            <BuildingMesh
              key={b.id}
              building={b}
              isSelected={b.id === selectedBuildingId}
              isHovered={b.id === hoveredBuildingId}
              onSelect={onSelectBuilding}
              onHover={onHoverBuilding}
              isNight={isNight}
            />
          ))}

          {/* Active Navigation Route */}
          <RouteRenderer route={activeRoute} />

          {/* Camera Smooth Lerping & Controls */}
          <CameraController
            cameraTargetState={cameraTargetState}
            isTouring={isTouring}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};
