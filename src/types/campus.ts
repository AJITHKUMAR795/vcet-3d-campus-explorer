export type VerificationStatus = 'VERIFIED' | 'ESTIMATED' | 'PLACEHOLDER';

export type BuildingCategory =
  | 'Academic & Administrative'
  | 'Academic'
  | 'Amenities'
  | 'Laboratories'
  | 'Events & Cultural'
  | 'Residential'
  | 'Sports'
  | 'Infrastructure'
  | 'Surrounding Context';

export interface RoadSegment {
  id: string;
  name: string;
  category: 'highway' | 'avenue' | 'walkway' | 'loop' | 'crosswalk';
  position: [number, number, number]; // [x, y, z] in local meters
  width: number;
  length: number;
  rotationY: number; // in radians
  color?: string;
  isPedestrian?: boolean;
}

export interface TreeItem {
  id: string;
  name: string;
  position: [number, number, number];
  scale: number;
  type?: 'canopy' | 'palm';
}

export interface FloorInfo {
  floor: string;
  description: string;
}

export interface BuildingDimensions {
  outerWidth: number;
  outerLength: number;
  courtyardWidth?: number;
  courtyardLength?: number;
  mainWingWidth?: number;
  mainWingLength?: number;
  extWingWidth?: number;
  extWingLength?: number;
  height: number;
  floors: number;
}

export interface GPSCoordinates {
  latitude: number;
  longitude: number;
}

export interface Building {
  id: string;
  name: string;
  alternateNames: string[];
  category: BuildingCategory;
  status: VerificationStatus;
  position: [number, number, number]; // [x, y, z] in local meters
  rotation: [number, number, number];
  dimensions: BuildingDimensions;
  gps: GPSCoordinates;
  image?: string;
  description: string;
  architecturalFeatures: string[];
  departments: string[];
  facilities: string[];
  floors: FloorInfo[];
  nearbyLocations: string[];
  color: string;
  roofColor: string;
}

export interface Facility {
  id: string;
  name: string;
  category: string;
  buildingId: string;
  buildingName: string;
  floor: string;
  keywords: string[];
}

export interface NavigationNode {
  id: string;
  name: string;
  localX: number;
  localY: number;
  localZ: number;
  buildingId?: string | null;
  type: 'waypoint';
  gps: [number, number];
}

export interface NavigationEdge {
  id: string;
  from: string;
  to: string;
  lengthMeters: number;
  type: string;
  accessible: boolean;
}

export interface NavigationRoute {
  pathNodes: NavigationNode[];
  totalDistanceMeters: number;
  estimatedMinutes: number;
  directions: string[];
}

export interface TourStop {
  id: string;
  title: string;
  buildingId: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  headline: string;
  description: string;
  image?: string;
  highlights: string[];
}
