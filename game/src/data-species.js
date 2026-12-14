/* Starwhale Harbour — species data, upgrades, game state, ambient lagoon life. */
"use strict";
/* ============================================================
   STARWHALE HARBOUR — Meteor Lagoon Fishing
   An original offline fishing game. No assets, no network:
   every sprite is drawn with canvas paths and every sound is
   synthesized with WebAudio.
   Cast -> wait for the bite -> hook on the flash -> reel while
   keeping line tension in the green -> sell, upgrade, repeat
   before the harbour lanterns burn down. Fill the 12-species Fish Journal
   and ride Meteor Shower / Golden Hour sky events for bonus coins.
   ============================================================ */
const W = 1280, H = 720, WATER_Y = 302;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

/* ---------- deterministic seed ( ?seed=123 ) for testing ---------- */
const params = new URLSearchParams(location.search);
let seed = (parseInt(params.get("seed") || "20261213", 10) >>> 0) || 1;
function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; }
function rr(a, b) { return a + rnd() * (b - a); }
function ri(a, b) { return Math.floor(rr(a, b + 1)); }
function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }

/* ---------- species: 12 original fish across 3 depth zones ---------- */
const SPECIES = [
  { name:"Pebble Minnow",   zone:0, rarity:0, wMin:0.1, wMax:0.4,  value:6,   strength:0.35, len:34, body:"#9fd8e8", fin:"#5aa7c4", belly:"#e8fbff", pattern:"plain" },
  { name:"Sunstripe Dace",  zone:0, rarity:0, wMin:0.3, wMax:0.9,  value:11,  strength:0.45, len:44, body:"#ffd166", fin:"#f08c3c", belly:"#fff3d6", pattern:"stripe" },
  { name:"Coral Guppy",     zone:0, rarity:1, wMin:0.2, wMax:0.6,  value:22,  strength:0.5,  len:38, body:"#ff8fab", fin:"#e75480", belly:"#ffe3ec", pattern:"spots" },
  { name:"Lagoon Perch",    zone:1, rarity:0, wMin:0.8, wMax:2.2,  value:26,  strength:0.7,  len:58, body:"#7fc97f", fin:"#3e8e5a", belly:"#e6f7df", pattern:"bands" },
  { name:"Copper Snapper",  zone:1, rarity:1, wMin:1.2, wMax:3.4,  value:48,  strength:0.9,  len:66, body:"#e07a4a", fin:"#a84e2a", belly:"#ffe0c7", pattern:"stripe" },
  { name:"Moonfin Bream",   zone:1, rarity:1, wMin:1.0, wMax:2.8,  value:55,  strength:0.85, len:62, body:"#b8c7ff", fin:"#6f83d8", belly:"#eef1ff", pattern:"moon" },
  { name:"Reef Parrotfish", zone:1, rarity:2, wMin:1.5, wMax:4.0,  value:95,  strength:1.1,  len:72, body:"#2ec4b6", fin:"#ff9f1c", belly:"#d9fff8", pattern:"bands" },
  { name:"Ember Koi",       zone:1, rarity:2, wMin:2.0, wMax:5.0,  value:130, strength:1.05, len:78, body:"#fff6ea", fin:"#e63946", belly:"#ffffff", pattern:"koi" },
  { name:"Deep Lanternfish",zone:2, rarity:2, wMin:0.6, wMax:1.8,  value:150, strength:1.15, len:56, body:"#3a4a8c", fin:"#ffd166", belly:"#8fb7ff", pattern:"glow" },
  { name:"Violet Moray",    zone:2, rarity:2, wMin:2.5, wMax:6.5,  value:190, strength:1.45, len:96, body:"#7b5ea7", fin:"#4a3577", belly:"#d9c8ff", pattern:"eel" },
  { name:"Golden Arowana",  zone:2, rarity:3, wMin:3.0, wMax:7.5,  value:340, strength:1.5,  len:88, body:"#f4c542", fin:"#c98a12", belly:"#fff0bf", pattern:"scales" },
  { name:"Starwhale Calf",  zone:2, rarity:3, wMin:6.0, wMax:14.0, value:620, strength:1.9,  len:118,body:"#5b7fd4", fin:"#ffd166", belly:"#eaf1ff", pattern:"stars" },
];
const RARITY = ["Common", "Uncommon", "Rare", "Legendary"];
const RARITY_COLOR = ["#cfe3ee", "#8be0a4", "#7cc4ff", "#ffd166"];
const ZONE_NAMES = ["Shallows", "Reef", "Deep Lantern Trench"];

/* ---------- upgrades sold at the harbour shop ---------- */
const UPGRADES = [
  { key:"rod",     name:"Bamboo Rod+",   desc:"Wider green tension zone, longer casts", base:60 },
  { key:"reel",    name:"Brass Reel+",   desc:"Reel fish in faster",                     base:55 },
  { key:"bait",    name:"Glow Bait+",    desc:"Bites come sooner, rarer fish visit",     base:50 },
  { key:"lantern", name:"Storm Lantern+",desc:"Legendary fish worth +25% each level",    base:80 },
];

