// Lullock — one calm evening, tuned here and nowhere else.
// Every number below is a feel choice: slow turns, soft light, quiet sound.

export const VIEW = { width: 1280, height: 720 };

export const RING = {
  centerX: 640,
  centerY: 340,
  radius: 215,
  // How far a shard may sit from its star and still settle, in degrees.
  settleDegrees: 6,
  // Keyboard turn speed, degrees per second — deliberately slow.
  keyDegreesPerSecond: 16,
};

export const SHARD_COUNT = 7;

// One slow breath: 5 seconds in, 5 seconds out. Three breaths close the night.
export const BREATH = {
  inSeconds: 5,
  outSeconds: 5,
  count: 3,
};

export const PALETTE = {
  skyTop: '#101c33',
  skyMid: '#1c2b4d',
  skyBottom: '#2c3a5e',
  hillFar: '#1a2440',
  hillNear: '#141d33',
  star: '#dfe6f5',
  moon: '#f4ecd8',
  moonGlow: '#e8dcb8',
  ring: '#8d94b8',
  ringFaint: '#5d6484',
  shard: '#ffe9a8',
  shardCore: '#fff7dd',
  target: '#c9a86a',
  text: '#e9e4d6',
  textSoft: '#aab3cc',
  textFaint: '#7e88a6',
  breathRing: '#d8c9a3',
};

// How much the world darkens and quiets as shards settle (0 = first light).
export const DIM = {
  // Extra darkness laid over the scene at full progress, 0..1.
  maxDarkness: 0.52,
  // How much of the pad volume remains at full progress.
  minVolume: 0.25,
};

export const AUDIO = {
  padBaseHz: 110,
  padFifthHz: 164.81,
  padGain: 0.05,
  chimeGain: 0.12,
  breathGain: 0.04,
};
