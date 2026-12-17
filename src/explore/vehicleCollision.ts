export interface VehicleOBB {
  x: number;
  z: number;
  yaw: number;
  halfW: number;
  halfL: number;
}

const MAX_TRAFFIC_OBBS = 16;
const liveTrafficOBBs: VehicleOBB[] = Array.from({ length: MAX_TRAFFIC_OBBS }, () => ({
  x: 0,
  z: 0,
  yaw: 0,
  halfW: 1,
  halfL: 2.2,
}));
let activeTrafficCount = 0;

const liveDrivableCarOBB: VehicleOBB = {
  x: -20,
  z: 74,
  yaw: 0,
  halfW: 1.06,
  halfL: 2.32,
};

/** Updates the live OBB list for active AI traffic cars and buses. */
export function setTrafficOBB(
  index: number,
  x: number,
  z: number,
  yaw: number,
  halfW: number,
  halfL: number
): void {
  if (index < 0 || index >= MAX_TRAFFIC_OBBS) return;
  const obb = liveTrafficOBBs[index];
  obb.x = x;
  obb.z = z;
  obb.yaw = yaw;
  obb.halfW = halfW;
  obb.halfL = halfL;
}

export function setActiveTrafficCount(count: number): void {
  activeTrafficCount = Math.max(0, Math.min(MAX_TRAFFIC_OBBS, count));
}

export function setDrivableCarOBB(x: number, z: number, yaw: number): void {
  liveDrivableCarOBB.x = x;
  liveDrivableCarOBB.z = z;
  liveDrivableCarOBB.yaw = yaw;
}

export function getDrivableCarOBB(): VehicleOBB {
  return liveDrivableCarOBB;
}

export function getActiveTrafficCount(): number {
  return activeTrafficCount;
}

export function getTrafficOBB(index: number): VehicleOBB {
  return liveTrafficOBBs[index];
}

/**
 * Resolves a 2D circle (person or vehicle) against an oriented rectangular vehicle footprint,
 * returning [newX, newZ] and whether penetration occurred.
 */
export function resolveCircleAgainstOBB(
  px: number,
  pz: number,
  radius: number,
  box: VehicleOBB
): [number, number, boolean] {
  const dx = px - box.x;
  const dz = pz - box.z;
  const maxReach = radius + Math.hypot(box.halfW, box.halfL);
  if (Math.abs(dx) > maxReach || Math.abs(dz) > maxReach) {
    return [px, pz, false];
  }

  const cos = Math.cos(box.yaw);
  const sin = Math.sin(box.yaw);

  // Transform world delta into vehicle local axes: localX along (cos, -sin), localZ along (sin, cos)
  const localX = dx * cos - dz * sin;
  const localZ = dx * sin + dz * cos;

  const clampedX = Math.max(-box.halfW, Math.min(box.halfW, localX));
  const clampedZ = Math.max(-box.halfL, Math.min(box.halfL, localZ));

  const diffX = localX - clampedX;
  const diffZ = localZ - clampedZ;
  const distSq = diffX * diffX + diffZ * diffZ;

  if (distSq >= radius * radius) {
    return [px, pz, false];
  }

  let pushedLocalX = localX;
  let pushedLocalZ = localZ;

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    pushedLocalX += (diffX / dist) * push;
    pushedLocalZ += (diffZ / dist) * push;
  } else {
    // Circle center sits strictly inside the vehicle footprint: push cleanly out nearest side
    const penLeft = localX + box.halfW;
    const penRight = box.halfW - localX;
    const penFront = box.halfL - localZ;
    const penBack = localZ + box.halfL;
    const minPen = Math.min(penLeft, penRight, penFront, penBack);
    if (minPen === penLeft) {
      pushedLocalX = -box.halfW - radius;
    } else if (minPen === penRight) {
      pushedLocalX = box.halfW + radius;
    } else if (minPen === penBack) {
      pushedLocalZ = -box.halfL - radius;
    } else {
      pushedLocalZ = box.halfL + radius;
    }
  }

  // Transform local pushed coordinates back to world space
  const worldX = box.x + pushedLocalX * cos + pushedLocalZ * sin;
  const worldZ = box.z - pushedLocalX * sin + pushedLocalZ * cos;
  return [worldX, worldZ, true];
}
