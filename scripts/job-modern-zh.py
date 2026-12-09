import json
import urllib.request
from pathlib import Path

ROOT = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main")
lines = json.loads((ROOT / "artifacts/voices/modern-o-0-1-zh.json").read_text(encoding="utf-8"))
codes = {
    "2:0": "E4glmhhapQ", "3:0": "ugEAnOIwOS", "4:0": "Eja2LG3Tem", "5:0": "tr6G4tIBN6",
    "6:0": "UwfYqPupqS", "7:0": "FUG5WeyvoT", "8:0": "h54tBFy1nA", "9:0": "1UPv2NQ1NB",
    "10:0": "tPbiHpokaV", "11:0": "MqaGE7NaZg", "12:0": "Pj0UR0yJfw", "13:0": "wLxOCwwtCk",
    "14:0": "XcxHcnhrXb", "15:0": "YmpP9oZH4U", "16:0": "B6eM7oFaKo", "17:0": "LUhT9XDUUm",
    "18:0": "9uZKIiTGEX", "19:0": "gW57mn9q8u", "20:0": "AsxldR7mTl", "21:0": "f1KkrYSUua",
    "22:0": "kakhYVmeie", "23:0": "qRkt2FiUKi", "24:0": "POMGP3NpFZ", "25:0": "kfj4Vs2GPh",
    "26:0": "moIcEt9NeE", "27:0": "VPFqVYUU24", "28:0": "ApoMNTHbEl", "29:0": "PcBmzwdyBK",
    "30:0": "dk99KBXoTp", "31:0": "bB5EpfntoQ", "32:0": "noRn4lfygV", "33:0": "wcYI5k62ly",
    "34:0": "GBcGDFYqct", "35:0": "hzu5XbyPwT", "36:0": "CvQmYUAlev", "37:0": "UJ6pQb5mXx",
}
entries = []
missing = []
for line in lines:
    tail = ":".join(line["id"].split(":")[1:])
    code = codes.get(tail)
    if not code:
        missing.append(line["id"])
        continue
    entries.append({"id": line["id"], "url": f"https://aka.doubaocdn.com/s/{code}",
                    "speaker": line["speaker"], "text": line["text"]})

jobs = [{"audioDir": "public/audio/voice-zh-modern", "registry": "src/data/modern-voices-zh.json", "entries": entries}]
(ROOT / "artifacts/voices/job-modern-zh-o-0-1.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")
print("entries", len(entries), "missing", missing)
