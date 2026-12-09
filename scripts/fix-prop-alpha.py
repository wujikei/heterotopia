"""Remove the magenta fringe from prop cut-outs.

The generator left fully transparent pixels saturated magenta (about 224,0,128).
WebP and AVIF store straight alpha, so browsers premultiply on decode and any
half-transparent edge pixel drags that magenta into the picture — the pink wash
seen on the flute, bone, birds and map. Every pixel below full opacity is
re-filled with the colour bled in from its solid neighbours, which is invisible
at 1:1 and removes the fringe.

Run from the repo root with a NumPy-enabled interpreter:
    python scripts/fix-prop-alpha.py [--check]
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'public/art'
MANIFEST = ROOT / 'src/data/art-manifest.json'
SEARCH = ['resources/art-src/props', 'resources/art-src/backgrounds/v3',
          'resources/art-src/modern-polish', 'resources/art-src/backgrounds']


def locate(name: str) -> Path | None:
    for folder in SEARCH:
        for suffix in ('.png', '.webp'):
            candidate = ROOT / folder / f'{name}{suffix}'
            if candidate.is_file():
                return candidate
    for candidate in (ROOT / 'resources').rglob(f'{name}.png'):
        return candidate
    return None


def magenta_share(rgba: np.ndarray) -> float:
    alpha = rgba[..., 3]
    rgb = rgba[..., :3].astype(np.int16)
    tinted = ((alpha < 32) & (rgb[..., 0] > 150) & (rgb[..., 0] - rgb[..., 1] > 80)
              & (rgb[..., 2] - rgb[..., 1] > 40))
    transparent = alpha < 32
    total = int(transparent.sum())
    return 0.0 if not total else float(tinted.sum()) / total


def bleed(rgba: np.ndarray, radius: float = 6) -> np.ndarray:
    """Fill low-alpha pixels with the colour of nearby solid pixels."""
    alpha = rgba[..., 3].astype(np.float32) / 255.0
    rgb = rgba[..., :3].astype(np.float32)
    premultiplied = Image.fromarray(np.clip(rgb * alpha[..., None], 0, 255).astype(np.uint8))
    weights = Image.fromarray((alpha * 255).astype(np.uint8))
    blurred_colour = np.asarray(premultiplied.filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32)
    blurred_weight = np.asarray(weights.filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32)
    weight = np.maximum(blurred_weight, 1e-3)[..., None] / 255.0
    filled = np.clip(blurred_colour / weight, 0, 255)
    edge = (rgba[..., 3] < 250)[..., None]
    out = np.where(edge, filled, rgb)
    result = np.concatenate([out, rgba[..., 3][..., None].astype(np.float32)], axis=-1)
    return np.clip(result, 0, 255).astype(np.uint8)


def main() -> None:
    check_only = '--check' in sys.argv
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8-sig'))
    masters = manifest.setdefault('masters', {})
    names = sorted(path.stem for path in ART.glob('prop-*.webp'))
    fixed = []
    for name in names:
        master = locate(name)
        if master is None:
            print(f'{name}\tno master')
            continue
        with Image.open(master) as image:
            rgba = np.asarray(image.convert('RGBA'))
        before = magenta_share(rgba)
        if before < 0.01:
            print(f'{name}\tclean ({before:.1%})')
        elif check_only:
            print(f'{name}\tneeds fix ({before:.1%})')
        else:
            cleaned = bleed(rgba)
            Image.fromarray(cleaned, 'RGBA').save(master)
            after = magenta_share(np.asarray(Image.open(master).convert('RGBA')))
            fixed.append(name)
            print(f'{name}\t{before:.1%} -> {after:.1%}')
        masters.setdefault(name, str(master.relative_to(ROOT)).replace('\\', '/'))
    if not check_only:
        MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
        print(json.dumps({'props': len(names), 'fixed': len(fixed)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
