"""Generate two editable contour maps and their raster previews."""
import argparse
import csv
from pathlib import Path
import subprocess

import contourpy
import numpy as np
from PIL import Image

STYLES = {
    "night": ("#050b1e", [0.12, 0.28, 1], [
        "3df0b0 35d6e0 3f8cff", "35d6e0 38b6f0 4a78ff", "2fc4c8 2f9fe0 3a66e0"]),
    "day": ("#f5faff", [0.05, 0.11, 0.60], [
        "0fa98a 1692b8 2f6fd0", "1692b8 2a84cf 4a6fd8", "2aa5b5 3a8fd0 5a78d0"]),
}


def contours(impacts, step):
    x = np.linspace(0, 16000, 401)
    y = np.linspace(0, 10000, 251)
    h = np.zeros((len(y), len(x)))
    for a, b, depth, radius in impacts:
        q = np.hypot(x / 10000 - 1.6*a, y[:, None] / 10000 - b) / radius
        h -= depth * np.exp(-q*q/2) * np.cos(3*q)
    engine = contourpy.contour_generator(x, y, h)
    paths = []
    for k in range(int(np.floor(h.min()/step)), int(np.ceil(h.max()/step))):
        for line in engine.lines((k + 0.5)*step):
            closed = np.array_equal(line[0], line[-1])
            points = ' '.join(f'{u:.0f},{v:.0f}' for u, v in line)
            data = 'M' + points + ('Z' if closed else '')
            paths.append(f'<path stroke="url(#c{k%3})" d="{data}"/>')
    return '\n'.join(paths)


def svg(paths, opacity, palettes):
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" '
           'viewBox="0 0 16000 10000" preserveAspectRatio="xMidYMid slice"><defs>']
    for i, colors in enumerate(palettes):
        out.append(f'<linearGradient id="c{i}" gradientUnits="userSpaceOnUse" '
                   'x1="0" y1="8000" x2="16000" y2="3000">')
        for p, color in zip([0.05, 0.5, 1], colors.split()):
            out.append(f'<stop offset="{p}" stop-color="#{color}"/>')
        out.append('</linearGradient>')
    out.append("""<linearGradient id="fade" x2="0" y2="1">
<stop offset="0" stop-color="white" stop-opacity=".12"/>
<stop offset=".3" stop-color="white" stop-opacity=".55"/>
<stop offset=".6" stop-color="white"/></linearGradient>
<mask id="m"><rect width="16000" height="10000" fill="url(#fade)"/></mask>
<g id="lines" fill="none" stroke-linejoin="round">""")
    out.extend([paths, '</g></defs><g mask="url(#m)">'])
    for width, alpha in zip([120, 55, 16], opacity):
        out.append(f'<use href="#lines" stroke-width="{width}" opacity="{alpha}"/>')
    return '\n'.join(out + ['</g></svg>'])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path, nargs='?', default=Path('examples/tide.csv'))
    parser.add_argument('--depth', type=float, default=1)
    parser.add_argument('--step', type=float, default=0.36)
    parser.add_argument('--out', type=Path, default=Path('out'))
    args = parser.parse_args()
    if not (0 < args.depth <= 3 and 0.05 <= args.step <= 3):
        parser.error('Expected 0 < depth <= 3 and 0.05 <= step <= 3')
    rows = []
    with args.source.open(encoding='utf-8-sig', newline='') as f:
        reader = csv.reader(f)
        if next(reader, []) != ['x', 'y', 'depth', 'radius']:
            parser.error('Expected x,y,depth,radius')
        for i, row in enumerate(reader, 2):
            try:
                x, y, d, r = map(float, row)
                if not (0 <= x <= 1 and 0 <= y <= 1 and 0 <= d <= 9 and d * args.depth <= 9 and 0 < r <= 1):
                    raise ValueError
            except ValueError:
                parser.error(f'Invalid impact on line {i}')
            rows.append((x, y, d * args.depth, r))
    if not rows or len(rows) > 256:
        parser.error('Expected 1 to 256 impacts')
    args.out.mkdir(parents=True, exist_ok=True)
    target = args.out / 'impacts.csv'
    if target.resolve() == args.source.resolve():
        parser.error('Choose a different output folder to protect your input')
    np.savetxt(target, rows, delimiter=',', header='x,y,depth,radius', comments='', fmt='%.17g')
    paths = contours(rows, args.step)
    for name, (bg, alpha, palette) in STYLES.items():
        base = args.out / name
        vector = base.with_suffix('.svg')
        vector.write_text(svg(paths, alpha, palette), encoding='utf-8')
        png = base.with_suffix('.png')
        subprocess.run(['inkscape', str(vector), '--export-background=' + bg,
                        '--export-background-opacity=1', '--export-filename=' + str(png)],
                       check=True)
        with Image.open(png) as image:
            image.convert('RGB').save(base.with_suffix('.jpg'), quality=92, subsampling=0)


if __name__ == '__main__':
    main()
