const scales = [1, 0.87, 0.75, 0.65];

export function overviewRatio(width, height, nativeRatio, tier = 0) {
  const cap = Math.min(nativeRatio, 1.5, Math.sqrt(2_400_000 / (width * height)));
  return Math.max(Math.min(cap, 1), cap * scales[tier]);
}

export function adjustOverviewTier(tier, avgMs, sampleMs) {
  if (avgMs > 36 && sampleMs >= 2000) return Math.min(tier + 1, scales.length - 1);
  if (avgMs <= 19 && sampleMs >= 6000) return Math.max(tier - 1, 0);
  return tier;
}
