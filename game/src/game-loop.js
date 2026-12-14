/* Starwhale Harbour — cast/hook/reel/catch loop, sky events, per-frame update. */
"use strict";
/* ---------- core loop ---------- */
function startDay() {
  G.state = "aim"; G.dayLeft = DAY_SECONDS;
  G.event = { kind:null, timer:0, nextIn:8, seen:0 };
  say("Hold SPACE or mouse to charge your cast — release to throw!", 4);
}
function restartDay() {
  G.coins = 25; G.score = 0; G.catches = 0; G.escaped = 0; G.combo = 0;
  G.bestCombo = 0; G.perfects = 0; G.level = 1; G.totalValue = 0; G.heaviest = 0;
  G.upgrades = { rod:0, reel:0, bait:0, lantern:0 };
  G.log = []; G.paused = false; G.shopOpen = false; G.journalOpen = false; G.hookFish = null;
  G.journal = SPECIES.map(() => ({ count:0, heaviest:0 }));
  G.bobber.inWater = false; newQuest(); startDay();
}
function rodTip() { return { x:268, y:196 }; }
function castLine() {
  const tip = rodTip();
  const reach = 0.55 + G.power * 0.75 + G.upgrades.rod * 0.03;
  const targetX = clamp(lerp(tip.x + 140, G.aimX, reach), 400, 1245);
  const flight = 0.85 + G.power * 0.45;
  G.bobber.x = tip.x; G.bobber.y = tip.y;
  G.bobber.vx = (targetX - tip.x) / flight;
  G.bobber.vy = (WATER_Y - tip.y) / flight - 0.5 * 620 * flight;
  G.bobber.inWater = false; G.bobber.sink = 0;
  G.state = "casting"; sfx.cast();
}
function landBobber() {
  G.bobber.y = WATER_Y; G.bobber.inWater = true;
  splash(G.bobber.x, WATER_Y, 22); sfx.plop();
  const zone = G.bobber.x < 640 ? 0 : G.bobber.x < 950 ? 1 : 2;
  G.waitTimer = rr(2.2, 5.2) * (1 - G.upgrades.bait * 0.11) * (zone === 2 ? 1.25 : 1);
  G.state = "waiting";
  say("Cast into the " + ZONE_NAMES[zone] + "… watch the bobber", 2.6);
  /* the nearest swimmer in that zone comes to inspect the bait */
  let best = null, bestD = 1e9;
  for (const f of swimmers) {
    if (f.sp.zone !== zone || f.state !== "swim") continue;
    const d = Math.abs(f.x - G.bobber.x);
    if (d < bestD) { bestD = d; best = f; }
  }
  if (best) { best.state = "inspect"; best.targetX = G.bobber.x; best.targetY = WATER_Y + 46; }
  G.pendingZone = zone;
}
function chooseHookedSpecies(zone) {
  const luck = G.upgrades.bait * 0.35 + G.upgrades.lantern * 0.15 + (G.level - 1) * 0.06
             + (G.event.kind === "golden" ? 0.6 : 0); /* Golden Hour draws rarer fish */
  const pool = SPECIES.filter(s => s.zone === zone);
  const weights = pool.map(s => Math.pow(0.42, s.rarity) * (1 + luck * s.rarity));
  let total = weights.reduce((a, b) => a + b, 0), roll = rnd() * total;
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}
function startBite() {
  const zone = G.pendingZone || 0;
  const sp = chooseHookedSpecies(zone);
  const weight = rr(sp.wMin, sp.wMax);
  G.hookFish = { sp, weight, x:G.bobber.x, y:WATER_Y + 52, dir: rnd() < 0.5 ? 1 : -1,
                 phase: rr(0, 6.28), scale: 0.85 + (weight / sp.wMax) * 0.55 };
  G.state = "bite"; G.biteWindow = 0; G.bobber.sink = 1;
  splash(G.bobber.x, WATER_Y, 14, "#ffe9b0"); sfx.bite();
}
function hookFish() {
  const perfect = G.biteWindow < 0.38;
  G.state = "reeling";
  const sp = G.hookFish.sp;
  const distance = clamp((G.bobber.x - 300) / 15, 16, 62);
  G.reel = { distance, maxDistance:distance, tension:0.32, stamina:1,
             pull:0, pullTimer:rr(0.7, 1.4), snap:0, slack:0, perfect };
  G.shake = 5; splash(G.bobber.x, WATER_Y, 26); sfx.hook();
  if (perfect) { G.perfects++; floater(G.bobber.x, WATER_Y - 90, "PERFECT HOOK!", "#ffd166", 30); }
  say("Hooked! Hold to reel — keep tension in the green, ease off when it pulls!", 3.4);
}
function loseFish(reason) {
  G.escaped++; G.combo = 0;
  if (G.hookFish) splash(G.hookFish.x, WATER_Y, 30);
  G.hookFish = null; G.bobber.inWater = false;
  G.state = "aim";
  say(reason, 3);
}
function landFish() {
  const f = G.hookFish, sp = f.sp;
  const sizeBonus = 0.75 + (f.weight / sp.wMax) * 0.7;
  let value = Math.round(sp.value * sizeBonus);
  if (sp.rarity === 3) value = Math.round(value * (1 + G.upgrades.lantern * 0.25));
  G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
  const comboBonus = Math.min(G.combo - 1, 8) * 4;
  /* sky-event bonus: Meteor Shower +50%, Golden Hour +35% coin value */
  const eventMult = G.event.kind === "meteor" ? 1.5 : G.event.kind === "golden" ? 1.35 : 1;
  const eventBonus = Math.round(value * (eventMult - 1));
  const gained = value + comboBonus + eventBonus + (G.reel.perfect ? 15 : 0);
  /* record the catch in the Fish Journal */
  const jEntry = G.journal[SPECIES.indexOf(sp)];
  const newSpecies = jEntry.count === 0;
  jEntry.count++; jEntry.heaviest = Math.max(jEntry.heaviest, f.weight);
  G.coins += gained; G.score += gained + sp.rarity * 25;
  G.catches++; G.totalValue += gained;
  G.heaviest = Math.max(G.heaviest, f.weight);
  G.level = 1 + Math.floor(G.catches / 5);
  G.log.unshift({ name:sp.name, weight:f.weight, value:gained, rarity:sp.rarity });
  if (G.log.length > 7) G.log.pop();
  let questNote = "";
  if (G.quest && SPECIES[G.quest.speciesIdx] === sp) {
    G.quest.have++;
    if (G.quest.have >= G.quest.need) {
      G.coins += G.quest.bonus; G.score += G.quest.bonus;
      questNote = "Quest complete! +" + G.quest.bonus + " coins";
      newQuest();
    }
  }
  G.catchCard = { sp, weight:f.weight, value:gained, combo:G.combo, questNote,
                  perfect:G.reel.perfect, newSpecies, eventBonus,
                  eventKind:G.event.kind, discovered:discoveredCount() };
  if (newSpecies) floater(640, 128, "NEW SPECIES! Journal " + discoveredCount() + "/12", "#8be0a4", 30);
  if (eventBonus > 0) floater(640, 166, "Sky-event bonus +" + eventBonus + "¢", "#ffd166", 24);
  G.catchTimer = 0; G.state = "caught"; G.flash = 0.5; G.messageTimer = 0;
  splash(330, WATER_Y, 40, "#ffe9b0"); sfx.catchJingle(sp.rarity); sfx.coin();
  for (let i = 0; i < 26; i++) particles.push({
    x:330, y:WATER_Y - 70, vx:rr(-160,160), vy:rr(-260,-60), g:420,
    life:rr(0.6,1.2), r:rr(2,4.5), color:pick(["#ffd166","#ff8fab","#8be0a4","#7cc4ff"]),
  });
  G.hookFish = null; G.bobber.inWater = false;
}
function dismissCatch() { if (G.state === "caught") { G.state = "aim"; G.catchCard = null; } }
function endDay() {
  G.state = "summary"; G.shopOpen = false; G.journalOpen = false; G.hookFish = null;
  if (G.score > G.best) {
    G.best = G.score;
    try { localStorage.setItem("starwhale-harbour-best", String(G.best)); } catch (e) {}
  }
  sfx.fanfare();
}

