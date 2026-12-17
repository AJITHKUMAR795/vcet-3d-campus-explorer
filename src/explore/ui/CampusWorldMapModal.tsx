'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, Compass, MapPin, Trash2 } from 'lucide-react';
import { Building, RoadSegment } from '@/types/campus';
import { WaypointTarget } from '../types';
import { useExploreTelemetry } from '../telemetryStore';

interface CampusWorldMapModalProps {
  isOpen: boolean;
  buildings: Building[];
  roads: RoadSegment[];
  waypoint: WaypointTarget | null;
  onSetWaypoint: (wp: WaypointTarget | null) => void;
  onClose: () => void;
}

export const CampusWorldMapModal: React.FC<CampusWorldMapModalProps> = ({
  isOpen,
  buildings,
  roads,
  waypoint,
  onSetWaypoint,
  onClose,
}) => {
  const telemetry = useExploreTelemetry();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pan, setPan] = useState({ x: 18, y: 15 }); // center slightly around VCET core
  const [zoom, setZoom] = useState(1.9);
  const dragRef = useRef<{ active: boolean; moved: boolean; lx: number; ly: number }>({
    active: false,
    moved: false,
    lx: 0,
    ly: 0,
  });

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#050b16';
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    const gridStep = 40 * zoom;
    for (let gx = (cx + pan.x * zoom) % gridStep; gx < w; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = (cy + pan.y * zoom) % gridStep; gy < h; gy += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    const toScreen = (wx: number, wz: number): [number, number] => [
      cx + (wx + pan.x) * zoom,
      cy + (wz + pan.y) * zoom,
    ];

    // Draw Roads
    for (const road of roads) {
      const [rx, rz] = toScreen(road.position[0], road.position[2]);
      ctx.save();
      ctx.translate(rx, rz);
      ctx.rotate(-(road.rotationY || 0));
      ctx.fillStyle = road.category === 'highway' ? '#1e3a5f' : '#13233c';
      ctx.fillRect(
        (-road.width * zoom) / 2,
        (-road.length * zoom) / 2,
        road.width * zoom,
        road.length * zoom
      );
      ctx.restore();
    }

    // Draw Buildings + Labels
    for (const b of buildings) {
      const [bx, bz] = toScreen(b.position[0], b.position[2]);
      const bw = (b.dimensions.outerWidth || 16) * zoom;
      const bl = (b.dimensions.outerLength || 16) * zoom;
      ctx.save();
      ctx.translate(bx, bz);
      ctx.rotate(-(b.rotation[1] || 0));

      if (b.id.includes('sports-ground') || b.id.includes('sports-courts')) {
        ctx.fillStyle = 'rgba(194, 65, 12, 0.32)';
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.65)';
      } else if (b.id.includes('gate')) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.3)';
        ctx.strokeStyle = '#34d399';
      } else {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      }
      ctx.lineWidth = 1.4;
      ctx.fillRect(-bw / 2, -bl / 2, bw, bl);
      ctx.strokeRect(-bw / 2, -bl / 2, bw, bl);
      ctx.restore();

      // Label
      ctx.font = '600 10px sans-serif';
      ctx.fillStyle = b.id.includes('gate') ? '#6ee7b7' : '#cbd5e1';
      ctx.textAlign = 'center';
      ctx.fillText(b.name.replace('VCET ', '').replace(' (Square Block)', ''), bx, bz + 3);
    }

    // Waypoint route & pin
    if (waypoint) {
      const [px, pz] = toScreen(telemetry.playerPos[0], telemetry.playerPos[2]);
      const [wx, wz] = toScreen(waypoint.x, waypoint.z);

      ctx.beginPath();
      ctx.setLineDash([7, 5]);
      ctx.moveTo(px, pz);
      ctx.lineTo(wx, wz);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(wx, wz, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#fdba74';
      ctx.fillText(waypoint.label, wx, wz - 13);
    }

    // Car Marker
    const [carX, carZ] = toScreen(telemetry.carPos[0], telemetry.carPos[2]);
    ctx.save();
    ctx.translate(carX, carZ);
    ctx.rotate(-telemetry.carYaw);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(-5, -8, 10, 16);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-5, -8, 10, 16);
    ctx.restore();

    // Player Arrow
    const [plX, plZ] = toScreen(telemetry.playerPos[0], telemetry.playerPos[2]);
    ctx.save();
    ctx.translate(plX, plZ);
    ctx.rotate(-telemetry.playerYaw);
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }, [isOpen, buildings, roads, telemetry, waypoint, pan, zoom]);

  if (!isOpen) return null;

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dragRef.current.moved) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const wx = (sx - canvas.width / 2) / zoom - pan.x;
    const wz = (sy - canvas.height / 2) / zoom - pan.y;

    // Snap label if clicked inside/near a building
    let label = 'CUSTOM PIN';
    let buildingId: string | undefined;
    for (const b of buildings) {
      const d = Math.hypot(wx - b.position[0], wz - b.position[2]);
      if (d < Math.max(b.dimensions.outerWidth || 16, b.dimensions.outerLength || 16) * 0.65) {
        label = b.name.replace('VCET ', '');
        buildingId = b.id;
        break;
      }
    }
    onSetWaypoint({ x: wx, z: wz, label, buildingId });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center p-3 sm:p-6">
      {/* Top Bar (Shibuya World Map style) */}
      <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 mb-3 px-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl sm:text-2xl font-black italic tracking-wider text-white">
            AJITH IN VCET · MAP
          </h2>
          <div className="hidden sm:flex items-center gap-3 text-[11px] font-bold tracking-wider text-slate-300">
            <span className="flex items-center gap-1">
              <span className="text-red-500">▲</span> YOU
            </span>
            <span className="flex items-center gap-1">
              <span className="text-cyan-400">■</span> CAR
            </span>
            <span className="flex items-center gap-1">
              <span className="text-orange-400">●</span> WAYPOINT
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {waypoint && (
            <button
              onClick={() => onSetWaypoint(null)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-300 text-xs font-bold transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Pin
            </button>
          )}
          <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>N ↑</span>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-600 transition"
          >
            <span>M / ESC CLOSE</span>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Circular / Framed Vector Map */}
      <div className="relative w-full max-w-5xl flex-1 min-h-[340px] max-h-[75vh] rounded-3xl border-2 border-red-500/40 bg-[#050b16] overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.12)]">
        <canvas
          ref={canvasRef}
          width={980}
          height={640}
          onClick={handleCanvasClick}
          onMouseDown={(e) => {
            dragRef.current = { active: true, moved: false, lx: e.clientX, ly: e.clientY };
          }}
          onMouseMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.lx;
            const dy = e.clientY - dragRef.current.ly;
            if (Math.hypot(dx, dy) > 3) dragRef.current.moved = true;
            dragRef.current.lx = e.clientX;
            dragRef.current.ly = e.clientY;
            setPan((p) => ({ x: p.x + dx / zoom, y: p.y + dy / zoom }));
          }}
          onMouseUp={() => {
            dragRef.current.active = false;
          }}
          onWheel={(e) => {
            e.preventDefault();
            setZoom((z) => Math.max(0.8, Math.min(4.2, z - e.deltaY * 0.0015)));
          }}
          className="w-full h-full cursor-crosshair"
        />

        {/* Quick Building Pin Chips */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-xs sm:max-w-md pointer-events-auto">
          {['vcet-main-block', 'vcet-it-park', 'vcet-canteen', 'vcet-sports-ground', 'vcet-girls-hostel'].map((id) => {
            const b = buildings.find((item) => item.id === id);
            if (!b) return null;
            return (
              <button
                key={`wp-quick-${id}`}
                onClick={() =>
                  onSetWaypoint({
                    x: b.position[0],
                    z: b.position[2],
                    label: b.name.replace('VCET ', ''),
                    buildingId: b.id,
                  })
                }
                className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900/90 hover:bg-orange-500 hover:text-slate-950 border border-slate-700 text-[10px] font-bold text-slate-200 transition"
              >
                <MapPin className="w-2.5 h-2.5 text-orange-400" />
                {b.name.replace('VCET ', '').replace(' (Square Block)', '')}
              </button>
            );
          })}
        </div>

        {/* Scale Bar */}
        <div className="absolute bottom-3 right-4 flex items-center gap-2 text-[10px] font-mono text-slate-400 bg-slate-950/80 px-2.5 py-1 rounded border border-slate-800">
          <span
            className="inline-block h-1 bg-slate-300"
            style={{ width: `${Math.round(50 * zoom)}px` }}
          />
          <span>50 m</span>
        </div>
      </div>

      {/* Bottom Hint Bar */}
      <div className="mt-3 text-[11px] font-semibold tracking-widest uppercase text-slate-400">
        DRAG Pan · SCROLL Zoom · CLICK Drop GPS Pin · M / ESC Close
      </div>
    </div>
  );
};
