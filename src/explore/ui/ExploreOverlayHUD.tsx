'use client';

import React from 'react';
import {
  Play,
  Volume2,
  VolumeX,
  Settings,
  Compass,
  Map as MapIcon,
  Sun,
  Moon,
  Pause,
} from 'lucide-react';
import { Building, RoadSegment } from '@/types/campus';
import { SolarState } from '@/utils/solarTime';
import {
  ExplorePhase,
  ExploreSettings,
  TouchInputState,
  WaypointTarget,
} from '../types';
import { useExploreTelemetry } from '../telemetryStore';
import { CircularMinimap } from './CircularMinimap';
import { MobileExploreControls } from './MobileExploreControls';

interface ExploreOverlayHUDProps {
  phase: ExplorePhase;
  buildings: Building[];
  roads: RoadSegment[];
  solarState: SolarState;
  settings: ExploreSettings;
  waypoint: WaypointTarget | null;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onStartOrResume: () => void;
  onPause: () => void;
  onOpenWorldMap: () => void;
  onOpenSettings: () => void;
  onToggleTime: () => void;
  onToggleMute: () => void;
  onExitToAerial: () => void;
  onInteract: () => void;
}

export const ExploreOverlayHUD: React.FC<ExploreOverlayHUDProps> = ({
  phase,
  buildings,
  roads,
  solarState,
  settings,
  waypoint,
  touchInputRef,
  onStartOrResume,
  onPause,
  onOpenWorldMap,
  onOpenSettings,
  onToggleTime,
  onToggleMute,
  onExitToAerial,
  onInteract,
}) => {
  const telemetry = useExploreTelemetry();
  const skyCondition = solarState.isNight
    ? 'NIGHT'
    : solarState.phase === 'golden_hour'
    ? 'GOLDEN HR'
    : 'CLEAR';

  // ---------------- START / PAUSE DIORAMA OVERLAY (Ajith in VCET) ----------------
  if (phase === 'title' || phase === 'paused') {
    return (
      <div className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[3px] flex flex-col justify-between p-4 sm:p-8 select-none">
        {/* Top Row: Exit to Aerial + Audio/Settings */}
        <div className="flex items-center justify-between">
          <button
            onClick={onExitToAerial}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold shadow-lg transition"
          >
            <Compass className="w-4 h-4 text-blue-400" />
            <span>Back to Aerial Map</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleMute}
              title={settings.audioMuted ? 'Unmute sound' : 'Mute sound'}
              className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 transition"
            >
              {settings.audioMuted ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-cyan-400" />
              )}
            </button>
            <button
              onClick={onOpenSettings}
              title="Explore Settings"
              className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 transition"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center Hero Title & Play CTA */}
        <div className="flex flex-col items-center text-center my-auto px-4">
          <div className="text-[11px] sm:text-xs font-bold tracking-[0.28em] uppercase text-cyan-300/90 mb-2">
            ERODE · THINDAL · {solarState.formattedTime} IST
          </div>
          <h1 className="text-4xl sm:text-7xl font-black italic tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
            AJITH IN <span className="text-cyan-400">VCET</span>
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-md font-medium">
            Open-world 3D campus walk & drive across Main Block, IT Park, Courts, Hostels, and SH-96
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onStartOrResume}
              className="flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-white hover:bg-cyan-300 text-slate-950 font-black italic tracking-wider uppercase text-base shadow-[0_0_30px_rgba(34,211,238,0.35)] transition transform active:scale-95"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>{phase === 'paused' ? 'Resume' : 'Play'}</span>
            </button>
          </div>
        </div>

        {/* Bottom Keybind Hint Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-semibold tracking-wider text-slate-300/90">
          <div className="hidden sm:block text-slate-400">
            Ajith in VCET · Digital Twin
          </div>
          <div className="px-4 py-2 rounded-full bg-slate-950/75 border border-slate-800/80 text-center">
            WASD Move · Shift Sprint · Space Jump · E Enter · M Map · Esc Pause
          </div>
          <div className="text-slate-400 hidden sm:block">
            Drag / Mouse Look
          </div>
        </div>
      </div>
    );
  }

  // ---------------- PLAYING HUD ----------------
  return (
    <>
      <div className="fixed inset-0 z-30 pointer-events-none p-3 sm:p-5 flex flex-col justify-between select-none">
        {/* Top Row: Left Quick Pills | Right Location & Time Pill */}
        <div className="flex items-start justify-between gap-2">
          {/* Top-Left Controls */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            <button
              onClick={onExitToAerial}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/85 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold backdrop-blur-md transition"
              title="Switch back to Aerial Map View"
            >
              <Compass className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Aerial View</span>
            </button>
            <button
              onClick={onOpenWorldMap}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/85 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold backdrop-blur-md transition"
              title="Open Campus Map (M)"
            >
              <MapIcon className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Map</span>
            </button>
            <button
              onClick={onToggleTime}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950/85 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold backdrop-blur-md transition"
              title="Change Erode Sun / Night Time"
            >
              {solarState.isNight ? (
                <Moon className="w-3.5 h-3.5 text-sky-300" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span className="hidden md:inline font-mono text-[11px]">{solarState.formattedTime}</span>
            </button>
            <button
              onClick={onToggleMute}
              className="p-1.5 rounded-lg bg-slate-950/85 hover:bg-slate-800 border border-slate-700/80 text-slate-200 backdrop-blur-md transition"
              title={settings.audioMuted ? 'Unmute' : 'Mute'}
            >
              {settings.audioMuted ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-cyan-400" />
              )}
            </button>
            <button
              onClick={onOpenSettings}
              className="p-1.5 rounded-lg bg-slate-950/85 hover:bg-slate-800 border border-slate-700/80 text-slate-200 backdrop-blur-md transition"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={onPause}
              className="p-1.5 rounded-lg bg-slate-950/85 hover:bg-slate-800 border border-slate-700/80 text-slate-200 backdrop-blur-md transition"
              title="Pause (Esc)"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          {/* Top-Right Dynamic Location & Time Pill (Shibuya cyan right border) */}
          <div className="pointer-events-auto bg-slate-950/85 backdrop-blur-md px-3.5 py-2 rounded-l-lg border-y border-l border-slate-800 border-r-[3px] border-r-cyan-400 text-right shadow-xl">
            <div className="text-[11px] sm:text-xs font-black tracking-wider text-white uppercase leading-tight max-w-[190px] sm:max-w-[260px] truncate">
              {telemetry.currentZone}
            </div>
            <div className="text-[10px] font-mono font-semibold text-cyan-300/90 mt-0.5">
              {solarState.formattedTime} IST / {skyCondition}
            </div>
          </div>
        </div>

        {/* Bottom Row: Left Circular Minimap | Center Prompt | Right Speedometer */}
        <div className="flex items-end justify-between gap-2">
          {/* Bottom-Left Circular Minimap */}
          <div className="pointer-events-auto">
            <CircularMinimap
              buildings={buildings}
              roads={roads}
              telemetry={telemetry}
              waypoint={waypoint}
              onOpenWorldMap={onOpenWorldMap}
            />
          </div>

          {/* Bottom-Center Contextual Interaction Prompt */}
          <div className="hidden sm:flex flex-col items-center mb-1">
            {telemetry.nearbyPrompt && (
              <button
                onClick={onInteract}
                className="pointer-events-auto flex items-center gap-2 px-4 py-1.5 rounded-lg bg-slate-950/90 border border-slate-800 border-b-2 border-b-amber-400 text-xs font-bold tracking-wider text-white shadow-xl backdrop-blur-md hover:bg-slate-900 transition"
              >
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[11px]">
                  {telemetry.nearbyPrompt.key}
                </span>
                <span>{telemetry.nearbyPrompt.label}</span>
              </button>
            )}
          </div>

          {/* Bottom-Right Vehicle Speedometer & Gear Display */}
          <div className="min-w-[125px] flex justify-end">
            {telemetry.inCar ? (
              <div className="bg-slate-950/85 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800 shadow-2xl text-right">
                <div className="flex items-baseline justify-end gap-2">
                  <span className="text-lg sm:text-xl font-black italic text-cyan-400">
                    {telemetry.gear}
                  </span>
                  <span className="text-2xl sm:text-3xl font-black italic tracking-tight text-white tabular-nums">
                    {String(telemetry.speedKmh).padStart(3, '0')}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    km/h
                  </span>
                </div>
                {/* Red Speed / RPM bar */}
                <div className="w-28 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1 ml-auto">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-red-500 transition-all duration-75"
                    style={{ width: `${Math.min(100, (telemetry.speedKmh / 88) * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="hidden sm:block text-[10px] font-mono text-slate-400/80 bg-slate-950/60 px-2.5 py-1 rounded border border-slate-800/60">
                DRAG TO LOOK · SHIFT SPRINT
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Touch Controls */}
      <MobileExploreControls
        touchInputRef={touchInputRef}
        inCar={telemetry.inCar}
        nearbyPrompt={telemetry.nearbyPrompt}
        onInteract={onInteract}
      />
    </>
  );
};
