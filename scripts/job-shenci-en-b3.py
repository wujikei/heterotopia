import json
from pathlib import Path

ROOT = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main")
codes = {
    "shenci-d-0-6": {
        "5:0": "OHBPUniypK", "6:0": "LRWXQZgViC", "8:0": "DBUTnln0q5",
        "10:0": "iu75s6vkZi", "11:0": "9eZsspVO0z", "14:0": "gfLmFfW1zZ",
        "15:0": "ZBM5AAEg2l", "16:0": "dS85eDCxYh", "18:0": "eU8gjkxeeq",
        "19:0": "XTn2Kq3Zoi", "20:0": "izsWs5DGsT",
    },
    "shenci-d-0-7": {
        "6:0": "CBi8jnuGg3", "7:0": "c7RHyieT9E", "9:0": "Wb5xpg59Lm", "11:0": "YNe29QDrEg",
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
(ROOT / "artifacts/voices/job-shenci-en-b3.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")
print("entries", len(entries), "missing", missing)
