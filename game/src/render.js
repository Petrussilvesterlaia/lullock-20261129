// Lullock — everything the night looks like, drawn fresh each frame on canvas.
// Soft shapes only: no images, no fonts from anywhere, nothing from the network.

import { BREATH, PALETTE, RING, SHARD_COUNT, VIEW } from './config.js';
import {
  activeGap,
  breathSwell,
  breathingIn,
  darknessOf,
  shardAngle,
} from './world.js';

const TAU = Math.PI * 2;

function degreesToRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function pointOnRing(angleDegrees, radius) {
  const a = degreesToRadians(angleDegrees - 90);
  return {
    x: RING.centerX + Math.cos(a) * radius,
    y: RING.centerY + Math.sin(a) * radius,
  };
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawStars(ctx, world, darkness) {
  const time = world.elapsed;
  for (const star of world.sky.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
    ctx.globalAlpha = (0.35 + 0.6 * twinkle) * (1 - darkness * 0.45);
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, darkness) {
  const x = 1085;
  const y = 108;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 120);
  glow.addColorStop(0, 'rgba(244, 236, 216, 0.55)');
  glow.addColorStop(1, 'rgba(244, 236, 216, 0)');
  ctx.globalAlpha = 1 - darkness * 0.35;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 120, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, TAU);
  ctx.fill();
  // A sleepy shadow bites one edge, so the moon is a soft crescent.
  ctx.fillStyle = PALETTE.skyTop;
  ctx.globalAlpha = 0.55 * (1 - darkness * 0.3);
  ctx.beginPath();
  ctx.arc(x + 20, y - 10, 36, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawHills(ctx) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, 628);
  ctx.bezierCurveTo(220, 596, 420, 648, 640, 622);
  ctx.bezierCurveTo(860, 596, 1060, 646, VIEW.width, 620);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, 668);
  ctx.bezierCurveTo(260, 646, 480, 684, 760, 662);
  ctx.bezierCurveTo(980, 646, 1140, 678, VIEW.width, 660);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
}

