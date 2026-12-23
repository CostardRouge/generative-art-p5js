// The gallery's page (scripts/build-gallery.js), its order and names
// (scripts/gallery-data.js) and its links to Sketchbook
// (scripts/sync-sketchbook.js, gallery/sketchbook.json).

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const { join, resolve } = require("node:path");
const { gallery, namedSketches, sketchName, seriesName, encodePath, FEATURED, HERO } = require("../scripts/gallery-data.js");
const { renderPage } = require("../scripts/build-gallery.js");
const { sketchPaths, match } = require("../scripts/sync-sketchbook.js");

const ROOT = resolve(__dirname, "..");
const tree = require("../tree.json");
const sketchbook = require("../gallery/sketchbook.json");
const all = gallery(tree, sketchbook.sketches);
const sketches = all.flatMap((series) => series.sketches);
const html = renderPage({ tree, sketchbook, version: '1.0.0"<' });

test("names drop what the series says, and keep the version when nothing is left", () => {
  assert.equal(sketchName("flowers", "flowers-v3-petals-flapping"), "Petals flapping");
  assert.equal(sketchName("spirals", "spiral-v9-donut"), "Donut");
  assert.equal(sketchName("glowing-fish", "glowing-fishes-v0"), "Glowing fish v0");
  assert.equal(sketchName("ribbons", "ribbons-v11"), "Ribbons v11");
  assert.equal(sketchName("demo-festival-2022", "1-guided-pasta"), "Guided pasta");
  assert.equal(sketchName("36days-of-type-2023", "36days-of-type-2023-∞"), "∞");
  assert.equal(seriesName("genuary2022"), "Genuary 2022");
  assert.equal(seriesName("3d-grid-field"), "3D grid field");
});

test("sketches left with the same name take their version, then their folder's name", () => {
  assert.deepEqual(namedSketches("a", ["a-v1-x", "a-v2-x", "a-v3-y"]), ["X v1", "X v2", "Y"]);
  assert.deepEqual(namedSketches("a", ["a-x", "x"]), ["A x", "X"]);
});

test("no two sketches of a series share a name, and none is empty", () => {
  for (const series of all) {
    const names = series.sketches.map((sketch) => sketch.name);
    assert.ok(names.every(Boolean), series.slug);
    assert.equal(new Set(names).size, names.length, `${series.slug}: ${names.join(", ")}`);
  }
});

test("the featured series open the page, the others follow by name, whatever the dates", () => {
  assert.deepEqual(all.slice(0, 6).map((series) => series.slug), Object.keys(FEATURED));
  for (const [slug, lead] of Object.entries(FEATURED)) {
    const series = all.find((s) => s.slug === slug);
    assert.deepEqual(series.sketches.slice(0, 4).map((sketch) => sketch.slug), lead);
  }
  const noise = all.find((series) => series.slug === "noise-grid").sketches.map((sketch) => sketch.slug);
  assert.ok(noise.indexOf("noise-grid-v2-basic-with-easing") < noise.indexOf("noise-grid-v10-variable-stick"));
  for (const path of HERO) assert.ok(sketches.some((sketch) => sketch.path === `sketches/${path}`), path);
});

test("every sketch of tree.json is in the page's HTML, with its preview and its source", () => {
  const paths = Object.values(tree).flatMap((group) => Object.values(group.sketches).map((sketch) => sketch.path));
  assert.equal(sketches.length, paths.length);
  for (const path of paths) {
    assert.ok(html.includes(`<a class="tile" href="/${encodePath(path)}/">`), path);
    assert.ok(html.includes(`/blob/main/${encodePath(path)}/index.js"`), path);
    assert.ok(existsSync(join(ROOT, path, "screenshot.jpeg")), `${path}: no preview`);
  }
});

test("the head says what the page is, and the version is escaped", () => {
  assert.match(html, /<title>Generative art: \d+ p5\.js sketches by Steeve Pommier<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]*generative art[^"]*Creative coding[^"]*">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/art\.steeve\.website\/">/);
  assert.match(html, /<h1>Generative art<\/h1>/);
  assert.match(html, /<header.*<a href="https:\/\/steevepommier\.com\/"[^>]*>Steeve Pommier<\/a>.*<\/header>/s);
  assert.match(html, /<footer data-version="1\.0\.0&quot;&lt;">/);
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(data["@type"], "CollectionPage");
  assert.ok(JSON.stringify(data).includes('"url":"https://steevepommier.com/"'));
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "ids are unique");
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
});

test("only the sketches Sketchbook has are linked there", () => {
  const known = new Set(sketches.map((sketch) => sketch.path));
  const pairs = Object.entries(sketchbook.sketches);
  for (const [path, page] of pairs) {
    assert.ok(known.has(path), `${path} left tree.json: run npm run sketchbook:sync`);
    assert.match(page, /^\/sketches\/p5\/\S+$/);
    assert.equal(page.split("/").pop(), encodeURIComponent(path.split("/").pop()));
  }
  assert.equal(html.split("Remix it").length - 1, pairs.length);
  assert.ok(html.includes(`Also in Sketchbook, ${pairs.length}<`));
});

test("the sync reads a sitemap: sketches only, matched by name", () => {
  const loc = (path) => `<url><loc>https://p5.steeve.website${path}</loc></url>`;
  const paths = sketchPaths(
    ["/", "/sketches", "/sketches/p5", "/sketches/p5/neon/neon-v3-can", "/sketches/gsap/neon-v4-dots"].map(loc).join(""),
  );
  assert.deepEqual(paths, ["/sketches/p5/neon/neon-v3-can", "/sketches/gsap/neon-v4-dots"]);
  assert.deepEqual(match(tree, paths), {
    total: 2,
    sketches: { "sketches/neon/neon-v3-can": "/sketches/p5/neon/neon-v3-can" },
  });
});
