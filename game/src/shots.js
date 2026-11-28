// Lullock — fixed scenes for the screenshots, deterministic per seed.
// start: first light, nothing settled. play: four lights home, the night dimmed.
// end: the last light home, mid-breath. The player can still play from any of them.

import { createWorld } from './world.js';

// Settle the first `count` lights by turning the ring to each in turn.
function settleFirstLights(world, count) {
  for (let i = 0; i < count; i++) {
    world.ringAngle = ((world.targets[i] - world.shardOffsets[i]) % 360 + 360) % 360;
    world.settled[i] = true;
    world.settledCount += 1;
    world.activeIndex = i + 1;
    world.justSettledIndex = i;
  }
  world.settlePause = 0;
  world.settleFlash = 0.4;
}

export function applyShot(world, shotName) {
  if (shotName === 'play') {
    settleFirstLights(world, 4);
    // Leave the fifth light a gentle turn away from its star.
    const target = world.targets[4];
    const gap = 26;
    world.ringAngle = ((target - gap - world.shardOffsets[4]) % 360 + 360) % 360;
    return world;
  }
  if (shotName === 'end') {
    settleFirstLights(world, 7);
    world.phase = 'breath';
    world.breathIndex = 0;
    // Early in the first slow breath in, so the shot reads "breathe in…".
    world.breathTime = 1.0;
    return world;
  }
  // 'start' and anything unknown: the night as it begins.
  return world;
}

// Build a world already standing in the named scene, for tests and screenshots.
export function worldForShot(seed, shotName) {
  const world = createWorld(seed);
  return applyShot(world, shotName);
}
