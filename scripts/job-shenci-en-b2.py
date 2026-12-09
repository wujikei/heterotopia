import json
from pathlib import Path

ROOT = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main")
codes = {
    "shenci-d-0-3": {
        "6:0": "5AZ6eVKkvr", "7:0": "fG9PXR7YXe", "8:0": "K9DS9vcmFT",
        "11:0": "MbonLzeCwg", "13:0": "gFwV2edlG0", "14:0": "fQ7xwTR97H",
        "16:0": "fCNipES3VL", "17:0": "XYO7SjqNR9", "20:0": "waivBN0SXo",
        "21:0": "PIkpkg0INx",
    },
    "shenci-d-0-4": {
        "6:0": "f1HoIVzT0n", "7:0": "WUd5iMI5pq", "8:0": "Y8suKeGKbO",
        "10:0": "csKAHckM9t", "13:0": "C68ALc3EVa", "14:0": "NlZ0olh2rJ",
        "16:0": "VIm6HK5MK6", "17:0": "OJCqQ8XmNq",
    },
    "shenci-d-0-5": {
        "7:0": "a3fj9azrRL", "8:0": "5i4HwAVnhw", "9:0": "AIuuaBXQ2U",
        "10:0": "253V7pJDAb", "11:0": "CzchQfaaRX",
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
(ROOT / "artifacts/voices/job-shenci-en-b2.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")
print("entries", len(entries), "missing", missing)
