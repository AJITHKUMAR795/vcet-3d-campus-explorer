'use client';

import React, { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { CampusLighting } from '@/components/Lighting/CampusLighting';
import { GroundAndRoads } from './GroundAndRoads';
import { VegetationAndProps } from './VegetationAndProps';
import { SurroundingContext } from '@/components/Building/SurroundingContext';
import { BuildingMesh } from '@/components/Building/BuildingMesh';
import { RouteRenderer } from '@/components/Navigation/RouteRenderer';
import { CameraController } from '@/components/CameraControls/CameraController';
import { ExploreController } from '@/explore/ExploreController';
import {
  AppViewMode,
  ExplorePhase,
  ExploreSettings,
  ExploreTelemetry,
  TouchInputState,
  WaypointTarget,
} from '@/explore/types';
import { Building, NavigationRoute, RoadSegment, TreeItem } from '@/types/campus';
import { SolarState } from '@/utils/solarTime';

interface CampusCanvasProps {
  viewMode: AppViewMode;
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
  // Explore mode props
  explorePhase: ExplorePhase;
  exploreSettings: ExploreSettings;
  exploreWaypoint: WaypointTarget | null;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  resetExploreSignal: number;
  interactExploreSignal: number;
  onExploreTelemetry: (t: ExploreTelemetry) => void;
  onExplorePause: () => void;
  onClearWaypoint: () => void;
}

export const CampusCanvas: React.FC<CampusCanvasProps> = ({
  viewMode,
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
  explorePhase,
  exploreSettings,
  exploreWaypoint,
  touchInputRef,
  resetExploreSignal,
  interactExploreSignal,
  onExploreTelemetry,
  onExplorePause,
  onClearWaypoint,
}) => {
  const campusWorldRef = useRef<THREE.Group>(null);
  const isExplore = viewMode === 'explore';

  return (
    <div className={`w-full h-full relative select-none ${isExplore ? 'touch-none' : ''}`}>
      <Canvas
        shadows={isExplore ? exploreSettings.shadows : true}
        camera={{
          position: [-20, 160, 220],
          fov: isExplore ? 58 : 45,
          near: 0.4,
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

          {/* Static Campus World Geometry (Shared between Aerial View & Explore Mode Collider) */}
          <group ref={campusWorldRef} name="campus-static-world">
            {/* Terrain, Roadways, and Crosswalks */}
            <GroundAndRoads roads={roads} />

            {/* Campus Trees & Streetlights */}
            <VegetationAndProps
              isNight={solarState.isNight}
              trees={trees}
            />

            {/* Simplified Surrounding Institutions (VCW, BVB) */}
            <SurroundingContext showLabels={!isExplore} />

            {/* Campus Buildings */}
            {buildings.map((b) => (
              <BuildingMesh
                key={b.id}
                building={b}
                isSelected={!isExplore && b.id === selectedBuildingId}
                isHovered={!isExplore && b.id === hoveredBuildingId}
                onSelect={onSelectBuilding}
                onHover={onHoverBuilding}
                isNight={solarState.isNight}
                interactive={!isExplore}
                showLabel={!isExplore}
              />
            ))}
          </group>

          {/* Active Navigation Route (Aerial Mode) */}
          {!isExplore && <RouteRenderer route={activeRoute} />}

          {/* Camera Smooth Lerping (Aerial) OR Shibuya-Style Open-World Explore Mode */}
          {!isExplore ? (
            <CameraController
              cameraTargetState={cameraTargetState}
              isTouring={isTouring}
            />
          ) : (
            <ExploreController
              campusWorldRef={campusWorldRef}
              buildings={buildings}
              phase={explorePhase}
              settings={exploreSettings}
              isNight={solarState.isNight}
              waypoint={exploreWaypoint}
              touchInputRef={touchInputRef}
              resetSignal={resetExploreSignal}
              interactSignal={interactExploreSignal}
              onTelemetry={onExploreTelemetry}
              onInspectBuilding={onSelectBuilding}
              onPauseRequest={onExplorePause}
              onClearWaypoint={onClearWaypoint}
            />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};
