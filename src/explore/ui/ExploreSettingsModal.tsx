'use client';

import React from 'react';
import { X, RotateCcw, Maximize2, Volume2, VolumeX, Sliders, Compass } from 'lucide-react';
import { ExploreSettings, QUALITY_PRESETS, QualityPreset } from '../types';

interface ExploreSettingsModalProps {
  isOpen: boolean;
  settings: ExploreSettings;
  onUpdateSettings: (patch: Partial<ExploreSettings>) => void;
  onResetPositions: () => void;
  onExitToAerial: () => void;
  onClose: () => void;
}

export const ExploreSettingsModal: React.FC<ExploreSettingsModalProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onResetPositions,
  onExitToAerial,
  onClose,
}) => {
  if (!isOpen) return null;

  const applyPreset = (preset: QualityPreset) => {
    onUpdateSettings({
      quality: preset,
      ...QUALITY_PRESETS[preset],
    });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl p-5 text-slate-200 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-black tracking-wider uppercase text-white">
              Explore Settings
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          {/* Graphics Quality Presets */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Graphics Quality
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['low', 'medium', 'high', 'ultra'] as QualityPreset[]).map((q) => (
                <button
                  key={q}
                  onClick={() => applyPreset(q)}
                  className={`py-2 rounded-lg font-bold uppercase text-[11px] border transition ${
                    settings.quality === q
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow'
                      : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics & Simulation Sliders */}
          <div className="space-y-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Graphics & Simulation
            </div>

            <label className="flex items-center justify-between">
              <span>Dynamic Shadows</span>
              <input
                type="checkbox"
                checked={settings.shadows}
                onChange={(e) => onUpdateSettings({ shadows: e.target.checked })}
                className="accent-cyan-400 w-4 h-4 cursor-pointer"
              />
            </label>

            <div>
              <div className="flex justify-between mb-1">
                <span>Student Crowd Density</span>
                <span className="font-mono text-cyan-300">{Math.round(settings.crowdDensity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.crowdDensity}
                onChange={(e) => onUpdateSettings({ crowdDensity: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Highway & Campus Traffic</span>
                <span className="font-mono text-cyan-300">{Math.round(settings.trafficDensity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.trafficDensity}
                onChange={(e) => onUpdateSettings({ trafficDensity: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Mouse / Look Sensitivity</span>
                <span className="font-mono text-cyan-300">{Math.round(settings.mouseSensitivity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.0}
                step={0.1}
                value={settings.mouseSensitivity}
                onChange={(e) => onUpdateSettings({ mouseSensitivity: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Audio Mix */}
          <div className="space-y-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Audio Mix
              </span>
              <button
                onClick={() => onUpdateSettings({ audioMuted: !settings.audioMuted })}
                className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 text-[11px] font-semibold"
              >
                {settings.audioMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{settings.audioMuted ? 'Muted' : 'Active'}</span>
              </button>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Campus Ambience</span>
                <span className="font-mono text-cyan-300">{Math.round(settings.campusVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.campusVolume}
                onChange={(e) => onUpdateSettings({ campusVolume: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Car Engine</span>
                <span className="font-mono text-cyan-300">{Math.round(settings.carVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.carVolume}
                onChange={(e) => onUpdateSettings({ carVolume: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 gap-2 pt-1">
            <button
              onClick={() => {
                onResetPositions();
                onClose();
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold transition"
            >
              <RotateCcw className="w-4 h-4" />
              Return to Gate 2 & Reset Car
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={toggleFullscreen}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 transition"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Fullscreen
              </button>
              <button
                onClick={() => {
                  onClose();
                  onExitToAerial();
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-600/25 hover:bg-blue-600/40 text-blue-300 font-semibold border border-blue-500/40 transition"
              >
                <Compass className="w-3.5 h-3.5" />
                Aerial View
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
