'use client';

import React, { useState } from 'react';
import {
  X,
  Move,
  RotateCw,
  Save,
  Download,
  Copy,
  Check,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Sliders,
  Maximize2,
  Compass,
  RefreshCw,
  Milestone,
  Building2,
  Trees,
  Plus,
  Trash2,
} from 'lucide-react';
import { Building, RoadSegment, TreeItem } from '@/types/campus';

interface LayoutEditorDrawerProps {
  buildings: Building[];
  selectedBuildingId: string | null;
  onSelectBuilding: (id: string) => void;
  onUpdateBuilding: (updatedBuilding: Building) => void;
  onSaveLayout: () => Promise<void>;
  onResetLayout: () => void;
  // Road props
  roads: RoadSegment[];
  selectedRoadId: string | null;
  onSelectRoad: (id: string) => void;
  onUpdateRoad: (updatedRoad: RoadSegment) => void;
  onSaveRoads: () => Promise<void>;
  onResetRoads: () => void;
  // Tree props
  trees: TreeItem[];
  selectedTreeId: string | null;
  onSelectTree: (id: string) => void;
  onUpdateTree: (updatedTree: TreeItem) => void;
  onAddTree: () => void;
  onDeleteTree: (id: string) => void;
  onSaveTrees: () => Promise<void>;
  onResetTrees: () => void;
  // Controls
  onClose: () => void;
  onSetTopDownView?: () => void;
}

