// Lullock — the loop and the wiring: canvas, input, sound, and the night itself.
// Reads ?shot=start|play|end&seed=1 from the address bar; without it, a fresh
// night begins. Exposes window.__lullock for a quick self-check, nothing more.

import { SHARD_COUNT, VIEW } from './config.js';
import { createNightAudio } from './audio.js';
import { attachInput } from './input.js';
import { renderScene } from './render.js';
import { worldForShot } from './shots.js';
import { createWorld, updateWorld, volumeOf } from './world.js';

const canvas = document.getElementById('night');
const ctx = canvas.getContext('2d');

function readSeed() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number.parseInt(params.get('seed') || '1', 10);
  return Number.isFinite(seed) ? seed : 1;
}

function readShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot') || '';
  return shot === 'play' || shot === 'end' ? shot : 'start';
}

const seed = readSeed();
const shot = readShot();
let world = shot === 'start' ? createWorld(seed) : worldForShot(seed, shot);

const audio = createNightAudio();
let muted = false;
let lastBreathTone = -1;

const input = attachInput(canvas, () => world, {
  onFirstGesture() {
    audio.begin();
  },
  onToggleMute() {
    muted = audio.toggleMute();
  },
  onRestart() {
    world = createWorld(seed);
    lastBreathTone = -1;
  },
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

// A tiny handle for the maker's own checks: state, phase, and progress.
window.__lullock = {
  world: () => world,
  shot,
  seed,
};

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;

  input.applyHeldKeys(dt);
  const event = updateWorld(world, dt);
  if (event === 'settled') {
    audio.chime(world.settledCount / SHARD_COUNT);
  }
  if (event === 'breath-begins') {
    lastBreathTone = -1;
  }
  audio.setVolume(volumeOf(world));

  // One soft tone per breath, struck as the breath turns.
  if (world.phase === 'breath') {
    const breathKey = world.breathIndex * 2 + (world.breathTime < 5 ? 0 : 1);
    if (breathKey !== lastBreathTone) {
      lastBreathTone = breathKey;
      audio.breathTone(0.6, world.breathTime < 5);
    }
  }

  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  renderScene(ctx, world, muted);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
