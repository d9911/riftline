# Riftline rendering model

The public editor is a static `index.html` with assets in `web/`. It runs marching squares in JavaScript and uses the inline Tide sample without a backend or third-party requests. The following Python implementation remains available for local use.

The studio runs on loopback. A click adds one impact. Only the numeric scene and the palette name go to the local Python process. The browser draws the returned SVG, and Canvas flattens it against the chosen background for PNG and JPEG. The CLI uses Inkscape and Pillow instead. Raster antialiasing can differ across engines.

## Geometry

Use normalized coordinates from the top left. The radius is a fraction of canvas height. Correct horizontal distance by the aspect ratio so an isolated impact stays round.

```text
q = hypot(1.6 * (x - center_x), y - center_y) / radius
height = sum(-depth * exp(-q² / 2) * cos(3q))
level(k) = (k + 0.5) * interval
```

The 401 × 251 sample grid includes the edges. ContourPy traces each level on the combined surface. The exporter quantizes vertices in a 16000 × 10000 viewBox and closes loops only when the endpoints coincide. These are polylines with rounded joins. A subsequent Bézier fit should preserve boundary endpoints and small loops.

## Color and export

Three diagonal gradients alternate by level. The same geometry is reused at stroke widths 120, 55 and 16. Night uses opacities 0.12, 0.28 and 1. Day uses 0.05, 0.11 and 0.60. A vertical mask fades the upper edge. Changing the theme preserves every path.

CSV uses UTF-8, commas and decimal points. The CLI accepts 1–256 rows with x and y in [0,1], radius in (0,1] and depth in [0,9] before and after the global multiplier. The studio permits 0–64 points, radius 0.03–0.5 and depth 0–2. The CLI needs at least one point for replay. To replay exported depths, use multiplier 1. The default interval is 0.36.

Run `python -m unittest discover -s tests` for the HTTP and geometry checks. For a manual check, clear the map, add a point, undo, reload Tide and export each format in both themes. Inspect the SVG on a contrasting background and compare the raster dimensions.

## Web editor

`web/contours.js` traces the field with marching squares. `web/editor.js` manages the scene, history, translations and downloads. The background canvas in `web/terrain.js` is a separate drawing. Its color cycle respects reduced motion and is excluded from all four export formats. Keep `index.html` and `web/` together when copying the editor offline.
