'use client';

import React from 'react';
import {
  Sun,
  Moon,
  RotateCcw,
  Compass,
  Footprints,
  Eye,
  Layers,
  Sparkles,
  Info,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface FloatingControlsProps {
  isNight: boolean;
  onToggleNight: () => void;
  onResetCamera: () => void;
  onSetCameraPreset: (preset: 'aerialDefault' | 'topDown' | 'entranceView' | 'groundLevel') => void;
  onStartTour: () => void;
  onToggleNavigation: () => void;
  onOpenAbout: () => void;
  isTouring: boolean;
}

export const FloatingControls: React.FC<FloatingControlsProps> = ({
  isNight,
  onToggleNight,
  onResetCamera,
  onSetCameraPreset,
  onStartTour,
  onToggleNavigation,
  onOpenAbout,
  isTouring,
}) => {
  return (
    <div className="fixed right-4 bottom-6 sm:bottom-8 z-30 flex flex-col items-end gap-2.5">
      {/* Group 1: Virtual Tour & Navigation primary action pills */}
      {!isTouring && (
        <div className="flex flex-col gap-2 items-end mb-1">
          <button
            onClick={onStartTour}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-xl shadow-amber-500/25 transition transform active:scale-95 border border-amber-300"
          >
            <Sparkles className="w-4 h-4" />
            <span>Virtual Campus Tour</span>
          </button>

          <button
            onClick={onToggleNavigation}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white font-semibold text-xs shadow-xl backdrop-blur-xl border border-slate-700/80 transition transform active:scale-95"
          >
            <Footprints className="w-4 h-4 text-blue-400" />
            <span>Campus Navigation</span>
          </button>
        </div>
      )}

      {/* Group 2: Camera View Presets */}
      <div className="flex flex-col gap-1.5 p-1.5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 shadow-2xl">
        <button
          onClick={() => onSetCameraPreset('aerialDefault')}
          title="Aerial 3D View"
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition"
        >
          <Compass className="w-4 h-4" />
        </button>

        <button
          onClick={() => onSetCameraPreset('topDown')}
          title="Top-Down Map View"
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition"
        >
          <Layers className="w-4 h-4" />
        </button>

        <button
          onClick={() => onSetCameraPreset('entranceView')}
          title="Main Entrance View"
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition"
        >
          <Eye className="w-4 h-4" />
        </button>

        <div className="h-px bg-slate-800 mx-1" />

        {/* Day / Night Toggle */}
        <button
          onClick={onToggleNight}
          title={isNight ? 'Switch to Day Mode' : 'Switch to Night Mode'}
          className={`p-2.5 rounded-xl transition ${
            isNight
              ? 'text-amber-300 bg-amber-950/40 hover:bg-amber-900/50'
              : 'text-sky-400 hover:bg-slate-800'
          }`}
        >
          {isNight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Reset Camera */}
        <button
          onClick={onResetCamera}
          title="Reset Camera View"
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* About Modal */}
        <button
          onClick={onOpenAbout}
          title="Campus Info & Attribution"
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
