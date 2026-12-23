// Which sketches of the gallery also live in Sketchbook (p5.steeve.website),
// written to gallery/sketchbook.json: the page links those tiles to the
// studio ("Remix it"). Read from Sketchbook's public sitemap, matched by the
// sketch's folder name, which its migration there kept.
//
//   node scripts/sync-sketchbook.js      (npm run sketchbook:sync)
//
// Run by hand and committed, never by the build: a build must not depend on
// another site being up, nor change without a commit.

const { writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { SKETCHBOOK } = require("./gallery-data.js");

const OUTPUT = resolve(__dirname, "../gallery/sketchbook.json");

// The pathnames of the sketch pages a sitemap lists; the engine listings
// (/sketches/p5) are not sketches.
function sketchPaths(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, loc]) => new URL(loc).pathname)
    .filter((path) => /^\/sketches\/[^/]+\/.+/.test(path));
}

function match(tree, paths) {
  const there = new Map(paths.filter((path) => path.startsWith("/sketches/p5/")).map((path) => [path.split("/").pop(), path]));
  const sketches = {};
  for (const group of Object.values(tree)) {
    for (const { meta, path } of Object.values(group.sketches)) {
      const page = there.get(encodeURIComponent(meta.name));
      if (page) sketches[path] = page;
    }
  }
  return { total: paths.length, sketches };
}

async function main() {
  const response = await fetch(`${SKETCHBOOK}/sitemap.xml`);
  if (!response.ok) throw new Error(`${response.url} answered ${response.status}`);
  const result = match(require("../tree.json"), sketchPaths(await response.text()));
  const count = Object.keys(result.sketches).length;
  if (!count) throw new Error("no sketch in common: the sitemap's shape has changed, nothing written.");
  writeFileSync(OUTPUT, `${JSON.stringify(result, null, 2)}\n`);
  console.log(`sync-sketchbook: ${count} sketches in common, ${result.total} in Sketchbook.`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`sync-sketchbook: ${error.message}`);
    process.exit(1);
  });
}

module.exports = { sketchPaths, match };
