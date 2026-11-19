'use client';

import React, { useState } from 'react';
import {
  X,
  Move,
  RotateCw,
  RotateCcw,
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
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { Building } from '@/types/campus';

interface LayoutEditorDrawerProps {
  buildings: Building[];
  selectedBuildingId: string | null;
  onSelectBuilding: (id: string) => void;
  onUpdateBuilding: (updatedBuilding: Building) => void;
  onSaveLayout: () => Promise<void>;
  onResetLayout: () => void;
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
  onClose,
  onSetTopDownView,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [nudgeStep, setNudgeStep] = useState<number>(2); // 1m, 2m, 5m, 10m

  const activeBuilding =
    buildings.find((b) => b.id === selectedBuildingId) || buildings[0];

  const handlePositionChange = (axis: 'x' | 'z', value: number) => {
    if (!activeBuilding) return;
    const newPos: [number, number, number] = [
      axis === 'x' ? value : activeBuilding.position[0],
      activeBuilding.position[1],
      axis === 'z' ? value : activeBuilding.position[2],
    ];
    onUpdateBuilding({ ...activeBuilding, position: newPos });
  };

  const handleNudge = (dx: number, dz: number) => {
    if (!activeBuilding) return;
    const newPos: [number, number, number] = [
      Math.round((activeBuilding.position[0] + dx) * 10) / 10,
      activeBuilding.position[1],
      Math.round((activeBuilding.position[2] + dz) * 10) / 10,
    ];
    onUpdateBuilding({ ...activeBuilding, position: newPos });
  };

  const handleRotationChange = (deg: number) => {
    if (!activeBuilding) return;
    const rad = (deg * Math.PI) / 180;
    onUpdateBuilding({
      ...activeBuilding,
      rotation: [activeBuilding.rotation[0], rad, activeBuilding.rotation[2]],
    });
  };

  const handleRotateDelta = (deltaDeg: number) => {
    if (!activeBuilding) return;
    const currentDeg = Math.round((activeBuilding.rotation[1] * 180) / Math.PI);
    let newDeg = (currentDeg + deltaDeg) % 360;
    if (newDeg < 0) newDeg += 360;
    handleRotationChange(newDeg);
  };

  const handleDimensionChange = (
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

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveLayout();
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
    navigator.clipboard.writeText(JSON.stringify(buildings, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const blob = new Blob([JSON.stringify(buildings, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'buildings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const curRotationDeg = activeBuilding
    ? Math.round((activeBuilding.rotation[1] * 180) / Math.PI)
    : 0;

  return (
    <div className="fixed inset-y-0 left-0 w-full sm:w-[440px] z-50 bg-slate-950/95 backdrop-blur-2xl border-r border-amber-500/30 shadow-2xl flex flex-col text-slate-200 animate-in slide-in-from-left duration-200">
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
              Interactive 3D Block Positioning & Alignment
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

      {/* Top Map Alignment Bar */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs">
        <span className="text-[11px] text-slate-400 flex items-center gap-1">
          <Compass className="w-3.5 h-3.5 text-blue-400" />
          Map Alignment Mode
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
        {/* Select Building Dropdown */}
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
            Tip: You can also click directly on any building in the 3D scene.
          </p>
        </div>

        {activeBuilding && (
          <>
            {/* Position Controls: X and Z in meters */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Move className="w-3.5 h-3.5 text-amber-400" />
                  Campus Coordinates (Meters)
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
                    handlePositionChange('x', parseFloat(e.target.value))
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
                    handlePositionChange('z', parseFloat(e.target.value))
                  }
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              {/* Nudge Step Size Selector */}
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

              {/* Directional Nudge Pad (North / South / East / West) */}
              <div className="pt-2">
                <div className="text-[10px] text-slate-400 uppercase font-semibold text-center mb-1.5">
                  Fine-Tuning Nudge Pad (±{nudgeStep}m)
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <button
                    onClick={() => handleNudge(0, -nudgeStep)}
                    className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                    title="Move North (-Z)"
                  >
                    <ArrowUp className="w-3.5 h-3.5" /> North (-{nudgeStep}m)
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleNudge(-nudgeStep, 0)}
                      className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                      title="Move West (-X)"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> West (-{nudgeStep}m)
                    </button>
                    <button
                      onClick={() => handleNudge(nudgeStep, 0)}
                      className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                      title="Move East (+X)"
                    >
                      East (+{nudgeStep}m) <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleNudge(0, nudgeStep)}
                    className="p-1.5 px-3 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white transition flex items-center gap-1 text-[11px] font-semibold border border-slate-700 active:scale-95"
                    title="Move South (+Z)"
                  >
                    <ArrowDown className="w-3.5 h-3.5" /> South (+{nudgeStep}m)
                  </button>
                </div>
              </div>
            </div>

            {/* Rotation Control */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <RotateCw className="w-3.5 h-3.5 text-blue-400" />
                  Building Orientation
                </span>
                <span className="text-[10px] text-blue-300 font-mono font-bold bg-blue-950/60 px-2 py-0.5 rounded border border-blue-500/30">
                  {curRotationDeg}°
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={curRotationDeg}
                onChange={(e) => handleRotationChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                <button
                  onClick={() => handleRotateDelta(-15)}
                  className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                >
                  -15°
                </button>
                <button
                  onClick={() => handleRotateDelta(15)}
                  className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                >
                  +15°
                </button>
                <button
                  onClick={() => handleRotateDelta(90)}
                  className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                >
                  +90°
                </button>
                <button
                  onClick={() => handleRotationChange(0)}
                  className="py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 text-[10px] font-semibold transition"
                >
                  Reset 0°
                </button>
              </div>
            </div>

            {/* Building Dimensions (Width, Length, Height) */}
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
                      handleDimensionChange(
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
                      handleDimensionChange(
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
                      handleDimensionChange(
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
      </div>

      {/* Footer Actions: Save, Export, Reset */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/95 space-y-2">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xl transition active:scale-95 ${
            saveSuccess
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/25'
          }`}
        >
          {isSaving ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Saving Layout to Disk...</span>
            </>
          ) : saveSuccess ? (
            <>
              <Check className="w-4 h-4" />
              <span>Saved Layout to buildings.json!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Layout to buildings.json</span>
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
            onClick={onResetLayout}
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
