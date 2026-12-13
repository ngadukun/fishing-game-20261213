// Mirrorfen simulation: the cast, the wait, the bite, the fight, the log.
// Pure state + step functions; rendering lives in render.js, input in main.js.
// Phases: title → aim → charging → flying → waiting → bite → fighting →
// caught / lost → aim … → dayend. The shop is an overlay, not a phase.

import { SPOTS, SPECIES, BAITS, RODS, DAY_SECONDS, VIEW } from "./config.js";
import { sfx } from "./audio.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newGame(seed = 7) {
  return {
    rng: makeRng(seed),
    phase: "title",
    t: 0,               // seconds since load (animation clock)
    dayLeft: DAY_SECONDS,
    day: 1,
    spot: 0,            // index into SPOTS
    bait: 0,            // index into BAITS (owned count below)
    baitStock: [Infinity, 3, 1],
    rod: 0,             // index into RODS
    coins: 25,
    catches: [],        // {species, kg, coins, sold}
    totalCaught: 0,
    bestKg: 0,
    shopOpen: false,
    message: "",
    messageT: 0,
    // cast / line
    aimX: 620,
    power: 0,
    powerDir: 1,
    bobber: null,       // {x, y, vx, vy, landed}
    ripples: [],        // {x, y, r, a}
    splashes: [],       // {x, y, vx, vy, life}
    shadows: [],        // cruising fish silhouettes {x, y, vx, size, wob}
    // bite / fight
    waitT: 0,
    biteAt: 0,
    nibbles: 0,
    biteWindow: 0,
    hooked: null,       // {species, kg, coins, dist, tension, surge, surgeT, lean, runDir}
    lastCatch: null,
    caughtT: 0,
    shake: 0,
    birdT: 3,
  };
}

export const spotOf = (g) => SPOTS[g.spot];
export const baitOf = (g) => BAITS[g.bait];
export const rodOf = (g) => RODS[g.rod];
export const unsold = (g) => g.catches.filter((c) => !c.sold);
export const unsoldValue = (g) => unsold(g).reduce((s, c) => s + c.coins, 0);
export const dayWorth = (g) => g.catches.reduce((s, c) => s + c.coins, 0);

function say(g, text, secs = 3.2) { g.message = text; g.messageT = secs; }

function spawnShadows(g) {
  g.shadows = [];
  for (let i = 0; i < 7; i++) {
    g.shadows.push({
      x: 380 + g.rng() * 830,
      y: VIEW.waterY + 46 + g.rng() * 190,
      vx: (g.rng() < 0.5 ? -1 : 1) * (14 + g.rng() * 30),
      size: 0.5 + g.rng() * 1.1,
      wob: g.rng() * Math.PI * 2,
    });
  }
}

export function startDay(g) {
  g.phase = "aim";
  g.dayLeft = DAY_SECONDS;
  g.catches = [];
  g.bobber = null;
  g.hooked = null;
  spawnShadows(g);
  say(g, `Day ${g.day} at Mirrorfen — pick a spot (1/2/3), hold SPACE to cast.`, 4.5);
}

export function chooseSpot(g, i) {
  if (g.phase !== "aim" && g.phase !== "title") return;
  g.spot = i;
  g.aimX = SPOTS[i].x;
  say(g, `${SPOTS[i].name} — ${SPOTS[i].hint}.`, 2.6);
}

export function cycleBait(g) {
  if (g.phase !== "aim") return;
  for (let n = 0; n < BAITS.length; n++) {
    g.bait = (g.bait + 1) % BAITS.length;
    if (g.baitStock[g.bait] > 0) break;
  }
  say(g, `Bait: ${baitOf(g).name} — ${baitOf(g).note}.`, 2.4);
}

export function beginCharge(g) {
  if (g.phase !== "aim" || g.shopOpen) return;
  g.phase = "charging";
  g.power = 0;
  g.powerDir = 1;
}

