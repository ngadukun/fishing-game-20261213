// First Light at Mirrorfen — hand-in program (Node 22, standard library
// only). The game is the static site under game/ (offline, no build step);
// this program copies game/ and screenshots/ beside this file into the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere)
// and writes dossier.json with the vendored make.fun library, so the
// judge's summary is byte-for-byte the one the gate rebuilds.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// Fail loudly here, where the maker can read it, rather than in the grader:
// the cover screenshot and the game's entry page must exist before hand-in.
for (const required of [join(here, "game", "index.html"), join(here, "screenshots")]) {
  if (!existsSync(required)) {
    console.error(`missing ${required} — nothing handed in`);
    process.exit(1);
  }
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("Mirrorfen handed in: game/, screenshots/ and dossier.json written.");
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
