/* Starwhale Harbour — HUD, combo meter, event banner, journal, shop, title, summary. */
"use strict";
/* ---------- HUD & panels ---------- */
function coinIcon(x, y, r) {
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#c98a12"; ctx.lineWidth = 2; ctx.stroke();
  text("¢", x, y + 1, r * 1.25, "#8a5a00", "center");
}
function drawComboMeter(x, y) {
  /* always-visible streak meter: dim at ×0, flaming pips as the combo grows */
  const active = G.combo >= 2;
  const pulse = active ? 1 + Math.sin(G.time * 9) * 0.05 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse);
  roundRect(-8, -21, 168, 42, 11);
  ctx.fillStyle = active ? "rgba(122,44,66,0.88)" : "rgba(255,255,255,0.07)"; ctx.fill();
  ctx.strokeStyle = active ? "#ff8fab" : "rgba(255,205,130,0.3)"; ctx.lineWidth = 1.6; ctx.stroke();
  text("COMBO ×" + G.combo, 2, -8, 17, active ? "#ffd9e4" : "#8fa8bc");
  for (let p = 0; p < 8; p++) {
    ctx.fillStyle = p < Math.min(G.combo, 8) ? (p >= 5 ? "#ffd166" : "#ff8fab")
                                             : "rgba(255,255,255,0.18)";
    ctx.beginPath(); ctx.arc(8 + p * 17, 11, 6, 0, 6.29); ctx.fill();
  }
  if (G.combo >= 1)
    text("+" + Math.min(G.combo, 8) * 4 + "¢ next", 148, 11, 12.5, "#ffd166", "right");
  ctx.restore();
}
function drawEventBanner() {
  if (!G.event.kind || G.state === "title" || G.state === "summary") return;
  const meteor = G.event.kind === "meteor";
  const label = meteor ? "☄ METEOR SHOWER — catches +50% coins"
                       : "✦ GOLDEN HOUR — catches +35% coins · rarer fish";
  panel(372, 74, 536, 38, meteor ? "rgba(46,32,86,0.88)" : "rgba(96,62,8,0.88)");
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; roundRect(372, 74, 536, 38, 14); ctx.stroke();
  text(label + "  ·  " + Math.ceil(G.event.timer) + "s", 640, 94, 18, "#ffe9b0", "center");
}
function drawHUD() {
  panel(14, 12, 1252, 54, "rgba(10,18,40,0.78)");
  coinIcon(44, 39, 14);
  text(String(G.coins), 66, 39, 26, "#ffd166");
  text("SCORE " + G.score, 152, 39, 21, "#fff6e3");
  text("CAUGHT " + G.catches, 322, 39, 21, "#8be0a4");
  drawComboMeter(478, 39);
  text("Lv." + G.level, 662, 39, 21, "#7cc4ff");
  /* day timer as a burning lantern bar */
  const mm = Math.floor(G.dayLeft / 60), ss = Math.floor(G.dayLeft % 60);
  text("DAY " + mm + ":" + String(ss).padStart(2, "0"), 724, 30, 18,
       G.dayLeft < 30 ? "#ff8f8f" : "#ffe9b0");
  roundRect(724, 46, 128, 9, 5); ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fill();
  roundRect(724, 46, 128 * clamp(G.dayLeft / DAY_SECONDS, 0, 1), 9, 5);
  ctx.fillStyle = G.dayLeft < 30 ? "#ff6b6b" : "#ffb36b"; ctx.fill();
  text("BEST " + Math.max(G.best, G.score), 866, 39, 18, "#cfe3ee");
  /* journal + shop buttons (clickable) */
  const journalBtn = { x:1036, y:20, w:104, h:38, fn:() => toggleJournal() };
  roundRect(journalBtn.x, journalBtn.y, journalBtn.w, journalBtn.h, 10);
  ctx.fillStyle = G.journalOpen ? "#7b5ea7" : "#3d5a80"; ctx.fill();
  ctx.strokeStyle = "rgba(255,205,130,0.7)"; ctx.lineWidth = 1.6; ctx.stroke();
  text("JOURNAL [J]", journalBtn.x + journalBtn.w / 2, journalBtn.y + 20, 15.5, "#ffffff", "center");
  clickZones.push(journalBtn);
  const shopBtn = { x:1152, y:20, w:104, h:38, fn:() => toggleShop() };
  roundRect(shopBtn.x, shopBtn.y, shopBtn.w, shopBtn.h, 10);
  ctx.fillStyle = G.shopOpen ? "#e07a4a" : "#177e89"; ctx.fill();
  ctx.strokeStyle = "rgba(255,205,130,0.7)"; ctx.lineWidth = 1.6; ctx.stroke();
  text("SHOP [B]", shopBtn.x + shopBtn.w / 2, shopBtn.y + 20, 18, "#ffffff", "center");
  clickZones.push(shopBtn);
  /* quest ribbon */
  if (G.state !== "title" && G.state !== "summary" && G.quest) {
    const q = G.quest, sp = SPECIES[q.speciesIdx];
    panel(14, 74, 372, 40, "rgba(10,18,40,0.66)");
    text("QUEST  Catch " + q.need + " × " + sp.name + "  (" + q.have + "/" + q.need + ")  +" + q.bonus + "¢",
         28, 95, 16.5, "#ffe9b0");
  }
  drawEventBanner();
  /* bottom control hints */
  panel(14, 676, 820, 34, "rgba(10,18,40,0.62)");
  text("Mouse/A,D aim · HOLD Space cast & reel · Click/Space hook · J journal · B shop · P pause · M sound",
       28, 694, 15.5, "#cfe3ee");
  if (G.messageTimer > 0 && G.state !== "title") {
    ctx.globalAlpha = clamp(G.messageTimer, 0, 1);
    panel(340, 118, 600, 42, "rgba(10,18,40,0.78)");
    text(G.message, 640, 140, 19, "#fff6e3", "center");
    ctx.globalAlpha = 1;
  }
}
function drawPowerMeter() {
  if (G.state !== "charging") return;
  const x = 470, y = 622, w = 340, h = 26;
  panel(x - 14, y - 34, w + 28, 76, "rgba(10,18,40,0.85)");
  text("CAST POWER — release to throw!", 640, y - 16, 18, "#ffe9b0", "center");
  roundRect(x, y, w, h, 9); ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#8be0a4"); grad.addColorStop(0.65, "#ffd166"); grad.addColorStop(1, "#ff6b6b");
  roundRect(x, y, w * G.power, h, 9); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.6;
  roundRect(x, y, w, h, 9); ctx.stroke();
}
function drawReelUI() {
  if (G.state !== "reeling" || !G.hookFish) return;
  const r = G.reel, sp = G.hookFish.sp;
  const x = 390, y = 596, w = 500;
  panel(x - 18, y - 58, w + 36, 128, "rgba(10,18,40,0.88)");
  text(sp.name + "  ·  " + G.hookFish.weight.toFixed(1) + " kg", 640, y - 38, 21,
       RARITY_COLOR[sp.rarity], "center");
  if (r.pull > 0) {
    const pulse = 1 + Math.sin(G.time * 16) * 0.08;
    ctx.save(); ctx.translate(640, y - 12); ctx.scale(pulse, pulse);
    text("IT'S PULLING — EASE OFF!", 0, 0, 19, "#ff8f8f", "center"); ctx.restore();
  } else {
    text(holding() ? "Reeling…" : "HOLD to reel it in!", 640, y - 12, 19, "#8be0a4", "center");
  }
  /* tension bar with green zone */
  const greenLo = 0.34 - G.upgrades.rod * 0.02, greenHi = 0.74 + G.upgrades.rod * 0.025;
  roundRect(x, y + 4, w, 24, 8); ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill();
  roundRect(x + w * greenLo, y + 4, w * (greenHi - greenLo), 24, 8);
  ctx.fillStyle = "rgba(80,200,120,0.55)"; ctx.fill();
  roundRect(x + w * 0.92, y + 4, w * 0.08, 24, 8);
  ctx.fillStyle = "rgba(255,80,80,0.65)"; ctx.fill();
  const tx = x + w * clamp(r.tension, 0, 1);
  ctx.fillStyle = r.tension > greenHi ? "#ff6b6b" : r.tension < greenLo ? "#7cc4ff" : "#ffffff";
  roundRect(tx - 5, y, 10, 32, 4); ctx.fill();
  ctx.strokeStyle = "rgba(10,18,40,0.8)"; ctx.lineWidth = 1.6; roundRect(tx - 5, y, 10, 32, 4); ctx.stroke();
  text("SLACK", x + 4, y + 16, 13, "#a8d8f0");
  text("SNAP!", x + w - 4, y + 16, 13, "#ffb3b3", "right");
  text("TENSION", 640, y + 44, 14, "#cfe3ee", "center");
  /* distance / stamina bar */
  const dy = y + 56;
  roundRect(x, dy, w, 13, 6); ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill();
  roundRect(x, dy, w * (1 - clamp(r.distance / r.maxDistance, 0, 1)), 13, 6);
  ctx.fillStyle = "#ffd166"; ctx.fill();
  text("LANDED →", x + w - 6, dy + 7, 13, "#ffe9b0", "right");
  if (r.snap > 0.08) text("LINE ABOUT TO SNAP!", 640, y - 84, 24, "#ff6b6b", "center");
  if (r.slack > 0.25) text("TOO SLACK — REEL!", 640, y - 84, 24, "#7cc4ff", "center");
}
function drawBitePrompt() {
  if (G.state !== "bite") return;
  const bx = G.bobber.x, by = WATER_Y - 74;
  const pulse = 1 + Math.sin(G.time * 22) * 0.13;
  ctx.save(); ctx.translate(bx, by); ctx.scale(pulse, pulse);
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(0, 0, 27, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#c98a12"; ctx.lineWidth = 3.4; ctx.stroke();
  text("!", 0, 2, 38, "#7a3b00", "center");
  ctx.restore();
  panel(bx - 118, by - 74, 236, 36, "rgba(122,59,0,0.88)");
  text("BITE!  CLICK / SPACE!", bx, by - 55, 19, "#ffffff", "center");
  /* shrinking timing ring */
  ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(bx, by, 36, -Math.PI / 2,
    -Math.PI / 2 + (1 - G.biteWindow / 1.05) * Math.PI * 2); ctx.stroke();
}
function drawLogPanel(x, y, w) {
  panel(x, y, w, 252);
  text("HARBOUR LOG", x + 18, y + 26, 20, "#ffd166");
  text(G.catches + " caught · " + G.totalValue + "¢", x + w - 18, y + 26, 15, "#cfe3ee", "right");
  ctx.strokeStyle = "rgba(255,205,130,0.35)"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + 16, y + 44); ctx.lineTo(x + w - 16, y + 44); ctx.stroke();
  if (G.log.length === 0) {
    text("No catches yet today.", x + 18, y + 72, 16, "#a8c4d8");
    text("Cast into the Reef or the", x + 18, y + 98, 16, "#a8c4d8");
    text("Deep Lantern Trench for", x + 18, y + 122, 16, "#a8c4d8");
    text("rarer, pricier fish.", x + 18, y + 146, 16, "#a8c4d8");
  } else {
    G.log.slice(0, 6).forEach((e, i) => {
      const ly = y + 68 + i * 30;
      ctx.fillStyle = RARITY_COLOR[e.rarity];
      ctx.beginPath(); ctx.arc(x + 26, ly, 5.5, 0, 6.29); ctx.fill();
      text(e.name, x + 42, ly, 16.5, "#fff6e3");
      text(e.weight.toFixed(1) + "kg", x + w - 92, ly, 15, "#a8c4d8", "right");
      text("+" + e.value + "¢", x + w - 18, ly, 16.5, "#ffd166", "right");
    });
  }
  text("Heaviest: " + (G.heaviest ? G.heaviest.toFixed(1) + " kg" : "—") +
       "   Escaped: " + G.escaped, x + 18, y + 228, 15, "#a8c4d8");
}
function drawShop() {
  if (!G.shopOpen) return;
  ctx.fillStyle = "rgba(5,10,26,0.55)"; ctx.fillRect(0, 0, W, H);
  const x = 330, y = 128, w = 620, h = 452;
  panel(x, y, w, h, "rgba(12,22,46,0.96)");
  text("HARBOUR SHOP", 640, y + 40, 34, "#ffd166", "center");
  coinIcon(566, y + 78, 13);
  text(G.coins + " coins to spend", 588, y + 78, 20, "#ffe9b0");
  UPGRADES.forEach((u, i) => {
    const ry = y + 112 + i * 72, lvl = G.upgrades[u.key], cost = upgradeCost(i);
    const zone = { x:x + 28, y:ry, w:w - 56, h:62, fn:() => buyUpgrade(i) };
    roundRect(zone.x, zone.y, zone.w, zone.h, 12);
    ctx.fillStyle = cost !== null && G.coins >= cost ? "rgba(23,126,137,0.5)" : "rgba(255,255,255,0.07)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,205,130,0.4)"; ctx.lineWidth = 1.5; ctx.stroke();
    text("[" + (i + 1) + "]  " + u.name, zone.x + 18, ry + 20, 20, "#fff6e3");
    text(u.desc, zone.x + 18, ry + 45, 15.5, "#a8c4d8");
    for (let p = 0; p < 5; p++) {
      ctx.fillStyle = p < lvl ? "#ffd166" : "rgba(255,255,255,0.2)";
      ctx.beginPath(); ctx.arc(zone.x + w - 236 + p * 22, ry + 31, 7.5, 0, 6.29); ctx.fill();
    }
    text(cost === null ? "MAX" : cost + "¢", zone.x + w - 84, ry + 31, 22,
         cost === null ? "#8be0a4" : G.coins >= cost ? "#ffd166" : "#ff8f8f", "center");
    clickZones.push(zone);
  });
  text("Click a row or press 1–4 · B / Esc to close · the day timer pauses here",
       640, y + h - 24, 16, "#a8c4d8", "center");
}
function drawCatchCard() {
  if (G.state !== "caught" || !G.catchCard) return;
  const c = G.catchCard, sp = c.sp;
  const pop = clamp(G.catchTimer * 5, 0, 1);
  const ease = 1 - Math.pow(1 - pop, 3);
  ctx.save(); ctx.translate(640, 330); ctx.scale(0.7 + ease * 0.3, 0.7 + ease * 0.3);
  ctx.globalAlpha = ease;
  panel(-250, -176, 500, 360, "rgba(12,22,46,0.94)");
  ctx.strokeStyle = RARITY_COLOR[sp.rarity]; ctx.lineWidth = 3;
  roundRect(-250, -176, 500, 360, 14); ctx.stroke();
  text(c.perfect ? "PERFECT CATCH!" : "CAUGHT!", 0, -132, 34, "#ffd166", "center");
  /* the fish itself, leaping in the card */
  drawFish({ sp, x:0, y:-52 + Math.sin(G.time * 6) * 5, dir:1,
             phase:G.time * 9, scale:2.05 });
  text(sp.name, 0, 28, 32, "#ffffff", "center");
  text(RARITY[sp.rarity] + "  ·  " + ZONE_NAMES[sp.zone], 0, 60, 18, RARITY_COLOR[sp.rarity], "center");
  text(c.weight.toFixed(1) + " kg", -120, 104, 24, "#cfe3ee", "center");
  coinIcon(52, 104, 14);
  text("+" + c.value, 76, 104, 28, "#ffd166");
  let noteY = 132;
  if (c.newSpecies) { text("★ NEW SPECIES — Journal " + c.discovered + "/12 ★", 0, noteY, 18, "#8be0a4", "center"); noteY += 26; }
  if (c.eventBonus > 0) { text((c.eventKind === "meteor" ? "☄ Meteor Shower" : "✦ Golden Hour") +
      " bonus +" + c.eventBonus + "¢ included", 0, noteY, 17, "#ffd166", "center"); noteY += 26; }
  if (c.questNote) { text(c.questNote, 0, noteY, 18, "#8be0a4", "center"); noteY += 26; }
  else if (c.combo > 1) text("Combo ×" + c.combo + " bonus included", 0, noteY, 17, "#ff8fab", "center");
  ctx.restore();
  text("Click / Space to keep fishing", 640, 540, 18, "#ffe9b0", "center");
}
function drawJournal() {
  if (!G.journalOpen) return;
  ctx.fillStyle = "rgba(5,10,26,0.58)"; ctx.fillRect(0, 0, W, H);
  const x = 168, y = 82, w = 944, h = 556;
  panel(x, y, w, h, "rgba(12,22,46,0.97)");
  text("FISH JOURNAL", x + 34, y + 40, 34, "#ffd166");
  text("Discovered " + discoveredCount() + " / 12 species  ·  " + G.catches + " caught today",
       x + w - 34, y + 40, 19, "#cfe3ee", "right");
  text("Silhouettes are still out there — rarer fish haunt the Reef and the Deep Lantern Trench.",
       x + 34, y + 72, 16, "#a8c4d8");
  SPECIES.forEach((sp, idx) => {
    const col = idx % 4, row = Math.floor(idx / 4);
    const cx = x + 28 + col * 224, cy = y + 92 + row * 142, cw = 208, ch = 130;
    const rec = G.journal[idx], found = rec.count > 0;
    roundRect(cx, cy, cw, ch, 12);
    ctx.fillStyle = found ? "rgba(23,90,110,0.55)" : "rgba(255,255,255,0.05)"; ctx.fill();
    ctx.strokeStyle = found ? RARITY_COLOR[sp.rarity] : "rgba(160,190,220,0.3)";
    ctx.lineWidth = found ? 2.2 : 1.4; ctx.stroke();
    drawFish({ sp, x:cx + cw / 2, y:cy + 42, dir:1, phase:G.time * 3 + idx,
               scale:Math.min(1.1, 100 / sp.len), silhouette:!found });
    if (found) {
      text(sp.name, cx + cw / 2, cy + 84, 17.5, "#ffffff", "center");
      text(RARITY[sp.rarity] + " · " + ZONE_NAMES[sp.zone].replace("Deep Lantern Trench", "Lantern Trench"), cx + cw / 2, cy + 104, 13.5,
           RARITY_COLOR[sp.rarity], "center");
      text("×" + rec.count + " caught · heaviest " + rec.heaviest.toFixed(1) + " kg",
           cx + cw / 2, cy + 121, 13.5, "#ffe9b0", "center");
    } else {
      text("???", cx + cw / 2, cy + 84, 20, "#8fa8bc", "center");
      text(RARITY[sp.rarity] + " · " + ZONE_NAMES[sp.zone].replace("Deep Lantern Trench", "Lantern Trench"), cx + cw / 2, cy + 104, 13.5,
           "#7d97ad", "center");
      text("not caught yet", cx + cw / 2, cy + 121, 13.5, "#7d97ad", "center");
    }
  });
  text("J / Esc — close · the day timer pauses here", 640, y + h - 20, 16, "#a8c4d8", "center");
}
function drawTitle() {
  if (G.state !== "title") return;
  /* compact panel hugging the left edge: the lagoon, lighthouse and the
     big Starwhale cruising the trench stay fully visible */
  panel(26, 84, 376, 402, "rgba(10,18,40,0.74)");
  text("STARWHALE", 52, 140, 50, "#ffd166");
  text("HARBOUR", 52, 196, 50, "#7cc4ff");
  text("Meteor Lagoon Fishing", 54, 238, 24, "#fff6e3");
  text("Cast far, hook on the flash, reel with", 54, 282, 18, "#cfe3ee");
  text("a gentle hand — and fill the 12-species", 54, 308, 18, "#cfe3ee");
  text("Fish Journal before the day burns down.", 54, 334, 18, "#cfe3ee");
  text("☄ Meteor Showers pay +50% coins.", 54, 368, 17.5, "#ffd166");
  text("J journal · B shop · P pause · M sound", 54, 396, 16.5, "#a8c4d8");
  const pulse = 1 + Math.sin(G.time * 4) * 0.03;
  ctx.save(); ctx.translate(54, 442); ctx.scale(pulse, pulse);
  text("▶  CLICK or press SPACE to start", 0, 0, 21, "#8be0a4");
  ctx.restore();
}
function drawSummary() {
  if (G.state !== "summary") return;
  ctx.fillStyle = "rgba(5,10,26,0.5)"; ctx.fillRect(0, 0, W, H);
  const x = 340, y = 96, w = 600, h = 500;
  panel(x, y, w, h, "rgba(12,22,46,0.96)");
  text("THE HARBOUR LANTERNS BURN DOWN", 640, y + 52, 34, "#ffd166", "center");
  text("Day's catch — what it was all worth", 640, y + 90, 19, "#a8c4d8", "center");
  const rows = [
    ["Fish caught", String(G.catches)],
    ["Coins earned", G.totalValue + "¢"],
    ["Heaviest fish", G.heaviest ? G.heaviest.toFixed(1) + " kg" : "—"],
    ["Perfect hooks", String(G.perfects)],
    ["Best combo", "×" + G.bestCombo],
    ["Escaped", String(G.escaped)],
    ["Level reached", "Lv." + G.level],
  ];
  rows.forEach(([label, val], i) => {
    const ry = y + 138 + i * 38;
    text(label, x + 70, ry, 21, "#cfe3ee");
    text(val, x + w - 70, ry, 22, "#fff6e3", "right");
    ctx.strokeStyle = "rgba(255,205,130,0.18)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x + 64, ry + 18); ctx.lineTo(x + w - 64, ry + 18); ctx.stroke();
  });
  text("FINAL SCORE", 640, y + 428, 20, "#a8c4d8", "center");
  text(String(G.score), 640, y + 462, 46, "#ffd166", "center");
  if (G.score >= G.best && G.score > 0)
    text("★ NEW BEST! ★", 640, y + 496 - 14, 19, "#8be0a4", "center");
  const pulse = 1 + Math.sin(G.time * 4) * 0.03;
  ctx.save(); ctx.translate(640, y + h + 34); ctx.scale(pulse, pulse);
  text("Click / Space / R — fish another day", 0, 0, 22, "#8be0a4", "center");
  ctx.restore();
  drawLogPanel(972, 128, 292);
}
function drawPaused() {
  if (!G.paused) return;
  ctx.fillStyle = "rgba(5,10,26,0.55)"; ctx.fillRect(0, 0, W, H);
  panel(440, 262, 400, 190, "rgba(12,22,46,0.96)");
  text("PAUSED", 640, 322, 42, "#ffd166", "center");
  text("P / Esc — resume", 640, 376, 20, "#cfe3ee", "center");
  text("R — restart the day", 640, 408, 20, "#cfe3ee", "center");
}