export const LayoutEditorDrawer: React.FC<LayoutEditorDrawerProps> = ({
  buildings,
  selectedBuildingId,
  onSelectBuilding,
  onUpdateBuilding,
  onSaveLayout,
  onResetLayout,
  roads,
  selectedRoadId,
  onSelectRoad,
  onUpdateRoad,
  onSaveRoads,
  onResetRoads,
  trees,
  selectedTreeId,
  onSelectTree,
  onUpdateTree,
  onAddTree,
  onDeleteTree,
  onSaveTrees,
  onResetTrees,
  onClose,
  onSetTopDownView,
}) => {
  const [activeTab, setActiveTab] = useState<'buildings' | 'roads' | 'trees'>('buildings');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [nudgeStep, setNudgeStep] = useState<number>(2); // 1m, 2m, 5m, 10m

  // Active Building
  const activeBuilding =
    buildings.find((b) => b.id === selectedBuildingId) || buildings[0];

  // Active Road
  const activeRoad =
    roads.find((r) => r.id === selectedRoadId) || roads[0];

  // Active Tree
  const activeTree =
    trees.find((t) => t.id === selectedTreeId) || trees[0];

  // ---------------- Building Handlers ----------------
  const handleBuildingPositionChange = (axis: 'x' | 'z', value: number) => {
    if (!activeBuilding) return;
    const newPos: [number, number, number] = [
      axis === 'x' ? value : activeBuilding.position[0],
      activeBuilding.position[1],
      axis === 'z' ? value : activeBuilding.position[2],
    ];
    onUpdateBuilding({ ...activeBuilding, position: newPos });
  };

  const handleBuildingNudge = (dx: number, dz: number) => {
    if (!activeBuilding) return;
    const newPos: [number, number, number] = [
      Math.round((activeBuilding.position[0] + dx) * 10) / 10,
      activeBuilding.position[1],
      Math.round((activeBuilding.position[2] + dz) * 10) / 10,
    ];
    onUpdateBuilding({ ...activeBuilding, position: newPos });
  };

  const handleBuildingRotationChange = (deg: number) => {
    if (!activeBuilding) return;
    const rad = (deg * Math.PI) / 180;
    onUpdateBuilding({
      ...activeBuilding,
      rotation: [activeBuilding.rotation[0], rad, activeBuilding.rotation[2]],
    });
  };

  const handleBuildingRotateDelta = (deltaDeg: number) => {
    if (!activeBuilding) return;
    const currentDeg = Math.round((activeBuilding.rotation[1] * 180) / Math.PI);
    let newDeg = (currentDeg + deltaDeg) % 360;
    if (newDeg < 0) newDeg += 360;
    handleBuildingRotationChange(newDeg);
  };

  const handleBuildingDimensionChange = (
    dim: 'outerWidth' | 'outerLength' | 'height',
    val: number
  ) => {
    if (!activeBuilding) return;
    onUpdateBuilding({
      ...activeBuilding,
      dimensions: {
        ...activeBuilding.dimensions,
        [dim]: Math.max(1, val),
      },
    });
  };

  // ---------------- Road Handlers ----------------
  const handleRoadPositionChange = (axis: 'x' | 'z', value: number) => {
    if (!activeRoad) return;
    const newPos: [number, number, number] = [
      axis === 'x' ? value : activeRoad.position[0],
      activeRoad.position[1],
      axis === 'z' ? value : activeRoad.position[2],
    ];
    onUpdateRoad({ ...activeRoad, position: newPos });
  };

  const handleRoadNudge = (dx: number, dz: number) => {
    if (!activeRoad) return;
    const newPos: [number, number, number] = [
      Math.round((activeRoad.position[0] + dx) * 10) / 10,
      activeRoad.position[1],
      Math.round((activeRoad.position[2] + dz) * 10) / 10,
    ];
    onUpdateRoad({ ...activeRoad, position: newPos });
  };

  const handleRoadDimensionChange = (dim: 'width' | 'length', val: number) => {
    if (!activeRoad) return;
    onUpdateRoad({
      ...activeRoad,
      [dim]: Math.max(1, val),
    });
  };

  const handleRoadRotationChange = (deg: number) => {
    if (!activeRoad) return;
    const rad = (deg * Math.PI) / 180;
    onUpdateRoad({
      ...activeRoad,
      rotationY: rad,
    });
  };

  // ---------------- Tree Handlers ----------------
  const handleTreePositionChange = (axis: 'x' | 'z', value: number) => {
    if (!activeTree) return;
    const newPos: [number, number, number] = [
      axis === 'x' ? value : activeTree.position[0],
      activeTree.position[1],
      axis === 'z' ? value : activeTree.position[2],
    ];
    onUpdateTree({ ...activeTree, position: newPos });
  };

  const handleTreeNudge = (dx: number, dz: number) => {
    if (!activeTree) return;
    const newPos: [number, number, number] = [
      Math.round((activeTree.position[0] + dx) * 10) / 10,
      activeTree.position[1],
      Math.round((activeTree.position[2] + dz) * 10) / 10,
    ];
    onUpdateTree({ ...activeTree, position: newPos });
  };

  const handleTreeScaleChange = (scaleVal: number) => {
    if (!activeTree) return;
    onUpdateTree({ ...activeTree, scale: Math.max(0.4, scaleVal) });
  };

  // ---------------- Save / Export Handlers ----------------
  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (activeTab === 'buildings') {
        await onSaveLayout();
      } else if (activeTab === 'roads') {
        await onSaveRoads();
      } else {
        await onSaveTrees();
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (e) {
      console.error('Failed to save layout:', e);
      alert('Failed to save layout to server.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyJSON = () => {
    const data =
      activeTab === 'buildings'
        ? buildings
        : activeTab === 'roads'
        ? roads
        : trees;
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const data =
      activeTab === 'buildings'
        ? buildings
        : activeTab === 'roads'
        ? roads
        : trees;
    const fileName =
      activeTab === 'buildings'
        ? 'buildings.json'
        : activeTab === 'roads'
        ? 'roads.json'
        : 'trees.json';
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const curBuildingRotationDeg = activeBuilding
    ? Math.round((activeBuilding.rotation[1] * 180) / Math.PI)
    : 0;

  const curRoadRotationDeg = activeRoad
    ? Math.round(((activeRoad.rotationY || 0) * 180) / Math.PI)
    : 0;

  return (
    <div className="fixed inset-y-0 left-0 w-full sm:w-[450px] z-50 bg-slate-950/95 backdrop-blur-2xl border-r border-amber-500/30 shadow-2xl flex flex-col text-slate-200 animate-in slide-in-from-left duration-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/70">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              Campus Layout Studio
            </h3>
            <p className="text-[10px] text-amber-400 font-medium">
              Interactive 3D Allocation & Placement Editor
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          title="Close Studio"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Mode Switcher Tabs: Buildings vs Roads vs Trees */}
      <div className="grid grid-cols-3 p-1.5 bg-slate-900/90 border-b border-slate-800 gap-1 text-[11px]">
        <button
          onClick={() => setActiveTab('buildings')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-xl font-bold transition ${
            activeTab === 'buildings'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Blocks</span>
        </button>

        <button
          onClick={() => setActiveTab('roads')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-xl font-bold transition ${
            activeTab === 'roads'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Milestone className="w-3.5 h-3.5" />
          <span>Roads & Cross</span>
        </button>

        <button
          onClick={() => setActiveTab('trees')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-xl font-bold transition ${
            activeTab === 'trees'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Trees className="w-3.5 h-3.5" />
          <span>Trees</span>
        </button>
      </div>

      {/* Top Map Alignment Bar */}
      <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between text-xs">
        <span className="text-[11px] text-slate-400 flex items-center gap-1">
          <Compass className="w-3.5 h-3.5 text-blue-400" />
          Overhead Map Align
        </span>
        {onSetTopDownView && (
          <button
            onClick={onSetTopDownView}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 font-semibold text-[11px] transition"
          >
            <Maximize2 className="w-3 h-3" />
            Top-Down Satellite View
          </button>
        )}
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {/* ===================== BUILDINGS TAB ===================== */}
        {activeTab === 'buildings' && (
          <>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Select Block to Move & Rotate
              </label>
              <select
                value={activeBuilding?.id || ''}
                onChange={(e) => onSelectBuilding(e.target.value)}
                className="w-full bg-slate-900 border border-amber-500/40 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-amber-400 cursor-pointer text-xs"
              >
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 mt-1 italic">
                Includes Main Block, Canteen, Gate 3, Campus Well, Student Lounge, VET Arts, Parking!
              </p>
            </div>

            {activeBuilding && (
              <>
                {/* Position Controls: X and Z in meters */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Move className="w-3.5 h-3.5 text-amber-400" />
                      Coordinates (Meters)
                    </span>
                    <span className="text-[10px] text-amber-300 font-mono font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                      X: {activeBuilding.position[0]}m | Z: {activeBuilding.position[2]}m
                    </span>
                  </div>

                  {/* X Axis Slider (West <-> East) */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>West (-X)</span>
                      <span className="font-semibold text-white">
                        X: {activeBuilding.position[0]} m
                      </span>
                      <span>East (+X)</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={activeBuilding.position[0]}
                      onChange={(e) =>
                        handleBuildingPositionChange('x', parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>

                  {/* Z Axis Slider (North <-> South) */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>North (-Z)</span>
                      <span className="font-semibold text-white">
                        Z: {activeBuilding.position[2]} m
                      </span>
                      <span>South (+Z)</span>
                    </div>
                    <input
                      type="range"
                      min={-200}
                      max={200}
                      step={1}
                      value={activeBuilding.position[2]}
                      onChange={(e) =>
                        handleBuildingPositionChange('z', parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>

                  {/* Nudge Distance Selector */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Nudge Distance:</span>
                    <div className="flex gap-1">
                      {[1, 2, 5, 10].map((step) => (
                        <button
                          key={step}
                          onClick={() => setNudgeStep(step)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                            nudgeStep === step
                              ? 'bg-amber-500 text-slate-950 shadow'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {step}m
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Directional Nudge Pad */}
                  <div className="pt-1 flex flex-col items-center gap-1.5">
                    <button
                      onClick={() => handleBuildingNudge(0, -nudgeStep)}
                      className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                    >
                      <ArrowUp className="w-3.5 h-3.5" /> North (-{nudgeStep}m)
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleBuildingNudge(-nudgeStep, 0)}
                        className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> West (-{nudgeStep}m)
                      </button>
                      <button
                        onClick={() => handleBuildingNudge(nudgeStep, 0)}
                        className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                      >
                        East (+{nudgeStep}m) <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => handleBuildingNudge(0, nudgeStep)}
                      className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                    >
                      <ArrowDown className="w-3.5 h-3.5" /> South (+{nudgeStep}m)
                    </button>
                  </div>
                </div>

                {/* Building Rotation */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <RotateCw className="w-3.5 h-3.5 text-blue-400" />
                      Building Orientation
                    </span>
                    <span className="text-[10px] text-blue-300 font-mono font-bold bg-blue-950/60 px-2 py-0.5 rounded border border-blue-500/30">
                      {curBuildingRotationDeg}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={curBuildingRotationDeg}
                    onChange={(e) =>
                      handleBuildingRotationChange(parseFloat(e.target.value))
                    }
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    <button
                      onClick={() => handleBuildingRotateDelta(-15)}
                      className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                    >
                      -15°
                    </button>
                    <button
                      onClick={() => handleBuildingRotateDelta(15)}
                      className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                    >
                      +15°
                    </button>
                    <button
                      onClick={() => handleBuildingRotateDelta(90)}
                      className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                    >
                      +90°
                    </button>
                    <button
                      onClick={() => handleBuildingRotationChange(0)}
                      className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                    >
                      0°
                    </button>
                  </div>
                </div>

                {/* Building Dimensions */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                    Footprint Dimensions (Meters)
                  </span>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">
                        Width
                      </label>
                      <input
                        type="number"
                        value={activeBuilding.dimensions.outerWidth || 40}
                        onChange={(e) =>
                          handleBuildingDimensionChange(
                            'outerWidth',
                            parseFloat(e.target.value) || 10
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">
                        Length
                      </label>
                      <input
                        type="number"
                        value={activeBuilding.dimensions.outerLength || 40}
                        onChange={(e) =>
                          handleBuildingDimensionChange(
                            'outerLength',
                            parseFloat(e.target.value) || 10
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">
                        Height
                      </label>
                      <input
                        type="number"
                        value={activeBuilding.dimensions.height || 15}
                        onChange={(e) =>
                          handleBuildingDimensionChange(
                            'height',
                            parseFloat(e.target.value) || 5
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* ===================== ROADS TAB ===================== */}
        {activeTab === 'roads' && (
          <>
            <div>
              <label className="block text-[11px] font-bold text-blue-400 uppercase tracking-wider mb-1.5">
                Select Road / Crosswalk to Reallocate
              </label>
              <select
                value={activeRoad?.id || ''}
                onChange={(e) => onSelectRoad(e.target.value)}
                className="w-full bg-slate-900 border border-blue-500/40 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-blue-400 cursor-pointer text-xs"
              >
                {roads.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} {r.category === 'crosswalk' ? '(Zebra Crossing)' : ''}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 mt-1 italic">
                Includes all campus avenues, highway, and movable zebra crosswalks.
              </p>
            </div>

            {activeRoad && (
              <>
                {/* Road Coordinates */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Move className="w-3.5 h-3.5 text-blue-400" />
                      {activeRoad.category === 'crosswalk' ? 'Crosswalk' : 'Road'} Position
                    </span>
                    <span className="text-[10px] text-blue-300 font-mono font-bold bg-blue-950/60 px-2 py-0.5 rounded border border-blue-500/30">
                      X: {activeRoad.position[0]}m | Z: {activeRoad.position[2]}m
                    </span>
                  </div>

                  {/* Road X Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>West (-X)</span>
                      <span className="font-semibold text-white">
                        X: {activeRoad.position[0]} m
                      </span>
                      <span>East (+X)</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={activeRoad.position[0]}
                      onChange={(e) =>
                        handleRoadPositionChange('x', parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* Road Z Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>North (-Z)</span>
                      <span className="font-semibold text-white">
                        Z: {activeRoad.position[2]} m
                      </span>
                      <span>South (+Z)</span>
                    </div>
                    <input
                      type="range"
                      min={-200}
                      max={200}
                      step={1}
                      value={activeRoad.position[2]}
                      onChange={(e) =>
                        handleRoadPositionChange('z', parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* Nudge Distance Selector */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Shift Step:</span>
                    <div className="flex gap-1">
                      {[1, 2, 5, 10].map((step) => (
                        <button
                          key={step}
                          onClick={() => setNudgeStep(step)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                            nudgeStep === step
                              ? 'bg-blue-500 text-white shadow'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {step}m
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Road Nudge Pad */}
                  <div className="pt-1 flex flex-col items-center gap-1.5">
                    <button
                      onClick={() => handleRoadNudge(0, -nudgeStep)}
                      className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-blue-600 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                    >
                      <ArrowUp className="w-3.5 h-3.5" /> Shift North (-{nudgeStep}m)
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRoadNudge(-nudgeStep, 0)}
                        className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-blue-600 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Shift West (-{nudgeStep}m)
                      </button>
                      <button
                        onClick={() => handleRoadNudge(nudgeStep, 0)}
                        className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-blue-600 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                      >
                        Shift East (+{nudgeStep}m) <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => handleRoadNudge(0, nudgeStep)}
                      className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-blue-600 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                    >
                      <ArrowDown className="w-3.5 h-3.5" /> Shift South (+{nudgeStep}m)
                    </button>
                  </div>
                </div>

                {/* Road Width & Length */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                    Breadth & Length (Meters)
                  </span>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Width (Lanes)</span>
                      <span className="font-semibold text-white">
                        {activeRoad.width} m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={340}
                      step={1}
                      value={activeRoad.width}
                      onChange={(e) =>
                        handleRoadDimensionChange('width', parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Span (Length)</span>
                      <span className="font-semibold text-white">
                        {activeRoad.length} m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={300}
                      step={1}
                      value={activeRoad.length}
                      onChange={(e) =>
                        handleRoadDimensionChange('length', parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>

                {/* Road Orientation Angle */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <RotateCw className="w-3.5 h-3.5 text-blue-400" />
                      Orientation Angle
                    </span>
                    <span className="text-[10px] text-blue-300 font-mono font-bold bg-blue-950/60 px-2 py-0.5 rounded border border-blue-500/30">
                      {curRoadRotationDeg}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={curRoadRotationDeg}
                    onChange={(e) =>
                      handleRoadRotationChange(parseFloat(e.target.value))
                    }
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    <button
                      onClick={() => handleRoadRotationChange(0)}
                      className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                    >
                      0° (N-S)
                    </button>
                    <button
                      onClick={() => handleRoadRotationChange(90)}
                      className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                    >
                      90° (E-W)
                    </button>
                    <button
                      onClick={() => handleRoadRotationChange(45)}
                      className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                    >
                      45° (Diag)
                    </button>
                    <button
                      onClick={() => handleRoadRotationChange(-45)}
                      className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                    >
                      -45°
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* ===================== TREES TAB ===================== */}
        {activeTab === 'trees' && (
          <>
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                Select Tree to Move / Scale
              </label>
              <button
                onClick={onAddTree}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Tree</span>
              </button>
            </div>

            <select
              value={activeTree?.id || ''}
              onChange={(e) => onSelectTree(e.target.value)}
              className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-400 cursor-pointer text-xs"
            >
              {trees.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} (X: {t.position[0]}, Z: {t.position[2]})
                </option>
              ))}
            </select>

            {activeTree && (
              <>
                {/* Tree Position Coordinates */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Move className="w-3.5 h-3.5 text-emerald-400" />
                      Tree Coordinates
                    </span>
                    <span className="text-[10px] text-emerald-300 font-mono font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                      X: {activeTree.position[0]}m | Z: {activeTree.position[2]}m
                    </span>
                  </div>

                  {/* Tree X Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>West (-X)</span>
                      <span className="font-semibold text-white">
                        X: {activeTree.position[0]} m
                      </span>
                      <span>East (+X)</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={activeTree.position[0]}
                      onChange={(e) =>
                        handleTreePositionChange('x', parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* Tree Z Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>North (-Z)</span>
                      <span className="font-semibold text-white">
                        Z: {activeTree.position[2]} m
                      </span>
                      <span>South (+Z)</span>
                    </div>
                    <input
                      type="range"
                      min={-200}
                      max={200}
                      step={1}
                      value={activeTree.position[2]}
                      onChange={(e) =>
                        handleTreePositionChange('z', parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* Nudge Distance Selector */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Nudge Distance:</span>
                    <div className="flex gap-1">
                      {[1, 2, 5, 10].map((step) => (
                        <button
                          key={step}
                          onClick={() => setNudgeStep(step)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                            nudgeStep === step
                              ? 'bg-emerald-500 text-slate-950 shadow'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {step}m
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Directional Nudge Pad */}
                  <div className="pt-1 flex flex-col items-center gap-1.5">
                    <button
                      onClick={() => handleTreeNudge(0, -nudgeStep)}
                      className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                    >
                      <ArrowUp className="w-3.5 h-3.5" /> North (-{nudgeStep}m)
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTreeNudge(-nudgeStep, 0)}
                        className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> West (-{nudgeStep}m)
                      </button>
                      <button
                        onClick={() => handleTreeNudge(nudgeStep, 0)}
                        className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                      >
                        East (+{nudgeStep}m) <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => handleTreeNudge(0, nudgeStep)}
                      className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                    >
                      <ArrowDown className="w-3.5 h-3.5" /> South (+{nudgeStep}m)
                    </button>
                  </div>
                </div>

                {/* Tree Scale Size */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                      Tree Canopy Scale
                    </span>
                    <span className="text-[10px] text-emerald-300 font-mono font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                      {activeTree.scale || 1.0}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.5}
                    step={0.1}
                    value={activeTree.scale || 1.0}
                    onChange={(e) => handleTreeScaleChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                {/* Delete Tree Button */}
                <button
                  onClick={() => onDeleteTree(activeTree.id)}
                  className="w-full py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Selected Tree ({activeTree.name})</span>
                </button>
              </>
            )}
          </>
        )}
      </div>

      {/* Footer Actions: Save, Export, Reset */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/95 space-y-2">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xl transition active:scale-95 ${
            saveSuccess
              ? 'bg-emerald-500 text-slate-950'
              : activeTab === 'buildings'
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/25'
              : activeTab === 'roads'
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/25'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25'
          }`}
        >
          {isSaving ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              <span>Saving Changes to Disk...</span>
            </>
          ) : saveSuccess ? (
            <>
              <Check className="w-4 h-4" />
              <span>
                Saved {activeTab === 'buildings' ? 'buildings.json' : activeTab === 'roads' ? 'roads.json' : 'trees.json'}!
              </span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>
                Save {activeTab === 'buildings' ? 'Blocks' : activeTab === 'roads' ? 'Roads & Crosswalks' : 'Trees'} to Disk
              </span>
            </>
          )}
        </button>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <button
            onClick={handleCopyJSON}
            className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center gap-1 font-semibold transition"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
          </button>
          <button
            onClick={handleDownloadJSON}
            className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center gap-1 font-semibold transition"
          >
            <Download className="w-3 h-3" />
            <span>Download</span>
          </button>
          <button
            onClick={
              activeTab === 'buildings'
                ? onResetLayout
                : activeTab === 'roads'
                ? onResetRoads
                : onResetTrees
            }
            className="py-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-950 hover:text-rose-300 text-slate-400 flex items-center justify-center gap-1 font-semibold transition"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
