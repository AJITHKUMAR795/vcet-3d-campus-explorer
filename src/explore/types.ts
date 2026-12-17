export type AppViewMode = 'aerial' | 'explore';
export type ExplorePhase = 'title' | 'playing' | 'paused';
export type QualityPreset = 'low' | 'medium' | 'high' | 'ultra';

export interface ExploreSettings {
  quality: QualityPreset;
  resolutionScale: number; // 0.65 .. 1.5
  drawDistance: number; // 0.5 .. 1.0
  shadows: boolean;
  crowdDensity: number; // 0 .. 1
  trafficDensity: number; // 0 .. 1
  mouseSensitivity: number; // 0.4 .. 2.0
  audioMuted: boolean;
  campusVolume: number; // 0 .. 1
  carVolume: number; // 0 .. 1
  uiVolume: number; // 0 .. 1
}

export const QUALITY_PRESETS: Record<
  QualityPreset,
  Pick<ExploreSettings, 'resolutionScale' | 'drawDistance' | 'shadows' | 'crowdDensity' | 'trafficDensity'>
> = {
  low: {
    resolutionScale: 0.75,
    drawDistance: 0.55,
    shadows: false,
    crowdDensity: 0.25,
    trafficDensity: 0.3,
  },
  medium: {
    resolutionScale: 1.0,
    drawDistance: 0.75,
    shadows: true,
    crowdDensity: 0.55,
    trafficDensity: 0.55,
  },
  high: {
    resolutionScale: 1.0,
    drawDistance: 0.9,
    shadows: true,
    crowdDensity: 0.8,
    trafficDensity: 0.8,
  },
  ultra: {
    resolutionScale: 1.35,
    drawDistance: 1.0,
    shadows: true,
    crowdDensity: 1.0,
    trafficDensity: 1.0,
  },
};

export const DEFAULT_EXPLORE_SETTINGS: ExploreSettings = {
  quality: 'medium',
  resolutionScale: 1.0,
  drawDistance: 0.8,
  shadows: true,
  crowdDensity: 0.65,
  trafficDensity: 0.6,
  mouseSensitivity: 1.0,
  audioMuted: false,
  campusVolume: 0.6,
  carVolume: 0.65,
  uiVolume: 0.7,
};

export interface WaypointTarget {
  x: number;
  z: number;
  label: string;
  buildingId?: string;
}

export interface NearbyPrompt {
  action: 'enter-car' | 'exit-car' | 'inspect-building';
  key: 'E';
  label: string;
  buildingId?: string;
}

export interface ExploreTelemetry {
  playerPos: [number, number, number];
  playerYaw: number;
  carPos: [number, number, number];
  carYaw: number;
  inCar: boolean;
  speedKmh: number;
  gear: string;
  currentZone: string;
  nearbyPrompt: NearbyPrompt | null;
  waypointDistanceMeters: number | null;
  waypointBearingRad: number | null;
}

export interface TouchInputState {
  moveX: number; // -1..1
  moveY: number; // -1..1 (forward positive)
  sprint: boolean;
  jumpPressed: boolean;
}
