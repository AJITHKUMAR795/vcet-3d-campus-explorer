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
  RefreshCw,
} from 'lucide-react';
import { SolarState } from '@/utils/solarTime';

interface FloatingControlsProps {
  solarState: SolarState;
  isSyncWithErode: boolean;
  onToggleTime: () => void;
  onResetToRealTimeSunlight: () => void;
  onResetCamera: () => void;
  onSetCameraPreset: (preset: 'aerialDefault' | 'topDown' | 'entranceView' | 'groundLevel') => void;
  onStartTour: () => void;
  onToggleNavigation: () => void;
  onOpenAbout: () => void;
  onToggleEditor?: () => void;
  isTouring: boolean;
  isEditorOpen?: boolean;
}

export const FloatingControls: React.FC<FloatingControlsProps> = ({
  solarState,
  isSyncWithErode,
  onToggleTime,
  onResetToRealTimeSunlight,
  onResetCamera,
  onSetCameraPreset,
  onStartTour,
  onToggleNavigation,
  onOpenAbout,
  onToggleEditor,
  isTouring,
  isEditorOpen = false,
}) => {
  return (
    <div className="fixed right-4 bottom-6 sm:bottom-8 z-30 flex flex-col items-end gap-2.5">
      {/* Group 1: Primary action pills */}
      {!isTouring && (
        <div className="flex flex-col gap-2 items-end mb-1">
          {/* Move Blocks / Arrange Studio Button */}
          {onToggleEditor && (
            <button
              onClick={onToggleEditor}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs shadow-xl transition transform active:scale-95 border ${
                isEditorOpen
                  ? 'bg-amber-500 text-slate-950 border-amber-300 ring-2 ring-amber-400'
                  : 'bg-slate-900/90 hover:bg-slate-800 text-amber-400 border-amber-500/40'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>{isEditorOpen ? 'Close Studio' : 'Move Blocks & Lounge'}</span>
            </button>
          )}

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
        {/* Quick Reset to Real-Time Sunlight if manual */}
        {!isSyncWithErode && (
          <button
            onClick={onResetToRealTimeSunlight}
            title="Reset to Real-Time Erode Sunlight"
            className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition shadow-lg animate-bounce"
          >
            <Sun className="w-4 h-4" />
          </button>
        )}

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

        {/* Camera Preset: Reset / Aerial Default */}
        <button
          onClick={onResetCamera}
          title="Reset to Aerial Default View"
          className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Camera Preset: Top-Down Overhead View */}
        <button
          onClick={() => onSetCameraPreset('topDown')}
          title="Top-Down Map View"
          className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <Compass className="w-4 h-4 text-blue-400" />
        </button>

        {/* Camera Preset: Main Entrance Portal View */}
        <button
          onClick={() => onSetCameraPreset('entranceView')}
          title="Gate 1 Entrance View"
          className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <Eye className="w-4 h-4 text-emerald-400" />
        </button>

        {/* Camera Preset: Ground Level Exploration */}
        <button
          onClick={() => onSetCameraPreset('groundLevel')}
          title="Ground-Level Quadrangle View"
          className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <Layers className="w-4 h-4 text-purple-400" />
        </button>

        <div className="h-px bg-slate-800 mx-1" />

        {/* Institutional Information Modal */}
        <button
          onClick={onOpenAbout}
          title="About VCET Digital Twin"
          className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
