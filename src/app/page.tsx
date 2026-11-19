'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/UI/Navbar';
import { BuildingDrawer } from '@/components/BuildingInfo/BuildingDrawer';
import { NavigationModal } from '@/components/Navigation/NavigationModal';
import { TourOverlay } from '@/components/OrientationTour/TourOverlay';
import { FloatingControls } from '@/components/UI/FloatingControls';
import { AboutModal } from '@/components/UI/AboutModal';
import { LayoutEditorDrawer } from '@/components/UI/LayoutEditorDrawer';
import { TimeController } from '@/components/UI/TimeController';
import { Building, NavigationRoute, RoadSegment, TreeItem } from '@/types/campus';
import buildingsData from '@/data/buildings.json';
import roadsData from '@/data/roads.json';
import treesData from '@/data/trees.json';
import campusData from '@/data/campus.json';
import tourData from '@/data/tour.json';
import {
  getCurrentErodeTimeDecimal,
  calculateSolarState,
  SolarState,
} from '@/utils/solarTime';

// Dynamically import Canvas to disable SSR for WebGL
const CampusCanvas = dynamic(
  () =>
    import('@/components/CampusScene/CampusCanvas').then((mod) => mod.CampusCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-200">
        <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4" />
        <div className="text-base font-bold text-white tracking-wide">
          Loading VCET 3D Campus Digital Twin...
        </div>
        <div className="text-xs text-slate-400 mt-1">
          Initializing Erode Solar Lighting & Verified Campus Environment
        </div>
      </div>
    ),
  }
);

