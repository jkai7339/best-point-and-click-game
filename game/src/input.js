// 灯塔守夜人 · input.js — one job: turn pointer and keyboard into verbs.
// Hit-tests hotspots, the inventory strip and the ending's restart button;
// the cursor says what answers back; walking answers at once.
import { VIEW_W, VIEW_H, INVENTORY_Y, INVENTORY_H, DIALOGUE_Y, DIALOGUE_H } from './config.js';
import { RESTART_BTN } from './render.js';
import {
  hotspotsFor, clickHotspot, clickGround, dialogueOpen, advanceDialogue,
  hasItem, restart,
} from './world.js';
import { unlockAudio, playClick, playStep } from './audio.js';

export function createInput(canvas, world) {
  const input = {
    hover: null, // {id, label, mouse:{x,y}} — hotspot under the cursor
    mouse: { x: 0, y: 0 },
  };

  function toGame(ev) {
    const rect = canvas.getBoundingClientRect();
    const scale = VIEW_W / rect.width;
    return {
      x: (ev.clientX - rect.left) * scale,
      y: (ev.clientY - rect.top) * (VIEW_H / rect.height),
    };
  }

  function hitHotspot(p) {
    for (const hs of hotspotsFor(world)) {
      const dx = p.x - hs.x;
      const dy = p.y - hs.y;
      if (dx * dx + dy * dy <= hs.r * hs.r) return hs;
    }
    return null;
  }

  function hitInventory(p) {
    if (p.y < INVENTORY_Y || p.y > INVENTORY_Y + INVENTORY_H) return null;
    let x = 92;
    for (const id of world.inventory) {
      if (p.x >= x && p.x <= x + 40) return id;
      x += 46;
    }
    return null;
  }

  function updateHover(p) {
    input.mouse = p;
    const hs = hitHotspot(p);
    if (hs) {
      const verb = world.selected && hs.useWith[world.selected]
        ? `对「${hs.label}」使用`
        : hs.label;
      input.hover = { id: hs.id, label: verb, mouse: p };
      canvas.style.cursor = 'pointer';
    } else if (hitInventory(p)) {
      input.hover = { id: null, label: '点击选中 / 取消', mouse: p };
      canvas.style.cursor = 'pointer';
    } else {
      input.hover = null;
      canvas.style.cursor = dialogueOpen(world) ? 'pointer' : 'default';
    }
  }

  canvas.addEventListener('pointermove', (ev) => updateHover(toGame(ev)));

  canvas.addEventListener('pointerdown', (ev) => {
    unlockAudio();
    const p = toGame(ev);
    // Title screen: any click starts.
    if (!world.flags.titleSeen) {
      world.flags.titleSeen = true;
      playClick();
      return;
    }
    // Dialogue open: click advances it (anywhere, including the panel).
    if (dialogueOpen(world)) {
      playClick();
      advanceDialogue(world);
      return;
    }
    // Ending: restart button.
    if (world.scene === 'dawn' && world.flags.ended) {
      const b = RESTART_BTN;
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        restart(world);
        return;
      }
    }
    // Inventory selection.
    const item = hitInventory(p);
    if (item) {
      world.selected = world.selected === item ? null : item;
      playClick();
      return;
    }
    // Hotspot first, ground second.
    const hs = hitHotspot(p);
    if (hs) {
      playClick();
      clickHotspot(world, hs);
      return;
    }
    // Walk to the clicked ground point.
    playStep();
    clickGround(world, p.x);
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      unlockAudio();
      if (!world.flags.titleSeen) { world.flags.titleSeen = true; return; }
      if (dialogueOpen(world)) advanceDialogue(world);
    } else if (ev.key === 'Escape') {
      world.selected = null;
      if (dialogueOpen(world)) advanceDialogue(world);
    } else if (/^[1-9]$/.test(ev.key)) {
      const idx = Number(ev.key) - 1;
      const id = world.inventory[idx];
      if (id) world.selected = world.selected === id ? null : id;
    }
  });

  return input;
}

// Probe helpers for the CDP play-test driver (window.__game).
export function probeState(world, input) {
  return {
    scene: world.scene,
    flags: { ...world.flags },
    inventory: [...world.inventory],
    dialogue: world.dialogue.map((l) => `${l.who ? l.who + '：' : ''}${l.text}`),
    wrenX: Math.round(world.wren.x),
    hotspots: hotspotsFor(world).map((h) => ({ id: h.id, x: h.x, y: h.y, label: h.label })),
    selected: world.selected,
    log: [...world.log],
  };
}
