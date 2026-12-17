import * as THREE from 'three';

interface TriData {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  cx: number;
  cy: number;
  cz: number;
  nx: number;
  ny: number;
  nz: number;
  minY: number;
  maxY: number;
}

const CELL_SIZE = 8;

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _e1 = new THREE.Vector3();
const _e2 = new THREE.Vector3();
const _norm = new THREE.Vector3();
const _tri = new THREE.Triangle();
const _probe = new THREE.Vector3();
const _closest = new THREE.Vector3();
const _instMat = new THREE.Matrix4();
const _worldMat = new THREE.Matrix4();

/**
 * Pure Three.js spatial-hash triangle collider compiled from static campus meshes.
 * Supports smooth walking across multi-floor slabs, staircases, entrance steps, and doorways.
 */
export class ExploreCampusCollider {
  private cells = new Map<string, TriData[]>();
  private triangleCount = 0;

  private constructor(cells: Map<string, TriData[]>, triangleCount: number) {
    this.cells = cells;
    this.triangleCount = triangleCount;
  }

  getTriangleCount(): number {
    return this.triangleCount;
  }

  static fromObject3D(root: THREE.Object3D): ExploreCampusCollider {
    root.updateMatrixWorld(true);
    const cells = new Map<string, TriData[]>();
    let triTotal = 0;

    const addTriangle = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number) => {
      _vA.set(ax, ay, az);
      _vB.set(bx, by, bz);
      _vC.set(cx, cy, cz);
      _e1.subVectors(_vB, _vA);
      _e2.subVectors(_vC, _vA);
      _norm.crossVectors(_e1, _e2);
      const len = _norm.length();
      if (len < 1e-6) return;
      const nx = _norm.x / len;
      const ny = _norm.y / len;
      const nz = _norm.z / len;

      const minX = Math.min(ax, bx, cx);
      const maxX = Math.max(ax, bx, cx);
      const trueMinY = Math.min(ay, by, cy);
      const trueMaxY = Math.max(ay, by, cy);
      const minZ = Math.min(az, bz, cz);
      const maxZ = Math.max(az, bz, cz);

      const tri: TriData = {
        ax, ay, az,
        bx, by, bz,
        cx, cy, cz,
        nx,
        ny,
        nz,
        minY: trueMinY,
        maxY: trueMaxY,
      };
      triTotal++;

      const cMinX = Math.floor(minX / CELL_SIZE);
      const cMaxX = Math.floor(maxX / CELL_SIZE);
      const cMinZ = Math.floor(minZ / CELL_SIZE);
      const cMaxZ = Math.floor(maxZ / CELL_SIZE);

      for (let gx = cMinX; gx <= cMaxX; gx++) {
        for (let gz = cMinZ; gz <= cMaxZ; gz++) {
          const key = `${gx},${gz}`;
          let arr = cells.get(key);
          if (!arr) {
            arr = [];
            cells.set(key, arr);
          }
          arr.push(tri);
        }
      }
    };

    const pushGeometry = (geo: THREE.BufferGeometry, mat: THREE.Matrix4) => {
      const pos = geo.getAttribute('position');
      if (!pos || pos.count === 0) return;
      const index = geo.getIndex();

      const readWorldVertex = (idx: number, out: THREE.Vector3) => {
        out.fromBufferAttribute(pos, idx).applyMatrix4(mat);
      };

      const v0 = new THREE.Vector3();
      const v1 = new THREE.Vector3();
      const v2 = new THREE.Vector3();

      if (index) {
        const arr = index.array;
        for (let i = 0; i + 2 < arr.length; i += 3) {
          readWorldVertex(arr[i], v0);
          readWorldVertex(arr[i + 1], v1);
          readWorldVertex(arr[i + 2], v2);
          addTriangle(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
        }
      } else {
        for (let i = 0; i + 2 < pos.count; i += 3) {
          readWorldVertex(i, v0);
          readWorldVertex(i + 1, v1);
          readWorldVertex(i + 2, v2);
          addTriangle(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
        }
      }
    };

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
      if (obj.userData?.noCollide) return;

      if (obj instanceof THREE.InstancedMesh) {
        for (let i = 0; i < obj.count; i++) {
          obj.getMatrixAt(i, _instMat);
          _worldMat.multiplyMatrices(obj.matrixWorld, _instMat);
          pushGeometry(obj.geometry, _worldMat);
        }
      } else {
        pushGeometry(obj.geometry, obj.matrixWorld);
      }
    });

