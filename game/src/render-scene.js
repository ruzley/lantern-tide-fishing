/* Starwhale Harbour — canvas scene rendering: sky, water, fish, dock, rod. */
"use strict";
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(x, y, w, h, fill) {
  roundRect(x, y, w, h, 14);
  ctx.fillStyle = fill || "rgba(13,24,48,0.82)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,205,130,0.45)"; ctx.lineWidth = 1.6; ctx.stroke();
}
function text(str, x, y, size, color, align, weight) {
  ctx.font = (weight || 700) + " " + size + "px 'Trebuchet MS','Segoe UI',sans-serif";
  ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(6,12,28,0.55)";
  ctx.fillText(str, x + 1.5, y + 1.5);
  ctx.fillStyle = color || "#fff6e3";
  ctx.fillText(str, x, y);
}
function mixColor(a, b, t) {
  const pa = [1,3,5].map(i => parseInt(a.substr(i,2),16));
  const pb = [1,3,5].map(i => parseInt(b.substr(i,2),16));
  return "rgb(" + pa.map((v,i)=>Math.round(lerp(v,pb[i],t))).join(",") + ")";
}

/* ---------- scene ---------- */
function drawSky() {
  const dayT = G.state === "title" ? 0.32 : 1 - G.dayLeft / DAY_SECONDS;
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, mixColor("#2b3a7a", "#131c42", dayT));
  sky.addColorStop(0.55, mixColor("#b85c8a", "#5a3a72", dayT));
  sky.addColorStop(1, mixColor("#ffb36b", "#e07a4a", dayT));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y);
  /* stars fade in as the day ends */
  for (const s of stars) {
    ctx.globalAlpha = clamp(dayT * 1.5 - 0.25, 0, 1) * (0.55 + 0.45 * Math.sin(G.time * 2 + s.tw));
    ctx.fillStyle = "#fff8e0"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  /* sun sinking toward the lagoon */
  const sunX = 905, sunY = lerp(118, 288, dayT);
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, "rgba(255,214,140,0.9)"); glow.addColorStop(0.35, "rgba(255,150,90,0.35)");
  glow.addColorStop(1, "rgba(255,140,80,0)");
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = "#ffe3a3"; ctx.beginPath(); ctx.arc(sunX, sunY, 40, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#fff3cf"; ctx.beginPath(); ctx.arc(sunX, sunY, 32, 0, 6.29); ctx.fill();
  /* moon rising opposite */
  ctx.globalAlpha = clamp(dayT * 1.6 - 0.4, 0.15, 1);
  ctx.fillStyle = "#f4f1de"; ctx.beginPath(); ctx.arc(150, lerp(190, 74, dayT), 24, 0, 6.29); ctx.fill();
  ctx.fillStyle = mixColor("#7a4a72", "#232c58", dayT);
  ctx.beginPath(); ctx.arc(162, lerp(182, 66, dayT), 20, 0, 6.29); ctx.fill();
  ctx.globalAlpha = 1;
  /* clouds */
  for (const c of clouds) {
    ctx.fillStyle = "rgba(255,190,170,0.5)";
    for (const [dx, dy, r] of [[0,0,34],[36,6,26],[-38,8,24],[12,-13,24]]) {
      ctx.beginPath(); ctx.ellipse(c.x + dx * c.s, c.y + dy * c.s, r * c.s, r * 0.42 * c.s, 0, 0, 6.29); ctx.fill();
    }
  }
  /* distant islands + lighthouse */
  ctx.fillStyle = "#4a3566";
  ctx.beginPath(); ctx.moveTo(330, WATER_Y);
  ctx.quadraticCurveTo(470, 218, 610, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#3d2b58";
  ctx.beginPath(); ctx.moveTo(1010, WATER_Y);
  ctx.quadraticCurveTo(1140, 205, 1280, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2e2148";
  ctx.beginPath(); ctx.moveTo(600, WATER_Y);
  ctx.quadraticCurveTo(760, 252, 920, WATER_Y); ctx.closePath(); ctx.fill();
  /* lighthouse beam */
  const lx = 1152, ly = 232;
  ctx.fillStyle = "#f2e8d8"; ctx.fillRect(lx - 9, ly, 18, 70);
  ctx.fillStyle = "#d64550"; ctx.fillRect(lx - 9, ly + 16, 18, 13); ctx.fillRect(lx - 9, ly + 42, 18, 13);
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(lx, ly - 6, 8, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#2e2148"; ctx.beginPath();
  ctx.moveTo(lx - 12, ly - 12); ctx.lineTo(lx, ly - 26); ctx.lineTo(lx + 12, ly - 12); ctx.closePath(); ctx.fill();
  const beamA = Math.sin(G.time * 0.55) * 0.5 + 2.75;
  const beam = ctx.createRadialGradient(lx, ly - 6, 4, lx + Math.cos(beamA) * 330, ly - 6 + Math.sin(beamA) * 330, 330);
  beam.addColorStop(0, "rgba(255,233,168,0.30)"); beam.addColorStop(1, "rgba(255,233,168,0)");
  ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(lx, ly - 6);
  ctx.lineTo(lx + Math.cos(beamA - 0.09) * 340, ly - 6 + Math.sin(beamA - 0.09) * 340);
  ctx.lineTo(lx + Math.cos(beamA + 0.09) * 340, ly - 6 + Math.sin(beamA + 0.09) * 340);
  ctx.closePath(); ctx.fill();
  /* sky-event visuals: falling meteors or a golden wash over the lagoon */
  if (G.event.kind === "meteor") {
    ctx.save(); ctx.lineCap = "round";
    for (let i = 0; i < 14; i++) {
      const speed = 260 + (i % 5) * 60;
      const mx = ((i * 173 + G.time * speed) % (W + 260)) - 130;
      const my = ((i * 67 + G.time * speed * 0.42) % 250) + 8;
      const grad = ctx.createLinearGradient(mx, my, mx - 74, my - 31);
      grad.addColorStop(0, "rgba(255,246,210,0.95)");
      grad.addColorStop(1, "rgba(255,190,90,0)");
      ctx.strokeStyle = grad; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx - 74, my - 31); ctx.stroke();
      ctx.fillStyle = "#fff6d2"; ctx.beginPath(); ctx.arc(mx, my, 3.4, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  } else if (G.event.kind === "golden") {
    const wash = ctx.createRadialGradient(905, 190, 30, 905, 190, 620);
    wash.addColorStop(0, "rgba(255,205,90,0.42)"); wash.addColorStop(1, "rgba(255,170,60,0)");
    ctx.fillStyle = wash; ctx.fillRect(0, 0, W, WATER_Y);
    for (let i = 0; i < 26; i++) {
      const gx = (i * 211 + Math.sin(G.time * 1.4 + i) * 26) % W;
      const gy = 40 + ((i * 53 + G.time * 22) % 230);
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(G.time * 2.4 + i * 1.7));
      ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(gx, gy, 2.6, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /* birds */
  ctx.strokeStyle = "rgba(40,26,60,0.85)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for (const b of birds) {
    const flap = Math.sin(b.ph) * 6;
    ctx.beginPath();
    ctx.moveTo(b.x - 11, b.y + flap); ctx.quadraticCurveTo(b.x - 4, b.y - 4, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y - 4, b.x + 11, b.y + flap); ctx.stroke();
  }
}
function drawWater() {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, "#1d7a8c"); grad.addColorStop(0.35, "#14607e");
  grad.addColorStop(0.75, "#0c3f63"); grad.addColorStop(1, "#072a4a");
  ctx.fillStyle = grad; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  /* sun glitter path */
  for (let i = 0; i < 46; i++) {
    const yy = WATER_Y + 6 + i * 7.5;
    const spread = 26 + i * 3.4;
    const xx = 905 + Math.sin(G.time * 1.7 + i * 1.93) * spread * 0.55;
    ctx.globalAlpha = clamp(0.34 - i * 0.006, 0.03, 0.34);
    ctx.fillStyle = "#ffd9a0";
    ctx.fillRect(xx - spread * 0.2, yy, spread * 0.4, 2.2);
  }
  ctx.globalAlpha = 1;
  /* god rays */
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 6; i++) {
    const rx = 430 + i * 145 + Math.sin(G.time * 0.4 + i) * 22;
    const ray = ctx.createLinearGradient(rx, WATER_Y, rx - 90, H);
    ray.addColorStop(0, "rgba(140,220,230,0.13)"); ray.addColorStop(1, "rgba(140,220,230,0)");
    ctx.fillStyle = ray; ctx.beginPath();
    ctx.moveTo(rx, WATER_Y); ctx.lineTo(rx + 54, WATER_Y);
    ctx.lineTo(rx - 40, H); ctx.lineTo(rx - 130, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  /* zone labels on the seabed */
  text("SHALLOWS", 490, 332, 15, "rgba(190,235,245,0.55)", "center");
  text("REEF", 795, 332, 15, "rgba(190,235,245,0.55)", "center");
  text("DEEP LANTERN TRENCH", 1105, 332, 15, "rgba(255,217,160,0.65)", "center");
  ctx.strokeStyle = "rgba(190,235,245,0.16)"; ctx.lineWidth = 2; ctx.setLineDash([6, 9]);
  for (const zx of [640, 950]) { ctx.beginPath(); ctx.moveTo(zx, WATER_Y + 14); ctx.lineTo(zx, 678); ctx.stroke(); }
  ctx.setLineDash([]);
}
function drawSeabed() {
  /* sand shelf sloping into the trench */
  ctx.fillStyle = "#c9a86a";
  ctx.beginPath(); ctx.moveTo(300, 668);
  ctx.quadraticCurveTo(620, 640, 900, 682);
  ctx.quadraticCurveTo(1100, 706, 1280, 700);
  ctx.lineTo(1280, H); ctx.lineTo(300, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(90,60,30,0.25)";
  for (let i = 0; i < 26; i++) {
    const px = 330 + (i * 173) % 930, py = 676 + (i * 37) % 34;
    ctx.beginPath(); ctx.ellipse(px, py, 16, 4, 0, 0, 6.29); ctx.fill();
  }
  /* coral fans + kelp + shells, deterministic placement */
  const corals = [[420,"#ff8fab"],[560,"#ff9f1c"],[700,"#e75480"],[830,"#2ec4b6"],[960,"#ff8fab"],[1080,"#b388ff"],[1200,"#ff9f1c"]];
  for (const [cx, col] of corals) {
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let b = -2; b <= 2; b++) {
      const sway = Math.sin(G.time * 1.2 + cx + b) * 4;
      ctx.beginPath(); ctx.moveTo(cx, 686);
      ctx.quadraticCurveTo(cx + b * 12, 656, cx + b * 20 + sway, 632 - Math.abs(b) * -6);
      ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath();
      ctx.arc(cx + b * 20 + sway, 630 + Math.abs(b) * 6, 5, 0, 6.29); ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(46,160,113,0.8)"; ctx.lineWidth = 7;
  for (const kx of [370, 640, 905, 1150, 1245]) {
    ctx.beginPath(); ctx.moveTo(kx, 700);
    ctx.bezierCurveTo(kx + Math.sin(G.time + kx) * 16, 640, kx - Math.sin(G.time * 0.8 + kx) * 20, 590,
      kx + Math.sin(G.time * 1.1 + kx) * 24, 548);
    ctx.stroke();
  }
  /* treasure chest in the trench, starfish, shells */
  ctx.fillStyle = "#7a4a21"; roundRect(1018, 664, 54, 34, 5); ctx.fill();
  ctx.fillStyle = "#96602c"; roundRect(1018, 652, 54, 18, 8); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.fillRect(1039, 652, 12, 46);
  ctx.beginPath(); ctx.arc(1045, 676, 6, 0, 6.29); ctx.fill();
  const glowC = ctx.createRadialGradient(1045, 662, 2, 1045, 662, 60);
  glowC.addColorStop(0, "rgba(255,209,102,0.45)"); glowC.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = glowC; ctx.fillRect(985, 602, 120, 110);
  for (const [sx, sy, col] of [[480,694,"#ff9f6e"],[760,700,"#ff8fab"],[1180,696,"#ffd166"]]) {
    ctx.fillStyle = col; ctx.save(); ctx.translate(sx, sy); ctx.rotate(sx);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, r = i % 2 ? 5 : 12;
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
}
function drawFish(f) {
  const sp = f.sp, L = sp.len * (f.scale || 1);
  const sil = !!f.silhouette; /* Fish Journal: undiscovered species are silhouettes */
  const finCol = sil ? "#1b2a4a" : sp.fin;
  const wig = Math.sin(f.phase) * 0.16;
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.dir, 1); ctx.rotate(wig * 0.35);
  /* tail */
  ctx.fillStyle = finCol;
  ctx.beginPath(); ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.72, -L * 0.30 + Math.sin(f.phase) * 5, -L * 0.66, 0);
  ctx.quadraticCurveTo(-L * 0.72, L * 0.30 + Math.sin(f.phase) * 5, -L * 0.42, 0);
  ctx.fill();
  /* body */
  const bg = ctx.createLinearGradient(0, -L * 0.26, 0, L * 0.26);
  bg.addColorStop(0, sil ? "#22335c" : sp.body); bg.addColorStop(1, sil ? "#141f3a" : sp.belly);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.quadraticCurveTo(-L * 0.1, -L * 0.30, L * 0.30, -L * 0.17);
  ctx.quadraticCurveTo(L * 0.52, -L * 0.05, L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.52, L * 0.05, L * 0.30, L * 0.17);
  ctx.quadraticCurveTo(-L * 0.1, L * 0.30, -L * 0.46, 0);
  ctx.fill();
  /* dorsal + pectoral fins */
  ctx.fillStyle = finCol;
  ctx.beginPath(); ctx.moveTo(-L * 0.12, -L * 0.22);
  ctx.quadraticCurveTo(L * 0.05, -L * 0.44, L * 0.22, -L * 0.18);
  ctx.quadraticCurveTo(L * 0.02, -L * 0.13, -L * 0.12, -L * 0.22); ctx.fill();
  ctx.save(); ctx.translate(L * 0.08, L * 0.10); ctx.rotate(0.7 + Math.sin(f.phase) * 0.35);
  ctx.beginPath(); ctx.ellipse(0, L * 0.09, L * 0.16, L * 0.055, 0.5, 0, 6.29); ctx.fill(); ctx.restore();
  /* patterns */
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.quadraticCurveTo(-L * 0.1, -L * 0.30, L * 0.30, -L * 0.17);
  ctx.quadraticCurveTo(L * 0.52, 0, L * 0.30, L * 0.17);
  ctx.quadraticCurveTo(-L * 0.1, L * 0.30, -L * 0.46, 0);
  ctx.clip();
  if (sil) { /* silhouette: no pattern, no eye */ }
  else if (sp.pattern === "stripe") {
    ctx.fillStyle = finCol; ctx.globalAlpha = 0.75;
    ctx.fillRect(-L * 0.5, -L * 0.045, L, L * 0.09); ctx.globalAlpha = 1;
  } else if (sil) { /* silhouette: no pattern, no eye */ }
  else if (sp.pattern === "bands") {
    ctx.fillStyle = finCol; ctx.globalAlpha = 0.55;
    for (const bx of [-0.28, -0.02, 0.24]) ctx.fillRect(L * bx, -L * 0.3, L * 0.11, L * 0.6);
    ctx.globalAlpha = 1;
  } else if (sil) { /* silhouette: no pattern, no eye */ }
  else if (sp.pattern === "spots" || sp.pattern === "koi") {
    ctx.fillStyle = finCol; ctx.globalAlpha = sp.pattern === "koi" ? 0.9 : 0.6;
    for (const [px, py, pr] of [[-0.25,-0.08,0.10],[0.02,0.09,0.13],[0.26,-0.05,0.09],[-0.05,-0.14,0.07]]) {
      ctx.beginPath(); ctx.arc(L * px, L * py, L * pr, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sil) { /* silhouette: no pattern, no eye */ }
  else if (sp.pattern === "scales") {
    ctx.strokeStyle = "rgba(160,100,10,0.55)"; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) {
      ctx.beginPath(); ctx.arc(L * (-0.3 + i * 0.2), L * j * 0.13, L * 0.11, -1.2, 1.2); ctx.stroke();
    }
  } else if (sil) { /* silhouette: no pattern, no eye */ }
  else if (sp.pattern === "glow" || sp.pattern === "stars") {
    for (let i = 0; i < 7; i++) {
      const gx = L * (-0.36 + i * 0.13), gy = Math.sin(i * 2.1) * L * 0.11;
      const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, L * 0.09);
      gg.addColorStop(0, "rgba(255,225,150,0.95)"); gg.addColorStop(1, "rgba(255,225,150,0)");
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, gy, L * 0.09, 0, 6.29); ctx.fill();
    }
  } else if (sil) { /* silhouette: no pattern, no eye */ }
  else if (sp.pattern === "moon") {
    ctx.fillStyle = "rgba(255,246,200,0.9)";
    ctx.beginPath(); ctx.arc(L * 0.02, -L * 0.02, L * 0.13, 0, 6.29); ctx.fill();
    ctx.fillStyle = sil ? "#22335c" : sp.body;
    ctx.beginPath(); ctx.arc(L * 0.08, -L * 0.05, L * 0.11, 0, 6.29); ctx.fill();
  } else if (sil) { /* silhouette: no pattern, no eye */ }
  else if (sp.pattern === "eel") {
    ctx.strokeStyle = "rgba(230,210,255,0.6)"; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const ex = L * (-0.42 + i * 0.09), ey = Math.sin(i * 1.4 + f.phase) * L * 0.07;
      ctx[i ? "lineTo" : "moveTo"](ex, ey);
    }
    ctx.stroke();
  }
  ctx.restore();
  /* gill + eye + mouth (hidden on journal silhouettes) */
  if (!sil) {
  ctx.strokeStyle = "rgba(20,40,60,0.35)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(L * 0.26, 0, L * 0.15, -1.15, 1.15); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(L * 0.36, -L * 0.06, L * 0.062, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#14213d"; ctx.beginPath(); ctx.arc(L * 0.385, -L * 0.06, L * 0.034, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(L * 0.398, -L * 0.075, L * 0.012, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "rgba(20,40,60,0.55)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(L * 0.47, L * 0.035, L * 0.045, 0.4, 2.4); ctx.stroke();
  }
  /* legendary halo */
  if (!sil && sp.rarity === 3) {
    ctx.strokeStyle = "rgba(255,209,102," + (0.35 + 0.25 * Math.sin(G.time * 4)) + ")";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, L * 0.62, L * 0.36, 0, 0, 6.29); ctx.stroke();
  }
  ctx.restore();
}
function drawDockAndFisher() {
  /* dock planks + posts */
  ctx.fillStyle = "#6e4525"; ctx.fillRect(0, WATER_Y - 14, 322, 16);
  ctx.fillStyle = "#8a5a30";
  for (let x = 4; x < 318; x += 42) ctx.fillRect(x, WATER_Y - 14, 36, 6);
  ctx.fillStyle = "#54341c";
  for (const px of [36, 150, 292]) ctx.fillRect(px, WATER_Y, 16, 120);
  ctx.fillStyle = "rgba(255,190,120,0.35)"; ctx.fillRect(0, WATER_Y - 14, 322, 3);
  /* crates, bucket, coiled rope */
  ctx.fillStyle = "#9a6a35"; roundRect(28, WATER_Y - 62, 52, 48, 4); ctx.fill();
  ctx.strokeStyle = "#6e4525"; ctx.lineWidth = 3; roundRect(28, WATER_Y - 62, 52, 48, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, WATER_Y - 62); ctx.lineTo(80, WATER_Y - 14);
  ctx.moveTo(80, WATER_Y - 62); ctx.lineTo(28, WATER_Y - 14); ctx.stroke();
  ctx.fillStyle = "#b57f42"; roundRect(44, WATER_Y - 102, 40, 40, 4); ctx.fill();
  ctx.strokeStyle = "#7a5227"; roundRect(44, WATER_Y - 102, 40, 40, 4); ctx.stroke();
  ctx.fillStyle = "#3e7ca6";
  ctx.beginPath(); ctx.moveTo(104, WATER_Y - 46); ctx.lineTo(140, WATER_Y - 46);
  ctx.lineTo(134, WATER_Y - 14); ctx.lineTo(110, WATER_Y - 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#bfe9f7"; ctx.beginPath(); ctx.ellipse(122, WATER_Y - 46, 18, 4.5, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#d9b380"; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(168, WATER_Y - 17 - i * 4, 24 - i * 5, 6, 0, 0, 6.29); ctx.stroke(); }
  /* lantern posts with warm glow + string lights */
  for (const lx of [96, 306]) {
    ctx.fillStyle = "#3c2a1a"; ctx.fillRect(lx - 3, WATER_Y - 128, 7, 114);
    ctx.fillRect(lx - 3, WATER_Y - 128, 30, 6);
    const sway = Math.sin(G.time * 1.6 + lx) * 3;
    const gx = lx + 24 + sway, gy = WATER_Y - 104;
    const lg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 74);
    lg.addColorStop(0, "rgba(255,205,110,0.75)"); lg.addColorStop(1, "rgba(255,180,80,0)");
    ctx.fillStyle = lg; ctx.fillRect(gx - 78, gy - 78, 156, 156);
    ctx.strokeStyle = "#2c1e10"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx + 24, WATER_Y - 122); ctx.lineTo(gx, gy - 14); ctx.stroke();
    ctx.fillStyle = "#ffca7a"; roundRect(gx - 10, gy - 14, 20, 27, 7); ctx.fill();
    ctx.strokeStyle = "#8a5a20"; ctx.lineWidth = 2.2; roundRect(gx - 10, gy - 14, 20, 27, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx - 10, gy - 5); ctx.lineTo(gx + 10, gy - 5);
    ctx.moveTo(gx - 10, gy + 4); ctx.lineTo(gx + 10, gy + 4); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(40,26,16,0.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(99, WATER_Y - 126);
  ctx.quadraticCurveTo(200, WATER_Y - 96, 309, WATER_Y - 126); ctx.stroke();
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const bx = lerp(99, 309, t), by = WATER_Y - 126 + Math.sin(t * Math.PI) * 26 + 7;
    const cols = ["#ffd166", "#ff8fab", "#8be0a4", "#7cc4ff"];
    ctx.fillStyle = cols[i % 4];
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(G.time * 3 + i * 1.7);
    ctx.beginPath(); ctx.arc(bx, by, 4.6, 0, 6.29); ctx.fill(); ctx.globalAlpha = 1;
  }
  /* fisher: seated, straw hat, teal coat, swinging legs */
  const fx = 222, fy = WATER_Y - 14;
  const lean = G.state === "charging" ? -G.power * 7 : G.state === "reeling" ? 6 + Math.sin(G.time * 7) * 2 : Math.sin(G.time * 1.4) * 1.6;
  ctx.save(); ctx.translate(fx, fy);
  ctx.strokeStyle = "#2f4a6e"; ctx.lineWidth = 11; ctx.lineCap = "round";
  const swing = Math.sin(G.time * 2.2) * 7;
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(16, -8); ctx.lineTo(18 + swing, 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, -34); ctx.lineTo(6, -6); ctx.lineTo(4 - swing, 28); ctx.stroke();
  ctx.fillStyle = "#24344d";
  ctx.beginPath(); ctx.ellipse(21 + swing, 30, 10, 5, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7 - swing, 32, 10, 5, 0, 0, 6.29); ctx.fill();
  ctx.rotate(lean * Math.PI / 180);
  ctx.fillStyle = "#177e89";
  ctx.beginPath(); ctx.moveTo(-19, -36); ctx.quadraticCurveTo(-24, -82, -6, -94);
  ctx.quadraticCurveTo(16, -98, 20, -78); ctx.quadraticCurveTo(24, -52, 16, -36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#0f5e66"; ctx.fillRect(-19, -44, 38, 8);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(-3, -44, 9, 8);
  /* head + hat */
  ctx.fillStyle = "#f2c29b"; ctx.beginPath(); ctx.arc(2, -108, 16, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#5a3a22"; ctx.beginPath(); ctx.arc(-4, -104, 13, 0.4, 2.6); ctx.fill();
  ctx.fillStyle = "#14213d"; ctx.beginPath(); ctx.arc(11, -109, 2.4, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#a86a42"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(9, -100, 6, 0.3, 1.7); ctx.stroke();
  ctx.fillStyle = "#e9c46a";
  ctx.beginPath(); ctx.ellipse(2, -120, 31, 8, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2, -126, 17, 11, 0, Math.PI, 6.29); ctx.fill();
  ctx.fillStyle = "#e63946"; ctx.fillRect(-15, -124, 34, 5);
  /* arms to rod handle */
  ctx.strokeStyle = "#177e89"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -84); ctx.quadraticCurveTo(30, -72, 40, -58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -76); ctx.quadraticCurveTo(24, -62, 30, -48); ctx.stroke();
  ctx.fillStyle = "#f2c29b";
  ctx.beginPath(); ctx.arc(41, -57, 6, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(31, -47, 6, 0, 6.29); ctx.fill();
  ctx.restore();
  /* cat companion watching the bobber */
  const cx = 158, cy = WATER_Y - 14, tail = Math.sin(G.time * 2.6) * 9;
  ctx.fillStyle = "#2b2d42";
  ctx.beginPath(); ctx.ellipse(cx, cy - 13, 17, 13, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 12, cy - 28, 11, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 4, cy - 36); ctx.lineTo(cx + 7, cy - 48); ctx.lineTo(cx + 13, cy - 37);
  ctx.moveTo(cx + 14, cy - 37); ctx.lineTo(cx + 20, cy - 48); ctx.lineTo(cx + 22, cy - 35); ctx.fill();
  ctx.strokeStyle = "#2b2d42"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx - 15, cy - 8);
  ctx.quadraticCurveTo(cx - 34, cy - 16, cx - 30 + tail, cy - 38); ctx.stroke();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(cx + 16, cy - 29, 2.1, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 9, cy - 29, 2.1, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#ff8fab"; ctx.beginPath(); ctx.arc(cx + 13, cy - 24, 1.8, 0, 6.29); ctx.fill();
  /* small boat bobbing at right */
  const bx = 1128, by = WATER_Y + Math.sin(G.time * 1.5) * 3.5;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(G.time * 1.5) * 0.025);
  ctx.fillStyle = "#8a4b2a";
  ctx.beginPath(); ctx.moveTo(-72, -6); ctx.lineTo(72, -6); ctx.lineTo(50, 22); ctx.lineTo(-50, 22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a85f36"; ctx.fillRect(-72, -13, 144, 9);
  ctx.strokeStyle = "#6e3a1e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-60, 6); ctx.lineTo(60, 6); ctx.stroke();
  ctx.fillStyle = "#f2e8d8"; ctx.fillRect(-3, -78, 6, 66);
  ctx.fillStyle = "#fff6e3";
  ctx.beginPath(); ctx.moveTo(4, -76); ctx.quadraticCurveTo(52, -48, 4, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.moveTo(4, -76); ctx.lineTo(30, -68); ctx.lineTo(4, -60); ctx.closePath(); ctx.fill();
  const bg2 = ctx.createRadialGradient(-52, -30, 2, -52, -30, 46);
  bg2.addColorStop(0, "rgba(255,205,110,0.8)"); bg2.addColorStop(1, "rgba(255,180,80,0)");
  ctx.fillStyle = bg2; ctx.fillRect(-100, -78, 96, 96);
  ctx.fillStyle = "#ffca7a"; roundRect(-60, -42, 16, 22, 6); ctx.fill();
  ctx.strokeStyle = "#8a5a20"; ctx.lineWidth = 2; roundRect(-60, -42, 16, 22, 6); ctx.stroke();
  ctx.restore();
}
function drawRodAndLine() {
  const tip = rodTip();
  const bend = G.state === "reeling" ? G.reel.tension * 34 :
               G.state === "charging" ? G.power * 20 :
               G.state === "bite" ? 16 : 4;
  const tipNow = { x:tip.x + bend * 0.35, y:tip.y + bend };
  /* rod blank with guides */
  ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(248, WATER_Y - 66);
  ctx.quadraticCurveTo(258, 240, tipNow.x, tipNow.y); ctx.stroke();
  ctx.strokeStyle = "#a86a32"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(252, WATER_Y - 70);
  ctx.quadraticCurveTo(262, 242, tipNow.x, tipNow.y); ctx.stroke();
  ctx.strokeStyle = "#d9d9d9"; ctx.lineWidth = 1.8;
  for (const t of [0.3, 0.55, 0.8]) {
    const gx = lerp(250, tipNow.x, t), gy = lerp(WATER_Y - 68, tipNow.y, t) - Math.sin(t * Math.PI) * 6;
    ctx.beginPath(); ctx.arc(gx, gy, 4.5 - t * 1.6, 0, 6.29); ctx.stroke();
  }
  /* reel */
  ctx.fillStyle = "#c9973f"; ctx.beginPath(); ctx.arc(256, WATER_Y - 52, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#8a6420"; ctx.beginPath(); ctx.arc(256, WATER_Y - 52, 5.5, 0, 6.29); ctx.fill();
  const showLine = ["aim","charging","casting","waiting","bite","reeling"].includes(G.state);
  if (!showLine) return;
  let endX = G.bobber.x, endY = G.bobber.y;
  if (G.state === "reeling" && G.hookFish) { endX = G.hookFish.x; endY = Math.min(G.hookFish.y, WATER_Y + 26); }
  const sag = G.state === "reeling" ? (1 - G.reel.tension) * 46 :
              G.state === "casting" ? 8 : 52;
  ctx.strokeStyle = G.state === "reeling" && G.reel.tension > 0.85 ? "#ff6b6b" : "rgba(255,250,235,0.92)";
  ctx.lineWidth = G.state === "reeling" ? 2.2 : 1.7;
  ctx.beginPath(); ctx.moveTo(tipNow.x, tipNow.y);
  ctx.quadraticCurveTo((tipNow.x + endX) / 2, Math.max(tipNow.y, endY) + sag, endX, endY);
  ctx.stroke();
  /* bobber */
  if (G.state !== "reeling") {
    ctx.save(); ctx.translate(G.bobber.x, G.bobber.y);
    ctx.rotate(Math.sin(G.time * 3) * 0.16);
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 6.29); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = "rgba(20,40,60,0.4)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.29); ctx.stroke();
    ctx.fillStyle = "#ffd166"; ctx.fillRect(-1.6, -19, 3.2, 11);
    ctx.beginPath(); ctx.arc(0, -20, 3.6, 0, 6.29); ctx.fill();
    ctx.restore();
    if (G.bobber.inWater) {
      ctx.strokeStyle = "rgba(220,245,255,0.5)"; ctx.lineWidth = 2;
      const rip = 15 + Math.sin(G.time * 2.6) * 4;
      ctx.beginPath(); ctx.ellipse(G.bobber.x, WATER_Y + 5, rip, 4.5, 0, 0, 6.29); ctx.stroke();
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.ellipse(G.bobber.x, WATER_Y + 5, rip * 1.7, 7, 0, 0, 6.29); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  /* aim marker + predicted arc */
  if ((G.state === "aim" || G.state === "charging") && !G.shopOpen && !G.journalOpen && !G.paused) {
    const reach = G.state === "charging" ? 0.55 + G.power * 0.75 + G.upgrades.rod * 0.03 : 1;
    const tx = clamp(lerp(tip.x + 140, G.aimX, reach), 400, 1245);
    ctx.strokeStyle = "rgba(255,209,102,0.9)"; ctx.lineWidth = 2.4; ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.ellipse(tx, WATER_Y + 6, 30 + Math.sin(G.time * 4) * 4, 8, 0, 0, 6.29); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.moveTo(tx, WATER_Y - 26 + Math.sin(G.time * 4) * 4);
    ctx.lineTo(tx - 8, WATER_Y - 40 + Math.sin(G.time * 4) * 4);
    ctx.lineTo(tx + 8, WATER_Y - 40 + Math.sin(G.time * 4) * 4); ctx.closePath(); ctx.fill();
    const zone = tx < 640 ? 0 : tx < 950 ? 1 : 2;
    text(ZONE_NAMES[zone], tx, WATER_Y - 56, 16, "#ffe9b0", "center");
    if (G.state === "charging") {
      ctx.setLineDash([3, 7]); ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const ax = lerp(tip.x, tx, t);
        const ay = lerp(tip.y, WATER_Y, t) - Math.sin(t * Math.PI) * (90 + G.power * 110);
        ctx[i ? "lineTo" : "moveTo"](ax, ay);
      }
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
}
