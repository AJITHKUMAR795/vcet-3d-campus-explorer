'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { CampusLighting } from '@/components/Lighting/CampusLighting';
import { GroundAndRoads } from './GroundAndRoads';
import { VegetationAndProps } from './VegetationAndProps';
import { SurroundingContext } from '@/components/Building/SurroundingContext';
import { BuildingMesh } from '@/components/Building/BuildingMesh';
import { RouteRenderer } from '@/components/Navigation/RouteRenderer';
import { CameraController } from '@/components/CameraControls/CameraController';
import { Building, NavigationRoute, RoadSegment } from '@/types/campus';
import { SolarState } from '@/utils/solarTime';

interface CampusCanvasProps {
  buildings: Building[];
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  onSelectBuilding: (id: string) => void;
  onHoverBuilding: (id: string | null) => void;
  roads: RoadSegment[];
  selectedRoadId: string | null;
  onSelectRoad: (id: string) => void;
  solarState: SolarState;
  cameraTargetState: {
    position: [number, number, number];
    target: [number, number, number];
    duration?: number;
  } | null;
  activeRoute: NavigationRoute | null;
  isTouring: boolean;
  isEditorOpen: boolean;
}

export const CampusCanvas: React.FC<CampusCanvasProps> = ({
  buildings,
  selectedBuildingId,
  hoveredBuildingId,
  onSelectBuilding,
  onHoverBuilding,
  roads,
  selectedRoadId,
  onSelectRoad,
  solarState,
  cameraTargetState,
  activeRoute,
  isTouring,
  isEditorOpen,
}) => {
  const activeSelectedBuilding =
    buildings.find((b) => b.id === selectedBuildingId) || null;

  const activeSelectedRoad =
    roads.find((r) => r.id === selectedRoadId) || null;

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

          {/* Studio Grid Helper when in Arrange Mode */}
          {isEditorOpen && (
            <gridHelper
              args={[400, 40, '#f59e0b', '#334155']}
              position={[0, 0.08, 0]}
            />
          )}

          {/* Terrain & Dynamic Roadways */}
          <GroundAndRoads
            roads={roads}
            selectedRoadId={selectedRoadId}
            onSelectRoad={onSelectRoad}
            isEditorOpen={isEditorOpen}
          />

          {/* Trees & Streetlights */}
          <VegetationAndProps isNight={solarState.isNight} />

          {/* Simplified Surrounding Institutions (VCW, BVB) */}
          <SurroundingContext />

          {/* Campus Buildings (including movable VET Arts & Science and Parking) */}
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

          {/* Selected Building 3D Indicator Tag in Editor Mode */}
          {isEditorOpen && activeSelectedBuilding && (
            <group
              position={[
                activeSelectedBuilding.position[0],
                activeSelectedBuilding.dimensions.height + 6,
                activeSelectedBuilding.position[2],
              ]}
            >
              <Html center distanceFactor={140}>
                <div className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs shadow-2xl flex items-center gap-1.5 whitespace-nowrap border-2 border-white pointer-events-none">
                  <span>{activeSelectedBuilding.name}</span>
                  <span className="font-mono text-[10px] bg-slate-950 text-amber-300 px-1.5 py-0.5 rounded font-bold">
                    X: {activeSelectedBuilding.position[0]}m | Z:{' '}
                    {activeSelectedBuilding.position[2]}m
                  </span>
                </div>
              </Html>
            </group>
          )}

          {/* Selected Road 3D Indicator Tag in Editor Mode */}
          {isEditorOpen && activeSelectedRoad && (
            <group
              position={[
                activeSelectedRoad.position[0],
                activeSelectedRoad.position[1] + 3.5,
                activeSelectedRoad.position[2],
              ]}
            >
              <Html center distanceFactor={140}>
                <div className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-black text-xs shadow-2xl flex items-center gap-1.5 whitespace-nowrap border-2 border-white pointer-events-none">
                  <span>{activeSelectedRoad.name}</span>
                  <span className="font-mono text-[10px] bg-slate-950 text-blue-300 px-1.5 py-0.5 rounded font-bold">
                    X: {activeSelectedRoad.position[0]}m | Z:{' '}
                    {activeSelectedRoad.position[2]}m | W: {activeSelectedRoad.width}m
                  </span>
                </div>
              </Html>
            </group>
          )}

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
