import json, collections, sys
from pathlib import Path

ROOT = Path(r'C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main')
meta = json.load(open(r'C:\Users\24085\Desktop\异托邦·背景补缺_20261209\meta.json', encoding='utf-8'))
shenci = {s['id']: s for s in json.load(open(ROOT / 'src/data/shenci-story.json', encoding='utf-8'))['scenes']}
modern = {s['id']: s for s in json.load(open(ROOT / 'src/data/modern-story.json', encoding='utf-8'))['scenes']}
allsc = {}
allsc.update(shenci); allsc.update(modern)
m = collections.defaultdict(list)
missing = []
for pid, info in meta.items():
    for sc in info.get('scenes', []):
        if sc in allsc:
            m[sc].append(pid)
        else:
            missing.append((pid, sc))
print('scenes covered:', len(m), '| missing scene ids:', missing)
for sc, pids in sorted(m.items()):
    cur = allsc[sc]['background']
    blk = sorted({b.get('background') for b in allsc[sc]['blocks'] if b.get('background')})
    print(f"{sc:22s} cur={cur:24s} blocks={blk} -> {pids}{'  <<<CONFLICT' if len(pids) > 1 else ''}")