function drawFireflies(ctx, world, darkness) {
  const time = world.elapsed;
  for (const fly of world.sky.fireflies) {
    const x = fly.baseX + Math.sin(time * fly.speed + fly.offset) * fly.driftX;
    const y = fly.baseY + Math.cos(time * fly.speed * 0.8 + fly.offset) * fly.driftY;
    const glow = 0.35 + 0.3 * Math.sin(time * 0.9 + fly.offset * 3);
    ctx.globalAlpha = Math.max(0, glow) * (1 - darkness * 0.5);
    ctx.fillStyle = PALETTE.shard;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A small four-point star, the shape a settled light aims for.
function drawStarMark(ctx, x, y, size, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawTargets(ctx, world) {
  for (let i = 0; i < SHARD_COUNT; i++) {
    const p = pointOnRing(world.targets[i], RING.radius);
    const settled = world.settled[i];
    drawStarMark(ctx, p.x, p.y, settled ? 7 : 11, PALETTE.target, settled ? 0.35 : 0.8);
    if (!settled) {
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = PALETTE.target;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 17, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}

function drawRing(ctx, world) {
  ctx.strokeStyle = PALETTE.ringFaint;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(RING.centerX, RING.centerY, RING.radius, 0, TAU);
  ctx.stroke();
  // Faint ticks ride the ring so a slow turn is visible.
  ctx.strokeStyle = PALETTE.ring;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 24; i++) {
    const a = degreesToRadians(world.ringAngle + i * 15 - 90);
    const inner = RING.radius - (i % 6 === 0 ? 12 : 6);
    ctx.beginPath();
    ctx.moveTo(RING.centerX + Math.cos(a) * inner, RING.centerY + Math.sin(a) * inner);
    ctx.lineTo(RING.centerX + Math.cos(a) * RING.radius, RING.centerY + Math.sin(a) * RING.radius);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawShardGlow(ctx, x, y, radius, color, alpha) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawShards(ctx, world) {
  for (let i = 0; i < SHARD_COUNT; i++) {
    if (world.settled[i]) {
      // A settled light rests on its star, warm and still.
      const p = pointOnRing(world.targets[i], RING.radius);
      const flash = i === world.justSettledIndex ? world.settleFlash * 26 : 0;
      drawShardGlow(ctx, p.x, p.y, 34 + flash, PALETTE.shard, 0.85);
      ctx.fillStyle = PALETTE.shardCore;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6.5, 0, TAU);
      ctx.fill();
      continue;
    }
    const p = pointOnRing(shardAngle(world, i), RING.radius);
    const isActive = world.phase === 'play' && i === world.activeIndex;
    if (isActive) {
      const pulse = 1 + 0.18 * Math.sin(world.hintPulse * 1.6);
      drawShardGlow(ctx, p.x, p.y, 46 * pulse, PALETTE.shard, 0.9);
      ctx.fillStyle = PALETTE.shardCore;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = PALETTE.shard;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 15 * pulse, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      // Lights still asleep on the ring: small, dim, waiting their turn.
      drawShardGlow(ctx, p.x, p.y, 16, PALETTE.shard, 0.35);
      ctx.fillStyle = PALETTE.shard;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

// A small crescent sleeps at the ring's heart.
function drawHeartCrescent(ctx, world, darkness) {
  const x = RING.centerX;
  const y = RING.centerY;
  ctx.globalAlpha = 0.9 - darkness * 0.4;
  ctx.fillStyle = PALETTE.moonGlow;
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.skyMid;
  ctx.beginPath();
  ctx.arc(x + 11, y - 6, 22, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// A soft arrow near the waking light, pointing the way to turn.
function drawTurnHint(ctx, world) {
  if (world.phase !== 'play' || world.settlePause > 0) return;
  const gap = activeGap(world);
  if (Math.abs(gap) <= RING.settleDegrees) return;
  const direction = gap > 0 ? 1 : -1;
  const angle = shardAngle(world, world.activeIndex) + direction * 26;
  const p = pointOnRing(angle, RING.radius + 34);
  ctx.globalAlpha = 0.55 + 0.25 * Math.sin(world.hintPulse * 1.6);
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = '28px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(direction > 0 ? '›' : '‹', p.x, p.y);
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, darkness) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 1 - darkness * 0.25;
  ctx.fillStyle = PALETTE.text;
  ctx.font = '34px Georgia, "Times New Roman", serif';
  ctx.fillText('Lullock', 48, 62);
  ctx.globalAlpha = 0.85 - darkness * 0.3;
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = 'italic 16px Georgia, "Times New Roman", serif';
  ctx.fillText('a slow bedtime puzzle', 48, 88);
  ctx.globalAlpha = 1;
}

function drawProgressDots(ctx, world, darkness) {
  const count = SHARD_COUNT;
  const spacing = 26;
  const totalWidth = (count - 1) * spacing;
  const startX = VIEW.width / 2 - totalWidth / 2;
  const y = 668;
  for (let i = 0; i < count; i++) {
    const x = startX + i * spacing;
    if (world.settled[i]) {
      ctx.globalAlpha = 0.95 - darkness * 0.2;
      ctx.fillStyle = PALETTE.shard;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, TAU);
      ctx.fill();
    } else {
      ctx.globalAlpha = 0.5 - darkness * 0.15;
      ctx.strokeStyle = PALETTE.textSoft;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

function drawPlayHint(ctx, world, darkness) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 0.9 - darkness * 0.3;
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = '17px Georgia, "Times New Roman", serif';
  let line = 'Turn the ring slowly — drag, or use the arrow keys';
  if (world.settlePause > 0 && world.settledCount < SHARD_COUNT) {
    line = 'A light has come home. Breathe… the next one wakes.';
  } else if (world.phase === 'play' && Math.abs(activeGap(world)) <= RING.settleDegrees) {
    line = 'There. Let it rest.';
  }
  ctx.fillText(line, VIEW.width / 2, 632);
  ctx.globalAlpha = 1;
}

function drawSoundNote(ctx, world, muted) {
  ctx.textAlign = 'right';
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = '14px Georgia, "Times New Roman", serif';
  ctx.fillText(muted ? 'sound: off  (M)' : 'sound: on  (M)', VIEW.width - 48, 62);
  ctx.globalAlpha = 1;
}

function drawBreath(ctx, world) {
  const swell = breathSwell(world);
  const radius = 62 + swell * 88;
  const cx = VIEW.width / 2;
  const cy = 330;
  ctx.globalAlpha = 0.35 + 0.25 * swell;
  ctx.strokeStyle = PALETTE.breathRing;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.82, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.shardCore;
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, TAU);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '30px Georgia, "Times New Roman", serif';
  ctx.fillText(breathingIn(world) ? 'breathe in…' : 'breathe out…', cx, 540);
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = '16px Georgia, "Times New Roman", serif';
  ctx.fillText(`breath ${world.breathIndex + 1} of ${BREATH.count}`, cx, 572);
  ctx.fillText('slowly — there is nowhere to be', cx, 598);
  ctx.globalAlpha = 1;
}

function drawFarewell(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '32px Georgia, "Times New Roman", serif';
  ctx.fillText('The sky is quiet now.', VIEW.width / 2, 300);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = 'italic 20px Georgia, "Times New Roman", serif';
  ctx.fillText('Goodnight.', VIEW.width / 2, 344);
  ctx.globalAlpha = 0.75;
  ctx.font = '15px Georgia, "Times New Roman", serif';
  ctx.fillText('press R to begin another night', VIEW.width / 2, 392);
  ctx.globalAlpha = 1;
}

// One full frame. `muted` only changes the small sound note.
export function renderScene(ctx, world, muted) {
  const darkness = darknessOf(world);

  drawSky(ctx, world);
  drawStars(ctx, world, darkness);
  drawMoon(ctx, darkness);
  drawHills(ctx);
  drawFireflies(ctx, world, darkness);

  if (world.phase === 'farewell') {
    // The ring has gone to sleep; only the settled lights remain.
    drawTargets(ctx, world);
    drawShards(ctx, world);
  } else {
    drawTargets(ctx, world);
    drawRing(ctx, world);
    drawShards(ctx, world);
    if (world.phase === 'play') drawHeartCrescent(ctx, world, darkness);
    drawTurnHint(ctx, world);
  }

  // The night deepens as lights come home — a smooth veil, never a jump.
  const veil = world.phase === 'breath' || world.phase === 'farewell'
    ? Math.max(darkness, 0.55)
    : darkness;
  if (veil > 0.005) {
    ctx.fillStyle = `rgba(5, 7, 16, ${veil.toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  drawTitle(ctx, darkness);
  drawSoundNote(ctx, world, muted);
  if (world.phase === 'play') {
    drawProgressDots(ctx, world, darkness);
    drawPlayHint(ctx, world, darkness);
  } else if (world.phase === 'breath') {
    drawBreath(ctx, world);
  } else {
    drawFarewell(ctx, world);
  }
}
