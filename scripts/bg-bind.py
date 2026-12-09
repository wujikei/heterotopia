"""把补缺背景绑进剧情场景。

规则：
- scene: 改场景默认背景（scene.background）
- blocks: {块序号: 图 id} 在该块开场切图（用于同一场里换地点/换火候的段落）
先跑 bg-import.py，保证图 id 已在 art-manifest 的 masters 里。

用法：python scripts/bg-bind.py [--dry]
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = {
    'shenci': ROOT / 'src' / 'data' / 'shenci-story.json',
    'modern': ROOT / 'src' / 'data' / 'modern-story.json',
    'opening': ROOT / 'src' / 'data' / 'shenci-opening.json',
}
MANIFEST = ROOT / 'src' / 'data' / 'art-manifest.json'

BINDINGS = {
    # —— P0 河畔七夜 ——
    'shenci-d-1-11': {'scene': 'river-night-rain', 'blocks': {1: 'river-night-rain'}},
    'shenci-d-1-12a': {'scene': 'river-night-empty', 'blocks': {0: 'river-night-empty'}},
    'shenci-d-1-12b': {'scene': 'river-night-mist', 'blocks': {0: 'river-night-mist'}},
    'shenci-d-1-12c': {'scene': 'river-night-moon', 'blocks': {0: 'river-night-moon'}},
    'shenci-d-1-12d': {'scene': 'river-night-flood', 'blocks': {0: 'river-night-flood'}},
    'shenci-d-1-12g': {'scene': 'river-dawn-almost', 'blocks': {0: 'river-dawn-almost'}},
    'shenci-d-1-12z': {'blocks': {78: 'river-dawn-almost'}},
    # —— P0 古镇 ——
    'shenci-d-1-5': {'scene': 'town-street',
                     'blocks': {5: 'town-street', 19: 'town-pottery-stall', 58: 'town-salt-stall'}},
    'shenci-d-1-6': {'scene': 'town-fish-stall', 'blocks': {45: 'town-street'}},
    # —— P0 村祠 / 陆祭 ——
    'shenci-d-1-8': {'scene': 'shrine-day-altar'},
    'shenci-d-1-9': {'scene': 'shrine-night-fire', 'blocks': {104: 'shrine-night-embers'}},
    # —— P0 巫班夜宿与粮棚 ——
    'shenci-k-A-0': {'scene': 'shed-night-inn'},
    'shenci-k-A-1': {'scene': 'shed-night-inn'},
    'shenci-k-B-4': {'scene': 'grain-shed'},
    'shenci-k-B-5': {'scene': 'grain-shed'},
    # —— P0 宫廷 ——
    'shenci-r-B-6': {'scene': 'palace-stage-curtain'},
    'modern-r-B-6': {'scene': 'palace-stage-curtain'},
    'shenci-r-C-6': {'scene': 'palace-stage-front'},
    'shenci-r-C-7': {'scene': 'palace-banquet-side'},
    # —— P1 渡头 ——
    'shenci-r-D-6': {'scene': 'ferry-mist'},
    'shenci-r-F-2': {'scene': 'ferry-mist'},
    'shenci-r-O-1': {'scene': 'ferry-dusk'},
    'shenci-r-O-2': {'scene': 'ferry-dusk'},
    'shenci-r-D-13': {'scene': 'ferry-bank-close'},
    # —— P1 地宫 ——
    'shenci-r-A-6': {'scene': 'tomb-namewall'},
    'shenci-r-B-1': {'scene': 'tomb-namewall'},
    'shenci-r-B-2': {'scene': 'tomb-lamp-room'},
    'shenci-r-B-8': {'scene': 'tomb-lamp-room'},
    # —— P1 土井与村校 ——
    'shenci-k-B-8': {'scene': 'well-yard'},
    'modern-k-B-8': {'scene': 'well-yard'},
    'shenci-k-B-12': {'scene': 'village-school'},
    'modern-k-B-12': {'scene': 'village-school'},
    # —— P1 破船与青米滩 ——
    'shenci-k-D-4': {'scene': 'boat-cabin-full', 'blocks': {2: 'boat-windsock'}},
    'shenci-k-D-5': {'scene': 'boat-cabin-full'},
    'shenci-k-D-7': {'scene': 'boat-cabin-empty', 'blocks': {1: 'boat-cabin-empty'}},
    'shenci-k-D-8': {'scene': 'boat-cabin-empty'},
    'shenci-k-D-11': {'scene': 'greenrice-shore'},
    'shenci-k-D-12': {'scene': 'greenrice-shore'},
    # —— P1 列臣三处宅院 ——
    'shenci-r-C-1a': {'blocks': {55: 'minister-yard-sword', 114: 'minister-yard-abacus',
                                 184: 'minister-yard-leaf'}},
    # —— P1 当代地域专景 ——
    'shenci-d-0-6': {'scene': 'school-gate-umbrella'},
    'shenci-m-4-1': {'blocks': {5: 'shop-pottery', 11: 'shop-music', 16: 'school-gate-umbrella'}},
    # —— P1 国殇返场五镜 ——
    'shenci-r-G-0': {'blocks': {1: 'prop-clock', 2: 'prop-phone', 3: 'prop-oldmap',
                                4: 'prop-subject-form'}},
    # —— P1 遗物 ——
    'shenci-r-E1-3': {'scene': 'relic-roster'},
    'shenci-r-E1-7': {'scene': 'relic-plates'},
    'shenci-r-E2-2': {'scene': 'relic-banner'},
    'shenci-r-G1-8': {'scene': 'relic-banner'},
    'shenci-r-H-8': {'scene': 'relic-riverstone'},
    # —— P1 昆仑支线 ——
    'shenci-k-X-1': {'scene': 'prop-cloth'},
    'shenci-k-N-1': {'scene': 'prop-oar'},
    'shenci-k-J-2': {'scene': 'prop-nine-rivers'},
    # —— P2 河湾破屋 ——
    'shenci-r-O-5': {'scene': 'hut-leaking'},
    'shenci-r-D-9': {'scene': 'hut-leaking'},
    'shenci-r-O-6': {'scene': 'hut-herbs'},
    'shenci-r-O-10': {'scene': 'hut-herbs'},
    # —— 现代古镇 ——
    'modern-o-0-6': {'scene': 'town-street'},
}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    masters = json.loads(MANIFEST.read_text(encoding='utf-8')).get('masters', {})
    data = {k: json.loads(v.read_text(encoding='utf-8')) for k, v in FILES.items()}
    index = {}
    for k, d in data.items():
        for s in d['scenes']:
            index.setdefault(s['id'], []).append((k, s))
    used, missing = set(), []
    for sid, spec in BINDINGS.items():
        for _, s in index.get(sid, []):
            if 'scene' in spec:
                if s['background'] != spec['scene']:
                    print(f"scene  {sid}: {s['background']} -> {spec['scene']}")
                    s['background'] = spec['scene']
                used.add(spec['scene'])
            for i, name in spec.get('blocks', {}).items():
                if i >= len(s['blocks']):
                    raise SystemExit(f'{sid}: block {i} out of range ({len(s["blocks"])})')
                b = s['blocks'][i]
                if b.get('background') != name:
                    print(f"block  {sid}[{i}]: {b.get('background')} -> {name} | {b['lines'][0][:24]}")
                    b['background'] = name
                used.add(name)
    absent = [sid for sid in BINDINGS if sid not in index]
    if absent:
        raise SystemExit(f'scene id not found: {absent}')
    for name in sorted(used):
        if name not in masters:
            missing.append(name)
    if missing:
        raise SystemExit(f'not in art-manifest masters: {missing}')
    if not a.dry:
        for k, path in FILES.items():
            path.write_text(json.dumps(data[k], indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'bound {len(BINDINGS)} scenes, {len(used)} plates used')


if __name__ == '__main__':
    main()
