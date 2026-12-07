// Relative proportions from front/rear reference photos, not surveyed dimensions.
const frontZ = 6.9;
export const LOBBY = Object.freeze({ halfWidth: 6.6, frontZ, backZ: -9.8, ceiling: 7.9, gallery: 3.7,
  openingRadius: 4.25, doorHalf: 1.25, doorHeight: 2.7, exitZ: frontZ + 0.08, spawnZ: frontZ - 1.3,
  stair: Object.freeze({ x: 0.4, width: 2.4, frontZ: -4.5, backZ: -9.3, steps: 18 }) });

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
