"""把二轮修好的 9 张同步回交付目录，并生成 before/after 对照表。"""
import json
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SRC = Path(r'C:\Users\24085\Documents\deepseek-harness\default-workspace\yituobang_bg\out')
DST = Path(r'C:\Users\24085\Desktop\异托邦·背景补缺_20261209')
BAK = Path(r'C:\Users\24085\Documents\deepseek-harness\default-workspace\yituobang_bg\exp\before_fix')

IDS = ['boat-cabin-empty', 'prop-nine-rivers', 'shrine-night-embers', 'town-fish-stall',
       'town-pottery-stall', 'town-salt-stall', 'school-gate-umbrella', 'palace-stage-front',
       'palace-stage-curtain']

BAK.mkdir(parents=True, exist_ok=True)
(DST / '02_正式图webp').mkdir(exist_ok=True)
(DST / '03_轻量图thumb').mkdir(exist_ok=True)

for i in IDS:
    old = DST / '01_母版PNG' / f'{i}.png'
    if old.exists():
        shutil.copy2(old, BAK / f'{i}.png')
    new = SRC / f'{i}.png'
    im = Image.open(new).convert('RGB')
    im.save(DST / '01_母版PNG' / f'{i}.png')
    im.save(DST / '02_正式图webp' / f'{i}.webp', 'WEBP', quality=90, method=6)
    im.resize((672, 384), Image.Resampling.LANCZOS).save(
        DST / '03_轻量图thumb' / f'{i}-thumb.webp', 'WEBP', quality=82, method=6)

# before / after 对照
try:
    font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 22)
except Exception:
    font = ImageFont.load_default()

cols, tw, th, pad = 2, 672, 384, 16
rows = len(IDS)
sheet = Image.new('RGB', (cols * tw + 3 * pad, rows * (th + 34) + pad), (18, 20, 22))
d = ImageDraw.Draw(sheet)
for r, i in enumerate(IDS):
    y = pad + r * (th + 34)
    for c, path in enumerate([BAK / f'{i}.png', SRC / f'{i}.png']):
        x = pad + c * (tw + pad)
        sheet.paste(Image.open(path).convert('RGB').resize((tw, th), Image.Resampling.LANCZOS), (x, y + 30))
    d.text((pad, y + 4), f'{i}   ← 修前 / 修后 →', fill=(210, 210, 210), font=font)
sheet.save(DST / '04_分组联系表' / '17_修版对照.png')
print('synced', len(IDS), '->', DST)
