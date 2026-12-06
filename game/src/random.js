// 灯塔守夜人 · random.js — one job: a tiny seeded RNG so the sky
// (stars, gulls, fog) is the same on every run and every screenshot.
export function makeRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Pre-rolled scatter points in [0,1) x [0,1), stable across runs.
export function scatter(seed, count) {
  const rnd = makeRandom(seed);
  const pts = [];
  for (let i = 0; i < count; i++) pts.push({ x: rnd(), y: rnd(), r: 0.4 + rnd() * 0.6 });
  return pts;
}
