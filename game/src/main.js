// First Light at Mirrorfen — entry point. Wires keyboard + mouse to the
// simulation in world.js, paints with render.js, and keeps a fixed logical
// 1280×720 stage scaled to the window. Fully offline, no assets.

import { VIEW } from "./config.js";
import {
  newGame, startDay, chooseSpot, cycleBait, beginCharge, releaseCast,
  reelInEmpty, strike, sellAll, buyBait, buyRod, step,
} from "./world.js";
import { draw } from "./render.js";
import { ensureAudio, toggleMute } from "./audio.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const status = document.getElementById("status");
const ctx = canvas.getContext("2d");

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") ?? 7) || 7;
const game = newGame(seed);
const shot = params.get("shot");
if (shot) stageShot(game, shot);

const input = { holding: false, lean: 0 };
const keys = new Set();
let mouseDown = false;

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener("resize", resize);
resize();

function announce() {
  if (status && game.message) status.textContent = game.message;
}

function pressAction() {
  ensureAudio();
  if (game.phase === "title") { startDay(game); announce(); return; }
  if (game.phase === "dayend") { game.day++; startDay(game); announce(); return; }
  if (game.shopOpen) return;
  if (game.phase === "aim") beginCharge(game);
  else if (game.phase === "bite") strike(game);
  else if (game.phase === "caught") { game.phase = "aim"; game.hooked = null; }
  announce();
}

function releaseAction() {
  if (game.phase === "charging") { releaseCast(game); announce(); }
}

window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  keys.add(k);
  ensureAudio();
  if (k === " " || k === "enter") {
    e.preventDefault();
    if (k === "enter" && game.phase !== "title" && game.phase !== "dayend") return;
    input.holding = true;
    pressAction();
  } else if (k === "1" || k === "2" || k === "3") {
    chooseSpot(game, Number(k) - 1);
  } else if (k === "q") {
    cycleBait(game);
  } else if (k === "r") {
    reelInEmpty(game);
  } else if (k === "b" || k === "l" || k === "tab") {
    e.preventDefault();
    if (game.phase !== "title" && game.phase !== "dayend") game.shopOpen = !game.shopOpen;
  } else if (k === "s" && game.shopOpen) {
    sellAll(game);
  } else if (k === "c" && game.shopOpen) {
    buyBait(game, 1);
  } else if (k === "g" && game.shopOpen) {
    buyBait(game, 2);
  } else if (k === "u" && game.shopOpen) {
    buyRod(game);
  } else if (k === "m") {
    game.message = toggleMute() ? "Sound off." : "Sound on.";
    game.messageT = 1.6;
  }
  announce();
});

window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  keys.delete(k);
  if (k === " ") {
    input.holding = mouseDown;
    if (!mouseDown) releaseAction();
  }
});

function toStage(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.w, rect.height / VIEW.h);
  const ox = (rect.width - VIEW.w * scale) / 2;
  const oy = (rect.height - VIEW.h * scale) / 2;
  return {
    x: (e.clientX - rect.left - ox) / scale,
    y: (e.clientY - rect.top - oy) / scale,
  };
}

canvas.addEventListener("pointerdown", (e) => {
  mouseDown = true;
  input.holding = true;
  const p = toStage(e);
  game.aimX = Math.max(380, Math.min(1220, p.x));
  pressAction();
});
window.addEventListener("pointerup", () => {
  mouseDown = false;
  input.holding = keys.has(" ");
  if (!keys.has(" ")) releaseAction();
});
canvas.addEventListener("pointermove", (e) => {
  const p = toStage(e);
  if (game.phase === "aim" || game.phase === "charging") {
    game.aimX = Math.max(380, Math.min(1220, p.x));
  }
});

// Main loop: fixed-step simulation (120 Hz substeps, so the tension fight
// feels the same on any refresh rate), letterboxed 1280×720 painting.
let last = performance.now();
let accumulator = 0;
const STEP = 1 / 120;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  input.lean = (keys.has("d") || keys.has("arrowright") ? 1 : 0)
    - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  if (shot) dt = 0; // staged screenshot scenes hold still
  accumulator += dt;
  while (accumulator >= STEP) {
    step(game, STEP, input);
    accumulator -= STEP;
  }
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#101c28";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - VIEW.w * scale) / 2, (canvas.height - VIEW.h * scale) / 2);
  draw(ctx, game);
}
requestAnimationFrame(frame);

// A tiny handle for curious players (and screenshot tooling) in devtools.
window.mirrorfen = { game, startDay };