export default function Home() {
  // Dynamic campus data (editable in Studio Move Mode)
  const [buildings, setBuildings] = useState<Building[]>(buildingsData as Building[]);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);

  const [roads, setRoads] = useState<RoadSegment[]>(roadsData as RoadSegment[]);
  const [selectedRoadId, setSelectedRoadId] = useState<string | null>(null);

  const [trees, setTrees] = useState<TreeItem[]>(treesData as TreeItem[]);
  const [selectedTreeId, setSelectedTreeId] = useState<string | null>(null);

  // Studio Move Mode State
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);

  // Erode Solar & Day/Night State
  const [isSyncWithErode, setIsSyncWithErode] = useState<boolean>(true);
  const [currentTimeDecimal, setCurrentTimeDecimal] = useState<number>(() =>
    getCurrentErodeTimeDecimal()
  );

  // Sync clock with live Erode wall-clock time every 10 seconds if enabled
  useEffect(() => {
    if (!isSyncWithErode) return;
    const updateErodeTime = () => {
      setCurrentTimeDecimal(getCurrentErodeTimeDecimal());
    };
    updateErodeTime();
    const interval = setInterval(updateErodeTime, 10000);
    return () => clearInterval(interval);
  }, [isSyncWithErode]);

  const solarState: SolarState = useMemo(() => {
    return calculateSolarState(currentTimeDecimal);
  }, [currentTimeDecimal]);

  // UI Modal States
  const [isTimeOpen, setIsTimeOpen] = useState<boolean>(false);
  const [isTouring, setIsTouring] = useState<boolean>(false);
  const [currentTourStopIndex, setCurrentTourStopIndex] = useState<number>(0);
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [navigationDestId, setNavigationDestId] = useState<string | null>(null);
  const [activeRoute, setActiveRoute] = useState<NavigationRoute | null>(null);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);

  // Camera Target Animation State
  const [cameraTargetState, setCameraTargetState] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    duration?: number;
  } | null>(null);

  // Selected building record
  const selectedBuilding = useMemo(() => {
    return buildings.find((b) => b.id === selectedBuildingId) || null;
  }, [buildings, selectedBuildingId]);

  // Handle building selection
  const handleSelectBuilding = useCallback(
    (id: string) => {
      setSelectedBuildingId(id);
      const b = buildings.find((item) => item.id === id);
      if (b) {
        const camY = Math.max(b.dimensions.height + 25, 30);
        const camZ = b.position[2] + Math.max(b.dimensions.outerLength / 2 + 45, 55);
        const camX = b.position[0] + 15;

        setCameraTargetState({
          position: [camX, camY, camZ],
          target: [b.position[0], b.dimensions.height * 0.4, b.position[2]],
          duration: 1.6,
        });
      }
    },
    [buildings]
  );

  // Layout Studio Callbacks for Moving & Adjusting Buildings
  const handleUpdateBuilding = useCallback((updatedBuilding: Building) => {
    setBuildings((prev) =>
      prev.map((b) => (b.id === updatedBuilding.id ? updatedBuilding : b))
    );
  }, []);

  const handleSaveLayout = useCallback(async () => {
    const res = await fetch('/api/save-layout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildings),
    });
    if (!res.ok) {
      throw new Error('Failed to save layout to server');
    }
  }, [buildings]);

  const handleResetLayout = useCallback(() => {
    if (confirm('Reset all building positions to initial defaults?')) {
      setBuildings(buildingsData as Building[]);
    }
  }, []);

  // Road callbacks
  const handleUpdateRoad = useCallback((updatedRoad: RoadSegment) => {
    setRoads((prev) =>
      prev.map((r) => (r.id === updatedRoad.id ? updatedRoad : r))
    );
  }, []);

  const handleSaveRoads = useCallback(async () => {
    const res = await fetch('/api/save-roads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(roads),
    });
    if (!res.ok) {
      throw new Error('Failed to save road allocations to server');
    }
  }, [roads]);

  const handleResetRoads = useCallback(() => {
    if (confirm('Reset road allocations to initial defaults?')) {
      setRoads(roadsData as RoadSegment[]);
    }
  }, []);

  // Tree callbacks
  const handleUpdateTree = useCallback((updatedTree: TreeItem) => {
    setTrees((prev) =>
      prev.map((t) => (t.id === updatedTree.id ? updatedTree : t))
    );
  }, []);

  const handleAddTree = useCallback(() => {
    const newId = `tree-${Date.now().toString().slice(-5)}`;
    const newTree: TreeItem = {
      id: newId,
      name: `Tree ${trees.length + 1}`,
      position: [0, 0, 20],
      scale: 1.2,
      type: 'canopy',
    };
    setTrees((prev) => [...prev, newTree]);
    setSelectedTreeId(newId);
  }, [trees.length]);

  const handleDeleteTree = useCallback((id: string) => {
    setTrees((prev) => prev.filter((t) => t.id !== id));
    setSelectedTreeId(null);
  }, []);

  const handleSaveTrees = useCallback(async () => {
    const res = await fetch('/api/save-trees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trees),
    });
    if (!res.ok) {
      throw new Error('Failed to save trees to server');
    }
  }, [trees]);

  const handleResetTrees = useCallback(() => {
    if (confirm('Reset trees to initial layout defaults?')) {
      setTrees(treesData as TreeItem[]);
    }
  }, []);

  const handleOpenEditor = useCallback((targetBuildingId?: string) => {
    setIsEditorOpen(true);
    if (targetBuildingId) {
      setSelectedBuildingId(targetBuildingId);
    } else if (!selectedBuildingId) {
      setSelectedBuildingId('vcet-student-lounge');
    }
  }, [selectedBuildingId]);

  // Time Scrubbing Callback
  const handleTimeChange = useCallback((newDecimalHour: number) => {
    setIsSyncWithErode(false); // Switch to manual control when scrubbing
    setCurrentTimeDecimal(newDecimalHour);
  }, []);

  // Return to Real-Time Sunlight View (Live Erode IST)
  const handleResetToRealTimeSunlight = useCallback(() => {
    setIsSyncWithErode(true);
    setCurrentTimeDecimal(getCurrentErodeTimeDecimal());
  }, []);

  // Camera Presets
  const handleSetCameraPreset = useCallback(
    (preset: 'aerialDefault' | 'topDown' | 'entranceView' | 'groundLevel') => {
      const presets = campusData.cameraPresets as any;
      if (presets[preset]) {
        setCameraTargetState({
          position: presets[preset].position as [number, number, number],
          target: presets[preset].target as [number, number, number],
          duration: 1.8,
        });
      }
    },
    []
  );

  const handleResetCamera = useCallback(() => {
    handleSetCameraPreset('aerialDefault');
    setSelectedBuildingId(null);
  }, [handleSetCameraPreset]);

  // Navigation handlers
  const handleOpenNavigation = useCallback((destinationId?: string) => {
    setIsNavigating(true);
    if (destinationId) {
      setNavigationDestId(destinationId);
    }
  }, []);

  const handleFocusRoute = useCallback((route: NavigationRoute) => {
    if (route.pathNodes.length > 0) {
      let minX = Infinity,
        maxX = -Infinity,
        minZ = Infinity,
        maxZ = -Infinity;
      for (const node of route.pathNodes) {
        if (node.localX < minX) minX = node.localX;
        if (node.localX > maxX) maxX = node.localX;
        if (node.localZ < minZ) minZ = node.localZ;
        if (node.localZ > maxZ) maxZ = node.localZ;
      }
      const centerX = (minX + maxX) / 2;
      const centerZ = (minZ + maxZ) / 2;
      const span = Math.max(maxX - minX, maxZ - minZ, 60);

      setCameraTargetState({
        position: [centerX, span * 1.3, centerZ + span * 0.9],
        target: [centerX, 0, centerZ],
        duration: 2.0,
      });
    }
  }, []);

  // Tour handlers
  const handleStartTour = useCallback(() => {
    setIsTouring(true);
    setCurrentTourStopIndex(0);
    const firstStop = tourData[0];
    if (firstStop) {
      setSelectedBuildingId(firstStop.buildingId);
      setCameraTargetState({
        position: firstStop.cameraPosition as [number, number, number],
        target: firstStop.cameraTarget as [number, number, number],
        duration: 2.2,
      });
    }
  }, []);

  const handleNextTourStop = useCallback(() => {
    if (currentTourStopIndex < tourData.length - 1) {
      const nextIdx = currentTourStopIndex + 1;
      setCurrentTourStopIndex(nextIdx);
      const stop = tourData[nextIdx];
      setSelectedBuildingId(stop.buildingId);
      setCameraTargetState({
        position: stop.cameraPosition as [number, number, number],
        target: stop.cameraTarget as [number, number, number],
        duration: 2.2,
      });
    }
  }, [currentTourStopIndex]);

  const handlePrevTourStop = useCallback(() => {
    if (currentTourStopIndex > 0) {
      const prevIdx = currentTourStopIndex - 1;
      setCurrentTourStopIndex(prevIdx);
      const stop = tourData[prevIdx];
      setSelectedBuildingId(stop.buildingId);
      setCameraTargetState({
        position: stop.cameraPosition as [number, number, number],
        target: stop.cameraTarget as [number, number, number],
        duration: 2.2,
      });
    }
  }, [currentTourStopIndex]);

  const handleSelectTourStop = useCallback((index: number) => {
    setCurrentTourStopIndex(index);
    const stop = tourData[index];
    setSelectedBuildingId(stop.buildingId);
    setCameraTargetState({
      position: stop.cameraPosition as [number, number, number],
      target: stop.cameraTarget as [number, number, number],
      duration: 2.2,
    });
  }, []);

  const handleExitTour = useCallback(() => {
    setIsTouring(false);
    handleResetCamera();
  }, [handleResetCamera]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans">
      {/* 3D Canvas Viewport */}
      <CampusCanvas
        buildings={buildings}
        selectedBuildingId={selectedBuildingId}
        hoveredBuildingId={hoveredBuildingId}
        onSelectBuilding={handleSelectBuilding}
        onHoverBuilding={setHoveredBuildingId}
        roads={roads}
        trees={trees}
        solarState={solarState}
        cameraTargetState={cameraTargetState}
        activeRoute={activeRoute}
        isTouring={isTouring}
        isEditorOpen={isEditorOpen}
      />

      {/* Top Navigation Bar */}
      <Navbar
        buildings={buildings}
        solarState={solarState}
        isSyncWithErode={isSyncWithErode}
        onSelectBuilding={handleSelectBuilding}
        onOpenNavigation={handleOpenNavigation}
        onStartTour={handleStartTour}
        onOpenAbout={() => setIsAboutOpen(true)}
        onToggleTime={() => setIsTimeOpen((prev) => !prev)}
        onResetToRealTimeSunlight={handleResetToRealTimeSunlight}
        onToggleEditor={() => setIsEditorOpen((prev) => !prev)}
        isEditorOpen={isEditorOpen}
      />

      {/* Building Information Drawer (shown when NOT in Move Studio) */}
      {!isEditorOpen && (
        <BuildingDrawer
          building={selectedBuilding}
          onClose={() => setSelectedBuildingId(null)}
          onStartNavigation={(destId) => {
            handleOpenNavigation(destId);
          }}
          onSelectNearby={handleSelectBuilding}
          onOpenEditor={handleOpenEditor}
        />
      )}

      {/* Campus Layout Studio (Arrange & Move Blocks, Student Lounge, etc.) */}
      {isEditorOpen && (
        <LayoutEditorDrawer
          buildings={buildings}
          selectedBuildingId={selectedBuildingId || 'vcet-student-lounge'}
          onSelectBuilding={handleSelectBuilding}
          onUpdateBuilding={handleUpdateBuilding}
          onSaveLayout={handleSaveLayout}
          onResetLayout={handleResetLayout}
          roads={roads}
          selectedRoadId={selectedRoadId}
          onSelectRoad={setSelectedRoadId}
          onUpdateRoad={handleUpdateRoad}
          onSaveRoads={handleSaveRoads}
          onResetRoads={handleResetRoads}
          trees={trees}
          selectedTreeId={selectedTreeId}
          onSelectTree={setSelectedTreeId}
          onUpdateTree={handleUpdateTree}
          onAddTree={handleAddTree}
          onDeleteTree={handleDeleteTree}
          onSaveTrees={handleSaveTrees}
          onResetTrees={handleResetTrees}
          onClose={() => setIsEditorOpen(false)}
          onSetTopDownView={() => handleSetCameraPreset('topDown')}
        />
      )}

      {/* Erode Solar & Sunlight Controller */}
      <TimeController
        solarState={solarState}
        isSyncWithErode={isSyncWithErode}
        onToggleSync={() => setIsSyncWithErode((prev) => !prev)}
        onResetToRealTimeSunlight={handleResetToRealTimeSunlight}
        onTimeChange={handleTimeChange}
        isOpen={isTimeOpen}
        onClose={() => setIsTimeOpen(false)}
      />

      {/* Walking Navigation Modal */}
      {isNavigating && (
        <NavigationModal
          buildings={buildings}
          initialDestinationId={navigationDestId || selectedBuildingId}
          onClose={() => {
            setIsNavigating(false);
            setActiveRoute(null);
          }}
          onRouteCalculated={setActiveRoute}
          onFocusRoute={handleFocusRoute}
        />
      )}

      {/* Virtual Campus Orientation Tour Overlay */}
      {isTouring && (
        <TourOverlay
          currentStopIndex={currentTourStopIndex}
          onNext={handleNextTourStop}
          onPrev={handlePrevTourStop}
          onExit={handleExitTour}
          onSelectStop={handleSelectTourStop}
        />
      )}

      {/* Floating Controls */}
      <FloatingControls
        solarState={solarState}
        isSyncWithErode={isSyncWithErode}
        onToggleTime={() => setIsTimeOpen((prev) => !prev)}
        onResetToRealTimeSunlight={handleResetToRealTimeSunlight}
        onResetCamera={handleResetCamera}
        onSetCameraPreset={handleSetCameraPreset}
        onStartTour={handleStartTour}
        onToggleNavigation={() => setIsNavigating((prev) => !prev)}
        onToggleEditor={() => setIsEditorOpen((prev) => !prev)}
        onOpenAbout={() => setIsAboutOpen(true)}
        isTouring={isTouring}
        isEditorOpen={isEditorOpen}
      />

      {/* Institutional About / Attribution Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </main>
  );
}
