// Lullock — hands on the ring: drag with the mouse, or nudge with keys.
// Nothing here hurries: a drag turns the ring exactly as far as the hand moves,
// and a held key turns it at one slow, fixed pace.

import { RING } from './config.js';
import { rotateWorld } from './world.js';

// Angle of a pointer around the ring's centre, in degrees.
function pointerAngle(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;
  const dx = x - RING.centerX;
  const dy = y - RING.centerY;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  return ((angle % 360) + 360) % 360;
}

function shortestTurn(fromDegrees, toDegrees) {
  let gap = (toDegrees - fromDegrees) % 360;
  if (gap > 180) gap -= 360;
  if (gap <= -180) gap += 360;
  return gap;
}

export function attachInput(canvas, getWorld, hooks) {
  const keys = { left: false, right: false };
  let dragging = false;
  let lastAngle = 0;

  function beginDrag(event) {
    dragging = true;
    lastAngle = pointerAngle(canvas, event.clientX, event.clientY);
    hooks.onFirstGesture();
  }

  function moveDrag(event) {
    if (!dragging) return;
    const angle = pointerAngle(canvas, event.clientX, event.clientY);
    const delta = shortestTurn(lastAngle, angle);
    lastAngle = angle;
    // A wild fling still only turns the ring gently: clamp one move's turn.
    const gentle = Math.max(-9, Math.min(9, delta));
    rotateWorld(getWorld(), gentle);
  }

  function endDrag() {
    dragging = false;
  }

  canvas.addEventListener('pointerdown', beginDrag);
  window.addEventListener('pointermove', moveDrag);
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      keys.left = true;
      hooks.onFirstGesture();
      event.preventDefault();
    } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      keys.right = true;
      hooks.onFirstGesture();
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.onToggleMute();
    } else if (event.key === 'r' || event.key === 'R') {
      hooks.onRestart();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') keys.left = false;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') keys.right = false;
  });

  // Held keys turn the ring at one slow pace; call once per frame.
  function applyHeldKeys(dtSeconds) {
    const world = getWorld();
    if (world.phase !== 'play' || world.settlePause > 0) return;
    if (keys.left && !keys.right) rotateWorld(world, -RING.keyDegreesPerSecond * dtSeconds);
    if (keys.right && !keys.left) rotateWorld(world, RING.keyDegreesPerSecond * dtSeconds);
  }

  return { applyHeldKeys, isDragging: () => dragging };
}
