// Mirrorfen painting: a dawn lake in layered canvas shapes — gradient sky,
// misty pine ridges, a sun path on rippled water, the dock and angler, fish
// drawn per species, and the parchment log/shop panel. No image assets.

import { VIEW, SPOTS, BAITS, RODS, RARITY, DAY_START_MIN, DAY_END_MIN, DAY_SECONDS } from "./config.js";
import { spotOf, baitOf, rodOf, unsold, unsoldValue, dayWorth } from "./world.js";

const FONT = "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, str, x, y, size, color, align = "left", weight = 600, font = FONT) {
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(str, x, y);
}

export function drawFish(c, sp, x, y, len, angle, flip = 1, ghost = false) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(flip, 1);
  const hgt = len * (sp.shape === "deep" || sp.shape === "broad" ? 0.46 : sp.shape === "eel" ? 0.16 : 0.32);
  const body = ghost ? "rgba(16,44,58,0.55)" : sp.body;
  const belly = ghost ? "rgba(16,44,58,0.35)" : sp.belly;
  const fin = ghost ? "rgba(16,44,58,0.5)" : sp.fin;
  // tail
  c.fillStyle = fin;
  c.beginPath();
  c.moveTo(-len * 0.42, 0);
  c.lineTo(-len * 0.66, -hgt * 0.72);
  c.quadraticCurveTo(-len * 0.56, 0, -len * 0.66, hgt * 0.72);
  c.closePath();
  c.fill();
  // dorsal fin
  c.beginPath();
  c.moveTo(-len * 0.18, -hgt * 0.42);
  c.quadraticCurveTo(len * 0.02, -hgt * 0.95, len * 0.22, -hgt * 0.4);
  c.quadraticCurveTo(0, -hgt * 0.3, -len * 0.18, -hgt * 0.42);
  c.fill();
  // body
  const grad = c.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(-len * 0.46, 0);
  c.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.3, -hgt * 0.34);
  c.quadraticCurveTo(len * 0.52, -hgt * 0.1, len * 0.5, 0);
  c.quadraticCurveTo(len * 0.52, hgt * 0.14, len * 0.28, hgt * 0.38);
  c.quadraticCurveTo(-len * 0.12, hgt * 0.62, -len * 0.46, 0);
  c.fill();
  if (!ghost) {
    // scales sheen
    c.strokeStyle = "rgba(255,255,255,0.20)";
    c.lineWidth = Math.max(1, len * 0.012);
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(-len * 0.22 + i * len * 0.15, 0, hgt * 0.3, -1.1, 1.1);
      c.stroke();
    }
    if (sp.stripes) {
      c.fillStyle = "rgba(70,44,16,0.45)";
      for (let i = 0; i < 4; i++) {
        const sx = -len * 0.28 + i * len * 0.16;
        c.beginPath();
        c.ellipse(sx, 0, len * 0.035, hgt * 0.42, 0.12, 0, Math.PI * 2);
        c.fill();
      }
    }
    if (sp.speckled) {
      c.fillStyle = "rgba(255,246,220,0.75)";
      const dots = [[-0.3, -0.14], [-0.12, 0.1], [0.02, -0.2], [0.14, 0.06], [-0.2, 0.18], [0.24, -0.08]];
      for (const [dx, dy] of dots) {
        c.beginPath();
        c.arc(dx * len, dy * hgt * 2, len * 0.028, 0, Math.PI * 2);
        c.fill();
      }
    }
    // pectoral fin + gill
    c.fillStyle = fin;
    c.beginPath();
    c.moveTo(len * 0.12, hgt * 0.12);
    c.quadraticCurveTo(len * 0.02, hgt * 0.62, -len * 0.1, hgt * 0.5);
    c.quadraticCurveTo(len * 0.02, hgt * 0.2, len * 0.12, hgt * 0.12);
    c.fill();
    c.strokeStyle = "rgba(40,30,20,0.35)";
    c.lineWidth = Math.max(1, len * 0.014);
    c.beginPath();
    c.arc(len * 0.26, 0, hgt * 0.34, -1.2, 1.2);
    c.stroke();
    // eye + mouth
    c.fillStyle = "#fff";
    c.beginPath(); c.arc(len * 0.36, -hgt * 0.14, len * 0.045, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1c2430";
    c.beginPath(); c.arc(len * 0.375, -hgt * 0.14, len * 0.026, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(40,30,20,0.55)";
    c.beginPath();
    c.arc(len * 0.47, hgt * 0.08, len * 0.05, 0.4, 2.2);
    c.stroke();
    if (sp.whiskers) {
      c.strokeStyle = "rgba(240,230,250,0.85)";
      c.lineWidth = Math.max(1.2, len * 0.016);
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(len * 0.46, hgt * 0.1);
        c.quadraticCurveTo(len * 0.62, hgt * 0.1 + s * hgt * 0.3, len * 0.58, hgt * 0.1 + s * hgt * 0.62);
        c.stroke();
      }
    }
    if (sp.crown) {
      c.fillStyle = "#ffd166";
      const cx = len * 0.3, cy = -hgt * 0.52, s = len * 0.09;
      c.beginPath();
      c.moveTo(cx - s, cy);
      c.lineTo(cx - s, cy - s * 0.8);
      c.lineTo(cx - s * 0.4, cy - s * 0.35);
      c.lineTo(cx, cy - s * 1.05);
      c.lineTo(cx + s * 0.4, cy - s * 0.35);
      c.lineTo(cx + s, cy - s * 0.8);
      c.lineTo(cx + s, cy);
      c.closePath();
      c.fill();
    }
  }
  c.restore();
}

