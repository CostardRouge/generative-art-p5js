// The gallery: its page, drawn as static HTML from tree.json, and the
// sketches copied beside it, into dist/ — what GitHub Pages publishes.
//
//   node scripts/build-gallery.js      (npm run gallery:build)
//
// The page lists every sketch in its HTML, so a search engine reads the whole
// gallery without running a script; gallery/gallery.js only filters what is
// there. Its look is gallery/gallery.css, its links to Sketchbook
// gallery/sketchbook.json (sync-sketchbook.js). The page took over from the
// external sketch-gallery package on 2026-12-23.
//
// The sketches' folders are copied as they are, symlinks kept relative: their
// index.html points at the one template. site/ (copy-site.js), the tracker,
// the icons and llms.txt come after, each by its own script. dist/ is emptied
// first. The paths are absolute: the site lives at a domain's root.

const { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { join, resolve } = require("node:path");
const { gallery, HERO, REPOSITORY, SKETCHBOOK } = require("./gallery-data.js");

const ROOT = resolve(__dirname, "..");
const DIST = join(ROOT, "dist");
const SITE = "https://art.steeve.website";
const SOURCES = ["assets", "libraries", "utils", "sketches"];
const PREVIEWS = ["smoke", "lava", "ice", "sand"];

const escapeHtml = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const e = escapeHtml;

// A JSON-LD block may hold no "</script>": every "<" is written escaped.
const jsonLd = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

function tile(series, sketch) {
  const studio = sketch.sketchbook
    ? `<a class="link dot" href="${e(sketch.sketchbook)}">Remix it<span class="said">: ${e(sketch.name)}, in Sketchbook</span></a>`
    : "";
  return `<li data-name="${e(sketch.slug)}"${sketch.sketchbook ? " data-sketchbook" : ""}>
<a class="tile" href="${e(sketch.href)}"><img src="${e(sketch.image)}" alt="${e(`${series.name}, ${sketch.name}`)}" width="512" height="512" loading="lazy" decoding="async"><span aria-hidden="true">${e(sketch.name)}</span></a>
<div class="links">${studio}<a class="link" href="${e(sketch.code)}">Code<span class="said"> of ${e(sketch.name)}</span></a></div>
</li>`;
}

function section(series) {
  const count = series.sketches.length;
  const all =
    count > 4
      ? `<button type="button" aria-expanded="false">All ${count}<span class="said"> ${e(series.name)} sketches</span></button>`
      : "";
  return `<section class="series" id="${e(series.slug)}">
<div class="series-head"><h2>${e(series.name)}</h2>${all}</div>
<ul class="tiles">
${series.sketches.map((sketch) => tile(series, sketch)).join("\n")}
</ul>
</section>`;
}

function renderPage({ tree, sketchbook, version }) {
  const all = gallery(tree, sketchbook.sketches);
  const sketches = all.flatMap((series) => series.sketches);
  const total = sketches.length;
  const shared = sketches.filter((sketch) => sketch.sketchbook).length;
  const featured = all.filter((series) => series.featured);
  const others = all.filter((series) => !series.featured);
  const more = `${others.length} more series`;
  const byPath = new Map(sketches.map((sketch) => [sketch.path, sketch]));
  const hero = HERO.map((path) => byPath.get(`sketches/${path}`)).filter(Boolean);
  const title = `Generative art: ${total} p5.js sketches by Steeve Pommier`;
  const description = `${total} open-source generative art sketches in ${all.length} series. Creative coding in p5.js: watch every piece run live, read its code, remix it in Sketchbook.`;
  const v = e(version);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Generative art, by Steeve Pommier">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${SITE}/">
<meta property="og:image" content="${SITE}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@BlousonRouge">
<script type="application/ld+json">${jsonLd({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `${SITE}/`,
    inLanguage: "en",
    keywords: "generative art, creative coding, p5.js, sketches, open source",
    license: `${REPOSITORY}/blob/main/LICENSE`,
    author: {
      "@type": "Person",
      name: "Steeve Pommier",
      url: "https://steevepommier.com/",
      sameAs: ["https://github.com/CostardRouge", "https://www.instagram.com/costardrouge.jpg/"],
    },
  })}</script>
<link rel="preload" href="/gallery/fonts/lexend-deca-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/gallery/gallery.css?v=${v}">
<script>
// Before the first paint, so neither the banner nor the folded series flash.
document.documentElement.classList.add("js");
try { if (localStorage.getItem("sketchbook-banner")) document.documentElement.classList.add("banner-off"); } catch {}
</script>
<script type="module" src="/gallery/gallery.js?v=${v}"></script>
</head>
<body>
<aside class="banner" aria-label="Sketchbook announcement">
<div class="announcement">
<p>This gallery is an archive. New sketches live in <strong>Sketchbook</strong>, where you can tune and export them.</p>
<a class="open dot" href="${SKETCHBOOK}/">Open Sketchbook</a>
</div>
<button type="button" aria-label="Dismiss"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l12 12M15 3L3 15"/></svg></button>
</aside>

<header class="masthead">
<h1>Generative art</h1>
<p>${total} creative coding sketches in ${all.length} series, written in p5.js by <a href="https://steevepommier.com/" rel="author">Steeve Pommier</a>. Open source: every piece runs live in your browser, next to its code.</p>
</header>

<section class="hero" aria-label="Highlights">
${hero.map((sketch) => `<a href="${e(sketch.href)}"><img src="${e(sketch.image)}" alt="${e(sketch.name)}" width="512" height="512"></a>`).join("\n")}
</section>

<div class="tools" role="search">
<div>
<label class="search"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="8" r="5.5"/><path d="M12.5 12.5L16 16"/></svg><input id="search" type="search" aria-label="Search the sketches" placeholder="Search ${total} sketches"></label>
<button class="toggle dot" id="in-sketchbook" type="button" aria-pressed="false">Also in Sketchbook, ${shared}</button>
</div>
<div class="chips" role="group" aria-label="Series">
<button type="button" value="" aria-pressed="true">All series</button>
${featured.map((series) => `<button type="button" value="${e(series.slug)}" aria-pressed="false">${e(series.name)}</button>`).join("\n")}
${others.length ? `<a href="#more-series">${more}</a>` : ""}
</div>
<p class="said" id="status" role="status"></p>
</div>

<main>
<p class="none" hidden>No sketch matches. <button type="button">Show them all</button></p>
${featured.map(section).join("\n")}
<section class="index" id="more-series">
<h2>${more}</h2>
<ul>
${others.map((series) => `<li><a href="#${e(series.slug)}">${e(series.name)} <span>${series.sketches.length}</span></a></li>`).join("\n")}
</ul>
</section>
${others.map(section).join("\n")}
</main>

<section class="sketchbook" aria-label="Sketchbook">
<div class="pitch">
<h2>The sketches keep growing in Sketchbook</h2>
<p>${sketchbook.total} generative art sketches you can change with sliders, colours, sound or a camera, then export as images or video. Free, open source, in the browser.</p>
<a class="open dot" href="${SKETCHBOOK}/">Open Sketchbook</a>
</div>
<div class="previews">
${PREVIEWS.map((name) => `<img src="/gallery/sketchbook/${name}.webp" alt="" width="720" height="900" loading="lazy" decoding="async">`).join("\n")}
</div>
</section>

<footer data-version="${v}">
<nav class="row" aria-label="Elsewhere"><a class="link" href="https://www.instagram.com/costardrouge.jpg/">Instagram</a><a class="link" href="https://www.twitter.com/BlousonRouge">Twitter</a><a class="link" href="${REPOSITORY}">GitHub</a></nav>
<div class="row"><a class="link" href="/legal/">Legal notice</a><a class="link" href="${REPOSITORY}/releases">v${v}</a></div>
</footer>
</body>
</html>
`;
}

function main() {
  const { version } = require("../package.json");
  const page = renderPage({
    tree: JSON.parse(readFileSync(join(ROOT, "tree.json"), "utf8")),
    sketchbook: JSON.parse(readFileSync(join(ROOT, "gallery/sketchbook.json"), "utf8")),
    version,
  });
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST);
  // verbatimSymlinks: without it Node rewrites each link as an absolute path
  // into this checkout, and every sketch page is broken once published.
  for (const source of SOURCES) cpSync(join(ROOT, source), join(DIST, source), { recursive: true, verbatimSymlinks: true });
  cpSync(join(ROOT, "gallery"), join(DIST, "gallery"), { recursive: true });
  writeFileSync(join(DIST, "index.html"), page);
  console.log(`build-gallery: v${version}, ${page.length} characters of page, the sketches copied into ${DIST}.`);
}

if (require.main === module) main();

module.exports = { renderPage, escapeHtml };
