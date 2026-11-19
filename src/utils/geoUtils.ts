import { GPSCoordinates } from '@/types/campus';

export const VCET_ORIGIN: GPSCoordinates = {
  latitude: 11.323300,
  longitude: 77.675100,
};

const METERS_PER_DEG_LAT = 110574.0;
const METERS_PER_DEG_LON = 109150.0;

/**
 * Converts local Cartesian 3D coordinates (meters) to real-world GPS Latitude/Longitude
 */
export function localToGps(x: number, z: number, origin = VCET_ORIGIN): GPSCoordinates {
  const dLat = -z / METERS_PER_DEG_LAT;
  const dLon = x / METERS_PER_DEG_LON;
  return {
    latitude: origin.latitude + dLat,
    longitude: origin.longitude + dLon,
  };
}

/**
 * Converts GPS Latitude/Longitude to local Cartesian 3D coordinates (meters)
 */
export function gpsToLocal(lat: number, lon: number, origin = VCET_ORIGIN): [number, number] {
  const dLat = lat - origin.latitude;
  const dLon = lon - origin.longitude;
  const z = -dLat * METERS_PER_DEG_LAT;
  const x = dLon * METERS_PER_DEG_LON;
  return [x, z];
}

/**
 * Calculates Euclidean distance in meters between two local 2D points (x, z)
 */
export function getDistanceMeters(p1: [number, number], p2: [number, number]): number {
  const dx = p1[0] - p2[0];
  const dz = p1[1] - p2[1];
  return Math.sqrt(dx * dx + dz * dz);
}

/**
 * Computes compass bearing in degrees (0 = North, 90 = East, 180 = South, 270 = West)
 */
export function getBearing(p1: [number, number], p2: [number, number]): number {
  const dx = p2[0] - p1[0];
  const dz = p2[1] - p1[1]; // in our local frame, -z is North, +z is South
  const dy = -dz; // North is +dy
  let deg = (Math.atan2(dx, dy) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  return deg;
}

/**
 * Describes relative turn direction from current bearing to next bearing
 */
export function getTurnInstruction(prevBearing: number, nextBearing: number): string {
  let diff = (nextBearing - prevBearing + 360) % 360;
  if (diff > 180) diff -= 360;

  if (Math.abs(diff) < 20) return 'Continue straight';
  if (diff >= 20 && diff < 65) return 'Bear slightly right';
  if (diff >= 65 && diff < 120) return 'Turn right';
  if (diff >= 120 && diff < 165) return 'Make a sharp right';
  if (diff <= -20 && diff > -65) return 'Bear slightly left';
  if (diff <= -65 && diff > -120) return 'Turn left';
  if (diff <= -120 && diff > -165) return 'Make a sharp left';
  return 'Make a U-turn';
}