function pine(c, x, y, h, color) {
  c.fillStyle = color;
  c.fillRect(x - h * 0.02, y - h * 0.16, h * 0.04, h * 0.16);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.34 - i * 0.085);
    const ty = y - h * (0.14 + i * 0.27);
    c.beginPath();
    c.moveTo(x - w / 2, ty);
    c.lineTo(x, ty - h * 0.36);
    c.lineTo(x + w / 2, ty);
    c.closePath();
    c.fill();
  }
}

function drawSky(c, g) {
  const grad = c.createLinearGradient(0, 0, 0, VIEW.waterY);
  grad.addColorStop(0, "#2c3e63");
  grad.addColorStop(0.42, "#7a6a8f");
  grad.addColorStop(0.72, "#e08a6d");
  grad.addColorStop(1, "#f7c873");
  c.fillStyle = grad;
  c.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);
  // sun + halo, low over the Bell Hole
  const sunX = 1010, sunY = VIEW.waterY - 96;
  const halo = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  halo.addColorStop(0, "rgba(255,224,150,0.85)");
  halo.addColorStop(0.25, "rgba(255,190,110,0.35)");
  halo.addColorStop(1, "rgba(255,190,110,0)");
  c.fillStyle = halo;
  c.fillRect(sunX - 260, sunY - 260, 520, 520);
  c.fillStyle = "#ffe9b0";
  c.beginPath(); c.arc(sunX, sunY, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fff6d8";
  c.beginPath(); c.arc(sunX, sunY, 27, 0, Math.PI * 2); c.fill();
  // dawn clouds
  c.fillStyle = "rgba(255,205,170,0.5)";
  const clouds = [[210, 86, 150], [520, 58, 190], [820, 110, 130], [1120, 66, 170], [380, 140, 110]];
  for (const [cx, cy, w] of clouds) {
    const drift = Math.sin(g.t * 0.05 + cx) * 8;
    for (const [ox, oy, r] of [[0, 0, 0.32], [-0.3, 0.08, 0.24], [0.3, 0.06, 0.26], [0.08, -0.12, 0.22]]) {
      c.beginPath();
      c.ellipse(cx + drift + ox * w, cy + oy * w * 0.4, r * w, r * w * 0.34, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  // birds
  c.strokeStyle = "rgba(44,44,72,0.75)";
  c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 263 + g.t * (12 + i * 3)) % 1400) - 60;
    const by = 92 + i * 26 + Math.sin(g.t * 1.3 + i * 2) * 6;
    const flap = Math.sin(g.t * 7 + i * 1.7) * 5;
    c.beginPath();
    c.moveTo(bx - 11, by + flap);
    c.quadraticCurveTo(bx - 4, by - 4, bx, by);
    c.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
    c.stroke();
  }
  // ridge layers
  const ridge = (base, amp, color, seed) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, VIEW.waterY);
    for (let x = 0; x <= VIEW.w; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.013 + seed * 2) * amp * 0.3;
      c.lineTo(x, y);
    }
    c.lineTo(VIEW.w, VIEW.waterY);
    c.closePath();
    c.fill();
  };
  ridge(VIEW.waterY - 58, 96, "rgba(88,84,128,0.75)", 1.7);
  ridge(VIEW.waterY - 26, 64, "rgba(56,72,96,0.9)", 4.2);
  // pine shore
  c.fillStyle = "#2e4a4a";
  c.beginPath();
  c.moveTo(0, VIEW.waterY);
  for (let x = 0; x <= VIEW.w; x += 40) c.lineTo(x, VIEW.waterY - 16 - Math.sin(x * 0.01) * 7);
  c.lineTo(VIEW.w, VIEW.waterY);
  c.closePath();
  c.fill();
  for (let i = 0; i < 46; i++) {
    const x = 330 + i * 21 + Math.sin(i * 12.9) * 7;
    if (x > 920 && x < 1100) continue; // keep the sun path open
    pine(c, x, VIEW.waterY - 8, 34 + ((i * 37) % 30), i % 3 ? "#23403e" : "#2c5049");
  }
  // mist band
  const mist = c.createLinearGradient(0, VIEW.waterY - 46, 0, VIEW.waterY + 10);
  mist.addColorStop(0, "rgba(255,230,200,0)");
  mist.addColorStop(1, "rgba(255,230,200,0.34)");
  c.fillStyle = mist;
  c.fillRect(0, VIEW.waterY - 46, VIEW.w, 56);
}

