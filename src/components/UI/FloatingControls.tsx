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
  Sliders,
  Clock,
} from 'lucide-react';
import { SolarState } from '@/utils/solarTime';

interface FloatingControlsProps {
  solarState: SolarState;
  onToggleTime: () => void;
  onResetCamera: () => void;
  onSetCameraPreset: (preset: 'aerialDefault' | 'topDown' | 'entranceView' | 'groundLevel') => void;
  onStartTour: () => void;
  onToggleNavigation: () => void;
  onToggleEditor: () => void;
  onOpenAbout: () => void;
  isTouring: boolean;
  isEditorOpen: boolean;
}

export const FloatingControls: React.FC<FloatingControlsProps> = ({
  solarState,
  onToggleTime,
  onResetCamera,
  onSetCameraPreset,
  onStartTour,
  onToggleNavigation,
  onToggleEditor,
  onOpenAbout,
  isTouring,
  isEditorOpen,
}) => {
  return (
    <div className="fixed right-4 bottom-6 sm:bottom-8 z-30 flex flex-col items-end gap-2.5">
      {/* Group 1: Primary action pills */}
      {!isTouring && (
        <div className="flex flex-col gap-2 items-end mb-1">
          {/* Arrange Mode Button */}
          <button
            onClick={onToggleEditor}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs shadow-xl transition transform active:scale-95 border ${
              isEditorOpen
                ? 'bg-amber-500 text-slate-950 border-amber-300 ring-2 ring-amber-400'
                : 'bg-slate-900/90 hover:bg-slate-800 text-amber-400 border-amber-500/40'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>{isEditorOpen ? 'Close Studio' : 'Arrange Campus Blocks'}</span>
          </button>

          {/* Virtual Campus Tour */}
          <button
            onClick={onStartTour}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-xl shadow-amber-500/25 transition transform active:scale-95 border border-amber-300"
          >
            <Sparkles className="w-4 h-4" />
            <span>Virtual Campus Tour</span>
          </button>

          {/* Campus Navigation */}
          <button
            onClick={onToggleNavigation}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white font-semibold text-xs shadow-xl backdrop-blur-xl border border-slate-700/80 transition transform active:scale-95"
          >
            <Footprints className="w-4 h-4 text-blue-400" />
            <span>Campus Navigation</span>
          </button>
        </div>
      )}

      {/* Group 2: Camera Presets & Time Controller */}
      <div className="flex flex-col gap-1.5 p-1.5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 shadow-2xl">
        {/* Erode Solar Clock & Lighting Engine */}
        <button
          onClick={onToggleTime}
          title={`Erode Time: ${solarState.formattedTime} (${solarState.phase})`}
          className="p-2.5 rounded-xl text-amber-300 hover:bg-slate-800 transition relative group"
        >
          {solarState.isNight ? (
            <Moon className="w-4 h-4 text-sky-300 animate-pulse" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          )}
          <span className="absolute right-full mr-2 px-2 py-1 bg-slate-900 text-[10px] text-white rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none border border-slate-800">
            Erode Time: {solarState.formattedTime}
          </span>
        </button>

        <div className="h-px bg-slate-800 mx-1" />

        {/* View Presets */}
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
