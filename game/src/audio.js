// Lullock — sound made, not played back: a soft pad and a single chime,
// synthesised with WebAudio. No audio files, no network, nothing loud.
// The pad starts only after the player's first gesture, as browsers require.

import { AUDIO } from './config.js';

export function createNightAudio() {
  let ctx = null;
  let padGain = null;
  let padOscA = null;
  let padOscB = null;
  let masterGain = null;
  let started = false;
  let muted = false;
  let volume = 1;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    ctx = new AudioContextClass();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : volume;
    masterGain.connect(ctx.destination);
    return ctx;
  }

  // Two slow sines a fifth apart, breathing almost imperceptibly.
  function startPad() {
    if (started || !ctx) return;
    started = true;
    padGain = ctx.createGain();
    padGain.gain.value = 0;
    padGain.connect(masterGain);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(padGain);

    padOscA = ctx.createOscillator();
    padOscA.type = 'sine';
    padOscA.frequency.value = AUDIO.padBaseHz;
    padOscA.connect(filter);
    padOscB = ctx.createOscillator();
    padOscB.type = 'sine';
    padOscB.frequency.value = AUDIO.padFifthHz;
    padOscB.connect(filter);

    // A slow swell, one rise and fall every sixteen seconds.
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1 / 16;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = AUDIO.padGain * 0.35;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);

    padGain.gain.setTargetAtTime(AUDIO.padGain, ctx.currentTime, 2.5);
    padOscA.start();
    padOscB.start();
    lfo.start();
  }

  return {
    // Call on the player's first gesture; safe to call more than once.
    begin() {
      const audio = ensureContext();
      if (!audio) return;
      if (audio.state === 'suspended') audio.resume();
      startPad();
    },

    // The pad quiets as the night deepens; smooth, never a step.
    setVolume(nextVolume) {
      volume = nextVolume;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 1.2);
      }
    },

    isMuted() {
      return muted;
    },

    toggleMute() {
      muted = !muted;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.4);
      }
      return muted;
    },

    // One soft bell when a light comes home; higher, quieter, as the night ends.
    chime(progress) {
      if (!ctx || muted) return;
      const now = ctx.currentTime;
      const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5];
      const index = Math.min(notes.length - 1, Math.floor(progress * notes.length));
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = notes[index];
      const gain = ctx.createGain();
      const level = AUDIO.chimeGain * (1 - progress * 0.45);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 2.6);
    },

    // A barely-there swell that follows the breathing circle.
    breathTone(swell, breathingIn) {
      if (!ctx || muted || !started) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = breathingIn ? 220 : 196;
      const gain = ctx.createGain();
      const level = AUDIO.breathGain * (0.3 + 0.7 * swell);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + 1.5);
      gain.gain.linearRampToValueAtTime(0.0001, now + 4.8);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 5);
    },
  };
}
