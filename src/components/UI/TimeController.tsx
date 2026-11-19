'use client';

import React from 'react';
import { Sun, Moon, Clock, Sparkles, RefreshCw, Sunset, Sunrise, CheckCircle } from 'lucide-react';
import { SolarState } from '@/utils/solarTime';

interface TimeControllerProps {
  solarState: SolarState;
  isSyncWithErode: boolean;
  onToggleSync: () => void;
  onResetToRealTimeSunlight: () => void;
  onTimeChange: (newDecimalHour: number) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const TimeController: React.FC<TimeControllerProps> = ({
  solarState,
  isSyncWithErode,
  onToggleSync,
  onResetToRealTimeSunlight,
  onTimeChange,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed top-20 right-4 sm:right-6 w-full max-w-xs sm:max-w-sm z-40 bg-slate-950/95 backdrop-blur-2xl border border-blue-500/30 rounded-3xl shadow-2xl p-4 text-slate-200 animate-in fade-in slide-in-from-top-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-inner">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              Erode Solar & Sunlight Engine
            </h4>
            <p className="text-[10px] text-slate-400">
              11.3233° N, 77.6751° E • Erode, Tamil Nadu
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded-lg hover:bg-slate-800 transition"
        >
          Close
        </button>
      </div>

      {/* Primary Action: Return to Real-Time Sunlight View */}
      <div className="mt-3">
        {!isSyncWithErode ? (
          <button
            onClick={onResetToRealTimeSunlight}
            className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition transform active:scale-95 animate-pulse"
          >
            <Sun className="w-4 h-4 text-slate-950" />
            <span>Return to Real-Time Sunlight View (IST)</span>
          </button>
        ) : (
          <div className="py-1.5 px-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-[11px] text-emerald-300 flex items-center justify-center gap-1.5 font-bold">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Synced with Live Erode Real-Time Sunlight</span>
          </div>
        )}
      </div>

      {/* Clock Display & Current Phase */}
      <div className="mt-3 p-3 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <span>Current Sunlight Mode</span>
            {isSyncWithErode && (
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            )}
          </div>
          <div className="text-xl font-black text-white mt-0.5 tracking-tight flex items-center gap-2">
            {solarState.formattedTime}
            {solarState.isNight ? (
              <Moon className="w-4 h-4 text-amber-300 animate-pulse" />
            ) : solarState.phase === 'golden_hour' ? (
              <Sunset className="w-4 h-4 text-orange-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
            )}
          </div>
        </div>

        <div className="text-right">
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              solarState.phase === 'day'
                ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                : solarState.phase === 'golden_hour'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                : solarState.phase === 'night'
                ? 'bg-indigo-600/20 text-sky-300 border border-indigo-500/30'
                : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            }`}
          >
            {solarState.phase.replace('_', ' ')}
          </span>
          <div className="text-[9px] text-slate-400 mt-1 font-mono">
            IST (UTC+5:30)
          </div>
        </div>
      </div>

      {/* Real-time Erode Clock Sync Toggle */}
      <div className="mt-3 flex items-center justify-between px-2 text-xs">
        <span className="text-slate-400 text-[11px]">Sync with Live Erode Clock:</span>
        <button
          onClick={onToggleSync}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition ${
            isSyncWithErode
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <RefreshCw className={`w-3 h-3 ${isSyncWithErode ? 'animate-spin' : ''}`} />
          {isSyncWithErode ? 'Live Synced' : 'Manual Scrubber'}
        </button>
      </div>

      {/* Time Scrubber Slider */}
      <div className="mt-4 px-1">
        <div className="flex justify-between text-[11px] text-slate-400 mb-1">
          <span>00:00 (Night)</span>
          <span className="font-bold text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
            {solarState.formattedTime}
          </span>
          <span>23:59 (Night)</span>
        </div>
        <input
          type="range"
          min={0}
          max={24}
          step={0.1}
          value={solarState.timeDecimal}
          onChange={(e) => onTimeChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
      </div>

      {/* Quick Lighting Presets */}
      <div className="mt-4 pt-3 border-t border-slate-800 space-y-2">
        <div className="text-[10px] text-slate-400 uppercase font-semibold text-center mb-1">
          Campus Lighting Presets
        </div>
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {[
            { label: 'Dawn', time: 6.0, icon: Sunrise },
            { label: 'Noon', time: 12.0, icon: Sun },
            { label: 'Sunset', time: 17.8, icon: Sunset },
            { label: 'Night', time: 21.5, icon: Moon },
          ].map((preset) => {
            const Icon = preset.icon;
            return (
              <button
                key={preset.label}
                onClick={() => onTimeChange(preset.time)}
                className="py-1.5 px-2 rounded-xl bg-slate-900 hover:bg-blue-600/40 text-slate-300 hover:text-white text-[10px] font-semibold border border-slate-800 transition flex flex-col items-center gap-0.5 active:scale-95"
              >
                <Icon className="w-3 h-3 text-amber-400" />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1-Click Live Reset Button */}
        <button
          onClick={onResetToRealTimeSunlight}
          className={`w-full py-2 px-3 rounded-xl flex items-center justify-center gap-2 text-[11px] font-bold border transition ${
            isSyncWithErode
              ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/30'
              : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border-amber-500/40'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncWithErode ? 'animate-spin' : ''}`} />
          <span>
            {isSyncWithErode
              ? 'Live Erode Sun Active'
              : 'Get Back to Real-Time Sunlight View'}
          </span>
        </button>
      </div>

      {/* Night Mode Optimizations Info */}
      <div className="mt-3.5 p-2.5 rounded-xl bg-blue-950/40 border border-blue-500/20 text-[10px] text-blue-300/90 leading-relaxed">
        <div className="font-bold text-white flex items-center gap-1 mb-0.5">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Real-Time Erode Lighting:</span>
        </div>
        Automatically transitions between radiant morning sunlight, golden sunset, and midnight illumination with glowing windows and streetlights.
      </div>
    </div>
  );
};
