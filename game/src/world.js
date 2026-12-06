// 灯塔守夜人 · world.js — one job: the game's state and story.
// Scenes, hotspots, the puzzle chain, dialogue, inventory and walking.
// Rendering never mutates this; input calls its verbs; shots stage it.
import { ITEMS, LINES, OBJECTIVES, WALK_SPEED } from './config.js';
import { playPickup, playDoor, playFlint, playIgnite, playSuccess } from './audio.js';

export const SCENES = {
  pier: { groundY: 648, wrenStartX: 640 },
  workshop: { groundY: 648, wrenStartX: 200 },
  lamp: { groundY: 640, wrenStartX: 220 },
  dawn: { groundY: 700, wrenStartX: 640 },
};

function freshFlags() {
  return {
    rope: false, chart: false, metMaren: false, hook: false, hookReturned: false,
    key: false, doorOpen: false, can: false, cloth: false, drawerOpen: false,
    flint: false, canFilled: false, lensClean: false, lampOiled: false,
    lampLit: false, ended: false, titleSeen: false,
  };
}

export function createWorld() {
  const w = {
    scene: 'pier',
    flags: freshFlags(),
    inventory: [],
    dialogue: [], // queued lines {who, text}; dialogue[0] is on screen
    selected: null, // selected inventory item id, or null
    wren: { x: SCENES.pier.wrenStartX, targetX: null, dir: 1, moving: false, bob: 0 },
    pending: null, // {fn} to run when Wren arrives
    spark: 0, // flint spark timer (seconds left)
    ignite: false, // the lamp screenshot's held spark burst
    beamAngle: 0,
    time: 0,
    pendingDawn: null, // game time at which the dawn scene may begin
    log: [], // plain-text event log, for the play-test driver
  };
  return w;
}

export function objectiveOf(world) { return OBJECTIVES[world.scene]; }

// ---- inventory -------------------------------------------------------------
export function hasItem(world, id) { return world.inventory.includes(id); }
export function addItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
  playPickup();
}
export function removeItem(world, id) {
  world.inventory = world.inventory.filter((i) => i !== id);
  if (world.selected === id) world.selected = null;
}
export function itemName(id) { return ITEMS[id]?.name ?? id; }

// ---- dialogue --------------------------------------------------------------
export function say(world, keyOrLines) {
  const lines = typeof keyOrLines === 'string' ? LINES[keyOrLines] : keyOrLines;
  if (!lines) return;
  world.dialogue = [...lines];
}
export function dialogueOpen(world) { return world.dialogue.length > 0; }
export function currentLine(world) { return world.dialogue[0] ?? null; }
export function advanceDialogue(world) {
  if (world.dialogue.length > 0) world.dialogue.shift();
  return world.dialogue.length > 0;
}

// ---- walking ----------------------------------------------------------------
export function walkTo(world, x, then) {
  const wren = world.wren;
  wren.targetX = Math.max(60, Math.min(1220, x));
  wren.dir = wren.targetX >= wren.x ? 1 : -1;
  wren.moving = true;
  world.pending = then ? { fn: then } : null;
}
export function updateWorld(world, dt) {
  world.time += dt;
  const wren = world.wren;
  if (wren.moving && wren.targetX !== null) {
    const dx = wren.targetX - wren.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      wren.x = wren.targetX;
      wren.moving = false;
      wren.targetX = null;
    } else {
      wren.x += Math.sign(dx) * step;
      wren.bob += dt * 10;
    }
  }
  // A pending action runs only once Wren has arrived AND no dialogue is
  // on screen, so a scene change never swallows lines mid-sentence.
  if (!wren.moving && world.pending && !dialogueOpen(world)) {
    const p = world.pending;
    world.pending = null;
    p.fn();
  }
  if (world.spark > 0) world.spark = Math.max(0, world.spark - dt);
  if (world.flags.lampLit || world.scene === 'dawn') world.beamAngle += dt * 0.25;
  // The dawn scene begins a beat after the lamp catches, once the player
  // has read the lighting lines.
  if (world.flags.lampLit && !world.flags.ended && world.pendingDawn !== null
      && world.time >= world.pendingDawn && !dialogueOpen(world)) {
    world.pendingDawn = null;
    world.flags.ended = true;
    goScene(world, 'dawn');
    say(world, 'ending');
    playSuccess();
    world.log.push('ending');
  }
}

export function goScene(world, scene) {
  world.scene = scene;
  world.dialogue = [];
  world.selected = null;
  world.wren.x = SCENES[scene].wrenStartX;
  world.wren.targetX = null;
  world.wren.moving = false;
  world.pending = null;
  playDoor();
}

export function restart(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  say(world, 'intro');
}

// ---- hotspots ---------------------------------------------------------------
// Each hotspot: id, x, y, r (hit circle), label (always shown under its dot),
// visible(world), and act(world) — what a plain click does. useWith maps an
// inventory item id to the action of using that item on this hotspot.
function hotspot(id, x, y, r, label, visible, act, useWith = {}) {
  return { id, x, y, r, label, visible, act, useWith };
}

