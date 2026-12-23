// What the gallery shows, read from tree.json: the series in the page's
// order, their readable names, and each sketch with its page, its preview,
// its source and, when Sketchbook has the same sketch, its page there.
// Shared by the page (build-gallery.js) and llms.txt (build-llms.js), so the
// two always list the same thing in the same order.
//
// The order does not use tree.json's dates: a regeneration on a fresh
// checkout flattens them (docs/memory/gallery-and-deploy.md). FEATURED opens
// the page, each series with the four sketches that present it best; the
// others follow by name.

const REPOSITORY = "https://github.com/CostardRouge/generative-art-p5js";
const SKETCHBOOK = "https://p5.steeve.website";

const FEATURED = {
  flowers: ["flowers-v1-recursive", "flowers-v2-triple", "flowers-v0-turbine", "flowers-v3-petals-flapping"],
  worms: ["worms-v1-rainbow", "worms-v10-starry-eating", "worms-v5-radial", "worms-v9-starry-dancing"],
  neon: ["neon-v0-legacy", "neon-v1-graffiti", "neon-v2-polar", "neon-v3-can"],
  torsade: ["torsade-v5-flag", "torsade-v0", "torsade-v10-rabbit-hole", "torsade-v2-chain"],
  spirals: ["spiral-v9-donut", "spiral-v7-petals", "spiral-v8-sticks", "spiral-v6-tornado"],
  pulse: ["pulse-v9-curtain", "pulse-v3-asterix", "pulse-v7-scan", "pulse-v5-flower"],
};

// The strip under the title.
const HERO = [
  "worms/worms-v10-starry-eating",
  "torsade/torsade-v5-flag",
  "worms/worms-v5-radial",
  "torsade/torsade-v0",
  "pulse/pulse-v9-curtain",
];

const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" }).compare;

// A path of tree.json as a URL path: each segment encoded (one sketch's name
// holds "∞", two hold a space), never the slashes.
const encodePath = (path) => path.split("/").map(encodeURIComponent).join("/");

const sentence = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// A slug as words: "genuary2022" → "genuary 2022", "36days" → "36 days", "3d" kept.
function words(slug) {
  return slug
    .replace(/-/g, " ")
    .replace(/([a-z]{3,})(\d)/g, "$1 $2")
    .replace(/(\d)([a-z]{3,})/g, "$1 $2")
    .replace(/\b(3d|2d|fft|dna|hsb|rgb|midi|abc)\b/gi, (word) => word.toUpperCase())
    .replace(/\bberlin\b/g, "Berlin")
    .replace(/\s+/g, " ")
    .trim();
}

const seriesName = (slug) => sentence(words(slug));

// A sketch's name without what its series already says: the series' own name
// (or its singular: "spiral-v9-donut" in "spirals") and the version number.
// Nothing left is the version itself: "ribbons-v11" → "Ribbons v11".
function sketchName(series, slug) {
  const stems = [series, series.replace(/(es|s)$/, ""), `${series}es`, `${series}s`];
  const stem = stems.sort((a, b) => b.length - a.length).find((s) => slug === s || slug.startsWith(`${s}-`));
  const rest = stem ? slug.slice(stem.length).replace(/^-/, "") : slug;
  const [, version, tail] = rest.match(/^(v?\d+[a-z]?)?(?:-|$)?(.*)$/);
  if (/^v\d/.test(rest)) return tail ? sentence(words(tail)) : `${seriesName(series)} ${version}`;
  if (/^\d+-[a-z]/.test(rest)) return sentence(words(rest.replace(/^\d+-/, "")));
  return sentence(words(rest || slug));
}

// Two sketches of a series left with the same name take their version back,
// and their whole folder name if that does not tell them apart.
function namedSketches(series, slugs) {
  const alone = (name, list) => list.indexOf(name) === list.lastIndexOf(name);
  return slugs
    .map((slug) => sketchName(series, slug))
    .map((name, i, list) => {
      const version = slugs[i].match(/(?:^|-)(v\d+[a-z]?)(?:-|$)/)?.[1];
      return alone(name, list) || !version || name.endsWith(version) ? name : `${name} ${version}`;
    })
    .map((name, i, list) => (alone(name, list) ? name : sentence(words(slugs[i]))));
}

/**
 * @param tree       tree.json
 * @param sketchbook gallery/sketchbook.json's `sketches`: path here → path there
 */
function gallery(tree, sketchbook = {}) {
  const rank = Object.keys(FEATURED);
  const position = (slug) => (rank.includes(slug) ? rank.indexOf(slug) : rank.length);
  return Object.values(tree)
    .filter((group) => group?.sketches && Object.keys(group.sketches).length)
    .sort((a, b) => position(a.meta.name) - position(b.meta.name) || natural(a.meta.name, b.meta.name))
    .map((group) => {
      const slug = group.meta.name;
      const lead = FEATURED[slug] ?? [];
      const place = (name) => (lead.includes(name) ? lead.indexOf(name) : lead.length);
      const sketches = Object.values(group.sketches).sort(
        (a, b) => place(a.meta.name) - place(b.meta.name) || natural(a.meta.name, b.meta.name),
      );
      const names = namedSketches(slug, sketches.map(({ meta }) => meta.name));
      return {
        slug,
        name: seriesName(slug),
        featured: slug in FEATURED,
        sketches: sketches.map(({ meta, path }, i) => ({
          slug: meta.name,
          name: names[i],
          path,
          href: `/${encodePath(path)}/`,
          image: `/${encodePath(path)}/screenshot.jpeg`,
          code: `${REPOSITORY}/blob/main/${encodePath(path)}/index.js`,
          sketchbook: sketchbook[path] ? `${SKETCHBOOK}${sketchbook[path]}` : null,
        })),
      };
    });
}

module.exports = { gallery, namedSketches, seriesName, sketchName, encodePath, FEATURED, HERO, REPOSITORY, SKETCHBOOK };
