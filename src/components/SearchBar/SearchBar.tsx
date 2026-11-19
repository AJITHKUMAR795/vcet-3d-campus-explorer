'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, MapPin, Building as BuildingIcon, BookOpen, Wrench, Compass, X } from 'lucide-react';
import { Building, Facility } from '@/types/campus';
import facilitiesData from '@/data/facilities.json';

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  buildingId: string;
  type: 'building' | 'facility';
}

interface SearchBarProps {
  buildings: Building[];
  onSelectBuilding: (buildingId: string) => void;
  onOpenNavigation?: (destinationBuildingId: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  buildings,
  onSelectBuilding,
  onOpenNavigation,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const facilities = facilitiesData as Facility[];

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results: SearchResultItem[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matched: SearchResultItem[] = [];

    // Search buildings
    for (const b of buildings) {
      const matchName = b.name.toLowerCase().includes(q);
      const matchAlt = b.alternateNames.some((alt) => alt.toLowerCase().includes(q));
      const matchDept = b.departments.some((d) => d.toLowerCase().includes(q));

      if (matchName || matchAlt || matchDept) {
        matched.push({
          id: b.id,
          title: b.name,
          subtitle: b.category,
          category: 'Building',
          buildingId: b.id,
          type: 'building',
        });
      }
    }

    // Search facilities, labs, and departments
    for (const f of facilities) {
      const matchName = f.name.toLowerCase().includes(q);
      const matchKeyword = f.keywords.some((kw) => kw.toLowerCase().includes(q));
      const matchCategory = f.category.toLowerCase().includes(q);

      if (matchName || matchKeyword || matchCategory) {
        // Avoid duplicate if building is already matched with same title
        if (!matched.some((m) => m.title === f.name)) {
          matched.push({
            id: f.id,
            title: f.name,
            subtitle: `${f.buildingName} • ${f.floor}`,
            category: f.category,
            buildingId: f.buildingId,
            type: 'facility',
          });
        }
      }
    }

    return matched.slice(0, 8); // Top 8 suggestions
  }, [query, buildings, facilities]);

  const handleSelectResult = (item: SearchResultItem) => {
    onSelectBuilding(item.buildingId);
    setQuery(item.title);
    setIsOpen(false);
  };

  const clearQuery = () => {
    setQuery('');
    setIsOpen(false);
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'building':
        return <BuildingIcon className="w-4 h-4 text-blue-400" />;
      case 'department':
        return <BookOpen className="w-4 h-4 text-emerald-400" />;
      case 'laboratories':
        return <Wrench className="w-4 h-4 text-amber-400" />;
      default:
        return <MapPin className="w-4 h-4 text-sky-400" />;
    }
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-md sm:max-w-lg z-30">
      {/* Search Input Bar */}
      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-700/80 shadow-2xl focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30 transition-all">
        <Search className="w-5 h-5 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search VCET buildings, labs, departments (e.g. CSE, Hostel)..."
          className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-none"
        />
        {query && (
          <button
            onClick={clearQuery}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 py-2 rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-slate-700/80 shadow-2xl overflow-hidden divide-y divide-slate-800/60 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-3.5 py-1 text-[11px] font-semibold tracking-wider uppercase text-slate-400">
            Search Results ({results.length})
          </div>
          {results.map((item) => (
            <div
              key={item.id}
              onClick={() => handleSelectResult(item)}
              className="flex items-center justify-between px-3.5 py-2.5 hover:bg-slate-800/80 cursor-pointer transition group"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/50 group-hover:scale-105 transition shrink-0">
                  {getCategoryIcon(item.category)}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 truncate group-hover:text-blue-400 transition">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {item.subtitle}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {item.category}
                </span>
                {onOpenNavigation && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenNavigation(item.buildingId);
                      setIsOpen(false);
                    }}
                    title="Get walking directions"
                    className="p-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600 text-blue-300 hover:text-white transition"
                  >
                    <Compass className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Suggested Quick Tags when empty and focused */}
      {isOpen && !query && (
        <div className="absolute left-0 right-0 mt-2 p-3 rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-slate-700/80 shadow-2xl">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Popular Destinations
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Square Block', id: 'vcet-square-block' },
              { label: 'L-Block', id: 'vcet-l-block' },
              { label: 'Girls Hostel', id: 'vcet-girls-hostel' },
              { label: 'Canteen', id: 'vcet-canteen' },
              { label: 'Auditorium', id: 'vcet-auditorium' },
              { label: 'Computer Science', id: 'vcet-square-block' },
              { label: 'Workshops', id: 'vcet-workshops' },
              { label: 'Sports Ground', id: 'vcet-sports-ground' },
            ].map((tag) => (
              <button
                key={tag.label}
                onClick={() => {
                  onSelectBuilding(tag.id);
                  setIsOpen(false);
                }}
                className="px-2.5 py-1 rounded-xl text-xs bg-slate-800/80 hover:bg-blue-600 text-slate-300 hover:text-white border border-slate-700/60 transition"
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
