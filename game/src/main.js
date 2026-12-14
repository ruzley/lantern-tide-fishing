/* Starwhale Harbour — frame renderer, canvas fitting, main loop, playtest snapshot API. */
"use strict";
/* ---------- render ---------- */
function draw() {
  clickZones.length = 0;
  ctx.save();
  if (G.shake > 0) ctx.translate(rr(-G.shake, G.shake), rr(-G.shake, G.shake));
  drawSky();
  drawWater();
  drawSeabed();
  /* bubbles behind fish */
  ctx.strokeStyle = "rgba(210,240,255,0.55)"; ctx.lineWidth = 1.4;
  for (const b of bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke(); }
  for (const f of swimmers) drawFish(f);
  if (G.hookFish && (G.state === "bite" || G.state === "reeling")) drawFish(G.hookFish);
  /* surface sparkle line */
  ctx.strokeStyle = "rgba(255,225,180,0.75)"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = WATER_Y + Math.sin(G.time * 2.4 + x * 0.045) * 2.2;
    ctx[x ? "lineTo" : "moveTo"](x, y);
  }
  ctx.stroke();
  for (const r of ripples) {
    ctx.globalAlpha = clamp(r.life, 0, 1) * 0.7;
    ctx.strokeStyle = "#dff6ff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.22, 0, 0, 6.29); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  drawDockAndFisher();
  drawRodAndLine();
  /* fireflies drift over the dock at dusk */
  for (const f of fireflies) {
    const fx = f.x + Math.sin(G.time * 0.7 + f.ph) * 26;
    const fy = f.y + Math.cos(G.time * 0.9 + f.ph) * 12;
    ctx.globalAlpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(G.time * 2.6 + f.ph * 3));
    ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, 6.29); ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const p of particles) {
    ctx.globalAlpha = clamp(p.life * 1.8, 0, 1);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (G.flash > 0) {
    ctx.fillStyle = "rgba(255,240,200," + (G.flash * 0.35) + ")";
    ctx.fillRect(0, 0, W, H);
  }
  drawHUD();
  drawPowerMeter();
  drawReelUI();
  drawBitePrompt();
  /* in-play harbour log, tucked under the quest ribbon */
  if ((G.state === "waiting" || G.state === "aim" || G.state === "caught") && G.catches > 0 && !G.shopOpen && !G.journalOpen)
    drawLogPanel(952, 74, 314);
  drawCatchCard();
  drawTitle();
  drawShop();
  drawJournal();
  drawSummary();
  drawPaused();
  for (const f of floaters) {
    ctx.globalAlpha = clamp(f.life, 0, 1);
    text(f.text, f.x, f.y, f.size, f.color, "center");
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/* ---------- fit canvas to window, keep 16:9 ---------- */
function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = Math.floor(W * scale) + "px";
  canvas.style.height = Math.floor(H * scale) + "px";
}
window.addEventListener("resize", fit);
fit();

/* ---------- main loop with clamped timestep ---------- */
let lastTs = 0;
function frame(ts) {
  const dt = clamp((ts - lastTs) / 1000 || 0.016, 0.001, 0.05);
  lastTs = ts;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* exposed for automated play-testing (read-only snapshot) */
window.StarwhaleHarbour = {
  get state() { return G.state; },
  get snapshot() {
    return { state:G.state, coins:G.coins, score:G.score, catches:G.catches,
             combo:G.combo, dayLeft:G.dayLeft, power:G.power,
             tension:G.reel.tension, distance:G.reel.distance,
             pull:G.reel.pull, shopOpen:G.shopOpen, journalOpen:G.journalOpen,
             paused:G.paused, discovered:discoveredCount(),
             journal:G.journal.map(j => j.count),
             event:G.event.kind, eventTimer:G.event.timer,
             fish:G.hookFish ? G.hookFish.sp.name : null,
             fishWeight:G.hookFish ? G.hookFish.weight : null,
             upgrades:{ ...G.upgrades } };
  },
};
