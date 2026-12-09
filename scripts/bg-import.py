"""把补缺背景母版收进工程，并登记到 art-manifest。

用法：
  python scripts/bg-import.py [--src <母版目录>] [--dry]

母版统一放到 resources/art-src/backgrounds/v3/，清单里只记相对路径。
"""
from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SRC = Path(r'C:\Users\24085\Desktop\异托邦·背景补缺_20261209\01_母版PNG')
DST = ROOT / 'resources' / 'art-src' / 'backgrounds' / 'v3'
MANIFEST = ROOT / 'src' / 'data' / 'art-manifest.json'


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', default=str(DEFAULT_SRC))
    ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    src = Path(a.src)
    pngs = sorted(src.glob('*.png'))
    if not pngs:
        raise SystemExit(f'no png under {src}')
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
    masters = manifest.setdefault('masters', {})
    added, replaced = [], []
    for p in pngs:
        rel = (DST / p.name).relative_to(ROOT).as_posix()
        (replaced if p.stem in masters else added).append(p.stem)
        masters[p.stem] = rel
        if not a.dry:
            DST.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, DST / p.name)
    if not a.dry:
        MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'copied={len(pngs)} new={len(added)} replaced={len(replaced)} -> {DST}')
    print('ids:', ', '.join(sorted(p.stem for p in pngs)))


if __name__ == '__main__':
    main()