export function hotspotsFor(world) {
  const f = world.flags;
  const list = [];
  if (world.scene === 'pier') {
    list.push(
      hotspot('rope', 300, 600, 46, '拾取绳索', () => !f.rope, (w) => {
        w.flags.rope = true; addItem(w, 'rope'); say(w, 'takeRope'); w.log.push('took rope');
      }),
      hotspot('chart', 620, 300, 52, '查看潮汐表', () => true, (w) => {
        if (!w.flags.chart) { w.flags.chart = true; say(w, 'chartRead'); }
        else say(w, 'chartAgain');
      }),
      hotspot('maren', 950, 470, 70, '和 Maren 说话', () => true, (w) => {
        if (!w.flags.metMaren) { w.flags.metMaren = true; say(w, 'marenFirst'); }
        else if (w.flags.hookReturned) say(w, 'marenAfter');
        else if (w.flags.hook) {
          w.flags.hookReturned = true;
          removeItem(w, 'hook'); addItem(w, 'key'); w.flags.key = true;
          say(w, 'marenReturn'); playSuccess(); w.log.push('returned hook, got key');
        } else say(w, 'marenWaiting');
      }),
      hotspot('boat', 180, 430, 64, '搜一搜渔船', () => true, (w) => {
        if (!w.flags.metMaren) say(w, 'boatDark');
        else if (!w.flags.hook) {
          w.flags.hook = true; addItem(w, 'hook'); say(w, 'boatFound'); w.log.push('found hook');
        } else say(w, 'boatEmpty');
      }),
      hotspot('door', 1080, 590, 72, '工坊的门', () => true, (w) => {
        if (!w.flags.key) say(w, 'doorLocked');
        else {
          w.flags.doorOpen = true; say(w, 'doorOpen');
          walkTo(w, 1080, () => goScene(w, 'workshop'));
          w.log.push('entered workshop');
        }
      }, { key: (w) => {
        w.flags.doorOpen = true; say(w, 'doorOpen');
        walkTo(w, 1080, () => goScene(w, 'workshop'));
        w.log.push('entered workshop');
      } }),
      hotspot('lantern', 700, 268, 40, '看看灯笼', () => true, (w) => say(w, 'lanternLook')),
      hotspot('gull', 520, 210, 36, '海鸥', () => true, (w) => say(w, 'gull')),
    );
  }
  if (world.scene === 'workshop') {
    list.push(
      hotspot('can', 300, 560, 48, '拿油壶', () => !f.can, (w) => {
        w.flags.can = true; addItem(w, 'can'); say(w, 'takeCan'); w.log.push('took can');
      }),
      hotspot('cloth', 480, 580, 44, '拿擦镜布', () => !f.cloth, (w) => {
        w.flags.cloth = true; addItem(w, 'cloth'); say(w, 'takeCloth'); w.log.push('took cloth');
      }),
      hotspot('drawer', 700, 500, 52, '撬开抽屉', () => !f.drawerOpen, (w) => {
        if (!w.flags.hook && !w.flags.flint) say(w, 'drawerLocked');
        else if (w.flags.hook) {
          w.flags.drawerOpen = true; w.flags.flint = true;
          addItem(w, 'flint'); say(w, 'drawerPry'); playFlint(); w.log.push('pried drawer, got flint');
        } else say(w, 'drawerLocked');
      }, { hook: (w) => {
        w.flags.drawerOpen = true; w.flags.flint = true;
        addItem(w, 'flint'); say(w, 'drawerPry'); playFlint(); w.log.push('pried drawer, got flint');
      } }),
      hotspot('barrel', 1010, 500, 66, '鲸油桶', () => true, (w) => {
        if (!w.flags.can) say(w, 'barrelNoCan');
        else if (!w.flags.canFilled) {
          w.flags.canFilled = true; removeItem(w, 'can'); addItem(w, 'canFull');
          say(w, 'barrelFill'); w.log.push('filled can');
        } else say(w, 'barrelFull');
      }, { can: (w) => {
        w.flags.canFilled = true; removeItem(w, 'can'); addItem(w, 'canFull');
        say(w, 'barrelFill'); w.log.push('filled can');
      } }),
      hotspot('lens', 620, 300, 64, '擦拭镜头', () => true, (w) => {
        if (!w.flags.lensClean) {
          if (w.flags.cloth) {
            w.flags.lensClean = true; say(w, 'lensClean'); playSuccess(); w.log.push('cleaned lens');
          } else say(w, 'lensDirty');
        } else say(w, 'lensCleaned');
      }, { cloth: (w) => {
        w.flags.lensClean = true; say(w, 'lensClean'); playSuccess(); w.log.push('cleaned lens');
      } }),
      hotspot('stairs', 1150, 420, 60, '上楼梯', () => true, (w) => {
        walkTo(w, 1150, () => { goScene(w, 'lamp'); w.log.push('climbed to lamp room'); });
      }),
      hotspot('backdoor', 80, 430, 56, '回码头', () => true, (w) => {
        walkTo(w, 80, () => goScene(w, 'pier'));
      }),
    );
  }
  if (world.scene === 'lamp') {
    list.push(
      hotspot('lamp', 640, 330, 90, '点亮大灯', () => !f.lampLit, (w) => {
        lightLamp(w);
      }, {
        canFull: (w) => { if (!w.flags.lampOiled) pourOil(w); else lightLamp(w); },
        flint: (w) => lightLamp(w),
      }),
      hotspot('logbook', 250, 560, 48, '翻守灯日志', () => true, (w) => say(w, 'logbook')),
      hotspot('window', 1100, 260, 56, '望向窗外', () => true, (w) => say(w, 'windowLook')),
      hotspot('stairsdown', 90, 500, 56, '下楼梯', () => true, (w) => {
        walkTo(w, 90, () => goScene(w, 'workshop'));
      }),
    );
  }
  return list.filter((h) => h.visible(world));
}

