import json
from pathlib import Path

ROOT = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main")
codes = {
    "shenci-d-0-1": {"7:0": "a0dHkm73a4", "19:0": "ZRazgQjBop", "20:0": "D86kXnp4zq"},
    "shenci-d-0-2": {
        "4:0": "E4d9Vd0HUh", "5:0": "j9cX2pqyqv", "6:0": "eFRj2TX3cU", "8:0": "UbwpR1h7kR",
        "10:0": "5iJSWxhWCC", "11:0": "YpaRJOSQna", "12:0": "pYgLx66UCq", "13:0": "dVgEFfTGKH",
        "15:0": "J98PXTmn62", "16:0": "WlT2ZJq1EU", "18:0": "4xH1F50IJL", "20:0": "vgUm4ofiob",
        "22:0": "FBHcqojuce", "23:0": "QMRbqUDDhd",
        "24:0": "JA7S82AYkb",
    },
}

entries, missing = [], []
for scene, table in codes.items():
    lines = json.loads((ROOT / f"artifacts/voices/{scene}-en.json").read_text(encoding="utf-8"))
    for line in lines:
        tail = ":".join(line["id"].split(":")[1:])
        if line["speaker"] == "旁白":
            continue
        code = table.get(tail)
        if not code:
            missing.append(line["id"])
            continue
        entries.append({"id": line["id"], "url": f"https://aka.doubaocdn.com/s/{code}",
                        "speaker": line["speaker"], "text": line["text"]})

jobs = [{"audioDir": "public/audio/voice-en-shenci", "registry": "src/data/voices-en.json", "entries": entries}]
(ROOT / "artifacts/voices/job-shenci-en.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")
print("entries", len(entries), "missing", missing)