/* ---------- sky events: Meteor Shower / Golden Hour ---------- */
function updateSkyEvent(dt) {
  if (G.state === "title" || G.state === "summary") return;
  const ev = G.event;
  if (ev.kind) {
    ev.timer -= dt;
    if (ev.timer <= 0) {
      ev.kind = null; ev.nextIn = rr(38, 55);
      say("The sky settles… the next event is on its way.", 2.6);
    }
    return;
  }
  ev.nextIn -= dt;
  if (ev.nextIn <= 0) {
    ev.seen++;
    ev.kind = ev.seen % 2 === 1 ? "meteor" : "golden"; /* alternate, meteor first */
    ev.timer = 24;
    sfx.skyEvent(); G.flash = Math.max(G.flash, 0.35);
    say(ev.kind === "meteor"
      ? "☄ METEOR SHOWER! Catches earn +50% coins for 24s!"
      : "✦ GOLDEN HOUR! Catches earn +35% coins, rarer fish visit!", 4);
    floater(640, 210, ev.kind === "meteor" ? "☄ METEOR SHOWER ☄" : "✦ GOLDEN HOUR ✦", "#ffd166", 38);
  }
}

/* ---------- update ---------- */
function update(dt) {
  G.time += dt;
  if (G.messageTimer > 0) G.messageTimer -= dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 14);
  if (G.flash > 0) G.flash = Math.max(0, G.flash - dt);
  /* ambient life always moves, even on the title screen */
  for (const c of clouds) { c.x += c.v * dt; if (c.x > W + 180) c.x = -180; }
  for (const b of birds) { b.x += b.v * dt; b.ph += dt * 9; if (b.x > W + 40) { b.x = -40; b.y = rr(55, 165); } }
  for (const bb of bubbles) { bb.y -= bb.s * dt; bb.x += Math.sin(G.time * 2 + bb.y * 0.05) * 6 * dt;
    if (bb.y < WATER_Y + 8) { bb.y = rr(640, 712); bb.x = rr(320, 1270); } }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i]; f.life -= dt; f.y += f.vy * dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i]; r.r += 46 * dt; r.life -= dt * 0.9;
    if (r.life <= 0) ripples.splice(i, 1);
  }
  for (const f of swimmers) {
    f.phase += dt * (2.2 + f.speed * 0.05);
    if (f.state === "inspect" && (G.state === "waiting" || G.state === "bite")) {
      const dx = f.targetX - f.x, dy = f.targetY - f.y;
      f.dir = dx >= 0 ? 1 : -1;
      f.x += clamp(dx, -70 * dt, 70 * dt); f.y += clamp(dy, -46 * dt, 46 * dt);
      if (G.state === "bite") { f.state = "swim"; }
    } else {
      f.state = "swim";
      f.x += f.dir * f.speed * dt;
      f.y += Math.sin(f.phase) * 5 * dt;
      if (f.x < 330) f.dir = 1;
      if (f.x > 1255) f.dir = -1;
      if (rnd() < dt * 0.02) f.dir *= -1;
    }
  }
  if (swimmers.length < 16 && rnd() < dt * 0.5) spawnSwimmer(false);

  if (G.paused || G.shopOpen || G.journalOpen) return;
  updateSkyEvent(dt);
  if (G.state !== "title" && G.state !== "summary") {
    G.dayLeft -= dt;
    if (G.dayLeft <= 0) { G.dayLeft = 0; endDay(); return; }
  }
  if (G.state === "aim") {
    if (keys["ArrowLeft"] || keys["KeyA"]) G.aimX = clamp(G.aimX - 420 * dt, 380, 1240);
    if (keys["ArrowRight"] || keys["KeyD"]) G.aimX = clamp(G.aimX + 420 * dt, 380, 1240);
    G.bobber.x = 520 + Math.sin(G.time * 1.3) * 8;
    G.bobber.y = WATER_Y + Math.sin(G.time * 2.1) * 2.5;
    G.bobber.inWater = true;
  } else if (G.state === "charging") {
    if (keys["ArrowLeft"] || keys["KeyA"]) G.aimX = clamp(G.aimX - 420 * dt, 380, 1240);
    if (keys["ArrowRight"] || keys["KeyD"]) G.aimX = clamp(G.aimX + 420 * dt, 380, 1240);
    G.power += G.powerDir * dt * 1.15;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
  } else if (G.state === "casting") {
    G.bobber.vy += 620 * dt;
    G.bobber.x += G.bobber.vx * dt; G.bobber.y += G.bobber.vy * dt;
    if (G.bobber.y >= WATER_Y && G.bobber.vy > 0) landBobber();
  } else if (G.state === "waiting") {
    G.bobber.y = WATER_Y + Math.sin(G.time * 2.4) * 2.5 + G.bobber.sink * 7;
    G.waitTimer -= dt;
    if (G.waitTimer < 0.55 && rnd() < dt * 7) { /* nibble tease */
      G.bobber.sink = Math.min(0.55, G.bobber.sink + 0.3);
      ripples.push({ x:G.bobber.x, y:WATER_Y + 4, r:4, life:0.7 });
    } else G.bobber.sink = Math.max(0, G.bobber.sink - dt * 2);
    if (G.waitTimer <= 0) startBite();
  } else if (G.state === "bite") {
    G.biteWindow += dt;
    G.bobber.y = WATER_Y + 9 + Math.sin(G.time * 26) * 2;
    if (G.hookFish) { G.hookFish.x = G.bobber.x + Math.sin(G.time * 9) * 7; G.hookFish.phase += dt * 14; }
    if (G.biteWindow > 1.05) { sfx.escape(); loseFish("Too slow — it stole the bait and vanished."); }
  } else if (G.state === "reeling") {
    updateReel(dt);
  } else if (G.state === "caught") {
    G.catchTimer += dt;
    if (G.catchTimer > 3.4) dismissCatch();
  }
}
function updateReel(dt) {
  const r = G.reel, f = G.hookFish, sp = f.sp;
  r.pullTimer -= dt;
  if (r.pullTimer <= 0) {
    r.pull = r.pull > 0 ? 0 : rr(0.55, 1) * sp.strength;
    r.pullTimer = r.pull > 0 ? rr(0.55, 1.15) : rr(0.8, 1.7) / (0.6 + sp.strength * 0.4);
    if (r.pull > 0) splash(f.x, WATER_Y, 12);
  }
  const greenLo = 0.34 - G.upgrades.rod * 0.02, greenHi = 0.74 + G.upgrades.rod * 0.025;
  if (holding()) {
    r.tension += dt * (0.34 + r.pull * 0.62);
    const speed = (11.5 + G.upgrades.reel * 2.3) * (r.tension > greenHi ? 0.4 : 1);
    r.distance -= speed * dt * (1 - sp.strength * 0.16);
    if (rnd() < dt * 22) sfx.reel();
  } else {
    r.tension -= dt * 0.5;
    r.distance += dt * (r.pull > 0 ? 2.1 * sp.strength : 0.5);
  }
  r.tension = clamp(r.tension, 0, 1.12);
  r.distance = clamp(r.distance, 0, r.maxDistance * 1.25);
  r.stamina = clamp(r.distance / r.maxDistance, 0, 1);
  if (r.tension >= 1) { r.snap += dt; G.shake = Math.max(G.shake, 2.5); }
  else r.snap = Math.max(0, r.snap - dt * 1.6);
  if (r.tension <= 0.05) r.slack += dt; else r.slack = Math.max(0, r.slack - dt * 1.4);
  /* fish position follows distance: far right = far away, near dock = landed */
  const t = clamp(r.distance / r.maxDistance, 0, 1);
  f.x = lerp(345, G.bobber.x, t) + Math.sin(G.time * (3 + r.pull * 6)) * (4 + r.pull * 16);
  f.y = WATER_Y + 40 + Math.sin(G.time * 5.2) * 13 + t * 34;
  f.phase += dt * (6 + r.pull * 13);
  f.dir = r.pull > 0 ? 1 : -1;
  if (rnd() < dt * (2 + r.pull * 9)) splash(f.x, WATER_Y, 5);
  if (r.snap > 0.55) { sfx.snap(); loseFish("SNAP! The line broke under too much tension."); return; }
  if (r.slack > 1.15) { sfx.escape(); loseFish("Slack line — the " + sp.name + " shook the hook free."); return; }
  if (r.distance <= 0.5) landFish();
}
/* ---------- drawing helpers ---------- */
