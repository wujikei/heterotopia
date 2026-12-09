import json
from pathlib import Path

ROOT = Path(r'C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main')
scenes = {}
for f in ('shenci-story.json', 'modern-story.json'):
    for s in json.load(open(ROOT / 'src' / 'data' / f, encoding='utf-8'))['scenes']:
        scenes[s['id']] = s
try:
    op = json.load(open(ROOT / 'src/data/shenci-opening.json', encoding='utf-8'))
    for s in op.get('scenes', []):
        scenes['opening:' + s['id']] = s
except Exception as e:
    print('opening err', e)

targets = ['shenci-d-1-11','shenci-d-1-12a','shenci-d-1-12g','shenci-d-1-12z','shenci-d-1-5',
           'shenci-d-1-6','shenci-d-1-9','shenci-k-D-7','shenci-m-2-1','shenci-m-4-1',
           'shenci-m-4-2','shenci-m-4-3','shenci-r-C-1a','shenci-r-C-5','shenci-r-G-0']
for t in targets:
    s = scenes[t]
    print(f"\n== {t} | {s['title']} | scene.bg={s['background']} | blocks={len(s['blocks'])}")
    for i, b in enumerate(s['blocks']):
        if b.get('background') or b['tag'] in ('背景',):
            print(f"  [{i}] tag={b['tag']} bg={b.get('background')} | {b['lines'][0][:46]}")
print('\nopening ids:', [k for k in scenes if k.startswith('opening:')])
