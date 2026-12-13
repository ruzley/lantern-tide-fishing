# lantern-tide-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ruzley/lantern-tide-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ruzley/lantern-tide-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Lantern Tide — Sunset Lagoon Fishing: a complete, original fishing game that plays offline in a desktop browser from its own files. Cast across three depth zones, hook on the bite flash, reel against a pulling fish while keeping line tension in the green, sell 12 species of fish, finish quests, and upgrade your rod, reel, bait and lantern in the harbour shop before the 4-minute day burns down.

![Lantern Tide title lagoon](screenshots/01-title-lagoon.png)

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
- Landed fish go in the **harbour log** with weight and coin value. Combos, quests and levels stack bonuses.
- Press **`B`** for the **harbour shop**: Bamboo Rod, Brass Reel, Glow Bait and Storm Lantern, five levels each.
- `P`/`Esc` pauses, `M` toggles sound, `R` restarts. When the day timer ends you get the full day's-worth summary and a best score.

![Hooked — tension reeling](screenshots/02-hooked-tension.png)
![Catch card and harbour log](screenshots/03-catch-and-log.png)
![Harbour shop](screenshots/04-harbour-shop.png)

## What's inside

- `game/index.html` — the whole game: canvas art, physics, AI fish, procedural audio.
- `main.ts` — Node 22 entrypoint that hands in the dossier and screenshots.
- `screenshots/` — real renders of the game running.
- 12 original species (Pebble Minnow to Starwhale Calf), 3 depth zones, quests, combos, upgrades, a living lagoon with a lighthouse, lanterns, fireflies and a cat.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