function drawWater(c, g) {
  const grad = c.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  grad.addColorStop(0, "#e9a05f");
  grad.addColorStop(0.14, "#7d7f8f");
  grad.addColorStop(0.4, "#2f5d6e");
  grad.addColorStop(1, "#14323f");
  c.fillStyle = grad;
  c.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);
  // sun glitter path
  for (let i = 0; i < 90; i++) {
    const y = VIEW.waterY + 8 + (i / 90) * (VIEW.h - VIEW.waterY - 16);
    const spread = 26 + (y - VIEW.waterY) * 0.55;
    const x = 1010 + Math.sin(i * 47.3 + g.t * 1.7) * spread;
    const w = 12 + ((i * 29) % 34) * (0.5 + (y - VIEW.waterY) / 260);
    c.fillStyle = `rgba(255,${196 + (i % 40)},120,${0.5 - (y - VIEW.waterY) / 700})`;
    rr(c, x - w / 2, y, w, 2.6, 1.3);
    c.fill();
  }
  // ripple strokes
  c.strokeStyle = "rgba(210,240,240,0.20)";
  c.lineWidth = 1.6;
  for (let i = 0; i < 42; i++) {
    const y = VIEW.waterY + 18 + ((i * 53) % 250);
    const x = 360 + ((i * 197 + Math.sin(g.t * 0.7 + i) * 22) % 880);
    const w = 26 + (i % 5) * 13;
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.quadraticCurveTo(x, y - 3, x + w / 2, y);
    c.stroke();
  }
  // spot markers: soft rings + labels at the surface
  for (const [i, s] of SPOTS.entries()) {
    const active = i === g.spot && (g.phase === "aim" || g.phase === "charging" || g.phase === "title");
    c.strokeStyle = active ? s.tint : "rgba(255,255,255,0.28)";
    c.lineWidth = active ? 2.6 : 1.4;
    c.setLineDash([7, 7]);
    c.beginPath();
    c.ellipse(s.x, VIEW.waterY + 14, s.spread * 0.72, 13, 0, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    if (active) {
      c.fillStyle = "rgba(13,28,40,0.72)";
      rr(c, s.x - 92, VIEW.waterY - 122, 184, 40, 12); c.fill();
      text(c, `${s.key} · ${s.name}`, s.x, VIEW.waterY - 109, 15, "#fff7e6", "center", 800);
      text(c, s.depth, s.x, VIEW.waterY - 91, 12, "rgba(255,247,230,0.85)", "center", 600);
    }
  }
  // sunken log silhouette
  c.fillStyle = "rgba(30,26,24,0.55)";
  c.save();
  c.translate(820, VIEW.waterY + 66);
  c.rotate(0.05);
  rr(c, -130, -13, 260, 26, 13);
  c.fill();
  c.beginPath(); c.ellipse(-60, -20, 42, 9, -0.5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(74, -18, 34, 8, 0.6, 0, Math.PI * 2); c.fill();
  c.restore();
  // reeds at the shallows
  for (let i = 0; i < 26; i++) {
    const x = 452 + i * 8.5 + Math.sin(i * 7.3) * 4;
    const h = 44 + ((i * 31) % 40);
    const sway = Math.sin(g.t * 1.1 + i * 0.8) * 4;
    c.strokeStyle = i % 3 ? "#3f7a52" : "#57915f";
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(x, VIEW.waterY + 26);
    c.quadraticCurveTo(x + sway * 0.4, VIEW.waterY + 26 - h * 0.6, x + sway, VIEW.waterY + 26 - h);
    c.stroke();
    if (i % 4 === 0) {
      c.fillStyle = "#7a5230";
      c.beginPath();
      c.ellipse(x + sway, VIEW.waterY + 20 - h, 3.4, 9, sway * 0.02, 0, Math.PI * 2);
      c.fill();
    }
  }
  // cruising shadows
  for (const s of g.shadows) {
    const flip = s.vx >= 0 ? 1 : -1;
    drawFish(c, { shape: "slim" }, s.x, s.y + Math.sin(s.wob) * 3, 64 * s.size, Math.sin(s.wob) * 0.06, flip, true);
  }
  // expanding ripples
  for (const r of g.ripples) {
    c.strokeStyle = `rgba(230,250,250,${Math.max(0, r.a)})`;
    c.lineWidth = 1.8;
    c.beginPath();
    c.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2);
    c.stroke();
  }
}

function drawDock(c, g) {
  // grassy bank
  const bank = c.createLinearGradient(0, VIEW.waterY - 30, 0, VIEW.h);
  bank.addColorStop(0, "#4a7a4e");
  bank.addColorStop(0.35, "#33563c");
  bank.addColorStop(1, "#1d3527");
  c.fillStyle = bank;
  c.beginPath();
  c.moveTo(0, VIEW.waterY - 24);
  c.quadraticCurveTo(190, VIEW.waterY - 6, 330, VIEW.waterY + 42);
  c.quadraticCurveTo(300, VIEW.h - 60, 210, VIEW.h);
  c.lineTo(0, VIEW.h);
  c.closePath();
  c.fill();
  // big pine + lantern post on the bank
  pine(c, 66, VIEW.waterY - 6, 240, "#1e3a34");
  pine(c, 128, VIEW.waterY + 4, 150, "#274a3e");
  c.fillStyle = "#5a4030";
  c.fillRect(238, VIEW.waterY - 118, 7, 122);
  c.fillRect(238, VIEW.waterY - 118, 34, 6);
  const lampGlow = c.createRadialGradient(266, VIEW.waterY - 92, 2, 266, VIEW.waterY - 92, 52);
  lampGlow.addColorStop(0, "rgba(255,214,140,0.9)");
  lampGlow.addColorStop(1, "rgba(255,214,140,0)");
  c.fillStyle = lampGlow;
  c.fillRect(210, VIEW.waterY - 148, 112, 112);
  c.fillStyle = "#3a2c22";
  rr(c, 256, VIEW.waterY - 106, 20, 26, 3); c.fill();
  c.fillStyle = "#ffd98a";
  rr(c, 260, VIEW.waterY - 102, 12, 18, 2); c.fill();
  // dock planks
  c.save();
  c.translate(96, VIEW.waterY + 34);
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? "#8a6844" : "#7a5a3a";
    rr(c, i * 40, Math.sin(i) * 1.5, 37, 15, 2);
    c.fill();
    c.fillStyle = "rgba(0,0,0,0.18)";
    c.fillRect(i * 40 + 4, 11, 29, 2);
  }
  c.fillStyle = "#5f4630";
  c.fillRect(26, 14, 10, 66);
  c.fillRect(196, 14, 10, 84);
  c.fillRect(330, 14, 10, 96);
  // reflection
  c.fillStyle = "rgba(90,64,40,0.25)";
  c.fillRect(0, 34, 372, 7);
  c.restore();
  // tackle box + creel basket
  c.fillStyle = "#b84a3c";
  rr(c, 128, VIEW.waterY + 8, 52, 26, 4); c.fill();
  c.fillStyle = "#8f3529";
  rr(c, 128, VIEW.waterY + 8, 52, 9, 4); c.fill();
  c.strokeStyle = "#6e2a20"; c.lineWidth = 3;
  c.beginPath(); c.arc(154, VIEW.waterY + 8, 13, Math.PI, 0); c.stroke();
  c.fillStyle = "#c9a35f";
  c.beginPath();
  c.moveTo(196, VIEW.waterY + 12);
  c.lineTo(240, VIEW.waterY + 12);
  c.lineTo(234, VIEW.waterY + 36);
  c.lineTo(202, VIEW.waterY + 36);
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(120,86,40,0.7)"; c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(198 + i * 2, VIEW.waterY + 18 + i * 5);
    c.lineTo(238 - i * 2, VIEW.waterY + 18 + i * 5);
    c.stroke();
  }
  const inCreel = unsold(g).length;
  if (inCreel > 0) text(c, `${inCreel}`, 218, VIEW.waterY + 24, 15, "#4a3418", "center", 900);
}

