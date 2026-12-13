// Deterministic screenshot scenes (?shot=cover|bite|fight|shop). Each one
// stages the real game state — same simulation, same renderer — at the
// moment that best shows a required beat: the leaping catch with the day
// book open, the bite plunge, the tension fight, and the stall.

import { SPECIES, VIEW } from "./config.js";
import { startDay, splash } from "./world.js";

const byId = (id) => SPECIES.find((s) => s.id === id);

function seedLog(g) {
  g.catches = [
    { species: byId("perch"), kg: 0.84, coins: 11, sold: true },
    { species: byId("dace"), kg: 1.12, coins: 19, sold: true },
    { species: byId("pike"), kg: 3.26, coins: 41, sold: false },
    { species: byId("trout"), kg: 2.41, coins: 84, sold: false },
  ];
  g.totalCaught = 4;
  g.bestKg = 3.26;
  g.coins = 96;
}

export function stageShot(g, name) {
  startDay(g);
  g.dayLeft = 132;
  seedLog(g);
  if (name === "cover") {
    // Just landed a Dawn Trout: fish up on the line, card + day book open.
    g.phase = "caught";
    g.caughtT = 1.2;
    g.spot = 2;
    g.lastCatch = g.catches[g.catches.length - 1];
    g.shopOpen = true;
    g.message = "Dawn Trout — 2.41 kg, worth 84 coins.";
    g.messageT = 9;
    splash(g, 452, VIEW.waterY + 2, 22);
  } else if (name === "bite") {
    g.phase = "bite";
    g.spot = 1;
    g.bait = 1;
    g.bobber = { x: 824, y: VIEW.waterY + 15, vx: 0, vy: 0, landed: true };
    g.biteWindow = 0.7;
    g.message = "Nibble… nibble… NOW!";
    g.messageT = 9;
    splash(g, 824, VIEW.waterY + 4, 12);
  } else if (name === "fight") {
    g.phase = "fighting";
    g.spot = 2;
    g.bait = 2;
    g.rod = 1;
    g.bobber = { x: 1030, y: VIEW.waterY + 8, vx: 0, vy: 0, landed: true };
    g.hooked = {
      species: byId("king"), kg: 9.4, coins: 268,
      dist: 0.46, tension: 0.68, surge: 0, surgeT: 9, telegraph: 0.4,
      runDir: 1, lean: 0.4, x: 806, y: VIEW.waterY + 18, jumpT: 0,
    };
    g.message = "Something enormous has the Glow Grub…";
    g.messageT = 9;
    splash(g, 806, VIEW.waterY + 4, 26);
  } else if (name === "shop") {
    g.phase = "aim";
    g.spot = 0;
    g.shopOpen = true;
    g.catches.push({ species: byId("catfish"), kg: 5.87, coins: 71, sold: false });
    g.totalCaught = 5;
    g.message = "Sell the creel, restock, upgrade the rod.";
    g.messageT = 9;
  }
  return g;
}
