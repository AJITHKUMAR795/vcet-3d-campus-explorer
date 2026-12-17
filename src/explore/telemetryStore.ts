import { useSyncExternalStore } from 'react';
import { ExploreTelemetry } from './types';

export const INITIAL_EXPLORE_TELEMETRY: ExploreTelemetry = {
  playerPos: [-12, 0.1, 78],
  playerYaw: 0,
  carPos: [-20, 0.02, 74],
  carYaw: 0,
  inCar: false,
  speedKmh: 0,
  gear: '1',
  currentZone: 'VCET ENTRANCE GATE 2 & SHADED PARKING',
  nearbyPrompt: null,
  waypointDistanceMeters: null,
  waypointBearingRad: null,
};

let currentTelemetry: ExploreTelemetry = INITIAL_EXPLORE_TELEMETRY;
const listeners = new Set<() => void>();

/** Updates the explore telemetry snapshot and notifies HUD subscribers without triggering root React re-renders. */
export function publishExploreTelemetry(next: ExploreTelemetry): void {
  currentTelemetry = next;
  listeners.forEach((listener) => listener());
}

/** Reads the latest explore telemetry snapshot synchronously. */
export function getExploreTelemetry(): ExploreTelemetry {
  return currentTelemetry;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Subscribes a UI component directly to explore telemetry updates. */
export function useExploreTelemetry(): ExploreTelemetry {
  return useSyncExternalStore(subscribe, getExploreTelemetry, getExploreTelemetry);
}
