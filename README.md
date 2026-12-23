# generative-art-p5js

About 450 generative art and creative coding sketches written in p5.js before the
studio, browsable at https://art.steeve.website/. New sketches live in
[Sketchbook](https://p5.steeve.website/) (`p5-templates`).

Every sketch is a folder under `sketches/<group>/<name>/` with an `index.js`
and an `index.html` that is a symlink to the one template,
`assets/html/index.html`. `npm run build:tree` lists them into `tree.json`;
`.github/workflows/deploy-github-pages.yaml` builds the gallery into `dist/`
on every push to `main` and publishes it to GitHub Pages.

## The gallery's page

`npm run gallery:build` (`scripts/build-gallery.js`) writes the page as static
HTML from `tree.json`, every sketch in it, and copies the sketches beside it.
`gallery/` holds its stylesheet, its script (search, filters, *All N*, the
announcement's dismissal), its typeface (Lexend Deca, OFL) and Sketchbook's
four previews. `scripts/gallery-data.js` decides the order — the `FEATURED`
series first, each with its four chosen sketches, then the others by name; not
`tree.json`'s dates — the image strip (`HERO`) and the readable names.

`gallery/sketchbook.json` lists the sketches Sketchbook also has, which the
page links to it (*Remix it*), and how many Sketchbook holds. It is read from
Sketchbook's sitemap by hand, then committed:

    npm run sketchbook:sync

## Site files and icons

`site/` holds what the gallery serves at its root beside its page: the icon
set, the web manifest, the legal notice and `og-image.jpg`, the picture shown
when the gallery's link is shared. After the build,
`scripts/copy-site.js` copies it to the root of the built folder
(`npm run site:copy`) and `scripts/inject-icons.js` writes the icon links,
the manifest and the theme colour into every built page's head, in place of
the 🌀 emoji the pages carried (`npm run icons:inject`); the template in
`assets/html/` is not touched. The drawing — a light spiral on the gallery's
dark ground — lives in `scripts/build-icons.mjs`, which writes the three SVG
sources and rasterises the PNGs and `favicon.ico` into `site/`; it runs by
hand and its output is committed:

    npm i --no-save sharp && npm run icons

The manifest says `display: browser`: an installed gallery opens in a normal
browser window, so a sketch keeps its back button.

## llms.txt

`scripts/build-llms.js` (`npm run llms:build`) writes `/llms.txt` into the
built folder after the build, from the same data as the page: a summary of the
gallery, then one section per series in the gallery's order, each sketch with
its live page, its source file and its page in Sketchbook when it has one. Nothing
links to it; `SITE_URL` overrides the origin (`https://art.steeve.website`).

## Legal notice

`site/legal/index.html` is the legal notice, served at `/legal/` and linked
from the gallery's footer beside the version: the publisher, the host, what
the audience measurement sends and what the browser keeps, with a switch that
stops counting this browser's visits (it sets `umami.disabled`, Umami's own
opt-out key). `tests/legal.test.js` (`npm test`) holds it to the code.

## Audience measurement

Visits are counted with [Umami](https://umami.is), self-hosted by the author
(`insight.steevepommier.com`, the same instance as his other sites): no cookie,
no cross-site identifier. The tracker tag is not in the sources: after the
gallery is built, `scripts/inject-umami.js` writes it into every page of the
built folder (`npm run umami:inject`), asking the tracker to honour Do Not
Track and to drop the query and the fragment of an address.

- The site's id in the Umami dashboard is in the script (`DEFAULT_WEBSITE_ID`);
  `UMAMI_WEBSITE_ID` overrides it, and **empty, no page gets the tag** and
  nothing is sent (`UMAMI_WEBSITE_ID= npm run umami:inject`).
- `UMAMI_SRC` (the tracker's address) and `UMAMI_DOMAINS` (hosts allowed to
  report, comma-separated: `art.steeve.website` and the GitHub Pages host by
  default) override the other defaults; a host not listed
  (localhost, a fork) loads the tracker but never counts.

## Versions

The gallery carries one version, `version` in `package.json`, shown at the
foot of its page, written there by `scripts/build-gallery.js`; the sketch
pages carry nothing. `CHANGELOG.md` says what each release brought;
`.github/workflows/release.yml` tags and publishes each section once it
reaches `main`, and `node .github/release.mjs check` holds the file to the
version before a pull request is merged.

## Licence

MIT (`LICENSE`): the sketches, their runtime in `utils/` and the scripts are
Steeve Pommier's own work. The libraries vendored in `libraries/` (p5.js,
three.js, simplex-noise, webmidi, CCapture…) keep their authors' licences, and
the typeface in `gallery/fonts/` is under the SIL Open Font License.

## Development

Node 26 (`.nvmrc`; 22 is the floor), npm with `package-lock.json`. `npm ci`,
then `npm run gallery:build`, `npm run site:copy`, `npm run umami:inject`,
`npm run icons:inject`, `npm run llms:build`: the built site is in `dist/`,
to open with any static server.
`npm run lint` runs Biome over `scripts/`, `gallery/` and `tests/` (the
sketches and `utils/` are left as they were made, `biome.jsonc` says why);
`npm test` runs Node's own test runner over `tests/` (no dependency).
`.github/workflows/ci.yml` runs the lint, the tests and that build on every pull request
and every push to `main`; Dependabot raises the dev dependencies and the
workflows' actions weekly.