function rodTip(g) {
  const lean = g.phase === "fighting" && g.hooked ? g.hooked.lean * 26 : 0;
  const bend = g.phase === "fighting" && g.hooked ? g.hooked.tension * 44
    : g.phase === "charging" ? -g.power * 18 : 0;
  return { x: 404 + lean, y: 268 + bend };
}

function drawAngler(c, g) {
  const bob = Math.sin(g.t * 1.6) * 1.6;
  const x = 296, feetY = VIEW.waterY + 34;
  const hipY = feetY - 62 + bob;
  const shoulderY = hipY - 52;
  // legs + boots
  c.strokeStyle = "#3c4a5e"; c.lineWidth = 13; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 4, hipY); c.lineTo(x - 14, feetY - 4); c.stroke();
  c.beginPath(); c.moveTo(x + 8, hipY); c.lineTo(x + 22, feetY - 4); c.stroke();
  c.fillStyle = "#2c2118";
  rr(c, x - 26, feetY - 8, 24, 9, 3); c.fill();
  rr(c, x + 12, feetY - 8, 26, 9, 3); c.fill();
  // coat
  const coat = c.createLinearGradient(x, shoulderY, x, hipY + 16);
  coat.addColorStop(0, "#d97b3f");
  coat.addColorStop(1, "#b85a2a");
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(x - 20, hipY + 18);
  c.quadraticCurveTo(x - 24, shoulderY + 6, x - 10, shoulderY - 4);
  c.lineTo(x + 16, shoulderY - 4);
  c.quadraticCurveTo(x + 26, shoulderY + 16, x + 22, hipY + 18);
  c.closePath(); c.fill();
  c.fillStyle = "#f3e2c2";
  c.fillRect(x + 1, shoulderY - 2, 5, 66); // placket
  // head, beard, wide hat
  c.fillStyle = "#e8b48c";
  c.beginPath(); c.arc(x + 3, shoulderY - 22 + bob * 0.5, 16, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#6e4a2f";
  c.beginPath();
  c.arc(x + 8, shoulderY - 13 + bob * 0.5, 11, 0.15 * Math.PI, 0.95 * Math.PI);
  c.fill();
  c.fillStyle = "#31556b";
  c.beginPath(); c.ellipse(x + 3, shoulderY - 34 + bob * 0.5, 27, 7, -0.06, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(x + 1, shoulderY - 40 + bob * 0.5, 15, 10, 0, Math.PI, 0); c.fill();
  c.fillStyle = "#ffd166";
  c.fillRect(x - 13, shoulderY - 36 + bob * 0.5, 29, 4);
  // arms to the rod grip
  const grip = { x: x + 34, y: shoulderY + 34 };
  c.strokeStyle = "#c96a34"; c.lineWidth = 11;
  c.beginPath(); c.moveTo(x + 14, shoulderY + 8); c.quadraticCurveTo(x + 30, shoulderY + 26, grip.x, grip.y); c.stroke();
  c.beginPath(); c.moveTo(x + 8, shoulderY + 12); c.quadraticCurveTo(x + 22, shoulderY + 40, grip.x - 8, grip.y + 8); c.stroke();
  c.fillStyle = "#e8b48c";
  c.beginPath(); c.arc(grip.x, grip.y, 6, 0, Math.PI * 2); c.fill();
  // rod: grip → tip with a fighting bend
  const tip = rodTip(g);
  const mid = { x: (grip.x + tip.x) / 2, y: (grip.y + tip.y) / 2 - 16 };
  c.strokeStyle = g.rod >= 2 ? "#8a6a2e" : g.rod === 1 ? "#4a7a8a" : "#7a5a34";
  c.lineWidth = 4.4;
  c.beginPath();
  c.moveTo(grip.x - 16, grip.y + 12);
  c.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
  c.stroke();
  c.fillStyle = "#2c3440";
  c.beginPath(); c.arc(grip.x - 4, grip.y + 10, 8, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#c8d4dc";
  c.beginPath(); c.arc(grip.x - 4, grip.y + 10, 3.4, 0, Math.PI * 2); c.fill();
  return tip;
}

function drawLine(c, g, tip) {
  let target = null;
  if (g.phase === "fighting" && g.hooked) target = { x: g.hooked.x, y: g.hooked.y - 6 };
  else if (g.bobber) target = { x: g.bobber.x, y: g.bobber.y };
  else if (g.phase === "caught" && g.lastCatch) target = { x: 512, y: 352 };
  if (!target) {
    // idle line dangling from the tip with the bait
    const sway = Math.sin(g.t * 1.8) * 7;
    c.strokeStyle = "rgba(240,248,255,0.75)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo(tip.x + 26, tip.y + 60, tip.x + 34 + sway, tip.y + 108);
    c.stroke();
    drawBobber(c, tip.x + 34 + sway, tip.y + 108);
    return;
  }
  const fighting = g.phase === "fighting";
  const sag = fighting ? 6 + (1 - (g.hooked?.tension ?? 0)) * 26 : 42;
  c.strokeStyle = fighting && g.hooked.tension > 0.78
    ? "rgba(255,120,110,0.95)" : "rgba(240,248,255,0.85)";
  c.lineWidth = fighting ? 2 : 1.5;
  c.beginPath();
  c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  c.stroke();
  if (g.bobber && !fighting) drawBobber(c, g.bobber.x, g.bobber.y);
}

function drawBobber(c, x, y) {
  c.fillStyle = "#f4f1e8";
  c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#d8433c";
  c.beginPath(); c.arc(x, y, 8, Math.PI, 0); c.fill();
  c.fillRect(x - 1.6, y - 17, 3.2, 10);
  c.fillStyle = "#ffd166";
  c.beginPath(); c.arc(x, y - 18, 3.2, 0, Math.PI * 2); c.fill();
}

function drawFight(c, g) {
  const h = g.hooked;
  if (!h) return;
  const len = 92 + Math.min(120, h.kg * 13);
  const leaping = h.dist < 0.24;
  const fy = leaping ? VIEW.waterY - 34 - Math.sin(g.t * 6) * 12 : h.y;
  const angle = leaping ? -0.5 + Math.sin(g.t * 6) * 0.24 : Math.sin(g.t * 5) * 0.14;
  drawFish(c, h.species, h.x, fy, len, angle, h.runDir > 0 ? 1 : -1);
  if (h.telegraph > 0) {
    text(c, h.runDir > 0 ? "IT RUNS RIGHT ▶ lean D" : "◀ IT RUNS LEFT · lean A",
      h.x, fy - 98, 19, "#ffd166", "center", 900);
  }
  // tension + distance bars over the water
  const bx = 470, bw = 420;
  text(c, "LINE TENSION", bx, 118, 13, "rgba(255,247,230,0.9)", "left", 800);
  c.fillStyle = "rgba(10,24,34,0.55)";
  rr(c, bx, 128, bw, 17, 8); c.fill();
  const tCol = h.tension > 0.78 ? "#ff5a4e" : h.tension > 0.55 ? "#ffb84e" : "#7fd88f";
  c.fillStyle = tCol;
  rr(c, bx + 2, 130, Math.max(4, (bw - 4) * Math.min(1, h.tension)), 13, 6); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(bx + bw * 0.82, 126); c.lineTo(bx + bw * 0.82, 147); c.stroke();
  text(c, h.tension > 0.78 ? "EASE OFF!" : "hold SPACE to reel", bx + bw, 118, 14,
    h.tension > 0.78 ? "#ff8a7a" : "rgba(255,247,230,0.9)", "right", 800);
  text(c, "FISH TO NET", bx, 164, 13, "rgba(255,247,230,0.9)", "left", 800);
  c.fillStyle = "rgba(10,24,34,0.55)";
  rr(c, bx, 174, bw, 13, 6); c.fill();
  c.fillStyle = "#6db8ff";
  rr(c, bx + 2, 176, Math.max(4, (bw - 4) * (1 - Math.min(1, h.dist))), 9, 5); c.fill();
}

function drawCaught(c, g) {
  const entry = g.lastCatch;
  if (!entry) return;
  const sp = entry.species;
  const pop = Math.min(1, g.caughtT * 3.2);
  const scale = 0.6 + 0.4 * (1 - Math.pow(1 - pop, 3));
  // the fish held up on the line, dripping
  const fx = 512, fy = 352 + Math.sin(g.t * 2.4) * 4;
  drawFish(c, sp, fx, fy, 176 * scale, -0.12, 1);
  for (let i = 0; i < 6; i++) {
    const dx = fx - 70 + i * 28;
    const dy = fy + 34 + ((g.t * 130 + i * 37) % 66);
    c.fillStyle = "rgba(190,230,245,0.8)";
    c.beginPath(); c.ellipse(dx, dy, 2.4, 4.4, 0, 0, Math.PI * 2); c.fill();
  }
  // catch card
  const cw = 380, ch = 128, cx = 640 - cw / 2, cy = 96;
  c.fillStyle = "rgba(16,32,44,0.88)";
  rr(c, cx, cy, cw, ch, 16); c.fill();
  c.strokeStyle = RARITY[sp.rarity].color; c.lineWidth = 3;
  rr(c, cx, cy, cw, ch, 16); c.stroke();
  text(c, "★ CAUGHT ★", 640, cy + 26, 16, RARITY[sp.rarity].color, "center", 900);
  text(c, sp.name, 640, cy + 58, 34, "#fff7e6", "center", 800, SERIF);
  text(c, `${entry.kg.toFixed(2)} kg · ${RARITY[sp.rarity].label} · worth ${entry.coins} coins`,
    640, cy + 92, 17, "#cfe3ea", "center", 700);
  text(c, `Catch #${g.totalCaught} today — logged in the day book`, 640, cy + 114, 13.5, "#9fc0cc", "center", 600);
}

function clockLabel(g) {
  const frac = 1 - g.dayLeft / DAY_SECONDS;
  const mins = Math.round(DAY_START_MIN + frac * (DAY_END_MIN - DAY_START_MIN));
  const hh = String(Math.floor(mins / 60)).padStart(2, "0");
  const mm = String(mins % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

function drawHud(c, g) {
  // top-left: day + clock + sun arc
  c.fillStyle = "rgba(13,28,40,0.72)";
  rr(c, 18, 16, 252, 74, 14); c.fill();
  c.strokeStyle = "rgba(255,209,102,0.4)"; c.lineWidth = 1.6;
  rr(c, 18, 16, 252, 74, 14); c.stroke();
  text(c, `MIRRORFEN · DAY ${g.day}`, 36, 38, 15, "#ffd166", "left", 900);
  text(c, clockLabel(g), 36, 66, 24, "#fff7e6", "left", 800);
  text(c, "dawn shift", 118, 68, 13.5, "#9fc0cc", "left", 650);
  const frac = 1 - g.dayLeft / DAY_SECONDS;
  c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 3;
  c.beginPath(); c.arc(224, 78, 30, Math.PI, 0); c.stroke();
  const sx = 224 + Math.cos(Math.PI - frac * Math.PI) * 30;
  const sy = 78 - Math.sin(frac * Math.PI) * 30;
  c.fillStyle = "#ffd166";
  c.beginPath(); c.arc(sx, sy, 6, 0, Math.PI * 2); c.fill();
  // top-right: coins + catch count
  c.fillStyle = "rgba(13,28,40,0.72)";
  rr(c, VIEW.w - 270, 16, 252, 74, 14); c.fill();
  c.strokeStyle = "rgba(255,209,102,0.4)";
  rr(c, VIEW.w - 270, 16, 252, 74, 14); c.stroke();
  c.fillStyle = "#ffd166";
  c.beginPath(); c.arc(VIEW.w - 238, 42, 11, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#a8741a";
  text(c, "◉", VIEW.w - 238, 43, 13, "#a8741a", "center", 900);
  text(c, `${g.coins} coins`, VIEW.w - 218, 42, 21, "#fff7e6", "left", 800);
  text(c, `🐟 ${g.catches.length} caught · creel worth ${unsoldValue(g)}`,
    VIEW.w - 252, 70, 15.5, "#cfe3ea", "left", 700);
  // bottom-left: gear readout
  c.fillStyle = "rgba(13,28,40,0.66)";
  rr(c, 18, VIEW.h - 92, 356, 76, 14); c.fill();
  text(c, `🎣 ${rodOf(g).name}`, 36, VIEW.h - 68, 16.5, "#fff7e6", "left", 800);
  const stock = g.baitStock[g.bait] === Infinity ? "∞" : g.baitStock[g.bait];
  text(c, `Bait: ${baitOf(g).name} ×${stock}  (Q)   ·   Spot: ${spotOf(g).name} (1/2/3)`,
    36, VIEW.h - 42, 14.5, "#cfe3ea", "left", 650);
  // bottom-centre: message / prompt
  if (g.messageT > 0 && g.message) {
    c.font = `700 18px ${FONT}`;
    const w = Math.min(880, c.measureText(g.message).width + 44);
    c.fillStyle = "rgba(13,28,40,0.82)";
    rr(c, 640 - w / 2, VIEW.h - 64, w, 42, 21); c.fill();
    c.strokeStyle = "rgba(127,216,201,0.55)"; c.lineWidth = 1.6;
    rr(c, 640 - w / 2, VIEW.h - 64, w, 42, 21); c.stroke();
    text(c, g.message, 640, VIEW.h - 42, 18, "#eaf6f2", "center", 700);
  }
  // power meter while charging
  if (g.phase === "charging") {
    const bw = 460, bx = 640 - bw / 2, by = 150;
    text(c, "CAST POWER — release to throw", 640, by - 18, 15, "#fff7e6", "center", 900);
    c.fillStyle = "rgba(10,24,34,0.6)";
    rr(c, bx, by, bw, 22, 11); c.fill();
    const sweet = spotOf(g);
    const lo = ((sweet.x - sweet.spread * 0.45 - 400) / (760 * rodOf(g).power));
    const hi = ((sweet.x + sweet.spread * 0.45 - 400) / (760 * rodOf(g).power));
    c.fillStyle = "rgba(127,216,143,0.5)";
    rr(c, bx + Math.max(0, lo) * bw, by + 2, Math.max(8, (Math.min(1, hi) - Math.max(0, lo)) * bw), 18, 8); c.fill();
    const grad = c.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, "#7fd8c9"); grad.addColorStop(0.7, "#ffd166"); grad.addColorStop(1, "#ff8a5e");
    c.fillStyle = grad;
    rr(c, bx + 2, by + 2, Math.max(6, (bw - 4) * g.power), 18, 9); c.fill();
    text(c, "green = sweet water", 640, by + 38, 13, "rgba(255,247,230,0.85)", "center", 650);
  }
  if (g.phase === "bite") {
    const pulse = 1 + Math.sin(g.t * 18) * 0.14;
    c.save();
    c.translate(g.bobber.x, VIEW.waterY - 58);
    c.scale(pulse, pulse);
    c.fillStyle = "#ff5a4e";
    c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2); c.stroke();
    text(c, "!", 0, 1, 34, "#fff", "center", 900);
    c.restore();
    text(c, "STRIKE! SPACE / CLICK", g.bobber.x, VIEW.waterY - 96, 19, "#ffd166", "center", 900);
  }
  if (g.phase === "waiting") {
    text(c, "waiting… watch the bobber  ·  R = reel in", 640, 118, 15, "rgba(255,247,230,0.85)", "center", 700);
  }
}

export function drawPanel(c, g) {
  // The day book + tackle stall: one parchment panel, right side.
  const px = VIEW.w - 356, py = 100, pw = 338, ph = 552;
  c.fillStyle = "rgba(20,16,10,0.35)";
  rr(c, px + 6, py + 8, pw, ph, 18); c.fill();
  const grad = c.createLinearGradient(px, py, px, py + ph);
  grad.addColorStop(0, "#f7ecd2");
  grad.addColorStop(1, "#ecd9ae");
  c.fillStyle = grad;
  rr(c, px, py, pw, ph, 18); c.fill();
  c.strokeStyle = "#a97f3f"; c.lineWidth = 2.6;
  rr(c, px, py, pw, ph, 18); c.stroke();
  text(c, "📖 THE DAY BOOK", px + 22, py + 32, 19, "#5a3d16", "left", 900, SERIF);
  text(c, `Day ${g.day}`, px + pw - 22, py + 32, 15, "#8a6a34", "right", 800);
  c.strokeStyle = "rgba(169,127,63,0.55)"; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(px + 20, py + 52); c.lineTo(px + pw - 20, py + 52); c.stroke();
  const rows = g.catches.slice(-7);
  if (rows.length === 0) {
    text(c, "No fish yet. The page waits,", px + 22, py + 84, 15.5, "#7a5c2e", "left", 600, SERIF);
    text(c, "patient as the water.", px + 22, py + 106, 15.5, "#7a5c2e", "left", 600, SERIF);
  }
  rows.forEach((entry, i) => {
    const y = py + 78 + i * 37;
    const n = g.catches.length - rows.length + i + 1;
    drawFish(c, entry.species, px + 52, y, 62, 0, 1);
    text(c, `#${n} ${entry.species.name}`, px + 96, y - 9, 15.5, "#4a3418", "left", 800);
    text(c, `${entry.kg.toFixed(2)} kg · ${RARITY[entry.species.rarity].label}${entry.sold ? " · sold" : ""}`,
      px + 96, y + 11, 13, "#8a6a34", "left", 650);
    text(c, `${entry.coins}◉`, px + pw - 20, y, 16, entry.sold ? "#a08a5e" : "#7a5410", "right", 900);
  });
  const logBottom = py + 78 + Math.max(rows.length, 2) * 37 + 4;
  c.beginPath(); c.moveTo(px + 20, logBottom); c.lineTo(px + pw - 20, logBottom); c.stroke();
  text(c, `Day's catch: ${g.catches.length} fish`, px + 22, logBottom + 22, 15.5, "#5a3d16", "left", 800);
  text(c, `worth ${dayWorth(g)}◉`, px + pw - 20, logBottom + 22, 16.5, "#7a5410", "right", 900);
  text(c, `In creel (unsold): ${unsold(g).length} · ${unsoldValue(g)}◉`,
    px + 22, logBottom + 46, 14, "#7a5c2e", "left", 700);
  // stall
  const sy = logBottom + 74;
  text(c, "🛒 TACKLE STALL", px + 22, sy, 17, "#5a3d16", "left", 900, SERIF);
  text(c, `${g.coins}◉`, px + pw - 20, sy, 16, "#7a5410", "right", 900);
  const items = [
    { key: "S", label: "Sell the whole creel", price: unsoldValue(g) > 0 ? `+${unsoldValue(g)}◉` : "—", ok: unsoldValue(g) > 0 },
    { key: "C", label: "Singing Cricket ×3", price: `${BAITS[1].price}◉`, ok: g.coins >= BAITS[1].price },
    { key: "G", label: "Glow Grub ×3", price: `${BAITS[2].price}◉`, ok: g.coins >= BAITS[2].price },
    RODS[g.rod + 1]
      ? { key: "U", label: `Upgrade: ${RODS[g.rod + 1].name}`, price: `${RODS[g.rod + 1].price}◉`, ok: g.coins >= RODS[g.rod + 1].price }
      : { key: "U", label: "Finest rod owned", price: "✓", ok: false },
  ];
  items.forEach((item, i) => {
    const y = sy + 28 + i * 35;
    c.fillStyle = item.ok ? "rgba(255,252,240,0.75)" : "rgba(220,200,160,0.5)";
    rr(c, px + 18, y - 15, pw - 36, 32, 9); c.fill();
    c.fillStyle = "#5a3d16";
    rr(c, px + 26, y - 11, 24, 22, 5); c.fill();
    text(c, item.key, px + 38, y, 14, "#f7ecd2", "center", 900);
    text(c, item.label, px + 60, y, 14.5, item.ok ? "#4a3418" : "#9a8258", "left", 750);
    text(c, item.price, px + pw - 30, y, 15, item.ok ? "#7a5410" : "#9a8258", "right", 900);
  });
  text(c, "B / L closes the book", px + pw / 2, py + ph - 18, 13, "#8a6a34", "center", 650);
}

function drawTitle(c, g) {
  c.fillStyle = "rgba(10,22,36,0.34)";
  c.fillRect(0, 0, VIEW.w, VIEW.h);
  text(c, "FIRST LIGHT", 640, 128, 74, "#fff7e6", "center", 900, SERIF);
  text(c, "at  M I R R O R F E N", 640, 182, 30, "#ffd166", "center", 800, SERIF);
  text(c, "One dawn shift. Three spots. Whatever the deep is keeping.",
    640, 224, 19, "#eaf6f2", "center", 650);
  const lines = [
    "1 / 2 / 3 — choose Reed Shallows, Sunken Log, or the Bell Hole",
    "Hold + release SPACE (or mouse) — cast into the green sweet water",
    "Watch the bobber: nibbles first… then STRIKE on the plunge",
    "Hold to reel, ease off on the surge, lean A / D with its run",
    "B — day book & tackle stall: sell the creel, buy bait, upgrade the rod",
  ];
  c.fillStyle = "rgba(13,28,40,0.78)";
  rr(c, 640 - 390, 252, 780, 196, 18); c.fill();
  c.strokeStyle = "rgba(255,209,102,0.45)"; c.lineWidth = 1.8;
  rr(c, 640 - 390, 252, 780, 196, 18); c.stroke();
  lines.forEach((line, i) => text(c, line, 640, 288 + i * 34, 17.5, "#eaf6f2", "center", 650));
  const pulse = 0.75 + Math.sin(g.t * 3.4) * 0.25;
  c.globalAlpha = pulse;
  text(c, "▶  PRESS ENTER OR CLICK TO START THE DAY", 640, 492, 23, "#ffd166", "center", 900);
  c.globalAlpha = 1;
}

function drawDayEnd(c, g) {
  c.fillStyle = "rgba(10,22,36,0.55)";
  c.fillRect(0, 0, VIEW.w, VIEW.h);
  const pw = 620, ph = 470, px = 640 - pw / 2, py = 118;
  const grad = c.createLinearGradient(px, py, px, py + ph);
  grad.addColorStop(0, "#f7ecd2");
  grad.addColorStop(1, "#ecd9ae");
  c.fillStyle = grad;
  rr(c, px, py, pw, ph, 20); c.fill();
  c.strokeStyle = "#a97f3f"; c.lineWidth = 3;
  rr(c, px, py, pw, ph, 20); c.stroke();
  text(c, `🌅 DAY ${g.day} AT MIRRORFEN`, 640, py + 44, 30, "#5a3d16", "center", 900, SERIF);
  text(c, "The mist lifts. The stallkeeper opens the book.", 640, py + 80, 16.5, "#7a5c2e", "center", 650, SERIF);
  const best = g.catches.reduce((a, e) => (!a || e.kg > a.kg ? e : a), null);
  const rows = g.catches.slice(-6);
  rows.forEach((entry, i) => {
    const y = py + 122 + i * 38;
    drawFish(c, entry.species, px + 86, y, 74, 0, 1);
    text(c, entry.species.name, px + 140, y, 17, "#4a3418", "left", 800);
    text(c, `${entry.kg.toFixed(2)} kg`, px + pw - 150, y, 15.5, "#7a5c2e", "right", 700);
    text(c, `${entry.coins}◉`, px + pw - 56, y, 16.5, "#7a5410", "right", 900);
  });
  if (rows.length === 0) text(c, "An empty creel — but the dawn was fine.", 640, py + 150, 18, "#7a5c2e", "center", 650, SERIF);
  const by = py + ph - 118;
  c.strokeStyle = "rgba(169,127,63,0.6)"; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(px + 36, by - 16); c.lineTo(px + pw - 36, by - 16); c.stroke();
  text(c, `${g.catches.length} fish · day worth ${dayWorth(g)}◉ · purse ${g.coins}◉`,
    640, by + 12, 20, "#5a3d16", "center", 900);
  text(c, best ? `Best of the day: ${best.species.name}, ${best.kg.toFixed(2)} kg` : "Tomorrow, the Bell Hole.",
    640, by + 42, 15.5, "#7a5c2e", "center", 700);
  text(c, "ENTER — fish the next dawn (coins, bait & rod carry over)", 640, py + ph - 26, 16, "#8a5a14", "center", 850);
}

export function draw(c, g) {
  c.save();
  if (g.shake > 0) {
    const s = g.shake * 9;
    c.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(c, g);
  drawWater(c, g);
  drawDock(c, g);
  const tip = drawAngler(c, g);
  drawLine(c, g, tip);
  if (g.phase === "fighting") drawFight(c, g);
  if (g.phase === "caught") drawCaught(c, g);
  // splash particles
  c.fillStyle = "rgba(215,242,250,0.9)";
  for (const p of g.splashes) {
    c.beginPath();
    c.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  if (g.phase === "title") { drawTitle(c, g); return; }
  if (g.phase === "dayend") { drawHud(c, g); drawDayEnd(c, g); return; }
  drawHud(c, g);
  if (g.shopOpen) drawPanel(c, g);
  else text(c, "B — day book & stall", VIEW.w - 24, VIEW.h - 26, 14.5, "rgba(255,247,230,0.85)", "right", 750);
}
