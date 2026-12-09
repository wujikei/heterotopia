import hashlib
from pathlib import Path

A = Path(r'C:\Users\24085\Desktop\heterotopia')
B = Path(r'C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main')
DIRS = ['src', 'public', 'scripts', 'tests', '最新', 'resources']
SKIP = {'node_modules', 'dist', '.git', 'artifacts', '__pycache__'}


def files(root, sub):
    out = {}
    base = root / sub
    for p in base.rglob('*'):
        if p.is_file() and not any(s in p.parts for s in SKIP):
            out[p.relative_to(base).as_posix()] = p
    return out


for d in DIRS:
    fa, fb = files(A, d), files(B, d)
    only_a = sorted(set(fa) - set(fb))
    only_b = sorted(set(fb) - set(fa))
    diff = [k for k in set(fa) & set(fb)
            if fa[k].stat().st_size != fb[k].stat().st_size]
    print(f'{d:10s} repo={len(fa):5d} proj={len(fb):5d} onlyRepo={len(only_a):3d} onlyProj={len(only_b):3d} sizeDiff={len(diff):3d}')
    if only_a[:5]:
        print('   repo-only:', only_a[:5])
