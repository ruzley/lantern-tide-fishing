/* Starwhale Harbour — keyboard/mouse/touch input, click targets, shop & journal toggles. */
"use strict";
/* ---------- input ---------- */
const keys = {};
let pointerDown = false, pointerX = 640, pointerY = 300;
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x:(e.clientX - r.left) * W / r.width, y:(e.clientY - r.top) * H / r.height };
}
canvas.addEventListener("pointermove", e => {
  const p = canvasPos(e); pointerX = p.x; pointerY = p.y;
  if (G.state === "aim" || G.state === "charging") G.aimX = clamp(p.x, 380, 1240);
});
canvas.addEventListener("pointerdown", e => {
  const p = canvasPos(e); pointerX = p.x; pointerY = p.y; pointerDown = true; audio();
  if (handleClick(p.x, p.y)) return;
  pressAction();
});
window.addEventListener("pointerup", () => { if (pointerDown) { pointerDown = false; releaseAction(); } });
window.addEventListener("keydown", e => {
  if (["Space","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys[e.code] = true; audio();
  if (e.code === "Space" || e.code === "Enter") pressAction();
  if (e.code === "KeyB") toggleShop();
  if (e.code === "KeyJ") toggleJournal();
  if (e.code === "KeyM") { G.muted = !G.muted; say(G.muted ? "Sound off" : "Sound on", 1.4); }
  if (e.code === "KeyP" || e.code === "Escape") {
    if (G.journalOpen) toggleJournal(false);
    else if (G.shopOpen) toggleShop(false);
    else if (G.state !== "title" && G.state !== "summary") G.paused = !G.paused;
  }
  if (e.code === "KeyR" && (G.state === "summary" || G.paused)) restartDay();
  if (G.shopOpen && ["Digit1","Digit2","Digit3","Digit4"].includes(e.code))
    buyUpgrade(parseInt(e.code.slice(-1), 10) - 1);
});
window.addEventListener("keyup", e => {
  keys[e.code] = false;
  if (e.code === "Space") releaseAction();
});
function holding() { return pointerDown || !!keys["Space"]; }

function pressAction() {
  if (G.paused || G.shopOpen || G.journalOpen) return;
  if (G.state === "title") { startDay(); return; }
  if (G.state === "summary") { restartDay(); return; }
  if (G.state === "aim") { G.state = "charging"; G.power = 0; G.powerDir = 1; }
  else if (G.state === "bite") hookFish();
  else if (G.state === "caught") dismissCatch();
}
function releaseAction() {
  if (G.state === "charging" && !G.paused && !G.shopOpen && !G.journalOpen) castLine();
}

/* ---------- click targets (shop rows, buttons) ---------- */
const clickZones = [];
function handleClick(x, y) {
  for (const z of clickZones) {
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { z.fn(); return true; }
  }
  return false;
}
function toggleShop(force) {
  if (G.state === "title" || G.state === "summary") return;
  G.shopOpen = force !== undefined ? force : !G.shopOpen;
  if (G.shopOpen) { G.journalOpen = false; sfx.coin(); }
}
function toggleJournal(force) {
  if (G.state === "title" || G.state === "summary") return;
  G.journalOpen = force !== undefined ? force : !G.journalOpen;
  if (G.journalOpen) { G.shopOpen = false; sfx.journal(); }
}
function discoveredCount() { return G.journal.filter(j => j.count > 0).length; }
function upgradeCost(i) {
  const u = UPGRADES[i], lvl = G.upgrades[u.key];
  return lvl >= 5 ? null : Math.round(u.base * Math.pow(1.75, lvl));
}
function buyUpgrade(i) {
  const u = UPGRADES[i], cost = upgradeCost(i);
  if (cost === null) { say(u.name + " is maxed out", 2); sfx.deny(); return; }
  if (G.coins < cost) { say("Not enough coins — catch and sell more fish", 2.4); sfx.deny(); return; }
  G.coins -= cost; G.upgrades[u.key]++;
  say(u.name + " upgraded to level " + G.upgrades[u.key], 2.6); sfx.buy();
  floater(640, 180, u.name + " Lv." + G.upgrades[u.key], "#8be0a4", 26);
}