/* ---------- game state ---------- */
const DAY_SECONDS = 240;
const G = {
  state:"title",            // title | aim | charging | casting | waiting | bite | reeling | caught | summary
  paused:false, muted:false, shopOpen:false, journalOpen:false,
  time:0, dayLeft:DAY_SECONDS,
  coins:25, score:0, catches:0, escaped:0, combo:0, bestCombo:0, perfects:0,
  level:1, totalValue:0, heaviest:0,
  upgrades:{ rod:0, reel:0, bait:0, lantern:0 },
  log:[],                   // newest first {name, weight, value, rarity}
  journal:SPECIES.map(() => ({ count:0, heaviest:0 })), // per-species Fish Journal records
  event:{ kind:null, timer:0, nextIn:8, seen:0 },       // sky event: "meteor" | "golden" | null
  quest:null,               // {speciesIdx, need, have, bonus}
  aimX:640, power:0, powerDir:1,
  bobber:{ x:520, y:WATER_Y, vx:0, vy:0, inWater:false, sink:0 },
  hookFish:null, biteTimer:0, biteWindow:0, waitTimer:0,
  reel:{ distance:0, maxDistance:1, tension:0.3, stamina:1, pull:0, pullTimer:0, snap:0, slack:0 },
  catchCard:null, catchTimer:0,
  message:"", messageTimer:0,
  shake:0, flash:0,
  best:0,
};
try { G.best = parseInt(localStorage.getItem("starwhale-harbour-best") || localStorage.getItem("lantern-tide-best") || "0", 10) || 0; } catch (e) { G.best = 0; }

function newQuest() {
  const idx = ri(1, SPECIES.length - 1);
  G.quest = { speciesIdx:idx, need:ri(1, 2), have:0, bonus:40 + SPECIES[idx].value };
}
newQuest();

/* ---------- ambient fish that swim the lagoon ---------- */
const swimmers = [];
function spawnSwimmer(anywhere) {
  const zone = ri(0, 2);
  const depthY = [rr(345, 430), rr(440, 560), rr(565, 665)][zone];
  const pool = SPECIES.filter(s => s.zone === zone);
  const sp = pool[Math.floor(Math.pow(rnd(), 1.6) * pool.length)];
  swimmers.push({
    sp, x: anywhere ? rr(330, 1240) : (rnd() < 0.5 ? 315 : 1270), y: depthY,
    dir: rnd() < 0.5 ? 1 : -1, speed: rr(14, 34) * (1 - sp.len / 260),
    phase: rr(0, Math.PI * 2), scale: rr(0.8, 1.25), state:"swim", targetX:0, targetY:0,
  });
}
for (let i = 0; i < 16; i++) spawnSwimmer(true);
/* one big Starwhale Calf cruises the trench so the lagoon reads alive at once */
swimmers.push({ sp:SPECIES[11], x:985, y:512, dir:-1, speed:17,
  phase:1.2, scale:1.55, state:"swim", targetX:0, targetY:0 });

const bubbles = [], particles = [], floaters = [], ripples = [];
for (let i = 0; i < 40; i++) bubbles.push({ x:rr(320,1270), y:rr(320,710), r:rr(1.5,4.5), s:rr(12,34) });
const stars = [];
for (let i = 0; i < 90; i++) stars.push({ x:rr(0,W), y:rr(0,210), r:rr(0.6,1.9), tw:rr(0,6.28) });
const clouds = [];
for (let i = 0; i < 7; i++) clouds.push({ x:rr(0,W), y:rr(36,150), s:rr(0.6,1.5), v:rr(3,9) });
const birds = [];
for (let i = 0; i < 5; i++) birds.push({ x:rr(200,1200), y:rr(60,170), v:rr(18,30), ph:rr(0,6.28) });
const fireflies = [];
for (let i = 0; i < 26; i++) fireflies.push({ x:rr(20,1260), y:rr(200,330), ph:rr(0,6.28), s:rr(6,16) });

function say(msg, seconds) { G.message = msg; G.messageTimer = seconds || 3; }
function floater(x, y, text, color, size) {
  floaters.push({ x, y, text, color:color || "#ffe9b0", size:size || 22, life:1.6, vy:-42 });
}
function splash(x, y, n, color) {
  for (let i = 0; i < n; i++) particles.push({
    x, y, vx:rr(-90,90), vy:rr(-190,-40), g:520, life:rr(0.35,0.8),
    r:rr(1.6,3.6), color:color || "#dff6ff",
  });
  ripples.push({ x, y:WATER_Y + 4, r:6, life:1 });
}