export function releaseCast(g) {
  if (g.phase !== "charging") return;
  const rod = rodOf(g);
  // Power maps to distance; aimX nudges the landing inside the spot.
  const targetX = 400 + g.power * 760 * rod.power;
  const dx = (targetX - 268) + (g.aimX - spotOf(g).x) * 0.35;
  const flight = 0.85 + g.power * 0.55;
  g.bobber = {
    x: 268, y: 300,
    vx: dx / flight,
    vy: -(330 + g.power * 210),
    landed: false,
  };
  g.phase = "flying";
  sfx.cast();
  if (g.baitStock[g.bait] !== Infinity) g.baitStock[g.bait]--;
}

function landBobber(g) {
  const b = g.bobber;
  b.landed = true;
  b.y = VIEW.waterY + 6;
  g.phase = "waiting";
  g.waitT = 0;
  g.nibbles = 0;
  // Bite timing: better bait for the spot bites sooner.
  const spot = spotOf(g);
  const match = SPECIES.some((s) => s.spots.includes(spot.id) && s.bait.includes(baitOf(g).id));
  g.biteAt = (match ? 2.2 : 4.5) + g.rng() * 3.4;
  ripple(g, b.x, b.y, 1);
  splash(g, b.x, b.y, 10);
  sfx.plop();
  const off = Math.abs(b.x - spot.x);
  say(g, off < spot.spread * 0.45
    ? `Right in the ${spot.name}. Watch the bobber…`
    : off < spot.spread
      ? `Edge of the ${spot.name}. Something may wander by…`
      : "Open water. Quiet out there — R to reel in and recast.", 3);
}

export function reelInEmpty(g) {
  if (g.phase !== "waiting" && g.phase !== "bite") return;
  g.bobber = null;
  g.phase = "aim";
  say(g, "Reeled in. Cast again.", 1.8);
}

function pickSpecies(g) {
  const spot = spotOf(g);
  const bait = baitOf(g);
  const pool = SPECIES.filter((s) => s.spots.includes(spot.id));
  const weighted = pool.map((s) => {
    let w = [46, 26, 11, 3][s.rarity];
    if (s.bait.includes(bait.id)) w *= 2.6; else w *= 0.35;
    // Landing dead-centre in the spot lifts the rare end of the pool.
    const centre = 1 - Math.min(1, Math.abs(g.bobber.x - spot.x) / spot.spread);
    if (s.rarity >= 2) w *= 0.5 + centre * 1.6;
    return { s, w };
  });
  let total = weighted.reduce((a, x) => a + x.w, 0);
  let roll = g.rng() * total;
  for (const { s, w } of weighted) { roll -= w; if (roll <= 0) return s; }
  return weighted[weighted.length - 1].s;
}

export function strike(g) {
  if (g.phase !== "bite") return;
  const species = pickSpecies(g);
  const kg = species.kg[0] + g.rng() * (species.kg[1] - species.kg[0]);
  const coins = Math.round(species.coins * (0.7 + (kg / species.kg[1]) * 0.8));
  g.hooked = {
    species, kg, coins,
    dist: 1,            // 1 = at the bobber, 0 = in the net
    tension: 0.25,
    surge: 0, surgeT: 1.4 + g.rng() * 1.6, telegraph: 0,
    runDir: g.rng() < 0.5 ? -1 : 1,
    lean: 0, x: g.bobber.x, y: VIEW.waterY + 26,
    jumpT: 0,
  };
  g.phase = "fighting";
  g.shake = 0.35;
  splash(g, g.bobber.x, VIEW.waterY + 4, 26);
  sfx.hook();
  say(g, "HOOKED! Hold SPACE to reel — ease off when it surges, lean A/D with its run.", 3.4);
}

function landCatch(g) {
  const h = g.hooked;
  const entry = { species: h.species, kg: h.kg, coins: h.coins, sold: false };
  g.catches.push(entry);
  g.totalCaught++;
  g.bestKg = Math.max(g.bestKg, h.kg);
  g.lastCatch = entry;
  g.caughtT = 0;
  g.phase = "caught";
  g.bobber = null;
  splash(g, 330, VIEW.waterY + 2, 30);
  sfx.splash();
  sfx.catchJingle(h.species.rarity);
  say(g, `${h.species.name} — ${h.kg.toFixed(2)} kg, worth ${h.coins} coins.`, 4);
}

