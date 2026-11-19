/**
 * Solar position and lighting calculations for Erode, Tamil Nadu, India
 * Coordinates: 11.3233° N, 77.6751° E
 * Timezone: Asia/Kolkata (UTC +05:30)
 */

export interface SolarState {
  timeDecimal: number; // 0.0 to 24.0 hours
  formattedTime: string;
  isNight: boolean;
  phase: 'night' | 'dawn' | 'day' | 'golden_hour' | 'dusk';
  sunPosition: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  skyTurbidity: number;
  skyRayleigh: number;
  ambientIntensity: number;
  ambientColor: string;
  windowEmissiveIntensity: number;
  streetlightIntensity: number;
}

/**
 * Returns current Erode local time as decimal hours (e.g. 11.66 for 11:40 AM)
 */
export function getCurrentErodeTimeDecimal(): number {
  const now = new Date();
  // Get time in IST (UTC + 5:30)
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const erodeDate = new Date(utc + 5.5 * 3600000);
  return (
    erodeDate.getHours() +
    erodeDate.getMinutes() / 60 +
    erodeDate.getSeconds() / 3600
  );
}

/**
 * Format decimal hours to 12-hour string (e.g. "11:40 AM")
 */
export function formatTimeDecimal(timeDecimal: number): string {
  const hours = Math.floor(timeDecimal) % 24;
  const minutes = Math.floor((timeDecimal - Math.floor(timeDecimal)) * 60);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${displayHours}:${displayMinutes} ${period}`;
}

/**
 * Calculates realistic sun and atmospheric parameters based on Erode solar time
 */
export function calculateSolarState(timeDecimal: number): SolarState {
  // Approximate Sunrise at 06:05, Sunset at 18:00 in Erode
  const sunrise = 6.08;
  const sunset = 18.0;
  const isNight = timeDecimal < sunrise - 0.5 || timeDecimal > sunset + 0.5;

  let phase: SolarState['phase'] = 'day';
  if (timeDecimal >= 5.5 && timeDecimal < sunrise) {
    phase = 'dawn';
  } else if (timeDecimal >= sunrise && timeDecimal < 16.75) {
    phase = 'day';
  } else if (timeDecimal >= 16.75 && timeDecimal <= sunset) {
    phase = 'golden_hour';
  } else if (timeDecimal > sunset && timeDecimal <= 18.75) {
    phase = 'dusk';
  } else {
    phase = 'night';
  }

  // Sun orbit angle around local campus
  // Solar noon is at ~12:15 in Erode
  const solarAngle = ((timeDecimal - 12.25) / 12) * Math.PI; // -PI at midnight, 0 at noon, +PI at next midnight
  const sunElevation = Math.sin(solarAngle + Math.PI / 2); // 1.0 at noon, -1.0 at midnight
  const sunAzimuth = Math.sin(solarAngle);

  // 3D Sun position in world space
  const sunRadius = 240;
  const sunX = Math.sin(solarAngle) * sunRadius;
  const sunY = Math.max(-50, sunElevation * sunRadius);
  const sunZ = Math.cos(solarAngle) * 80;

  // Lighting parameters based on phase
  let sunColor = '#ffffff';
  let sunIntensity = 1.4;
  let skyTurbidity = 3;
  let skyRayleigh = 0.6;
  let ambientIntensity = 0.65;
  let ambientColor = '#ffffff';
  let windowEmissiveIntensity = 0.05;
  let streetlightIntensity = 0.0;

  if (phase === 'day') {
    sunColor = '#fffbeb';
    sunIntensity = 1.5;
    skyTurbidity = 3;
    skyRayleigh = 0.6;
    ambientIntensity = 0.65;
    ambientColor = '#ffffff';
    windowEmissiveIntensity = 0.05;
    streetlightIntensity = 0.0;
  } else if (phase === 'golden_hour') {
    sunColor = '#f97316'; // Deep warm amber
    sunIntensity = 1.2;
    skyTurbidity = 8;
    skyRayleigh = 2.5;
    ambientIntensity = 0.5;
    ambientColor = '#fdba74';
    windowEmissiveIntensity = 0.3;
    streetlightIntensity = 0.3;
  } else if (phase === 'dusk' || phase === 'dawn') {
    sunColor = '#ea580c';
    sunIntensity = 0.6;
    skyTurbidity = 10;
    skyRayleigh = 3.5;
    ambientIntensity = 0.35;
    ambientColor = '#60a5fa';
    windowEmissiveIntensity = 0.7;
    streetlightIntensity = 0.8;
  } else {
    // Night
    sunColor = '#93c5fd'; // Cool moonlight
    sunIntensity = 0.3;
    skyTurbidity = 12;
    skyRayleigh = 0.15;
    ambientIntensity = 0.2;
    ambientColor = '#1e3a8a';
    windowEmissiveIntensity = 0.9;
    streetlightIntensity = 1.0;
  }

  return {
    timeDecimal,
    formattedTime: formatTimeDecimal(timeDecimal),
    isNight,
    phase,
    sunPosition: [sunX, sunY, sunZ],
    sunColor,
    sunIntensity,
    skyTurbidity,
    skyRayleigh,
    ambientIntensity,
    ambientColor,
    windowEmissiveIntensity,
    streetlightIntensity,
  };
}
