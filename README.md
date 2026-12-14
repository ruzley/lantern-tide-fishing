# lantern-tide-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ruzley/lantern-tide-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ruzley/lantern-tide-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Starwhale Harbour — Meteor Lagoon Fishing**: a complete, original fishing game that plays offline in a desktop browser from its own files. Cast across three depth zones, hook on the bite flash, reel against a pulling fish while keeping line tension in the green, fill the 12-species **Fish Journal**, ride **Meteor Shower** and **Golden Hour** sky events for bonus coins, finish quests, and upgrade your rod, reel, bait and lantern in the harbour shop before the 4-minute day burns down. A Starwhale Calf cruises the Deep Lantern Trench — land it if you can.

![BITE! during a Meteor Shower](screenshots/01-bite-meteor-shower.jpg)

## Run it

Open `game/index.html` in a desktop browser (Chrome works great). No build step, no server, no network: every sprite is drawn with canvas paths and every sound is synthesized with WebAudio.

```sh
node main.ts   # writes the judging dossier + screenshots to out/
```

## How to play

- **Aim** with the mouse or `A`/`D` / arrow keys across the Shallows, Reef and Deep Lantern Trench.
- **Hold** `Space` or the mouse button to charge cast power, **release** to throw.
- When the bobber flashes **BITE!**, click or press `Space` fast — a quick hook is a *perfect hook* bonus.
- **Hold to reel, release to ease off.** Keep the tension needle in the green: red snaps the line, slack shakes the hook free, and fish pull in bursts you must ride out.
- Landed fish go in the **harbour log** with weight and coin value, and into the **Fish Journal** (`J`): undiscovered species are silhouettes marked `???`; caught ones show rarity, zone, catch count and your heaviest specimen. Discover all 12!
- **Sky events** strike during the day: a **Meteor Shower** pays +50% coins on every catch for 24 seconds; a **Golden Hour** pays +35% and draws rarer fish. The banner counts the event down — cast fast.
- The **combo meter** in the HUD tracks your catch streak and the bonus it pays on the next fish. Quests and levels stack on top.
- Press **`B`** for the **harbour shop**: Bamboo Rod, Brass Reel, Glow Bait and Storm Lantern, five levels each.
- `P`/`Esc` pauses, `M` toggles sound, `R` restarts. When the day timer ends you get the full day's-worth summary and a best score.

![Tension fight — keep the needle in the green](screenshots/02-tension-fight.jpg)
![Perfect catch card, combo meter and harbour log](screenshots/03-catch-card-log.jpg)
![Fish Journal — 3 of 12 species discovered, the rest are silhouettes](screenshots/04-fish-journal.jpg)

## What's inside

- `game/index.html` — page shell; loads the classic scripts below in order (global scope, no modules, no network).
- `game/src/data-species.js` — 12 original species, upgrades, game state, ambient lagoon life.
- `game/src/audio.js` — procedural WebAudio sound effects, no audio files.
- `game/src/input.js` — keyboard/mouse/touch input, click targets, shop & journal toggles.
- `game/src/game-loop.js` — cast → bite → hook → reel → catch loop, sky events, per-frame update.
- `game/src/render-scene.js` — canvas scene: sky, meteors, water, fish, dock, fisher, rod.
- `game/src/render-ui.js` — HUD, combo meter, event banner, Fish Journal, shop, title, summary.
- `game/src/main.js` — frame renderer, canvas fitting, main loop, playtest snapshot API.
- `main.ts` — Node 22 entrypoint that hands in the dossier and screenshots.
- `screenshots/` — real renders of the game running (played, not mocked up).
- 12 original species (Pebble Minnow to Starwhale Calf), 3 depth zones, quests, combos, upgrades, a living lagoon with a lighthouse, lanterns, fireflies and a cat.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
