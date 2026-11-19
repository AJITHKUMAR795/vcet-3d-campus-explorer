'use client';

import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import tourData from '@/data/tour.json';

interface TourOverlayProps {
  currentStopIndex: number;
  onNext: () => void;
  onPrev: () => void;
  onExit: () => void;
  onSelectStop: (index: number) => void;
}

export const TourOverlay: React.FC<TourOverlayProps> = ({
  currentStopIndex,
  onNext,
  onPrev,
  onExit,
  onSelectStop,
}) => {
  const currentStop = tourData[currentStopIndex];
  const totalStops = tourData.length;

  if (!currentStop) return null;

  return (
    <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 w-auto sm:w-[580px] z-40 bg-slate-950/95 backdrop-blur-2xl border border-blue-500/30 rounded-3xl shadow-2xl p-4 sm:p-5 text-slate-100 animate-in fade-in slide-in-from-bottom-4">
      {/* Top Bar with Badge, Step Indicators & Close */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-wider uppercase text-amber-400">
              Virtual Campus Tour
            </span>
            <div className="text-xs font-semibold text-slate-300">
              Stop {currentStopIndex + 1} of {totalStops}
            </div>
          </div>
        </div>

        {/* Progress dots */}
        <div className="hidden sm:flex items-center gap-1.5">
          {tourData.map((_, i) => (
            <button
              key={i}
              onClick={() => onSelectStop(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === currentStopIndex
                  ? 'w-6 bg-blue-500'
                  : i < currentStopIndex
                  ? 'w-2 bg-emerald-500'
                  : 'w-2 bg-slate-700'
              }`}
            />
          ))}
        </div>

        <button
          onClick={onExit}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          title="Exit Tour"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tour Content */}
      <div className="mt-3.5 space-y-2.5">
        {currentStop.image && (
          <div className="relative h-28 w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
            <img
              src={currentStop.image}
              alt={currentStop.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
            <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-xs">
              <span className="font-bold text-white drop-shadow flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-400" />
                {currentStop.title}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-900/80 text-[10px] text-amber-300 border border-amber-400/40">
                Stop {currentStopIndex + 1}
              </span>
            </div>
          </div>
        )}

        {!currentStop.image && (
          <div className="flex items-center justify-between">
            <h4 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-400" />
              {currentStop.title}
            </h4>
          </div>
        )}

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {currentStop.description}
        </p>

        {/* Highlights */}
        {currentStop.highlights && currentStop.highlights.length > 0 && (
          <div className="pt-1 flex flex-wrap gap-1.5">
            {currentStop.highlights.map((h, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] bg-slate-900 text-slate-300 border border-slate-800"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                {h}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
        <button
          onClick={onPrev}
          disabled={currentStopIndex === 0}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-slate-900 text-slate-200 border border-slate-800 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <span className="text-xs font-medium text-slate-400">
          {currentStopIndex + 1} / {totalStops}
        </span>

        {currentStopIndex < totalStops - 1 ? (
          <button
            onClick={onNext}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 transition"
          >
            Next Stop
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onExit}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 transition"
          >
            Complete Tour
            <CheckCircle2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
