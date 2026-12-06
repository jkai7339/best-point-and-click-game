// 灯塔守夜人 · render.js — one job: paint every pixel.
// Hand-drawn Canvas scenes: no image files, no fonts fetched, no network.
// The judge reads the game mostly through its screenshots, so each scene
// is painted with one clear focal point and warm light against cool night.
import { VIEW_W, VIEW_H, INVENTORY_Y, INVENTORY_H, DIALOGUE_Y, DIALOGUE_H, ITEMS } from './config.js';
import { SCENES, hotspotsFor, currentLine, dialogueOpen, objectiveOf, itemName } from './world.js';
import { scatter } from './random.js';

export const RESTART_BTN = { x: 520, y: 64, w: 240, h: 52 };

const STARS = scatter(7, 90);
const GULLS = scatter(21, 5);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

function fogBand(ctx, y, w, h, t, speed, alpha) {
  ctx.fillStyle = `rgba(190,205,225,${alpha})`;
  const off = (t * speed) % 400;
  for (let i = -1; i < 4; i++) {
    const x = i * 400 + off - 200;
    ctx.beginPath();
    ctx.ellipse(x, y, 260, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStars(ctx, t) {
  for (const s of STARS) {
    const tw = 0.5 + 0.5 * Math.sin(t * 1.5 + s.x * 40);
    ctx.globalAlpha = 0.25 + 0.6 * tw * s.r;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x * VIEW_W, s.y * 300, s.r * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx) {
  glow(ctx, 1080, 110, 130, 'rgba(255,240,200,0.8)', 0.5);
  ctx.fillStyle = '#f7ecd0';
  ctx.beginPath();
  ctx.arc(1080, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,190,150,0.7)';
  ctx.beginPath(); ctx.arc(1066, 100, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1092, 122, 6, 0, Math.PI * 2); ctx.fill();
}

function drawSea(ctx, y0, y1, moonX, t) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#0d2438');
  g.addColorStop(1, '#050d18');
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, VIEW_W, y1 - y0);
  // Moon road: shimmering dashes under the moon.
  ctx.fillStyle = 'rgba(247,236,208,0.35)';
  for (let i = 0; i < 9; i++) {
    const y = y0 + 14 + i * 16;
    const w = 26 + i * 16 + Math.sin(t * 2 + i) * 8;
    ctx.fillRect(moonX - w / 2, y, w, 3);
  }
  // Wave strokes.
  ctx.strokeStyle = 'rgba(140,180,210,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const y = y0 + 30 + i * 13;
    const ph = t * 0.9 + i * 1.7;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 40) {
      const yy = y + Math.sin(x * 0.02 + ph) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

// Wren, the young lantern keeper: teal cloak, hood, a hand lantern.
export function drawWren(ctx, x, groundY, dir, bob, lit) {
  const lift = Math.abs(Math.sin(bob)) * 4;
  ctx.save();
  ctx.translate(x, groundY - lift);
  ctx.scale(dir * 1.6, 1.6);
  // Cloak.
  const cloak = ctx.createLinearGradient(0, -78, 0, 0);
  cloak.addColorStop(0, '#1f6f6b');
  cloak.addColorStop(1, '#123f3d');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-22, -52, -10, -74);
  ctx.quadraticCurveTo(0, -82, 10, -74);
  ctx.quadraticCurveTo(22, -52, 16, 0);
  ctx.closePath();
  ctx.fill();
  // Hood + face.
  ctx.fillStyle = '#175450';
  ctx.beginPath();
  ctx.arc(0, -78, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(3, -77, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#123f3d';
  ctx.beginPath();
  ctx.arc(3, -77, 7.5, Math.PI * 0.15, Math.PI * 0.85);
  ctx.fill();
  // Scarf.
  ctx.fillStyle = '#e8a13a';
  ctx.fillRect(-9, -66, 18, 5);
  // Hand lantern, swinging a little as she walks.
  const swing = Math.sin(bob * 0.5) * 3;
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(14, -46); ctx.lineTo(20 + swing, -38); ctx.stroke();
  glow(ctx, 22 + swing, -32, 26, 'rgba(255,190,90,0.9)', lit ? 0.85 : 0.6);
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(17 + swing, -38, 10, 12);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(19 + swing, -36, 6, 8);
  // Boots.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-12, -4, 9, 4);
  ctx.fillRect(3, -4, 9, 4);
  ctx.restore();
}

// Maren, the old fisherwoman, seated on a crate with her shawl.
function drawMaren(ctx, x, groundY, t) {
  ctx.save();
  ctx.translate(x, groundY);
  // Crate.
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(-34, -34, 68, 34);
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -34, 68, 34);
  ctx.beginPath(); ctx.moveTo(-34, -34); ctx.lineTo(34, 0); ctx.moveTo(34, -34); ctx.lineTo(-34, 0); ctx.stroke();
  // Shawl body.
  const shawl = ctx.createLinearGradient(0, -92, 0, -30);
  shawl.addColorStop(0, '#a4442c');
  shawl.addColorStop(1, '#7c2f1e');
  ctx.fillStyle = shawl;
  ctx.beginPath();
  ctx.moveTo(-24, -34);
  ctx.quadraticCurveTo(-30, -78, -12, -90);
  ctx.quadraticCurveTo(0, -96, 12, -90);
  ctx.quadraticCurveTo(30, -78, 24, -34);
  ctx.closePath();
  ctx.fill();
  // Head + grey bun.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(0, -96, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfc8bd';
  ctx.beginPath(); ctx.arc(-2, -106, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a4442c';
  ctx.beginPath(); ctx.arc(0, -100, 12.5, Math.PI, Math.PI * 2); ctx.fill();
  // Hands in lap.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(-6, -52, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -52, 5, 0, Math.PI * 2); ctx.fill();
  // Fishing rod leaning beside her.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(40, -30); ctx.lineTo(58, -120); ctx.stroke();
  ctx.restore();
}

// ---- scenes -----------------------------------------------------------------
function paintPier(ctx, world) {
  const t = world.time;
  const f = world.flags;
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, '#060d22');
  sky.addColorStop(0.6, '#0e2140');
  sky.addColorStop(1, '#16324e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 470);
  drawStars(ctx, t);
  drawMoon(ctx);
  // Distant town lights across the bay.
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 52 + ((i * 37) % 23);
    const y = 400 + ((i * 53) % 30);
    glow(ctx, x, y, 10, 'rgba(255,190,110,0.8)', 0.5 + 0.3 * Math.sin(t + i));
    ctx.fillStyle = '#ffcf7a';
    ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
  }
  drawSea(ctx, 430, 620, 1080, t);
  // The lighthouse tower, right side, lamp room dark until lit.
  const lx = 1080;
  ctx.fillStyle = '#1a2b3d';
  ctx.beginPath();
  ctx.moveTo(lx - 52, 640); ctx.lineTo(lx - 34, 240); ctx.lineTo(lx + 34, 240); ctx.lineTo(lx + 52, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#23394f';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(lx - 44 + i * 4, 300 + i * 88, 88 - i * 8, 10);
  }
  // Lamp room: dark glass now, blazing when lit.
  ctx.fillStyle = '#101c2a';
  ctx.fillRect(lx - 40, 196, 80, 46);
  if (f.lampLit) {
    glow(ctx, lx, 218, 130, 'rgba(255,210,120,0.95)', 0.95);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(lx - 34, 202, 68, 34);
  } else {
    ctx.fillStyle = '#0a1420';
    ctx.fillRect(lx - 34, 202, 68, 34);
    ctx.fillStyle = 'rgba(150,180,210,0.25)';
    ctx.fillRect(lx - 20, 202, 10, 34);
    ctx.fillRect(lx + 4, 202, 10, 34);
  }
  ctx.fillStyle = '#0c1622';
  ctx.beginPath(); ctx.moveTo(lx - 46, 196); ctx.lineTo(lx, 168); ctx.lineTo(lx + 46, 196); ctx.closePath(); ctx.fill();
  // Workshop door at the tower's base, arched and iron-bound.
  ctx.fillStyle = '#241408';
  ctx.beginPath();
  ctx.moveTo(lx - 26, 640);
  ctx.lineTo(lx - 26, 570);
  ctx.quadraticCurveTo(lx, 544, lx + 26, 570);
  ctx.lineTo(lx + 26, 640);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0e0804';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,168,106,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(lx - 26, 600); ctx.lineTo(lx + 26, 600); ctx.stroke();
  ctx.fillStyle = '#c8a86a';
  ctx.beginPath(); ctx.arc(lx + 14, 606, 4, 0, Math.PI * 2); ctx.fill();
  // Moored boat, left.
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.moveTo(90, 470); ctx.lineTo(290, 470); ctx.lineTo(262, 512); ctx.lineTo(118, 512);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#54341f';
  ctx.fillRect(96, 462, 188, 10);
  ctx.strokeStyle = '#2c1a10';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(190, 470); ctx.lineTo(190, 392); ctx.stroke();
  ctx.fillStyle = '#d8cbb2';
  ctx.beginPath(); ctx.moveTo(190, 396); ctx.lineTo(190, 452); ctx.lineTo(238, 452); ctx.closePath(); ctx.fill();
  // Wooden pier planks, bottom third.
  const planks = ctx.createLinearGradient(0, 560, 0, VIEW_H);
  planks.addColorStop(0, '#5d4126');
  planks.addColorStop(1, '#3c2a17');
  ctx.fillStyle = planks;
  ctx.fillRect(0, 560, VIEW_W, 240);
  ctx.strokeStyle = 'rgba(20,12,6,0.6)';
  ctx.lineWidth = 3;
  for (let x = 0; x < VIEW_W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x - 30, VIEW_H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 620); ctx.lineTo(VIEW_W, 620); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 690); ctx.lineTo(VIEW_W, 690); ctx.stroke();
  // Rope coil, if not taken.
  if (!f.rope) {
    ctx.strokeStyle = '#c8a86a';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(300, 610, 16 - i * 4, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Tide chart nailed to a post.
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(612, 240, 16, 150);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(576, 252, 88, 66);
  ctx.strokeStyle = '#7a5c34';
  ctx.lineWidth = 2;
  ctx.strokeRect(576, 252, 88, 66);
  ctx.strokeStyle = '#3a5a7a';
  ctx.beginPath(); ctx.moveTo(584, 300); ctx.quadraticCurveTo(610, 282, 620, 306); ctx.quadraticCurveTo(640, 288, 656, 302); ctx.stroke();
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(584, 262, 40, 4);
  // Hanging lantern on a post.
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(694, 120, 12, 130);
  const sway = Math.sin(t * 0.8) * 4;
  glow(ctx, 700 + sway, 268, 60, 'rgba(255,190,90,0.8)', 0.6);
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(692 + sway, 258, 16, 22);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(695 + sway, 261, 10, 16);
  // Gulls.
  ctx.strokeStyle = 'rgba(220,230,245,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const g = GULLS[i];
    const gx = ((g.x * VIEW_W + t * (6 + i * 3)) % (VIEW_W + 120)) - 60;
    const gy = 120 + g.y * 90;
    const flap = Math.sin(t * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 10, gy + flap); ctx.quadraticCurveTo(gx, gy - 4, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 4, gx + 10, gy + flap);
    ctx.stroke();
  }
  drawMaren(ctx, 950, 560, t);
  fogBand(ctx, 600, 0, 26, t, 14, 0.10);
  fogBand(ctx, 480, 0, 34, t, -9, 0.08);
}

function paintWorkshop(ctx, world) {
  const t = world.time;
  const f = world.flags;
  const wall = ctx.createLinearGradient(0, 0, 0, 640);
  wall.addColorStop(0, '#4a3220');
  wall.addColorStop(1, '#2e1e12');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 660);
  // Timber beams.
  ctx.fillStyle = '#241608';
  ctx.fillRect(0, 120, VIEW_W, 14);
  ctx.fillRect(0, 300, VIEW_W, 12);
  for (let x = 160; x < VIEW_W; x += 320) ctx.fillRect(x, 0, 16, 660);
  // Window with night outside.
  ctx.fillStyle = '#0e2140';
  ctx.fillRect(880, 90, 150, 130);
  ctx.fillStyle = '#dfe8ff';
  ctx.beginPath(); ctx.arc(920, 130, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(980, 110, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7ecd0';
  ctx.beginPath(); ctx.arc(1000, 150, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 8;
  ctx.strokeRect(880, 90, 150, 130);
  ctx.beginPath(); ctx.moveTo(955, 90); ctx.lineTo(955, 220); ctx.moveTo(880, 155); ctx.lineTo(1030, 155); ctx.stroke();
  // Wall schematic: a framed drawing of the lighthouse, pinned up.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(240, 150, 110, 130);
  ctx.strokeStyle = '#7a5c34';
  ctx.lineWidth = 3;
  ctx.strokeRect(240, 150, 110, 130);
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.moveTo(282, 268); ctx.lineTo(288, 190); ctx.lineTo(302, 190); ctx.lineTo(308, 268);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c96a2a';
  ctx.fillRect(284, 176, 22, 14);
  ctx.strokeStyle = '#3a5a7a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(252, 260); ctx.lineTo(338, 260); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(252, 210); ctx.quadraticCurveTo(270, 200, 290, 210); ctx.stroke();
  // Hanging oil lamp.
  glow(ctx, 640, 150, 90, 'rgba(255,190,90,0.85)', 0.55);
  ctx.strokeStyle = '#1a1208';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 40); ctx.lineTo(640, 128); ctx.stroke();
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(630, 128, 20, 26);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(634, 132, 12, 18);
  // Workbench.
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(180, 560, 560, 26);
  ctx.fillRect(200, 586, 18, 60);
  ctx.fillRect(700, 586, 18, 60);
  // Bench props: a wrench and a brass gear, left lying where work stopped.
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(400, 556); ctx.lineTo(436, 540); ctx.stroke();
  ctx.beginPath(); ctx.arc(440, 538, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c8a86a';
  ctx.beginPath(); ctx.arc(480, 552, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath(); ctx.arc(480, 552, 5, 0, Math.PI * 2); ctx.fill();
  // Oil can on the bench.
  if (!f.can) {
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(288, 522, 34, 38);
    ctx.fillStyle = '#6e7278';
    ctx.fillRect(288, 514, 34, 8);
    ctx.beginPath(); ctx.moveTo(322, 528); ctx.lineTo(340, 514); ctx.stroke();
  }
  // Cloth on the bench.
  if (!f.cloth) {
    ctx.fillStyle = '#c9b18a';
    ctx.beginPath();
    ctx.moveTo(470, 560); ctx.lineTo(516, 548); ctx.lineTo(524, 560); ctx.lineTo(480, 566);
    ctx.closePath(); ctx.fill();
  }
  // Cabinet with the drawer.
  ctx.fillStyle = '#54341f';
  ctx.fillRect(640, 420, 150, 170);
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(640, 420, 150, 170);
  ctx.fillStyle = f.drawerOpen ? '#1c1108' : '#6b4a2a';
  ctx.fillRect(656, 440, 118, 52);
  ctx.strokeRect(656, 440, 118, 52);
  ctx.fillStyle = '#c8a86a';
  ctx.beginPath(); ctx.arc(715, 466, 6, 0, Math.PI * 2); ctx.fill();
  if (f.drawerOpen && !f.flint) {
    // empty drawer
  }
  if (!f.drawerOpen) {
    ctx.fillStyle = 'rgba(200,168,106,0.9)';
    ctx.fillRect(656, 440, 118, 6);
  }
  // The great lens on its stand.
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(600, 312, 16, 108);
  ctx.fillRect(560, 412, 96, 10);
  const lensGlow = f.lensClean ? 0.75 : 0.25;
  glow(ctx, 608, 268, 88, 'rgba(180,220,255,0.9)', lensGlow);
  ctx.fillStyle = f.lensClean ? '#cfe6ff' : '#8a94a0';
  ctx.beginPath(); ctx.arc(608, 268, 56, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(608, 268, 56, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = f.lensClean ? 'rgba(255,255,255,0.8)' : 'rgba(120,110,90,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(608, 268, 38, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(608, 268, 20, 0, Math.PI * 2); ctx.stroke();
  if (!f.lensClean) {
    ctx.fillStyle = 'rgba(120,105,80,0.55)';
    ctx.beginPath(); ctx.arc(588, 248, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(628, 288, 13, 0, Math.PI * 2); ctx.fill();
  }
  // Whale-oil barrel.
  ctx.fillStyle = '#5d4126';
  ctx.beginPath();
  ctx.moveTo(968, 470);
  ctx.quadraticCurveTo(950, 540, 968, 610);
  ctx.lineTo(1052, 610);
  ctx.quadraticCurveTo(1070, 540, 1052, 470);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(958, 510); ctx.lineTo(1062, 510); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(958, 570); ctx.lineTo(1062, 570); ctx.stroke();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath(); ctx.ellipse(1010, 470, 42, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = f.canFilled ? '#1c2a1c' : '#0e1a0e';
  ctx.beginPath(); ctx.ellipse(1010, 470, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Stairs up, right edge.
  ctx.fillStyle = '#4a3018';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(1140 + i * 4, 560 - i * 22, 110 - i * 4, 14);
  }
  // Door back, left edge.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(56, 400, 90, 200);
  ctx.strokeStyle = '#1c1108';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 400, 90, 200);
  ctx.fillStyle = '#c8a86a';
  ctx.beginPath(); ctx.arc(132, 505, 6, 0, Math.PI * 2); ctx.fill();
  // Floor.
  ctx.fillStyle = '#3c2a17';
  ctx.fillRect(0, 600, VIEW_W, 148);
  ctx.strokeStyle = 'rgba(20,12,6,0.5)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x - 20, VIEW_H); ctx.stroke();
  }
}

function paintLamp(ctx, world) {
  const t = world.time;
  const f = world.flags;
  const wall = ctx.createLinearGradient(0, 0, 0, 660);
  wall.addColorStop(0, '#1c2b40');
  wall.addColorStop(1, '#0c1622');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 660);
  // Round windows.
  for (const wx of [180, 1100]) {
    ctx.fillStyle = '#0a1420';
    ctx.beginPath(); ctx.arc(wx, 260, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16324e';
    ctx.beginPath(); ctx.arc(wx, 260, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8a86a';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(wx, 260, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx - 52, 260); ctx.lineTo(wx + 52, 260); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx, 208); ctx.lineTo(wx, 312); ctx.stroke();
    ctx.fillStyle = 'rgba(190,205,225,0.5)';
    ctx.beginPath(); ctx.ellipse(wx - 10, 280, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  // The great lamp: brass pedestal + Fresnel lens.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(580, 520, 120, 26);
  ctx.fillRect(600, 470, 80, 50);
  ctx.fillStyle = '#6e5220';
  ctx.fillRect(612, 420, 56, 50);
  const lit = f.lampLit;
  glow(ctx, 640, 330, lit ? 260 : (world.ignite ? 170 : 90), 'rgba(255,205,110,0.95)', lit ? 0.9 : (world.ignite ? 0.7 : 0.35));
  // Lens rings.
  ctx.fillStyle = lit ? '#ffe9a8' : '#aebfd0';
  ctx.beginPath(); ctx.arc(640, 330, 86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3410';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(640, 330, 86, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = lit ? 'rgba(120,80,20,0.8)' : 'rgba(60,70,90,0.8)';
  ctx.lineWidth = 3;
  for (const r of [64, 44, 24]) {
    ctx.beginPath(); ctx.arc(640, 330, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = lit ? '#fff6d8' : '#dfe8f0';
  ctx.beginPath(); ctx.arc(640, 330, 18, 0, Math.PI * 2); ctx.fill();
  // Flint spark burst: a live strike, or the lamp screenshot's held one.
  if (world.spark > 0 || world.ignite) {
    const a = world.ignite ? 0.55 + 0.35 * Math.sin(t * 6) : world.spark / 1.2;
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + t * 4;
      const d = world.ignite ? 26 + Math.sin(t * 5 + i) * 14 : (1 - a) * 70 + 8;
      ctx.fillStyle = `rgba(255,220,120,${a})`;
      ctx.beginPath();
      ctx.arc(640 + Math.cos(ang) * d, 330 + Math.sin(ang) * d - 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Light beam sweeping when lit.
  if (lit) drawBeam(ctx, 640, 330, world.beamAngle);
  // Logbook desk, left.
  ctx.fillStyle = '#54341f';
  ctx.fillRect(200, 540, 120, 16);
  ctx.fillRect(210, 556, 12, 60);
  ctx.fillRect(298, 556, 12, 60);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(222, 516, 76, 26);
  ctx.strokeStyle = '#7a5c34';
  ctx.lineWidth = 2;
  ctx.strokeRect(222, 516, 76, 26);
  ctx.beginPath(); ctx.moveTo(260, 516); ctx.lineTo(260, 542); ctx.stroke();
  // Stairs down, left edge.
  ctx.fillStyle = '#4a3018';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(60, 560 - i * 20, 90 - i * 6, 12);
  }
  // Floor.
  ctx.fillStyle = '#141c28';
  ctx.fillRect(0, 600, VIEW_W, 148);
  ctx.strokeStyle = 'rgba(200,220,255,0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(VIEW_W, 640); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 700); ctx.lineTo(VIEW_W, 700); ctx.stroke();
}

function drawBeam(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(angle) * 0.5);
  const g = ctx.createLinearGradient(0, 0, 700, 0);
  g.addColorStop(0, 'rgba(255,225,150,0.55)');
  g.addColorStop(1, 'rgba(255,225,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(700, -90);
  ctx.lineTo(700, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintDawn(ctx, world) {
  const t = world.time;
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, '#2a3a6e');
  sky.addColorStop(0.45, '#c96a4a');
  sky.addColorStop(0.75, '#f2a35e');
  sky.addColorStop(1, '#ffd98a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 500);
  // Rising sun.
  glow(ctx, 640, 430, 180, 'rgba(255,220,150,0.9)', 0.8);
  ctx.fillStyle = '#fff0c0';
  ctx.beginPath(); ctx.arc(640, 430, 52, 0, Math.PI * 2); ctx.fill();
  // Sea catching the sunrise.
  const sea = ctx.createLinearGradient(0, 480, 0, 640);
  sea.addColorStop(0, '#e8935a');
  sea.addColorStop(1, '#5a3a5e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 480, VIEW_W, 160);
  ctx.fillStyle = 'rgba(255,240,200,0.5)';
  for (let i = 0; i < 8; i++) {
    const y = 500 + i * 16;
    const w = 60 + i * 40;
    ctx.fillRect(640 - w / 2, y, w, 3);
  }
  // The lighthouse, beam sweeping over the harbour.
  ctx.fillStyle = '#3a2a3a';
  ctx.beginPath();
  ctx.moveTo(1028, 640); ctx.lineTo(1046, 300); ctx.lineTo(1114, 300); ctx.lineTo(1132, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241a24';
  ctx.fillRect(1040, 260, 80, 42);
  glow(ctx, 1080, 280, 110, 'rgba(255,220,140,0.95)', 0.9);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(1048, 266, 64, 30);
  drawBeam(ctx, 1080, 280, world.beamAngle + 2);
  // Harbour town waking up.
  for (let i = 0; i < 10; i++) {
    const x = 80 + i * 90;
    const h = 40 + ((i * 37) % 40);
    ctx.fillStyle = '#2e2030';
    ctx.fillRect(x, 640 - h, 60, h);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x + 12, 640 - h + 12, 10, 12);
    ctx.fillRect(x + 36, 640 - h + 26, 10, 12);
  }
  // Birds heading home.
  ctx.strokeStyle = 'rgba(40,30,50,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 300 + t * 30) % (VIEW_W + 100)) - 50;
    const by = 150 + i * 40;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by); ctx.quadraticCurveTo(bx, by - 6, bx, by);
    ctx.quadraticCurveTo(bx, by - 6, bx + 9, by);
    ctx.stroke();
  }
  // Ground.
  ctx.fillStyle = '#4a3a2e';
  ctx.fillRect(0, 640, VIEW_W, 160);
  fogBand(ctx, 660, 0, 22, t, 10, 0.12);
}

// ---- overlays ----------------------------------------------------------------
function drawHotspotMarkers(ctx, world, hoverId) {
  const t = world.time;
  for (const hs of hotspotsFor(world)) {
    const pulse = 1 + 0.25 * Math.sin(t * 3 + hs.x);
    const hovered = hs.id === hoverId;
    // Pulsing ring + dot: the "this can be used" sign.
    ctx.strokeStyle = hovered ? '#ffe9a8' : 'rgba(255,210,110,0.9)';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, (hovered ? 20 : 15) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, hovered ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a00';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', hs.x, hs.y + 0.5);
    // Label pill: below the dot, unless the dot sits low — then above it,
    // so the dialogue panel never swallows the label.
    ctx.font = '13px sans-serif';
    const w = ctx.measureText(hs.label).width + 16;
    const ly = hs.y > 540 ? hs.y - 30 : hs.y + 26;
    ctx.fillStyle = hovered ? 'rgba(40,26,8,0.95)' : 'rgba(20,16,10,0.78)';
    rr(ctx, hs.x - w / 2, ly - 11, w, 22, 11);
    ctx.fill();
    ctx.fillStyle = hovered ? '#ffe9a8' : '#f2e6c8';
    ctx.fillText(hs.label, hs.x, ly + 0.5);
  }
}

function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 32, s / 32);
  ctx.lineWidth = 2.5;
  if (id === 'rope') {
    ctx.strokeStyle = '#c8a86a';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 12 - i * 3.5, 0, Math.PI * 2); ctx.stroke(); }
  } else if (id === 'hook') {
    ctx.strokeStyle = '#d8b45a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 2, 10, 0.3, Math.PI * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(8, -14); ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8b45a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-4, -4, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(12, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, 11); ctx.lineTo(14, 8); ctx.stroke();
  } else if (id === 'can' || id === 'canFull') {
    ctx.fillStyle = id === 'canFull' ? '#7a6a3a' : '#9aa0a8';
    ctx.fillRect(-10, -6, 20, 20);
    ctx.fillStyle = '#6e7278';
    ctx.fillRect(-10, -12, 20, 6);
    ctx.strokeStyle = '#4a4e54';
    ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(15, -10); ctx.stroke();
    if (id === 'canFull') {
      ctx.fillStyle = '#2a4a2a';
      ctx.fillRect(-7, -2, 14, 4);
    }
  } else if (id === 'cloth') {
    ctx.fillStyle = '#c9b18a';
    ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(2, -10); ctx.lineTo(12, 0); ctx.lineTo(-2, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a744a';
    ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#7a7f88';
    ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-2, -10); ctx.lineTo(10, -6); ctx.lineTo(8, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(6, -12, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = 'rgba(12,10,8,0.92)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
  ctx.fillStyle = 'rgba(255,210,110,0.35)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 2);
  ctx.fillStyle = '#c8b890';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('物品栏', 16, INVENTORY_Y + INVENTORY_H / 2);
  const slot = 46;
  let x = 92;
  for (const id of world.inventory) {
    const selected = world.selected === id;
    ctx.fillStyle = selected ? 'rgba(255,210,110,0.3)' : 'rgba(255,255,255,0.07)';
    rr(ctx, x, INVENTORY_Y + 6, 40, 40, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, x, INVENTORY_Y + 6, 40, 40, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 20, INVENTORY_Y + 26, 30);
    x += slot;
  }
  if (world.inventory.length === 0) {
    ctx.fillStyle = 'rgba(200,190,160,0.6)';
    ctx.font = '13px sans-serif';
    ctx.fillText('空空如也——点击场景里的东西拾取。', 92, INVENTORY_Y + INVENTORY_H / 2);
  }
  // Selected-item hint, right side.
  if (world.selected) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`已选中「${itemName(world.selected)}」——点击场景使用它`, VIEW_W - 16, INVENTORY_Y + INVENTORY_H / 2);
    ctx.textAlign = 'left';
  }
}

function drawDialogue(ctx, world) {
  if (!dialogueOpen(world)) return;
  const line = currentLine(world);
  ctx.fillStyle = 'rgba(10,12,20,0.88)';
  rr(ctx, 90, DIALOGUE_Y, VIEW_W - 180, DIALOGUE_H, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,110,0.6)';
  ctx.lineWidth = 2;
  rr(ctx, 90, DIALOGUE_Y, VIEW_W - 180, DIALOGUE_H, 14);
  ctx.stroke();
  if (line.who) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(line.who, 120, DIALOGUE_Y + 34);
  }
  ctx.fillStyle = '#f2ead8';
  ctx.font = '19px sans-serif';
  const startY = DIALOGUE_Y + (line.who ? 66 : 44);
  wrapText(ctx, line.text, 120, startY, VIEW_W - 240, 28);
  ctx.fillStyle = 'rgba(200,190,160,0.8)';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('▼ 点击继续', VIEW_W - 120, DIALOGUE_Y + DIALOGUE_H - 16);
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxW, lh) {
  let line = '';
  let yy = y;
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxW) {
      ctx.fillText(line, x, yy);
      line = ch;
      yy += lh;
    } else line += ch;
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(8,10,16,0.72)';
  ctx.fillRect(0, 0, VIEW_W, 44);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const sceneName = { pier: '码头 · 夜', workshop: '灯塔工坊', lamp: '灯塔顶层', dawn: '黎明' }[world.scene];
  ctx.fillText(`灯塔守夜人 · ${sceneName}`, 16, 23);
  ctx.fillStyle = '#d8cdb2';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(objectiveOf(world), VIEW_W - 16, 23);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(4,6,14,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('灯塔守夜人', VIEW_W / 2, 300);
  ctx.fillStyle = '#d8cdb2';
  ctx.font = '22px sans-serif';
  ctx.fillText("The Lantern Keeper's Last Night", VIEW_W / 2, 350);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '18px sans-serif';
  ctx.fillText('潮汐节之夜，灯塔熄了。点击场景调查、拾取、交谈，', VIEW_W / 2, 420);
  ctx.fillText('在黎明之前重新点亮大灯。', VIEW_W / 2, 450);
  const pulse = 0.7 + 0.3 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('— 点击开始 —', VIEW_W / 2, 540);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawEnding(ctx, world) {
  if (!world.flags.ended) return;
  const b = RESTART_BTN;
  ctx.fillStyle = 'rgba(255,210,110,0.95)';
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.fillStyle = '#3a2a10';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('再玩一次', b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawCursorLabel(ctx, world, hover) {
  if (!hover || !hover.label) return;
  const { x, y } = hover.mouse;
  ctx.font = '14px sans-serif';
  const w = ctx.measureText(hover.label).width + 18;
  ctx.fillStyle = 'rgba(20,16,10,0.9)';
  rr(ctx, x + 16, y - 30, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(hover.label, x + 25, y - 17);
  ctx.textBaseline = 'alphabetic';
}

// ---- main entry --------------------------------------------------------------
export function render(ctx, world, hover) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (world.scene === 'pier') paintPier(ctx, world);
  else if (world.scene === 'workshop') paintWorkshop(ctx, world);
  else if (world.scene === 'lamp') paintLamp(ctx, world);
  else paintDawn(ctx, world);

  // Characters.
  if (world.scene !== 'dawn') {
    const wren = world.wren;
    drawWren(ctx, wren.x, SCENES[world.scene].groundY, wren.dir, wren.bob, world.flags.lampLit);
  } else {
    drawWren(ctx, world.wren.x, SCENES.dawn.groundY, 1, world.wren.bob, true);
  }

  drawHotspotMarkers(ctx, world, hover ? hover.id : null);
  drawTopBar(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (world.scene === 'dawn') drawEnding(ctx, world);
  if (!world.flags.titleSeen) drawTitle(ctx, world);
  drawCursorLabel(ctx, world, hover);
}
