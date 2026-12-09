"""Re-encode the lossless originals as high-quality lossy WebP.

Lossless originals ran ~900 KB each (201 MB total) which made every scene wait on
a megabyte of pixels. Quality 92 keeps PSNR above 40 dB while cutting ~85% of the
bytes; alpha is stored at quality 100 so portrait edges stay crisp.
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'public/art-original'
MANIFEST = ROOT / 'src/data/art-manifest.json'
QUALITY = 92


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8-sig'))
    files = sorted({filename for filename in manifest.get('originals', {}).values()})
    before = after = 0
    for filename in files:
        path = FOLDER / filename
        if path.suffix.lower() != '.webp':
            continue
        before += path.stat().st_size
        with Image.open(path) as source:
            image = source.convert('RGBA')
            count = len(image.getchannel('A').getcolors(maxcolors=256) or [])
            opaque = image.getchannel('A').getextrema()[0] == 255
            if opaque:
                image = image.convert('RGB')
            image.save(path, 'WEBP', quality=QUALITY, alpha_quality=100, method=6, exact=True)
        after += path.stat().st_size
        print(f"{filename}\t{round(path.stat().st_size / 1024)} KB")
    print(json.dumps({'files': len(files), 'beforeMB': round(before / 1048576, 1), 'afterMB': round(after / 1048576, 1)}))


if __name__ == '__main__':
    main()
