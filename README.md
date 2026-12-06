# 灯塔守夜人 — The Lantern Keeper's Last Night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jkai7339/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jkai7339/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete point-and-click adventure, hand-painted in Canvas with zero assets and zero network requests.

**The story.** On the night of the Tide Festival, the lighthouse of Fogharbour goes dark. Wren, the young lantern keeper, must relight it before dawn — or the returning fleet will wreck on the reef. The lamp drinks only whale oil, and the fire hides in a rusted drawer.

**How it plays.** Click a hotspot and Wren walks over and answers at once: the cursor names what answers back, pulsing gold dots mark everything usable, and a label sits under each one. Talk to Maren the fisherwoman — she remembers what you did for her. Pick up the rope, read the tide chart, find her lost brass hook on the boat, trade it for the workshop key, fill the oil can at the whale-oil barrel, pry the drawer with the hook for the flint, polish the great lens with the cleaning cloth, then climb to the lamp room and strike the light. Three scenes (pier → workshop → lamp room), one dawn ending, synthesized WebAudio sounds, and a full dialogue script.

**What the screenshots show.** (1) The pier at night, Wren talking with Maren, rope and hook in the inventory. (2) The workshop, examining the great lens, oil can and cloth in hand. (3) The lamp room at the moment of lighting, flint sparking. (4) Dawn: the beam sweeping the harbour as the festival lights come back on.

## Run it

```sh
node serve.ts
# open http://localhost:8080 — click to start, click hotspots to play.
# Space / Enter advances dialogue, 1-6 select inventory items, Esc deselects.
```

Screenshots are staged with `?shot=pier|workshop|lamp|dawn` (see `shots.json`); each one is a real render of the game's own code in a desktop browser. Play-test driver: `node shot-pac.mjs` plays the whole puzzle chain with real mouse clicks over CDP and captures the four screenshots.

## Files

- `game/index.html` — the page; `game/src/main.js` — boot + loop
- `game/src/config.js` — tuning, items, dialogue script
- `game/src/world.js` — state machine, puzzle chain, hotspots
- `game/src/render.js` — hand-painted scenes, characters, UI
- `game/src/input.js` — mouse, keyboard, cursor, hit-testing
- `game/src/audio.js` — synthesized sounds (WebAudio, no files)
- `game/src/shots.js` — screenshot staging presets
- `game/src/random.js` — seeded scatter for stars and gulls

---

<sub>Entered on [make.fun](https://make.fun/?ref=jkai7339&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
