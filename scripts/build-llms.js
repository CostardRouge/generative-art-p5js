// The gallery's llms.txt (COMMON-PROJECT-SPEC C17, https://llmstxt.org):
// generated after the build from tree.json through gallery-data.js — the same
// list the gallery's page draws its series and tiles from — so it lists
// exactly what the gallery shows, and written to the root of the built folder. Nothing links to it;
// crawlers look for /llms.txt by themselves.
//
//   node scripts/build-llms.js <dist folder>
//
//   SITE_URL  the site's origin (default https://art.steeve.website); the
//             gallery is built with base `/`, so it lives at a domain's root
//
// Series and sketches come in the page's own order and under its names, each
// sketch with its live page, its source file and, when Sketchbook has it, its
// page there, as the gallery's tiles link them.

const { readFileSync, writeFileSync } = require("node:fs");
const { join, resolve } = require("node:path");

const { gallery, REPOSITORY, SKETCHBOOK } = require("./gallery-data.js");

const DEFAULT_ORIGIN = "https://art.steeve.website";

function origin(env) {
  try {
    const url = new URL((env.SITE_URL || "").trim() || DEFAULT_ORIGIN);
    if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
  } catch {
    // an unusable address keeps the default origin
  }
  return DEFAULT_ORIGIN;
}

function llmsTxt(tree, site = DEFAULT_ORIGIN, sketchbook = {}) {
  const list = gallery(tree, sketchbook);
  const count = list.reduce((sum, series) => sum + series.sketches.length, 0);
  const lines = [
    "# Generative art — p5.js sketches by Steeve Pommier",
    "",
    "> Steeve Pommier's (CostardRouge) generative art and creative coding sketches, written with p5.js between 2021 and 2025, published as a gallery where each sketch runs live in the browser.",
    "",
    `The gallery is an archive of ${count} sketches in ${list.length} series. Each sketch page runs its code full screen in the browser — some react to sound, a camera or a MIDI instrument — and its source code is on GitHub under the MIT licence. New sketches live in Sketchbook (${SKETCHBOOK}/), where they can be tuned and exported.`,
    "",
    "## The site",
    "",
    `- [Gallery](${site}/): every series and sketch, a tile per sketch`,
    `- [Sketchbook](${SKETCHBOOK}/): the author's current studio, maintained, with some of these sketches made adjustable`,
    `- [Source code](${REPOSITORY}): the sketches, their runtime in utils/ and the gallery's build`,
    `- [Legal notice](${site}/legal/): publisher, host, what is measured and kept`,
  ];
  for (const series of list) {
    const { length } = series.sketches;
    lines.push("", `## ${series.name} (${length} ${length === 1 ? "sketch" : "sketches"})`, "");
    for (const sketch of series.sketches) {
      const studio = sketch.sketchbook ? `; adjustable in Sketchbook: ${sketch.sketchbook}` : "";
      lines.push(`- [${sketch.name}](${site}${sketch.href}): the sketch running live; source: ${sketch.code}${studio}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

function main() {
  const dir = process.argv[2];
  if (!dir) {
    console.error("usage: node scripts/build-llms.js <dist folder>");
    process.exit(1);
  }
  const tree = JSON.parse(readFileSync(resolve(__dirname, "../tree.json"), "utf8"));
  const { sketches } = JSON.parse(readFileSync(resolve(__dirname, "../gallery/sketchbook.json"), "utf8"));
  const text = llmsTxt(tree, origin(process.env), sketches);
  writeFileSync(join(dir, "llms.txt"), text);
  console.log(`build-llms: ${join(dir, "llms.txt")} written, ${text.split("\n").length} lines.`);
}

if (require.main === module) main();

module.exports = { llmsTxt, origin, DEFAULT_ORIGIN };
