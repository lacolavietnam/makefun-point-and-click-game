// The Last Tide entry program (Node 22, standard library only).
// Copies the static game and its screenshots to /output, then writes the
// judge dossier with the vendored make.fun game library. For local checks,
// MAKEFUN_OUTPUT_DIR can point at a scratch directory instead of /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const gameSource = join(repoRoot, "game");
const screenshotSource = join(repoRoot, "screenshots");

if (!existsSync(join(gameSource, "index.html"))) {
  throw new Error("game/index.html is missing");
}
if (!existsSync(screenshotSource)) {
  throw new Error("screenshots/ is missing");
}

mkdirSync(outputRoot, { recursive: true });
cpSync(gameSource, join(outputRoot, "game"), { recursive: true });
cpSync(screenshotSource, join(outputRoot, "screenshots"), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

writeFileSync(join(outputRoot, "dossier.json"), buildDossier(outputRoot, caps));
console.log(`The Last Tide: game, screenshots and dossier.json written to ${outputRoot}.`);
