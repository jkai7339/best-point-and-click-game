// 灯塔守夜人 · shots.js — one job: stage the four screenshots.
// Each preset is a real state of the world machine (see world.js
// applyShotPreset): the renderer draws it exactly as played, with a
// dialogue line on screen and two objects in the inventory strip.
import { applyShotPreset } from './world.js';

export const SHOTS = ['pier', 'workshop', 'lamp', 'dawn'];

export function applyShot(world, name) {
  if (!SHOTS.includes(name)) return false;
  applyShotPreset(world, name);
  return true;
}
