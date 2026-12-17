'use client';

import React, { useRef, useState } from 'react';
import { ArrowUp, KeyRound, Zap } from 'lucide-react';
import { NearbyPrompt, TouchInputState } from '../types';

interface MobileExploreControlsProps {
  touchInputRef: React.MutableRefObject<TouchInputState>;
  inCar: boolean;
  nearbyPrompt: NearbyPrompt | null;
  onInteract: () => void;
}

export const MobileExploreControls: React.FC<MobileExploreControlsProps> = ({
  touchInputRef,
  inCar,
  nearbyPrompt,
  onInteract,
}) => {
  const padRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [sprintOn, setSprintOn] = useState(false);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnob({ x: dx, y: dy });
    touchInputRef.current.moveX = dx / maxR;
    touchInputRef.current.moveY = -dy / maxR;
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    touchInputRef.current.moveX = 0;
    touchInputRef.current.moveY = 0;
  };

  return (
    <div className="md:hidden fixed inset-x-0 bottom-36 z-30 pointer-events-none px-4 flex items-end justify-between">
      {/* Left Virtual Joystick */}
      <div
        ref={padRef}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) updateStick(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) updateStick(t.clientX, t.clientY);
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
        className="pointer-events-auto relative w-24 h-24 rounded-full bg-slate-950/60 border-2 border-cyan-400/40 backdrop-blur-md flex items-center justify-center touch-none"
      >
        <div
          className="w-10 h-10 rounded-full bg-cyan-400/80 border-2 border-white shadow-lg"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right Touch Action Pills */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        {nearbyPrompt && (
          <button
            onClick={onInteract}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs shadow-lg active:scale-95"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{nearbyPrompt.label}</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          {!inCar && (
            <button
              onClick={() => {
                const next = !sprintOn;
                setSprintOn(next);
                touchInputRef.current.sprint = next;
              }}
              className={`p-3 rounded-full border shadow-lg transition ${
                sprintOn
                  ? 'bg-cyan-400 text-slate-950 border-white'
                  : 'bg-slate-900/80 text-slate-200 border-slate-700'
              }`}
              title="Toggle Sprint"
            >
              <Zap className="w-4 h-4" />
            </button>
          )}
          {!inCar && (
            <button
              onTouchStart={() => {
                touchInputRef.current.jumpPressed = true;
              }}
              onClick={() => {
                touchInputRef.current.jumpPressed = true;
              }}
              className="p-3.5 rounded-full bg-slate-900/85 text-white border border-cyan-400/40 shadow-lg active:scale-90"
              title="Jump"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
