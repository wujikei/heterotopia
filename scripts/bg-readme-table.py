"""把 bg-bind.py 的绑定表导出成 README 附录。"""
import importlib.util
import json
from pathlib import Path

ROOT = Path(r'C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main')
spec = importlib.util.spec_from_file_location('bg_bind', ROOT / 'scripts' / 'bg-bind.py')
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
BIND = mod.BINDINGS

scenes = {}
for f in ('shenci-story.json', 'modern-story.json', 'shenci-opening.json'):
    for s in json.load(open(ROOT / 'src' / 'data' / f, encoding='utf-8'))['scenes']:
        scenes[s['id']] = s

lines = ['', '---', '', '## 附录 A：场景 ↔ 背景 对照表', '',
         '「场景」= 进这一场就换的默认背景；「块」= 同一场里某句开始切图。共 %d 个场景。' % len(BIND), '',
         '| 场景 | 标题 | 背景 | 位置 |', '| --- | --- | --- | --- |']
for sid in sorted(BIND):
    s = scenes[sid]
    spec_ = BIND[sid]
    if 'scene' in spec_:
        lines.append(f"| `{sid}` | {s['title']} | `{spec_['scene']}` | 进场景 |")
    for idx, name in sorted(spec_.get('blocks', {}).items()):
        text = s['blocks'][int(idx)]['lines'][0][:18].replace('|', '｜')
        lines.append(f"| `{sid}` | {s['title']} | `{name}` | 块 {idx}：「{text}…」 |")

(ROOT / 'README-CHANGES.md').open('a', encoding='utf-8').write('\n'.join(lines) + '\n')
print('appended', len(BIND), 'scenes')
