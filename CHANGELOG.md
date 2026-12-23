# Changelog

What each release of the gallery brings to the people who visit it. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html); `.github/workflows/release.yml` turns each section into a
tag and a GitHub Release once it reaches `main` (COMMON-PROJECT-SPEC C13). Written in English, like the code.
Codenames are drawing tools, in alphabetical order.

## [Unreleased]

### Added

- A search over every sketch, filters by series, and an *Also in Sketchbook* filter.
- *Remix it*, under the sketches that also live in [Sketchbook](https://p5.steeve.website/), the author's current studio:
  it opens the same sketch there, with its settings to play with. An announcement at the top of the gallery points to
  Sketchbook too; closed once, it stays closed.
- The author's name, at the top of the gallery, opens [his own site](https://steevepommier.com/).
- The gallery's link now shows a title, a description and an image when it is shared.

### Changed

- The gallery has a new page, called what it is: *Generative art*. Six series open it, each showing four sketches until
  you ask for all of them; the 39 others follow by name, with an index to jump to one. Sketches have readable names, and
  previews load as you scroll. Every sketch keeps its address.
- The page works without JavaScript, and lists every sketch for search engines.
- The typeface is served by the gallery itself: opening the page no longer asks Google for anything.

## [1.1.0] - 2026-10-22 — Brush

### Added

- An icon of its own — a light spiral on the gallery's dark ground — in browser tabs, on a phone's home screen and in
  Android's launcher, with a web manifest, on the gallery and on every sketch page.
- A legal notice, linked from the gallery's foot: who publishes and hosts the site, exactly what visit counting sends
  and what the browser keeps, and a switch to stop counting your visits.
- An `llms.txt` at the site's root listing every group and sketch of the gallery, with their live pages and source code,
  for the assistants and search tools that read one.

## [1.0.0] - 2026-10-19 — Airbrush

The first numbered release: the gallery as it is live today at art.steeve.website.

### Added

- The p5.js sketches made before the studio, browsable by group — 36 Days of Type 2023 and 2024, Genuary 2022 and
  2023, the Demo Festivals of 2022 and 2025, flowers, orbits, worms, ribbons, spirals, noise grids, neon, MIDI and
  audio-reactive pieces, among others — newest groups first, a tile per sketch that opens it and links to its
  source code.
- Every sketch page carries its preview as the image shown when its link is shared.
- Visits are counted with the author's self-hosted Umami: no cookie, Do Not Track honoured, nothing of the address
  beyond its path.
- The gallery's page shows the version it runs, at its foot.
