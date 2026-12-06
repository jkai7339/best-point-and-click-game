// 灯塔守夜人 · main.js — one job: boot the game and run its loop.
// Canvas is 1280x800 logical, scaled by CSS to the window; the loop is
// requestAnimationFrame with a clamped delta, so the game plays the same
// on any desktop browser. No network, no assets: everything is drawn.
import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, updateWorld, say, advanceDialogue } from './world.js';
import { render } from './render.js';
import { createInput, probeState } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const world = createWorld();
const input = createInput(canvas, world);

// Stage a screenshot preset (?shot=pier|workshop|lamp|dawn) before the
// first frame: the same machine, the same renderer — a real render.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(world, shot);
  // Screenshot staging skips the title screen.
  world.flags.titleSeen = true;
} else {
  say(world, 'intro');
}

let last = performance.now();
let frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateWorld(world, dt);
  render(ctx, world, input.hover);
  frames++;
  if (shot && frames === 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Probe surface for the CDP play-test driver: read-only state + verbs.
window.__game = {
  state: () => probeState(world, input),
  advanceDialogue: () => advanceDialogue(world),
};