    return new ExploreCampusCollider(cells, triTotal);
  }

  private getTrianglesNear(x: number, z: number, radius: number): TriData[] {
    const minGX = Math.floor((x - radius) / CELL_SIZE);
    const maxGX = Math.floor((x + radius) / CELL_SIZE);
    const minGZ = Math.floor((z - radius) / CELL_SIZE);
    const maxGZ = Math.floor((z + radius) / CELL_SIZE);
    const seen = new Set<TriData>();
    const out: TriData[] = [];

    for (let gx = minGX; gx <= maxGX; gx++) {
      for (let gz = minGZ; gz <= maxGZ; gz++) {
        const list = this.cells.get(`${gx},${gz}`);
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          if (!seen.has(t)) {
            seen.add(t);
            out.push(t);
          }
        }
      }
    }
    return out;
  }

  /**
   * Sample highest walkable floor surface under (x, z) below maxFeetY.
   */
  sampleGroundY(x: number, z: number, maxFeetY: number): number {
    const tris = this.getTrianglesNear(x, z, 0.35);
    let bestY = 0;

    for (let i = 0; i < tris.length; i++) {
      const t = tris[i];
      if (Math.abs(t.ny) < 0.45) continue; // Only walkable floor/ramp surfaces
      if (t.minY > maxFeetY) continue;

      // 2D barycentric point-in-triangle check on XZ
      const v0x = t.cx - t.ax;
      const v0z = t.cz - t.az;
      const v1x = t.bx - t.ax;
      const v1z = t.bz - t.az;
      const v2x = x - t.ax;
      const v2z = z - t.az;

      const dot00 = v0x * v0x + v0z * v0z;
      const dot01 = v0x * v1x + v0z * v1z;
      const dot02 = v0x * v2x + v0z * v2z;
      const dot11 = v1x * v1x + v1z * v1z;
      const dot12 = v1x * v2x + v1z * v2z;

      const denom = dot00 * dot11 - dot01 * dot01;
      if (Math.abs(denom) < 1e-8) continue;
      const inv = 1 / denom;
      const u = (dot11 * dot02 - dot01 * dot12) * inv;
      const v = (dot00 * dot12 - dot01 * dot02) * inv;

      if (u >= -0.02 && v >= -0.02 && u + v <= 1.04) {
        const hitY = t.ay + u * (t.cy - t.ay) + v * (t.by - t.ay);
        if (hitY <= maxFeetY && hitY > bestY) {
          bestY = hitY;
        }
      }
    }

    return bestY;
  }

  /**
   * Resolve horizontal obstacle collisions against vertical walls & pillars.
   * Ignores floors/ramps below stepUpHeight so player climbs stairs & steps cleanly.
   */
  resolveHorizontal(
    x: number,
    feetY: number,
    z: number,
    radius = 0.48,
    height = 1.75,
    stepHeight = 0.52
  ): [number, number] {
    let px = x;
    let pz = z;
    const tris = this.getTrianglesNear(px, pz, radius + 0.35);

    const probeHeights = [
      feetY + stepHeight + 0.08,
      feetY + height * 0.52,
      feetY + height * 0.88,
    ];

    for (let iter = 0; iter < 3; iter++) {
      for (let hIdx = 0; hIdx < probeHeights.length; hIdx++) {
        const py = probeHeights[hIdx];
        _probe.set(px, py, pz);

        for (let i = 0; i < tris.length; i++) {
          const t = tris[i];
          if (Math.abs(t.ny) > 0.65) continue; // Ignore floors/ceilings
          if (t.maxY < feetY + stepHeight || t.minY > feetY + height) continue;

          _tri.set(
            _vA.set(t.ax, t.ay, t.az),
            _vB.set(t.bx, t.by, t.bz),
            _vC.set(t.cx, t.cy, t.cz)
          );
          _tri.closestPointToPoint(_probe, _closest);

          const dx = px - _closest.x;
          const dy = py - _closest.y;
          const dz = pz - _closest.z;
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq < radius * radius) {
            const hDistSq = dx * dx + dz * dz;
            if (hDistSq > 1e-6) {
              const hDist = Math.sqrt(hDistSq);
              const dist = Math.sqrt(distSq);
              const push = radius - dist;
              px += (dx / hDist) * push;
              pz += (dz / hDist) * push;
              _probe.set(px, py, pz);
            } else {
              // Fallback along horizontal triangle outward normal when probe lies directly on plane
              const nLen = Math.hypot(t.nx, t.nz);
              if (nLen > 1e-4) {
                px += (t.nx / nLen) * radius;
                pz += (t.nz / nLen) * radius;
                _probe.set(px, py, pz);
              }
            }
          }
        }
      }
    }

    // Clamp to campus perimeter bounds (-195..145, -200..108)
    px = Math.max(-192, Math.min(144, px));
    pz = Math.max(-198, Math.min(107, pz));
    return [px, pz];
  }
}
