import test from 'node:test';
import assert from 'node:assert/strict';
import { overviewRatio, adjustOverviewTier } from '../overview-quality.mjs';

test('overview exceeds the old retina cap but stays within a pixel budget', () => {
  assert.equal(overviewRatio(1280, 800, 2), 1.5);
  assert.equal(overviewRatio(390, 844, 3), 1.5);
  assert.equal(overviewRatio(1280, 800, 1), 1);
  const ratio = overviewRatio(3840, 2160, 2);
  assert.ok(3840 * 2160 * ratio ** 2 <= 2_400_001);
  assert.ok(overviewRatio(1280, 800, 2, 3) >= 1);
});

test('overview lowers quality under sustained load and restores it after smooth frames', () => {
  assert.equal(adjustOverviewTier(0, 40, 1000), 0);
  assert.equal(adjustOverviewTier(0, 40, 2000), 1);
  assert.equal(adjustOverviewTier(0, 33.3, 2000), 0);
  assert.equal(adjustOverviewTier(1, 21, 8000), 1);
  assert.equal(adjustOverviewTier(1, 17, 4000), 1);
  assert.equal(adjustOverviewTier(1, 17, 6000), 0);
  assert.equal(adjustOverviewTier(3, 50, 5000), 3);
});
