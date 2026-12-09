"""Store the original artwork as high-quality lossy WebP.

Lossless files cost about 900 KB per 1344x768 scene (201 MB for the whole
library), so every non-lightweight scene waited on a megabyte of pixels before
it could paint. Quality 92 with alpha at 100 keeps PSNR above 40 dB — visually
transparent at 1:1 — for roughly a seventh of the bytes.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'public/art-original'
MANIFEST = ROOT / 'src/data/art-manifest.json'


def psnr(left: Image.Image, right: Image.Image) -> float:
    diff = ImageChops.difference(left.convert('RGB'), right.convert('RGB'))
    stat = ImageStat.Stat(diff)
    mse = sum(value * value for value in stat.rms) / 3
    return 99.0 if mse == 0 else 10 * math.log10(255 ** 2 / mse)


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8-sig'))
    all_originals = manifest.get('originals', {})
    backgrounds = {name: filename for name, filename in all_originals.items() if not name.startswith('cg-')}
    retired = [filename for name, filename in all_originals.items() if name.startswith('cg-')]
    replacements: dict[str, str] = {}
    converted_pixel_verified = 0
    skipped_existing_webp = 0
    for name, filename in backgrounds.items():
        source = FOLDER / filename
        if source.suffix.lower() == '.webp':
            replacements[name] = filename
            skipped_existing_webp += 1
            continue
        destination = source.with_suffix('.webp')
        with Image.open(source) as original:
            pixels = original.copy()
            if 'A' in pixels.mode and pixels.getchannel('A').getextrema()[0] == 255:
                pixels = pixels.convert('RGB')
            pixels.save(destination, 'WEBP', quality=92, alpha_quality=100, method=6)
        with Image.open(destination) as result:
            same_shape = result.size == pixels.size and result.mode == pixels.mode
            score = psnr(pixels, result)
        if not same_shape or score < 40:
            destination.unlink(missing_ok=True)
            raise RuntimeError(f'Re-encode check failed: {name} ({score:.2f} dB)')
        converted_pixel_verified += 1
        replacements[name] = destination.name

    manifest['originals'] = replacements
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    for filename in set(replacements.values()) | set(retired):
        source = FOLDER / Path(filename).with_suffix('.png').name
        if source.name != filename:
            source.unlink(missing_ok=True)
    total = sum((FOLDER / filename).stat().st_size for filename in replacements.values())
    for filename in retired:
        (FOLDER / filename).unlink(missing_ok=True)
        (FOLDER / Path(filename).with_suffix('.png').name).unlink(missing_ok=True)
    print(json.dumps({'originals': len(replacements), 'converted_pixel_verified': converted_pixel_verified,
                      'skipped_existing_webp': skipped_existing_webp,
                      'bytes': total, 'files': replacements}, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
