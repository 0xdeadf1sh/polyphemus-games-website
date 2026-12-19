"""Bake the site's pixel art with the game's own UI pipeline and copy the game art it needs.

Run: python3 tools/bake.py [path to the IsletsOfLangerhans checkout]
"""

import shutil
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
GAME = Path(sys.argv[1] if len(sys.argv) > 1 else SITE.parent / 'IsletsOfLangerhans').resolve()
sys.path.insert(0, str(GAME / 'tools' / 'uiart'))
import pixel  # noqa: E402

UI = GAME / 'shell' / 'src' / 'ui'
OUT = SITE / 'assets'

GAME_ICONS = ['web-x', 'web-instagram', 'web-simulator', 'web-models', 'zone-beta', 'vessel',
              'host-event-meal', 'disaster-virus', 'advisors', 'mods', 'region', 'encyclopedia']
SITE_ICONS = ['web-tiktok', 'web-youtube']
# Icons are 32 design px, drawn at every page step (see main.js).
SIZES = [32, 48, 64, 80, 96, 128, 160, 192]

COPY = {
    'art/logo-10.png': 'logo-10.png', 'art/logo-15.png': 'logo-15.png',
    'art/logo-20.png': 'logo-20.png', 'art/logo-30.png': 'logo-30.png',
    'art/logo-40.png': 'logo-40.png', 'art/title-night.png': 'title-night.png',
    'art/polyphemus-eye-10.png': 'eye-10.png', 'art/polyphemus-eye-15.png': 'eye-15.png',
    'art/polyphemus-eye-20.png': 'eye-20.png', 'art/emblem-16.png': 'emblem-16.png',
    'art/emblem-32.png': 'emblem-32.png', 'art/emblem-48.png': 'emblem-48.png',
    'chrome/dither-dark.png': 'dither-dark.png', 'chrome/dither-light.png': 'dither-light.png',
    'fonts/IsletPixel-Regular.ttf': 'fonts/IsletPixel-Regular.ttf',
    'fonts/IsletPixel-Bold.ttf': 'fonts/IsletPixel-Bold.ttf',
    'fonts/IsletPixel15-Regular.ttf': 'fonts/IsletPixel15-Regular.ttf',
    'fonts/IsletPixel15-Bold.ttf': 'fonts/IsletPixel15-Bold.ttf',
}


def main():
    pal = pixel.UIPalette()
    srcs = [GAME / 'art' / 'ui' / 'icons' / f'{n}.svg' for n in GAME_ICONS]
    srcs += [SITE / 'art' / 'icons' / f'{n}.svg' for n in SITE_ICONS]
    for src in srcs:
        for n in SIZES:
            px = pixel.to_pixels(pixel.rasterise_svg(src, n), pal, spread=34.0)
            pixel.save_png(OUT / 'icons' / f'{src.stem}-{n}.png', px)
    for a, b in COPY.items():
        (OUT / b).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(UI / a, OUT / b)
    print(f'icons: {len(srcs)}, files: {len(COPY)}')


if __name__ == '__main__':
    main()
