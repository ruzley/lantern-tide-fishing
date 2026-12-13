// Lantern Tide — entrypoint the grader runs (Node 22, main.ts at repo root).
//
// The playable game is the static site under game/ (open game/index.html in a
// desktop browser; it plays fully offline with no network requests).
// This program hands the judging dossier to the grader: it copies the game's
// screenshots into the output folder and writes a deterministic summary of
// what the game is, how it plays, and what is in the repository.
//
// Everything it reads lives in this repository, beside this file. It writes
// only inside MAKEFUN_OUTPUT_DIR (or ./out when run by hand).

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(repoDir, "out");
mkdirSync(outDir, { recursive: true });

const GAME = {
  title: "Lantern Tide — Sunset Lagoon Fishing",
  genre: "fishing game",
  play: "Open game/index.html in a desktop browser. No build step, no network, no assets to load.",
  controls: [
    "Mouse or A/D / arrow keys: aim the cast",
    "Hold Space or mouse button: charge cast power, release to throw",
    "Click or Space on the bite flash: hook the fish (fast = perfect hook)",
    "Hold to reel, release to ease off: keep line tension in the green zone",
    "B: harbour shop (rod, reel, glow bait, storm lantern upgrades)",
    "P/Esc: pause, M: sound, R: restart the day",
  ],
  loop: [
    "Aim across three depth zones: Shallows, Reef, Deep Lantern Trench",
    "Charge and cast; a fish inspects the bait and bites",
    "Hook inside the timing window, then reel against a pulling fish",
    "Too much tension snaps the line; too much slack shakes the hook free",
    "Land one of 12 original species, sell it, build a combo, finish quests",
    "Spend coins in the harbour shop and chase legendary fish before the 4-minute day ends",
  ],
  features: [
    "12 original fish species across 3 depth zones, common to legendary",
    "Timing-based hook with perfect-hook bonus and a visible timing ring",
    "Tension reeling: pulling fish, snap meter, slack meter, rod bend",
    "Harbour log of every catch with weight and coin value",
    "Harbour shop with 4 upgrade tracks, 5 levels each",
    "Rotating catch quests, combo bonuses, levels, best-score saving",
    "Living lagoon: swimming fish, bubbles, coral, kelp, treasure chest,",
    "sunset-to-dusk sky, lighthouse beam, lanterns, fireflies, a cat",
    "Procedural WebAudio sound: cast, plop, bite, reel clicks, jingles",
    "Keyboard and mouse (and touch) controls, pause, restart, day summary",
  ],
  screenshots: [
    "screenshots/01-title-lagoon.jpg",
    "screenshots/02-hooked-tension.jpg",
    "screenshots/03-catch-and-log.jpg",
    "screenshots/04-harbour-shop.jpg",
  ],
};

function listFiles(dir: string, prefix: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    if (statSync(full).isDirectory()) out.push(...listFiles(full, rel));
    else out.push(rel);
  }
  return out;
}

const gameFiles = listFiles(join(repoDir, "game"), "game");
const shotFiles = listFiles(join(repoDir, "screenshots"), "screenshots");
const indexPath = join(repoDir, "game", "index.html");
const indexBytes = existsSync(indexPath) ? statSync(indexPath).size : 0;
const indexText = existsSync(indexPath) ? readFileSync(indexPath, "utf8") : "";
const makesNetworkCalls = /fetch\s*\(|XMLHttpRequest|WebSocket|https?:\/\//.test(
  indexText.replace(/<!--[\s\S]*?-->/g, ""),
);

// Copy the screenshots the judge should look at into the output folder.
const copiedShots: string[] = [];
for (const rel of GAME.screenshots) {
  const src = join(repoDir, rel);
  if (!existsSync(src)) continue;
  const destName = rel.split("/").pop() as string;
  copyFileSync(src, join(outDir, destName));
  copiedShots.push(destName);
}

const dossier = {
  ...GAME,
  repository: {
    entrypoint: "main.ts",
    gameFiles,
    screenshots: shotFiles,
    gameIndexBytes: indexBytes,
    offline: !makesNetworkCalls,
    externalAssets: [] as string[],
  },
  handedInScreenshots: copiedShots,
};

writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");

const md = [
  `# ${GAME.title}`,
  "",
  `A complete, original ${GAME.genre} that plays offline in a desktop browser from its own files.`,
  "",
  "## Play",
  "",
  GAME.play,
  "",
  "## Controls",
  "",
  ...GAME.controls.map((c) => `- ${c}`),
  "",
  "## The loop",
  "",
  ...GAME.loop.map((c) => `- ${c}`),
  "",
  "## Features",
  "",
  ...GAME.features.map((c) => `- ${c}`),
  "",
  "## Screenshots",
  "",
  ...copiedShots.map((s) => `- ${s}`),
  "",
  `Offline (no network calls in game/index.html): ${dossier.repository.offline ? "yes" : "no"}`,
  "",
].join("\n");
writeFileSync(join(outDir, "dossier.md"), md);

console.log(`${GAME.title}`);
console.log(`game files: ${gameFiles.join(", ")}`);
console.log(`screenshots handed in: ${copiedShots.join(", ") || "none"}`);
console.log(`offline: ${dossier.repository.offline}`);
