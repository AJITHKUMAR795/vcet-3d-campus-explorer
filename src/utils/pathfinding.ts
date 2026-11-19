import { NavigationNode, NavigationEdge, NavigationRoute, Building } from '@/types/campus';
import pathsData from '@/data/paths.json';
import buildingsData from '@/data/buildings.json';
import { getDistanceMeters, getBearing, getTurnInstruction } from './geoUtils';

interface GeoJSONFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: any;
  };
  properties: Record<string, any>;
}

// Parse nodes and edges from GeoJSON
export function loadCampusGraph(): {
  nodes: Map<string, NavigationNode>;
  adjList: Map<string, Array<{ target: string; distance: number; edgeId: string }>>;
  buildingNodeMap: Map<string, string>;
} {
  const nodes = new Map<string, NavigationNode>();
  const adjList = new Map<string, Array<{ target: string; distance: number; edgeId: string }>>();
  const buildingNodeMap = new Map<string, string>();

  const features = (pathsData as any).features as GeoJSONFeature[];

  // 1. Process Nodes
  for (const f of features) {
    if (f.geometry.type === 'Point' && f.properties.type === 'waypoint') {
      const p = f.properties;
      const node: NavigationNode = {
        id: p.id,
        name: p.name,
        localX: p.localX,
        localY: p.localY ?? 0,
        localZ: p.localZ,
        buildingId: p.buildingId || null,
        type: 'waypoint',
        gps: f.geometry.coordinates as [number, number],
      };
      nodes.set(node.id, node);
      adjList.set(node.id, []);

      if (node.buildingId) {
        buildingNodeMap.set(node.buildingId, node.id);
      }
    }
  }

  // 2. Process Edges
  for (const f of features) {
    if (f.geometry.type === 'LineString') {
      const p = f.properties;
      const from = p.from || p.source;
      const to = p.to || p.target;
      const length = p.lengthMeters || p.distanceMeters || 1;

      if (from && to && nodes.has(from) && nodes.has(to)) {
        adjList.get(from)?.push({ target: to, distance: length, edgeId: p.id });
        adjList.get(to)?.push({ target: from, distance: length, edgeId: p.id });
      }
    }
  }

  return { nodes, adjList, buildingNodeMap };
}

/**
 * A* Pathfinding Algorithm
 */
export function findShortestPath(
  startIdentifier: string, // either a node id or building id
  endIdentifier: string
): NavigationRoute | null {
  const { nodes, adjList, buildingNodeMap } = loadCampusGraph();

  // Resolve start node (with automatic proximity fallback for new buildings)
  let startNodeId = nodes.has(startIdentifier)
    ? startIdentifier
    : buildingNodeMap.get(startIdentifier);

  if (!startNodeId) {
    const b = (buildingsData as Building[]).find((x) => x.id === startIdentifier);
    if (b) {
      let minDist = Infinity;
      nodes.forEach((n, nid) => {
        const d = getDistanceMeters([n.localX, n.localZ], [b.position[0], b.position[2]]);
        if (d < minDist) {
          minDist = d;
          startNodeId = nid;
        }
      });
    }
  }

  // Resolve end node (with automatic proximity fallback for new buildings)
  let endNodeId = nodes.has(endIdentifier)
    ? endIdentifier
    : buildingNodeMap.get(endIdentifier);

  if (!endNodeId) {
    const b = (buildingsData as Building[]).find((x) => x.id === endIdentifier);
    if (b) {
      let minDist = Infinity;
      nodes.forEach((n, nid) => {
        const d = getDistanceMeters([n.localX, n.localZ], [b.position[0], b.position[2]]);
        if (d < minDist) {
          minDist = d;
          endNodeId = nid;
        }
      });
    }
  }

  if (!startNodeId || !endNodeId || !nodes.has(startNodeId) || !nodes.has(endNodeId)) {
    console.error(`Invalid navigation endpoints: start=${startIdentifier}, end=${endIdentifier}`);
    return null;
  }

  if (startNodeId === endNodeId) {
    const node = nodes.get(startNodeId)!;
    return {
      pathNodes: [node],
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      directions: ['You are already at your destination.'],
    };
  }

  const endNode = nodes.get(endNodeId)!;

  // A* structures
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const cameFrom = new Map<string, string>();
  const openSet = new Set<string>([startNodeId]);

  nodes.forEach((_, id) => {
    gScore.set(id, Infinity);
    fScore.set(id, Infinity);
  });

  gScore.set(startNodeId, 0);
  const startLocal: [number, number] = [nodes.get(startNodeId)!.localX, nodes.get(startNodeId)!.localZ];
  const endLocal: [number, number] = [endNode.localX, endNode.localZ];
  fScore.set(startNodeId, getDistanceMeters(startLocal, endLocal));

  while (openSet.size > 0) {
    // Pick node in openSet with lowest fScore
    let currentId = '';
    let lowestF = Infinity;
    openSet.forEach((id) => {
      const f = fScore.get(id) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        currentId = id;
      }
    });

    if (currentId === endNodeId) {
      // Reconstruct path
      const pathNodeIds: string[] = [currentId];
      let curr = currentId;
      while (cameFrom.has(curr)) {
        curr = cameFrom.get(curr)!;
        pathNodeIds.unshift(curr);
      }

      const pathNodes = pathNodeIds.map((id) => nodes.get(id)!);

      // Calculate total distance
      let totalDist = 0;
      for (let i = 0; i < pathNodes.length - 1; i++) {
        const p1: [number, number] = [pathNodes[i].localX, pathNodes[i].localZ];
        const p2: [number, number] = [pathNodes[i + 1].localX, pathNodes[i + 1].localZ];
        totalDist += getDistanceMeters(p1, p2);
      }

      const estimatedMinutes = Math.max(1, Math.round(totalDist / 78)); // 78 meters/minute

      // Generate human-friendly step-by-step directions
      const directions: string[] = [];
      directions.push(`Start at ${pathNodes[0].name}.`);

      let prevBearing: number | null = null;
      for (let i = 0; i < pathNodes.length - 1; i++) {
        const pA: [number, number] = [pathNodes[i].localX, pathNodes[i].localZ];
        const pB: [number, number] = [pathNodes[i + 1].localX, pathNodes[i + 1].localZ];
        const segDist = Math.round(getDistanceMeters(pA, pB));
        const bearing = getBearing(pA, pB);

        if (prevBearing !== null) {
          const turn = getTurnInstruction(prevBearing, bearing);
          directions.push(`${turn} and walk ${segDist} m toward ${pathNodes[i + 1].name}.`);
        } else {
          directions.push(`Head toward ${pathNodes[i + 1].name} for ${segDist} m.`);
        }
        prevBearing = bearing;
      }

      directions.push(`Arrive at ${endNode.name}.`);

      return {
        pathNodes,
        totalDistanceMeters: Math.round(totalDist),
        estimatedMinutes,
        directions,
      };
    }

    openSet.delete(currentId);
    const neighbors = adjList.get(currentId) || [];

    for (const neighbor of neighbors) {
      const neighborId = neighbor.target;
      const tentativeG = (gScore.get(currentId) ?? Infinity) + neighbor.distance;

      if (tentativeG < (gScore.get(neighborId) ?? Infinity)) {
        cameFrom.set(neighborId, currentId);
        gScore.set(neighborId, tentativeG);
        const neighborNode = nodes.get(neighborId)!;
        const h = getDistanceMeters(
          [neighborNode.localX, neighborNode.localZ],
          [endNode.localX, endNode.localZ]
        );
        fScore.set(neighborId, tentativeG + h);
        openSet.add(neighborId);
      }
    }
  }

  return null;
}
