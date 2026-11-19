'use client';

import React from 'react';
import {
  X,
  Compass,
  CheckCircle2,
  BookOpen,
  Building as BuildingIcon,
  Layers,
  MapPin,
  ExternalLink,
  Share2,
  Move,
} from 'lucide-react';
import { Building } from '@/types/campus';

interface BuildingDrawerProps {
  building: Building | null;
  onClose: () => void;
  onStartNavigation: (destinationId: string) => void;
  onSelectNearby: (nearbyId: string) => void;
  onOpenEditor?: (buildingId: string) => void;
}

export const BuildingDrawer: React.FC<BuildingDrawerProps> = ({
  building,
  onClose,
  onStartNavigation,
  onSelectNearby,
  onOpenEditor,
}) => {
  if (!building) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[440px] z-40 bg-slate-950/95 backdrop-blur-2xl border-l border-slate-800 shadow-2xl flex flex-col transition-all duration-300 animate-in slide-in-from-right">
      {/* Top Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800/80 bg-slate-900/60">
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase flex items-center gap-1 ${
              building.status === 'VERIFIED'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            {building.status}
          </span>
          <span className="text-xs text-slate-400">{building.category}</span>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 text-slate-200">
        {/* Title and Alternate Names */}
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {building.name}
          </h2>
          {building.alternateNames.length > 0 && (
            <p className="text-xs text-slate-400 mt-1">
              Also known as: {building.alternateNames.join(' • ')}
            </p>
          )}
        </div>

        {/* Action Buttons: Navigate Here & Move Block */}
        <div className="flex gap-2.5">
          <button
            onClick={() => onStartNavigation(building.id)}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition transform active:scale-95"
          >
            <Compass className="w-4 h-4" />
            Navigate Here
          </button>
          {onOpenEditor && (
            <button
              onClick={() => onOpenEditor(building.id)}
              className="flex items-center justify-center gap-1.5 py-3 px-3.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 font-semibold text-xs border border-amber-500/30 transition transform active:scale-95"
              title="Move this block to a new position"
            >
              <Move className="w-4 h-4" />
              <span>Move Block</span>
            </button>
          )}
        </div>

        {/* Architectural Twin Specifications Card */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-2 text-xs font-bold text-white">
              <BuildingIcon className="w-4 h-4 text-blue-400" />
              {building.dimensions.floors > 0
                ? `${building.dimensions.floors}-Story Architectural Structure`
                : 'Campus Infrastructure Facility'}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
              Height: {building.dimensions.height}m
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-800/80">
            <div>
              <span className="text-slate-400">Footprint:</span>{' '}
              <span className="font-mono font-semibold text-slate-200">
                {building.dimensions.outerWidth}m × {building.dimensions.outerLength}m
              </span>
            </div>
            <div>
              <span className="text-slate-400">Coordinates:</span>{' '}
              <span className="font-mono text-slate-200">
                {building.gps.latitude.toFixed(4)}°N, {building.gps.longitude.toFixed(4)}°E
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Overview
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            {building.description}
          </p>
        </div>

        {/* Architectural Features */}
        {building.architecturalFeatures && building.architecturalFeatures.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Architectural Specifications
            </h3>
            <ul className="space-y-1.5">
              {building.architecturalFeatures.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Departments */}
        {building.departments.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              Academic Departments
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {building.departments.map((dept) => (
                <span
                  key={dept}
                  className="px-2.5 py-1 rounded-lg text-xs bg-emerald-950/40 text-emerald-300 border border-emerald-800/40"
                >
                  {dept}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Facilities & Labs */}
        {building.facilities.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <BuildingIcon className="w-3.5 h-3.5 text-blue-400" />
              Key Facilities & Labs
            </h3>
            <div className="space-y-1.5">
              {building.facilities.map((fac) => (
                <div
                  key={fac}
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300"
                >
                  {fac}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Floor Information */}
        {building.floors.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              Floor Directory
            </h3>
            <div className="space-y-2">
              {building.floors.map((fl) => (
                <div
                  key={fl.floor}
                  className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800"
                >
                  <div className="text-xs font-semibold text-amber-300 mb-0.5">
                    {fl.floor}
                  </div>
                  <div className="text-xs text-slate-300">
                    {fl.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Nearby Locations */}
        {building.nearbyLocations.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Nearby Campus Locations
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {building.nearbyLocations.map((nbId) => (
                <button
                  key={nbId}
                  onClick={() => onSelectNearby(nbId)}
                  className="px-3 py-1.5 rounded-xl text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                >
                  {nbId.replace('vcet-', '').replace('-', ' ').toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
