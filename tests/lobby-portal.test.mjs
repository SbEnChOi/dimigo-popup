import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as portal from '../lobby-space.mjs';

const door = { centre: [2, 3], normal: [0, 1], halfWidth: 0.8, floor: 1 };
const p = (x, z, y = 1) => ({ x, y, z });
test('enter only on an inward crossing within the opening at floor level', () => {
  assert.ok(portal.crossesDoor(p(2, 4), p(2, 2), door));
  assert.ok(portal.crossesDoor(p(0, 4), p(4, 2), door)); // intersection, not the endpoint
  assert.ok(!portal.crossesDoor(p(2, 2), p(2, 4), door));
  assert.ok(!portal.crossesDoor(p(3, 4), p(3, 2), door));
  assert.ok(!portal.crossesDoor(p(2, 4, 3), p(2, 2, 3), door));
  assert.ok(!portal.crossesDoor(p(2, 4), p(2, 3.001), door));
});
test('exit is directional and indoor size does not depend on the exterior footprint', () => {
  const room = portal.LOBBY;
  const exit = { centre: [0, room.exitZ], normal: [0, -1], halfWidth: room.doorHalf, floor: 0 };
  assert.ok(portal.crossesDoor(p(0, room.exitZ - 0.5, 0), p(0, room.exitZ + 0.1, 0), exit));
  assert.ok(!portal.crossesDoor(p(0, room.exitZ + 0.1, 0), p(0, room.exitZ - 0.5, 0), exit));
  assert.ok(room.halfWidth > 6);
  assert.ok(room.openingRadius / room.halfWidth > 0.55, 'the balcony opening should dominate the atrium');
  assert.ok(room.stair.frontZ < -room.openingRadius, 'the stairs begin behind the central opening');
  assert.ok(room.stair.frontZ - room.stair.backZ > 3);
  assert.ok(room.stair.backZ > room.backZ);
  assert.ok(room.spawnZ < room.exitZ - 0.8);
});
test('native indoor DPR ignores the outdoor cap but honours explicit capture size and GPU limits', () => {
  assert.equal(portal.lobbyPixelRatio(2.75, 1, 1200, 800, 8192), 2.75);
  assert.equal(portal.lobbyPixelRatio(3, 1, 3000, 1200, 6000), 2);
  assert.equal(portal.lobbyPixelRatio(3, 2, 1200, 800, 8192, true), 2);
});
