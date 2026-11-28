// Lullock — a tiny seeded random source so one seed always paints one night.
// mulberry32: small, deterministic, good enough for stars and fireflies.

export function createSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value inside [min, max) from a seeded stream.
export function rangeFrom(random, min, max) {
  return min + random() * (max - min);
}

// Pick one entry from a list, by a seeded stream.
export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length)];
}
