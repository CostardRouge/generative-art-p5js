<div align="center">

<img src="site/icon.svg" width="88" alt="">

# Generative art in p5.js

**About 450 animated sketches, made by hand between 2021 and 2025.**<br>
They all play in your browser, in the gallery.

[**Open the gallery**](https://art.steeve.website/) · [**Go to Sketchbook, its successor**](https://p5.steeve.website)

</div>

> [!IMPORTANT]
> **This project is finished, and [Sketchbook](https://p5.steeve.website) takes over from it.**
> New sketches are made there, and only there. This repository stays as an archive of the earlier ones.

## Sketchbook, where it goes on

<a href="https://p5.steeve.website/sketches"><img src=".github/readme/sketchbook.webp" width="100%" alt="Twelve sketches of Sketchbook playing side by side: an iridescent tunnel, ribbons, an ice crystal, tree rings, lava, sand, a flower of petals and a braid"></a>

Here, a sketch plays and you watch it. **In Sketchbook, you make it yours**: every sketch has sliders, and what you get
can be exported as a video or an image. It runs in the browser, with nothing to install.

[**Open Sketchbook**](https://p5.steeve.website) · [**Its code**](https://github.com/CostardRouge/p5-templates)

Many sketches of this archive are there too. In the gallery, look for *Remix it* under a sketch.

## What is in the archive

46 series. Here are six to start with; click one to see its sketches.

<table>
  <tr>
    <td width="33%"><a href="https://art.steeve.website/#flowers"><img src=".github/readme/series-flowers.webp" alt="Three rainbow flowers in a row"></a></td>
    <td width="33%"><a href="https://art.steeve.website/#worms"><img src=".github/readme/series-worms.webp" alt="Eight glowing petals around a dark star"></a></td>
    <td width="33%"><a href="https://art.steeve.website/#neon"><img src=".github/readme/series-neon.webp" alt="A zigzagging neon tube"></a></td>
  </tr>
  <tr>
    <td align="center"><b>Flowers</b></td>
    <td align="center"><b>Worms</b></td>
    <td align="center"><b>Neon</b></td>
  </tr>
  <tr>
    <td><a href="https://art.steeve.website/#torsade"><img src=".github/readme/series-torsade.webp" alt="Rows of coloured dots waving like a flag"></a></td>
    <td><a href="https://art.steeve.website/#spirals"><img src=".github/readme/series-spirals.webp" alt="A rainbow spiral of sticks"></a></td>
    <td><a href="https://art.steeve.website/#pulse"><img src=".github/readme/series-pulse.webp" alt="A curtain of glowing rainbow ribbons"></a></td>
  </tr>
  <tr>
    <td align="center"><b>Torsade</b></td>
    <td align="center"><b>Spirals</b></td>
    <td align="center"><b>Pulse</b></td>
  </tr>
</table>

## Read the code of a sketch

Each sketch is a folder, `sketches/<series>/<name>/`, and its drawing is in `index.js`. Nothing needs to be compiled.
To play one on your computer, serve the repository's folder, then open
`http://localhost:8000/sketches/flowers/flowers-v2-triple/`, for example:

```bash
python3 -m http.server
```

The repository weighs about 1.5 GB, so `git clone --depth 1` saves time.

How the gallery is built, deployed and measured is in [docs/gallery.md](docs/gallery.md), and what changed in the
[changelog](CHANGELOG.md).

## License

[MIT](LICENSE) © [Steeve Pommier](https://steevepommier.com). The libraries in `libraries/` keep their authors' licenses,
and the typeface in `gallery/fonts/` is under the SIL Open Font License.