function loseFish(g, why) {
  g.hooked = null;
  g.bobber = null;
  g.phase = "aim";
  g.shake = 0.5;
  sfx.snap();
  say(g, why, 3.4);
}

export function sellAll(g) {
  const value = unsoldValue(g);
  if (value <= 0) { say(g, "Nothing in the creel to sell yet.", 2); return; }
  for (const c of g.catches) c.sold = true;
  g.coins += value;
  sfx.coin();
  say(g, `Sold the creel for ${value} coins. The stallkeeper nods.`, 3);
}

export function buyBait(g, i) {
  const bait = BAITS[i];
  if (bait.price === 0) { g.bait = i; return; }
  if (g.coins < bait.price) { say(g, `Not enough coins for ${bait.name}.`, 2); return; }
  g.coins -= bait.price;
  g.baitStock[i] += 3;
  g.bait = i;
  sfx.buy();
  say(g, `Bought 3× ${bait.name}.`, 2.2);
}

export function buyRod(g) {
  const next = RODS[g.rod + 1];
  if (!next) { say(g, "You already carry the finest rod on the fen.", 2.2); return; }
  if (g.coins < next.price) { say(g, `${next.name} costs ${next.price} coins.`, 2.2); return; }
  g.coins -= next.price;
  g.rod++;
  sfx.buy();
  say(g, `${next.name} in hand — ${next.note}.`, 3);
}

export function ripple(g, x, y, scale = 1) {
  g.ripples.push({ x, y, r: 4 * scale, a: 0.55 });
}
export function splash(g, x, y, n) {
  for (let i = 0; i < n; i++) {
    g.splashes.push({
      x, y,
      vx: (g.rng() - 0.5) * 190,
      vy: -(60 + g.rng() * 190),
      life: 0.45 + g.rng() * 0.4,
    });
  }
}

