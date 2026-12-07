// Temporary proportions until the original photos can be checked. Independent of the campus map.
const floorRadius = 6.7;
export const LOBBY = Object.freeze({ floorRadius, ceiling: 8.2, gallery: 4.55, doorHalf: 1.1,
  exitZ: floorRadius + 0.08, spawnZ: floorRadius - 1.3 });

// normal points toward the approach, on either side of the portal. Check the actual segment intersection.
export function crossesDoor(from, to, { centre: [cx, cz], normal: [nx, nz], halfWidth, floor }) {
  const a = (from.x - cx) * nx + (from.z - cz) * nz;
  const b = (to.x - cx) * nx + (to.z - cz) * nz;
  if (a <= 0 || b > 0) return false;
  const t = a / (a - b);
  const x = from.x + (to.x - from.x) * t, z = from.z + (to.z - from.z) * t;
  const y = from.y + (to.y - from.y) * t;
  return Math.abs(-(x - cx) * nz + (z - cz) * nx) <= halfWidth && Math.abs(y - floor) < 0.45;
}

export function lobbyPixelRatio(dpr, ss, w, h, gpuMax, exactSize = false) {
  return Math.min(exactSize ? ss : dpr * ss, gpuMax / Math.max(w, h));
}
