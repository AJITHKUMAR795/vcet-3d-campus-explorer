'use client';

import React, { useEffect, useRef } from 'react';
import { Navigation } from 'lucide-react';
import { Building, RoadSegment } from '@/types/campus';
import { ExploreTelemetry, WaypointTarget } from '../types';

interface CircularMinimapProps {
  buildings: Building[];
  roads: RoadSegment[];
  telemetry: ExploreTelemetry;
  waypoint: WaypointTarget | null;
  onOpenWorldMap: () => void;
}

export const CircularMinimap: React.FC<CircularMinimapProps> = ({
  buildings,
  roads,
  telemetry,
  waypoint,
  onOpenWorldMap,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const r = size / 2;
    const scale = 0.88; // pixels per meter
    const [px, , pz] = telemetry.playerPos;
    const yaw = telemetry.playerYaw;

    ctx.clearRect(0, 0, size, size);

    // Circular clip & dark radar background
    ctx.save();
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#07101f';
    ctx.fillRect(0, 0, size, size);

    // Transform world -> minimap rotated around player (player faces UP)
    ctx.save();
    ctx.translate(r, r);
    ctx.rotate(yaw);

    const toLocal = (wx: number, wz: number): [number, number] => [
      (wx - px) * scale,
      (wz - pz) * scale,
    ];

    // Draw Roads
    for (const road of roads) {
      const [rx, rz] = toLocal(road.position[0], road.position[2]);
      ctx.save();
      ctx.translate(rx, rz);
      ctx.rotate(-(road.rotationY || 0));
      ctx.fillStyle = road.category === 'highway' ? '#1e3a5f' : '#162844';
      ctx.fillRect(
        (-road.width * scale) / 2,
        (-road.length * scale) / 2,
        road.width * scale,
        road.length * scale
      );
      if (road.category === 'highway') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(
          (-road.width * scale) / 2,
          (-road.length * scale) / 2,
          road.width * scale,
          road.length * scale
        );
      }
      ctx.restore();
    }

    // Draw Buildings
    for (const b of buildings) {
      const [bx, bz] = toLocal(b.position[0], b.position[2]);
      const bw = (b.dimensions.outerWidth || 16) * scale;
      const bl = (b.dimensions.outerLength || 16) * scale;
      ctx.save();
      ctx.translate(bx, bz);
      ctx.rotate(-(b.rotation[1] || 0));

      if (b.id.includes('sports-ground') || b.id.includes('sports-courts')) {
        ctx.fillStyle = 'rgba(194, 65, 12, 0.35)';
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.6)';
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      }
      ctx.lineWidth = 1;
      ctx.fillRect(-bw / 2, -bl / 2, bw, bl);
      ctx.strokeRect(-bw / 2, -bl / 2, bw, bl);
      ctx.restore();
    }

    // Draw Orange GPS Route Line + Waypoint Pin
    if (waypoint) {
      const [wx, wz] = toLocal(waypoint.x, waypoint.z);
      ctx.beginPath();
      ctx.setLineDash([4, 3]);
      ctx.moveTo(0, 0);
      ctx.lineTo(wx, wz);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(wx, wz, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fb923c';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Draw Car Cyan Diamond (when not driving)
    if (!telemetry.inCar) {
      const [cx, cz] = toLocal(telemetry.carPos[0], telemetry.carPos[2]);
      ctx.save();
      ctx.translate(cx, cz);
      ctx.rotate(-telemetry.carYaw);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(-3.5, -5, 7, 10);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(-3.5, -5, 7, 10);
      ctx.restore();
    }

    ctx.restore();

    // Subtle radar crosshair rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(r, r, r * 0.48, 0, Math.PI * 2);
    ctx.stroke();

    // Center Player Red Directional Arrow (Always pointing up)
    ctx.save();
    ctx.translate(r, r);
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fillStyle = telemetry.inCar ? '#22d3ee' : '#ef4444';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }, [buildings, roads, telemetry, waypoint]);

  // North indicator angle on rim
  const northX = Math.sin(telemetry.playerYaw);
  const northY = -Math.cos(telemetry.playerYaw);
  const rimR = 66;

  return (
    <div className="flex flex-col items-start gap-1.5 select-none">
      {/* Waypoint Distance Pill above minimap */}
      {waypoint && telemetry.waypointDistanceMeters !== null && (
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/90 border border-orange-500/50 text-[11px] font-bold tracking-wider text-orange-400 shadow-lg backdrop-blur-md">
          <Navigation
            className="w-3 h-3 text-orange-400 transition-transform"
            style={{
              transform: `rotate(${Math.round(((telemetry.waypointBearingRad || 0) * 180) / Math.PI)}deg)`,
            }}
          />
          <span>WAYPOINT {telemetry.waypointDistanceMeters} M</span>
        </div>
      )}

      {/* Circular Minimap Container */}
      <button
        onClick={onOpenWorldMap}
        title="Click or press M to open Full Campus Map"
        className="relative w-[136px] h-[136px] sm:w-[144px] sm:h-[144px] rounded-full bg-slate-950/90 border-2 border-cyan-400/50 shadow-[0_0_24px_rgba(34,211,238,0.2)] hover:border-cyan-300 transition group cursor-pointer"
      >
        <canvas
          ref={canvasRef}
          width={144}
          height={144}
          className="w-full h-full rounded-full"
        />

        {/* Rotating N (North) Compass Badge */}
        <div
          className="absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full bg-slate-950 border border-cyan-400 text-[10px] font-black text-white flex items-center justify-center shadow"
          style={{
            left: `calc(50% + ${northX * rimR}px)`,
            top: `calc(50% + ${northY * rimR}px)`,
          }}
        >
          N
        </div>

        {/* Hover badge */}
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9px] font-bold tracking-widest text-slate-300 uppercase">
          M · MAP
        </span>
      </button>
    </div>
  );
};