// input: {holding, lean} — lean -1/0/1 from A/D or arrow keys.
export function step(g, dt, input) {
  g.t += dt;
  if (g.messageT > 0) g.messageT -= dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 1.4);
  g.birdT -= dt;
  if (g.birdT <= 0) { g.birdT = 4 + g.rng() * 7; if (g.phase !== "title") sfx.bird(); }

  // ambient water life
  for (const s of g.shadows) {
    s.x += s.vx * dt;
    s.wob += dt * 2.2;
    if (s.x < 350) { s.x = 350; s.vx = Math.abs(s.vx); }
    if (s.x > 1240) { s.x = 1240; s.vx = -Math.abs(s.vx); }
    // Curious shadows drift toward a waiting bobber — the tell before a bite.
    if (g.phase === "waiting" && g.bobber && Math.abs(s.x - g.bobber.x) < 260) {
      s.x += Math.sign(g.bobber.x - s.x) * 26 * dt;
      s.y += Math.sign(VIEW.waterY + 52 - s.y) * 18 * dt;
    }
  }
  for (const r of g.ripples) { r.r += dt * 46; r.a -= dt * 0.5; }
  g.ripples = g.ripples.filter((r) => r.a > 0);
  for (const p of g.splashes) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
  g.splashes = g.splashes.filter((p) => p.life > 0 && p.y < VIEW.waterY + 30);
  if (g.rng() < dt * 1.6) ripple(g, 380 + g.rng() * 860, VIEW.waterY + 14 + g.rng() * 220, 0.7);

  if (g.phase === "title" || g.phase === "dayend") return;

  g.dayLeft -= dt;
  if (g.dayLeft <= 0) {
    g.dayLeft = 0;
    g.phase = "dayend";
    g.shopOpen = false;
    sfx.dayEnd();
    return;
  }

  switch (g.phase) {
    case "charging": {
      g.power += g.powerDir * dt * 0.85;
      if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
      if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
      break;
    }
    case "flying": {
      const b = g.bobber;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 760 * dt;
      if (b.y >= VIEW.waterY + 6 && b.vy > 0) landBobber(g);
      break;
    }
    case "waiting": {
      g.waitT += dt;
      const b = g.bobber;
      b.y = VIEW.waterY + 6 + Math.sin(g.t * 2.1) * 2.2;
      // Nibbles telegraph the bite: dips get bolder, then the plunge.
      const frac = g.waitT / g.biteAt;
      if (frac > 0.55 && g.rng() < dt * (frac * 3.2)) {
        g.nibbles++;
        b.y += 5;
        ripple(g, b.x, VIEW.waterY + 8, 0.8);
        sfx.nibble();
      }
      if (g.waitT >= g.biteAt) {
        g.phase = "bite";
        g.biteWindow = 0.85;
        b.y = VIEW.waterY + 16;
        ripple(g, b.x, VIEW.waterY + 8, 1.6);
        splash(g, b.x, VIEW.waterY + 4, 8);
        sfx.bite();
      }
      break;
    }
    case "bite": {
      g.biteWindow -= dt;
      if (g.bobber) g.bobber.y = VIEW.waterY + 15 + Math.sin(g.t * 14) * 2;
      if (g.biteWindow <= 0) {
        g.phase = "waiting";
        g.waitT = 0;
        g.biteAt = 2.6 + g.rng() * 3.6;
        say(g, "It spat the bait. Wait — it may come back.", 2.4);
      }
      break;
    }
    case "fighting": {
      const h = g.hooked;
      const rod = rodOf(g);
      h.surgeT -= dt;
      if (h.surgeT <= 0 && h.surge <= 0 && h.telegraph <= 0) {
        h.telegraph = 0.55;              // fins flare, line sings — the tell
        h.runDir = g.rng() < 0.5 ? -1 : 1;
        sfx.surge();
      }
      if (h.telegraph > 0) {
        h.telegraph -= dt;
        if (h.telegraph <= 0) { h.surge = 0.9 + g.rng() * 0.7; }
      }
      const surging = h.surge > 0;
      if (surging) h.surge -= dt;
      if (h.surge <= 0 && h.telegraph <= 0 && h.surgeT <= 0) {
        h.surgeT = Math.max(0.9, 2.6 - h.species.fight * 0.7) + g.rng() * 1.2;
      }
      const leanMatch = input.lean === h.runDir;
      if (input.holding) {
        const gain = (surging ? 0.62 : 0.3) * h.species.fight / rod.line;
        h.tension += gain * dt * (leanMatch ? 0.55 : 1);
        h.dist -= dt * 0.16 * rod.power * (surging ? 0.35 : 1);
        if (g.rng() < dt * 22) sfx.reelTick();
      } else {
        h.tension -= dt * (surging ? 0.34 : 0.55);
        h.dist += dt * (surging ? 0.075 * h.species.fight : 0.012);
      }
      h.tension = Math.max(0, Math.min(1.15, h.tension));
      h.dist = Math.max(0, Math.min(1.12, h.dist));
      h.lean += ((input.lean || 0) - h.lean) * Math.min(1, dt * 7);
      const anchorX = 330;
      h.x = anchorX + h.dist * (g.bobber.x - anchorX) + Math.sin(g.t * (surging ? 9 : 4)) * (surging ? 26 : 12) * h.runDir;
      h.y = VIEW.waterY + 24 + Math.sin(g.t * 3.1) * 8 - (h.dist < 0.22 ? (0.22 - h.dist) * 160 : 0);
      if (g.rng() < dt * (surging ? 14 : 5)) splash(g, h.x, VIEW.waterY + 4, 3);
      if (h.tension >= 1) { loseFish(g, "SNAP! The line parted — ease off during a surge."); break; }
      if (h.dist >= 1.12) { loseFish(g, "It ran to the reeds and threw the hook."); break; }
      if (h.dist <= 0) landCatch(g);
      break;
    }
    case "caught": {
      g.caughtT += dt;
      if (g.caughtT > 3.6) { g.phase = "aim"; g.hooked = null; }
      break;
    }
  }
}
