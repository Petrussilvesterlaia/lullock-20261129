// Lullock — the puzzle's state: one ring, seven lights, one quiet evening.
// No score, no timer, no fail state. Progress is only lights coming home.

import { BREATH, DIM, RING, SHARD_COUNT, VIEW } from './config.js';
import { createSeededRandom, rangeFrom } from './random.js';

// Shortest signed gap between two angles, in degrees, in (-180, 180].
export function angleGap(fromDegrees, toDegrees) {
  let gap = (toDegrees - fromDegrees) % 360;
  if (gap > 180) gap -= 360;
  if (gap <= -180) gap += 360;
  return gap;
}

function buildNightSky(random) {
  const stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({
      x: rangeFrom(random, 0, VIEW.width),
      y: rangeFrom(random, 0, VIEW.height * 0.62),
      radius: rangeFrom(random, 0.6, 1.9),
      twinkleSpeed: rangeFrom(random, 0.25, 0.8),
      twinkleOffset: rangeFrom(random, 0, Math.PI * 2),
    });
  }
  const fireflies = [];
  for (let i = 0; i < 14; i++) {
    fireflies.push({
      baseX: rangeFrom(random, 60, VIEW.width - 60),
      baseY: rangeFrom(random, VIEW.height * 0.55, VIEW.height - 60),
      driftX: rangeFrom(random, 12, 42),
      driftY: rangeFrom(random, 6, 18),
      speed: rangeFrom(random, 0.08, 0.22),
      offset: rangeFrom(random, 0, Math.PI * 2),
    });
  }
  return { stars, fireflies };
}

// Seven stars to aim for, spread around the ring with room between them.
function buildTargetAngles(random) {
  const angles = [];
  const step = 360 / SHARD_COUNT;
  for (let i = 0; i < SHARD_COUNT; i++) {
    const jitter = rangeFrom(random, -14, 14);
    angles.push(((i * step + 18 + jitter) % 360 + 360) % 360);
  }
  return angles;
}

// Seven lights riding the ring, each at its own unrelated angle, so the turn
// that brings one home is never the turn that brings the next: the night
// asks for a fresh, slow turn every time. Separation is enforced on the
// ring angle each light actually needs, not on the offsets alone.
function buildShardOffsets(random, targets) {
  const offsets = [];
  const needed = [];
  let guard = 0;
  while (offsets.length < SHARD_COUNT && guard < 2000) {
    guard += 1;
    const candidate = rangeFrom(random, 0, 360);
    const index = offsets.length;
    const need = ((targets[index] - candidate) % 360 + 360) % 360;
    const clear = needed.every((placed) => Math.abs(angleGap(placed, need)) >= 28);
    if (clear) {
      offsets.push(candidate);
      needed.push(need);
    }
  }
  // A fallback, should the sampling ever fail: even spacing, offset a little.
  while (offsets.length < SHARD_COUNT) {
    offsets.push((offsets.length * (360 / SHARD_COUNT) + 11) % 360);
  }
  return offsets;
}

export function createWorld(seed) {
  const random = createSeededRandom(seed);
  const sky = buildNightSky(random);
  const targets = buildTargetAngles(random);
  const shardOffsets = buildShardOffsets(random, targets);
  return {
    seed,
    sky,
    targets,
    shardOffsets,
    ringAngle: 0,
    settled: new Array(SHARD_COUNT).fill(false),
    settledCount: 0,
    activeIndex: 0,
    phase: 'play', // 'play' | 'breath' | 'farewell'
    settlePause: 0, // quiet beat after a light settles, before the next wakes
    settleFlash: 0, // glow pulse on the light that just settled, 0..1
    justSettledIndex: -1,
    breathIndex: 0, // 0-based breath number
    breathTime: 0, // seconds into the current breath
    elapsed: 0,
    hintPulse: 0,
  };
}

// Where a shard sits on the screen right now, in degrees around the ring.
export function shardAngle(world, index) {
  return ((world.ringAngle + world.shardOffsets[index]) % 360 + 360) % 360;
}

// How far the waking light still has to travel, in degrees (signed).
export function activeGap(world) {
  if (world.phase !== 'play') return 0;
  return angleGap(shardAngle(world, world.activeIndex), world.targets[world.activeIndex]);
}

export function progressOf(world) {
  return world.settledCount / SHARD_COUNT;
}

// Darkness laid over the scene, 0 at first light, DIM.maxDarkness at the end.
export function darknessOf(world) {
  return progressOf(world) * DIM.maxDarkness;
}

// How much of the pad's volume remains, 1 at first light, DIM.minVolume at the end.
export function volumeOf(world) {
  return 1 - (1 - DIM.minVolume) * progressOf(world);
}

export function rotateWorld(world, deltaDegrees) {
  if (world.phase !== 'play') return;
  world.ringAngle = ((world.ringAngle + deltaDegrees) % 360 + 360) % 360;
}

// One frame of the puzzle. Returns 'settled' when a light just came home,
// 'breath-done' when the last breath ends, otherwise null.
export function updateWorld(world, dtSeconds) {
  world.elapsed += dtSeconds;
  world.hintPulse += dtSeconds;
  if (world.settleFlash > 0) world.settleFlash = Math.max(0, world.settleFlash - dtSeconds * 0.7);

  if (world.phase === 'play') {
    if (world.settlePause > 0) {
      world.settlePause -= dtSeconds;
      if (world.settlePause <= 0 && world.settledCount >= SHARD_COUNT) {
        world.phase = 'breath';
        world.breathIndex = 0;
        world.breathTime = 0;
        return 'breath-begins';
      }
      return null;
    }
    if (Math.abs(activeGap(world)) <= RING.settleDegrees) {
      const index = world.activeIndex;
      world.settled[index] = true;
      world.settledCount += 1;
      world.justSettledIndex = index;
      world.settleFlash = 1;
      world.settlePause = 1.1;
      if (world.settledCount < SHARD_COUNT) {
        world.activeIndex += 1;
      }
      return 'settled';
    }
    return null;
  }

  if (world.phase === 'breath') {
    world.breathTime += dtSeconds;
    const breathLength = BREATH.inSeconds + BREATH.outSeconds;
    if (world.breathTime >= breathLength) {
      world.breathTime = 0;
      world.breathIndex += 1;
      if (world.breathIndex >= BREATH.count) {
        world.phase = 'farewell';
        return 'breath-done';
      }
    }
    return null;
  }

  return null;
}

// True while the current breath is drawing in, false while letting out.
export function breathingIn(world) {
  return world.breathTime < BREATH.inSeconds;
}

// 0..1 swell of the breathing circle: grows while breathing in, shrinks out.
export function breathSwell(world) {
  if (world.phase !== 'breath') return 0;
  if (breathingIn(world)) return world.breathTime / BREATH.inSeconds;
  return 1 - (world.breathTime - BREATH.inSeconds) / BREATH.outSeconds;
}

// Start the same night over, lights unlit, sky bright again.
export function restartWorld(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
}
