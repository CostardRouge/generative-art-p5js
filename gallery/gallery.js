// The gallery page's behaviour: the banner's dismissal, the search, the
// series and Sketchbook filters, "All N". Every sketch is in the page's HTML
// already (scripts/build-gallery.js): without this file nothing is hidden.

const main = document.querySelector("main");
const search = document.querySelector("#search");
const studio = document.querySelector("#in-sketchbook");
const chips = [...document.querySelectorAll(".chips button")];
const status = document.querySelector("#status");
const none = document.querySelector(".none");
const series = [...document.querySelectorAll(".series")].map((section) => ({
  section,
  tiles: [...section.querySelectorAll("li")].map((item) => ({
    item,
    text: `${section.querySelector("h2").textContent} ${item.dataset.name} ${item.textContent}`.toLowerCase(),
    studio: "sketchbook" in item.dataset,
  })),
}));

let picked = "";

function render() {
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const onlyStudio = studio.getAttribute("aria-pressed") === "true";
  const filtered = Boolean(words.length || onlyStudio || picked);
  let shown = 0;
  for (const { section, tiles } of series) {
    let matches = 0;
    for (const { item, text, studio: inStudio } of tiles) {
      const match =
        (!picked || section.id === picked) && (!onlyStudio || inStudio) && words.every((word) => text.includes(word));
      item.hidden = !match;
      if (match) matches += 1;
    }
    section.hidden = !matches;
    shown += matches;
  }
  main.classList.toggle("filtered", filtered);
  none.hidden = shown > 0;
  status.textContent = filtered ? `${shown} ${shown === 1 ? "sketch" : "sketches"} shown` : "";
  for (const chip of chips) chip.setAttribute("aria-pressed", String(chip.value === picked));
}

function reset() {
  search.value = "";
  studio.setAttribute("aria-pressed", "false");
  picked = "";
  render();
}

search.addEventListener("input", render);
studio.addEventListener("click", () => {
  studio.setAttribute("aria-pressed", String(studio.getAttribute("aria-pressed") !== "true"));
  render();
});
for (const chip of chips) {
  chip.addEventListener("click", () => {
    picked = chip.value;
    render();
  });
}
none.querySelector("button").addEventListener("click", () => {
  reset();
  search.focus();
});

// A link to a series ("Neon", the "39 more" chip) must find it, whatever is filtered.
for (const link of document.querySelectorAll('a[href^="#"]')) link.addEventListener("click", reset);

for (const { section, tiles } of series) {
  const button = section.querySelector(".series-head button");
  button?.addEventListener("click", () => {
    const opened = section.classList.toggle("opened");
    button.setAttribute("aria-expanded", String(opened));
    button.firstChild.textContent = opened ? "Show fewer" : `All ${tiles.length}`;
  });
}

document.querySelector(".banner button").addEventListener("click", () => {
  document.documentElement.classList.add("banner-off");
  try {
    localStorage.setItem("sketchbook-banner", "dismissed");
  } catch {
    // no storage: the banner is back on the next visit
  }
});

// The browser may have kept a search across a reload.
if (search.value) render();
