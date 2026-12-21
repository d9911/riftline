<div align="center">

<img src="web/icon.svg" width="92" height="92" alt="">

# Riftline

**Turn impacts into glowing contour maps.**

Place a point to carve a basin. Add a second nearby and watch two rings bend into a single ridge.

[English](README.md) · [한국어](docs/README.ko.md) · [Русский](docs/README.ru.md)

[**Open Riftline in your browser ↗**](https://den9911.github.io/riftline/)

![JavaScript](https://img.shields.io/badge/JavaScript-175381?style=flat-square&logo=javascript&logoColor=white) ![Python](https://img.shields.io/badge/Python-214272?style=flat-square&logo=python&logoColor=white) ![SVG](https://img.shields.io/badge/SVG-087f83?style=flat-square&logo=svg&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-172b49?style=flat-square&logo=github&logoColor=white)

</div>

[![Browser editor](docs/images/editor.jpg)](https://den9911.github.io/riftline/)

Choose Clear and tap twice near the center. Increase depth to deepen the last basin or radius to widen it. Lower the contour interval to reveal more detail across the map. Undo restores the previous edit. The canvas holds up to 64 points.

## Tide gallery

**Tide** · 35 impacts · 91 contours · two palettes  
[Night SVG](examples/night.svg) · [Day SVG](examples/day.svg) · [CSV](examples/tide.csv)

Same 35 impacts. Lowering the interval reveals smaller ripples.

| Δ 0.21 | Δ 0.60 |
| :---: | :---: |
| ![0.21](docs/images/close.jpg) | ![0.60](docs/images/wide.jpg) |

<details>
<summary>More screenshots</summary>

![RU · Dark](docs/images/ru.jpg)

![KO · Light](docs/images/ko.jpg)

</details>

## Technology and skills

| Layer | Tools |
| --- | --- |
| Interactive editing | HTML, CSS Grid, JavaScript, DOM, Web Storage |
| Field sampling and isolines | Marching squares, Float64Array, NumPy, ContourPy |
| Vector and raster export | SVG, Canvas 2D, Blob, CSV |
| Local rendering | Python 3.11+, http.server, Inkscape 1.4, Pillow |
| Testing and deployment | unittest, GitHub Pages |

## Run the local studio

Use Python 3.11+ in a virtual environment. Run these commands from the project root.

```sh
python -m pip install -r studio/requirements.txt
python -m studio.studio
```

[**Open the studio ↗**](http://127.0.0.1:8765)

## Export

|  | Riftline |
| --- | --- |
| SVG | Editable lines on a transparent background |
| PNG | Lossless image with background · 1600 × 1000 |
| JPEG | Compressed preview · 1600 × 1000 |
| CSV | Impact positions, depths and radii · `x,y,depth,radius` |

## Replay a CSV

The command line renderer requires Inkscape 1.4 on PATH. It writes both palettes to `out/`. CSV stores the points. Keep the interval separately to reproduce the same contours.

```sh
python -m studio.render examples/tide.csv --depth 1 --step 0.36
```

[Architecture · EN](docs/architecture.md) · [Tests](tests/test_studio.py)
