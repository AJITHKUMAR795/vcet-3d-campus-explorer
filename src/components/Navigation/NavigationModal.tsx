'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Compass,
  ArrowRight,
  Footprints,
  Clock,
  MapPin,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Building, NavigationRoute } from '@/types/campus';
import { findShortestPath } from '@/utils/pathfinding';

interface NavigationModalProps {
  buildings: Building[];
  initialDestinationId?: string | null;
  onClose: () => void;
  onRouteCalculated: (route: NavigationRoute | null) => void;
  onFocusRoute: (route: NavigationRoute) => void;
}

export const NavigationModal: React.FC<NavigationModalProps> = ({
  buildings,
  initialDestinationId,
  onClose,
  onRouteCalculated,
  onFocusRoute,
}) => {
  const [startId, setStartId] = useState<string>('vcet-main-gate');
  const [destId, setDestId] = useState<string>(
    initialDestinationId || 'vcet-square-block'
  );
  const [route, setRoute] = useState<NavigationRoute | null>(null);

  // Recalculate route whenever start or destination changes
  useEffect(() => {
    if (startId && destId) {
      const calculated = findShortestPath(startId, destId);
      setRoute(calculated);
      onRouteCalculated(calculated);
      if (calculated) {
        onFocusRoute(calculated);
      }
    } else {
      setRoute(null);
      onRouteCalculated(null);
    }
  }, [startId, destId]);

  const handleSwap = () => {
    const temp = startId;
    setStartId(destId);
    setDestId(temp);
  };

  const handleClear = () => {
    onRouteCalculated(null);
    onClose();
  };

  return (
    <div className="fixed top-20 left-4 sm:left-6 w-full max-w-sm sm:max-w-md z-40 bg-slate-950/95 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-2xl p-4 sm:p-5 text-slate-200 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
            <Footprints className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Campus Walking Navigation</h3>
            <p className="text-[11px] text-slate-400">A* Pathfinding on Pedestrian Network</p>
          </div>
        </div>
        <button
          onClick={handleClear}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Start and Destination Pickers */}
      <div className="mt-4 space-y-2.5 relative">
        {/* FROM */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
          <div className="flex-1">
            <label className="block text-[10px] uppercase font-bold text-slate-400">
              Starting Point
            </label>
            <select
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer mt-0.5"
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-900 text-white">
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* SWAP BUTTON */}
        <button
          onClick={handleSwap}
          title="Swap starting point and destination"
          className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white border border-slate-700 shadow-md transition z-10"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {/* TO */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shrink-0" />
          <div className="flex-1">
            <label className="block text-[10px] uppercase font-bold text-slate-400">
              Destination
            </label>
            <select
              value={destId}
              onChange={(e) => setDestId(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer mt-0.5"
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-900 text-white">
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Route Summary */}
      {route && (
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-blue-950/40 to-indigo-950/40 border border-blue-900/40">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" />
              <div>
                <div className="text-xs text-slate-400 font-medium">Est. Walking Time</div>
                <div className="text-base font-extrabold text-white">
                  ~{route.estimatedMinutes} min
                </div>
              </div>
            </div>

            <div className="h-8 w-px bg-slate-800" />

            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="text-xs text-slate-400 font-medium">Total Distance</div>
                <div className="text-base font-extrabold text-white">
                  {route.totalDistanceMeters} m
                </div>
              </div>
            </div>
          </div>

          {/* Step-by-Step Directions */}
          <div className="mt-3 max-h-48 overflow-y-auto space-y-1.5 pr-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Step-by-Step Directions ({route.directions.length})
            </div>
            {route.directions.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-900/60 border border-slate-800/60 text-xs text-slate-300"
              >
                <div className="w-4 h-4 rounded-full bg-blue-600/30 text-blue-300 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
