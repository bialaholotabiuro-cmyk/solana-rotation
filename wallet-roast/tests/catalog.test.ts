import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { missingRecipeIds } from "../src/lib/art/compose";
import { renderAllArtSvgs, renderRoastArtSvg, SCENES, TITLES } from "../src/lib/art/render";
import { SIGNATURE_IDS } from "../src/lib/art/signatures";

const REQUIRED = [
  "Are You Winning, Son?",
  "Why Are You Gay?",
  "This Is Fine",
  "He Bought? Dump It",
  "First Time?",
  "Clown Makeup Complete",
  "Hide the Pain Holder",
  "Sir, This Is a Wendy's",
  "Galaxy Brain Exit",
  "Task Failed Successfully",
  "I Am Never Financially Recovering",
  "Wojak at 3 AM",
  "Stonks (Not)",
  "Shut Up and Take My SOL",
  "One Does Not Simply Take Profit",
  "Exit Liquidity",
  "3-Minute Paper Hands",
  "Buy High, Sell Cry",
  "Millisecond Sniper",
  "Zero Trades, Zero Losses",
  "0.001 SOL Dreamer",
  "Touch Grass Champion",
];

test("catalog has exactly 200 unique titles, ids, and visual keys", () => {
  assert.equal(TITLES.length, 200);
  assert.equal(SCENES.length, 200);
  assert.equal(new Set(TITLES.map((title) => title.id)).size, 200);
  assert.equal(new Set(TITLES.map((title) => title.title)).size, 200);
  assert.equal(new Set(SCENES.map((scene) => scene.visualKey)).size, 200);
  assert.equal(new Set(SCENES.map((scene) => scene.titleId)).size, 200);
});

test("required meme and archetype titles are present", () => {
  const names = new Set(TITLES.map((title) => title.title));
  for (const title of REQUIRED) {
    assert.equal(names.has(title), true, `missing ${title}`);
  }
});

test("flagship titles render recognizable meme scenes", () => {
  assert.ok(SIGNATURE_IDS.length >= 30);
  assert.match(renderRoastArtSvg("are-you-winning-son"), /Are ya winning, son\?/);
  assert.match(renderRoastArtSvg("this-is-fine"), /THIS IS FINE/);
  assert.match(renderRoastArtSvg("he-bought-dump-it"), /DUMP IT/);
  assert.match(renderRoastArtSvg("why-are-you-gay"), /WHY\?/);
  assert.match(renderRoastArtSvg("sir-this-is-a-wendys"), /Wendy/);
  assert.match(renderRoastArtSvg("inside-info-suspect"), /SEC\?/);
  assert.match(renderRoastArtSvg("mev-sandwich-filling"), /MEV BOT/);
  assert.match(renderRoastArtSvg("toilet-trader"), /TOILET TRADER/);
  assert.match(renderRoastArtSvg("knife-catcher"), /KNIFE CATCHER/);
  assert.match(renderRoastArtSvg("distracted-boyfriend-chart"), /DISTRACTED BY THE CHART/);
});

test("every non-signature title has a bespoke comic recipe", () => {
  assert.deepEqual(missingRecipeIds(TITLES.map((title) => title.id)), []);
});

test("every title has a matching hyperrealistic webp artwork", () => {
  const artDir = join(process.cwd(), "public/roast-art");
  const files = readdirSync(artDir).filter((name) => name.endsWith(".webp"));
  assert.equal(files.length, 200);
  for (const title of TITLES) {
    const file = join(artDir, `${title.id}.webp`);
    assert.equal(existsSync(file), true, `missing artwork for ${title.id}`);
    assert.ok(statSync(file).size > 10_000, `artwork too small for ${title.id}`);
  }
});

test("every title has a distinct SVG composition", () => {
  const svgs = renderAllArtSvgs();
  assert.equal(svgs.length, 200);
  const hashes = svgs.map((svg) => createHash("sha256").update(svg).digest("hex"));
  assert.equal(new Set(hashes).size, 200);
  for (const svg of svgs) {
    assert.match(svg, /<svg /);
    assert.ok(svg.length > 1800, "illustration should be a rich comic scene, not a stub");
    assert.doesNotMatch(svg, /<ellipse cx="110" cy="108" rx="52" ry="58"/);
  }
});
