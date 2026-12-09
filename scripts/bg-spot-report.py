import json
from pathlib import Path

ROOT = Path(r'C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main')
scenes = {}
for f in ('shenci-story.json', 'modern-story.json'):
    for s in json.load(open(ROOT / 'src' / 'data' / f, encoding='utf-8'))['scenes']:
        scenes[s['id']] = s

def show(sid, keywords):
    s = scenes[sid]
    print(f"\n== {sid} {s['title']} | scene.bg={s['background']} | n={len(s['blocks'])}")
    for i, b in enumerate(s['blocks']):
        txt = ' '.join(b['lines'])
        hit = any(k in txt for k in keywords)
        if b['tag'] in ('背景', '演出') or hit:
            print(f"  [{i}] {b['tag']} bg={b.get('background')} | {txt[:70]}")

show('shenci-d-1-5', ['鱼摊', '陶', '盐', '石板街', '堤'])
show('shenci-d-1-6', ['鱼', '陶', '盐', '铺', '摊', '街'])
show('shenci-d-1-9', ['火', '灰', '熄', '散'])
show('shenci-k-D-7', ['风囊', '空', '舱', '粮'])
show('shenci-m-4-2', ['陶', '办公室', '教室'])
show('shenci-m-4-3', ['琴行', '陶', '办公室', '家'])
show('shenci-m-2-1', ['钟', '语音', '古图', '分科'])