function pourOil(world) {
  world.flags.lampOiled = true;
  removeItem(world, 'canFull');
  addItem(world, 'can');
  say(world, 'lampPour');
  world.log.push('poured oil');
}

function lightLamp(world) {
  const f = world.flags;
  if (!f.lampOiled) {
    if (f.canFilled) pourOil(world);
    else say(world, 'lampNoOil');
    return;
  }
  if (!f.flint) { say(world, 'lampNoFlint'); return; }
  world.spark = 1.2;
  playFlint();
  if (!f.lensClean) {
    say(world, 'lampDirty');
    world.log.push('lit but lens dirty');
    return;
  }
  f.lampLit = true;
  playIgnite();
  say(world, 'lampLit');
  world.log.push('lamp lit');
  world.pendingDawn = world.time + 2.6;
}

// ---- clicking ----------------------------------------------------------------
export function clickHotspot(world, hs) {
  if (dialogueOpen(world)) return false;
  // Using a selected item on the hotspot wins over its plain action.
  if (world.selected && hs.useWith[world.selected]) {
    const fn = hs.useWith[world.selected];
    walkTo(world, hs.x, () => fn(world));
    return true;
  }
  if (world.selected) {
    say(world, [{ who: 'Wren', text: `把${itemName(world.selected)}用在这里……好像不对。` }]);
    world.selected = null;
    return true;
  }
  walkTo(world, hs.x, () => hs.act(world));
  return true;
}

export function clickGround(world, x) {
  if (dialogueOpen(world)) return false;
  walkTo(world, x, null);
  return true;
}

// ---- screenshot staging -------------------------------------------------------
// Deterministic states for the four screenshots. Each one is a real state of
// the same machine above — no mock scene, the renderer draws it as played.
export function applyShotPreset(world, name) {
  restart(world);
  world.flags.titleSeen = true;
  world.dialogue = [];
  if (name === 'pier') {
    world.flags.rope = true; world.flags.chart = true;
    world.flags.metMaren = true; world.flags.hook = true;
    world.inventory = ['rope', 'hook'];
    world.wren.x = 880;
    say(world, 'marenFirst');
    world.dialogue = [LINES.marenFirst[1]];
  } else if (name === 'workshop') {
    goScene(world, 'workshop');
    world.flags.rope = true; world.flags.chart = true; world.flags.metMaren = true;
    world.flags.hookReturned = true; world.flags.key = true; world.flags.doorOpen = true;
    world.flags.can = true; world.flags.cloth = true; world.flags.drawerOpen = true;
    world.flags.flint = true;
    world.inventory = ['can', 'cloth'];
    world.wren.x = 620;
    say(world, 'lensDirty');
  } else if (name === 'lamp') {
    goScene(world, 'lamp');
    world.flags.rope = true; world.flags.chart = true; world.flags.metMaren = true;
    world.flags.hookReturned = true; world.flags.key = true; world.flags.doorOpen = true;
    world.flags.can = true; world.flags.cloth = true; world.flags.drawerOpen = true;
    world.flags.flint = true; world.flags.canFilled = true; world.flags.lensClean = true;
    world.flags.lampOiled = true;
    world.inventory = ['canFull', 'flint'];
    world.wren.x = 520;
    world.ignite = true;
    say(world, 'lampPour');
    world.dialogue = [LINES.lampPour[1]];
  } else if (name === 'dawn') {
    goScene(world, 'dawn');
    world.flags.lampLit = true; world.flags.ended = true;
    world.inventory = ['rope', 'flint'];
    world.wren.x = 640;
    say(world, 'ending');
    world.dialogue = [LINES.ending[0]];
  }
  world.time = 3.5; // let fog, gulls and the beam settle before the shot
}
