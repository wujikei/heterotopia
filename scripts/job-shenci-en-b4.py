import json
from pathlib import Path

ROOT = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main")
codes = {
    "shenci-d-0-8": {
        "5:0": "UbmBW7rF4W", "7:0": "Lt2U45dIw7", "9:0": "qDcrBM9yez",
        "10:0": "C8j2fG2FVA", "11:0": "2AhpUekuj6", "12:0": "TruVteM4it",
        "13:0": "FGmoYiKO5V", "16:0": "HGYHeTypth", "17:0": "Nm6rBwk2Vu",
    },
    "shenci-d-0-9": {
        "5:0": "StBUjRscAp", "6:0": "1VC02Vup0U", "7:0": "BU3edVi1i8",
        "8:0": "2Lqhab7IfA", "10:0": "VUsib2P4Ur", "11:0": "UIeE2k5AWR",
        "12:0": "V4qKa7pJxP", "15:0": "uhnEWtcdYx", "16:0": "YoeUKtEYX0",
        "17:0": "1mnbaQCneR", "19:0": "vkStgifYCg", "20:0": "9vnAIdibzU",
    },
    "shenci-d-0-10": {
        "5:0": "nbuXCkVnCY", "6:0": "2kreiv4Qew", "7:0": "wCw0bX7ClI",
        "9:0": "3bUn5W6Uej", "11:0": "WzekKGWYnZ", "18:0": "kfln2VizMf",
        "24:0": "CN2SfHoEAS", "27:0": "TmkF57ZBPg",
    },
    "shenci-d-0-11": {
        "6:0": "RTYFKqI3c3", "8:0": "t0wDDxPgX6", "13:0": "3uBncWE3C8",
        "22:0": "HukdUUpSNi", "24:0": "0FuTJ57BiN",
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
(ROOT / "artifacts/voices/job-shenci-en-b4.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")
print("entries", len(entries), "missing", missing)
