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
import { Building, NavigationRoute, RoadSegment, TreeItem } from '@/types/campus';
import { SolarState } from '@/utils/solarTime';

interface CampusCanvasProps {
  buildings: Building[];
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  onSelectBuilding: (id: string) => void;
  onHoverBuilding: (id: string | null) => void;
  roads: RoadSegment[];
  trees: TreeItem[];
  solarState: SolarState;
  cameraTargetState: {
    position: [number, number, number];
    target: [number, number, number];
    duration?: number;
  } | null;
  activeRoute: NavigationRoute | null;
  isTouring: boolean;
  isEditorOpen?: boolean;
}

export const CampusCanvas: React.FC<CampusCanvasProps> = ({
  buildings,
  selectedBuildingId,
  hoveredBuildingId,
  onSelectBuilding,
  onHoverBuilding,
  roads,
  trees,
  solarState,
  cameraTargetState,
  activeRoute,
  isTouring,
  isEditorOpen = false,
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
          {/* Dynamic Solar Lighting calculated for Erode */}
          <CampusLighting solarState={solarState} />

          {/* Grid Helper when in Move/Arrange Mode */}
          {isEditorOpen && (
            <gridHelper
              args={[400, 40, '#f59e0b', '#334155']}
              position={[0, 0.08, 0]}
            />
          )}

          {/* Terrain, Roadways, and Crosswalks */}
          <GroundAndRoads roads={roads} />

          {/* Campus Trees & Streetlights */}
          <VegetationAndProps
            isNight={solarState.isNight}
            trees={trees}
          />

          {/* Simplified Surrounding Institutions (VCW, BVB) */}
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
              isNight={solarState.isNight}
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
