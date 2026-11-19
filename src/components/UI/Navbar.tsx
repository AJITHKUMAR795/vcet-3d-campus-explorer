'use client';

import React from 'react';
import { Sparkles, Footprints, Info } from 'lucide-react';
import { SearchBar } from '@/components/SearchBar/SearchBar';
import { Building } from '@/types/campus';

interface NavbarProps {
  buildings: Building[];
  onSelectBuilding: (id: string) => void;
  onOpenNavigation: (destinationId?: string) => void;
  onStartTour: () => void;
  onOpenAbout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  buildings,
  onSelectBuilding,
  onOpenNavigation,
  onStartTour,
  onOpenAbout,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-30 pointer-events-none p-3 sm:p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Brand Logo & College Title */}
        <div className="pointer-events-auto flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-slate-800/80 shadow-2xl">
          {/* Institutional Crest Shield */}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 border border-blue-400/30 flex items-center justify-center font-black text-white text-xs tracking-wider shadow-md">
            VCET
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xs font-bold text-white tracking-wide leading-tight">
              Velalar College of Engineering & Technology
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">
              3D Digital Twin • Erode, Tamil Nadu
            </p>
          </div>
        </div>

        {/* Central Search Bar */}
        <div className="pointer-events-auto flex-1 flex justify-center max-w-md sm:max-w-xl">
          <SearchBar
            buildings={buildings}
            onSelectBuilding={onSelectBuilding}
            onOpenNavigation={onOpenNavigation}
          />
        </div>

        {/* Quick Action CTAs (Desktop) */}
        <div className="pointer-events-auto hidden md:flex items-center gap-2">
          <button
            onClick={onStartTour}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-lg transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Campus Tour</span>
          </button>

          <button
            onClick={() => onOpenNavigation()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold backdrop-blur-md transition"
          >
            <Footprints className="w-3.5 h-3.5 text-blue-400" />
            <span>Directions</span>
          </button>

          <button
            onClick={onOpenAbout}
            className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs backdrop-blur-md transition"
            title="Institutional Information"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
