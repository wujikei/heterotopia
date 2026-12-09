import json
from pathlib import Path

ROOT = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main")
codes = {
    "modern-o-0-1": {
        "2:0": "75pRRlCBUt", "3:0": "RDOaf3DlWW", "4:0": "WariCqGilo", "5:0": "M0hXjQlcQr",
        "6:0": "QxHzkxhJjH", "7:0": "GdKV6UM0OF", "8:0": "jc3j2xJE73", "9:0": "FPSzxd2A8B",
        "10:0": "Zgh54oi4Xm", "11:0": "zKLsVsPLne", "12:0": "GUh5CSR4eR", "13:0": "cvS6DXggLw",
        "14:0": "hsyfUz5PnU", "15:0": "VgwLS6Yddt", "16:0": "ipgdyf6UO5", "17:0": "qBepy4dAuW",
        "18:0": "VUgIckmfOQ", "19:0": "aR6X2VUKY6", "20:0": "tsE4lJoD79", "21:0": "ARaMeCHORG",
        "22:0": "tglUrbPvye", "23:0": "eO28aSUusl", "24:0": "owZSEFhttf", "25:0": "ZHcSH2WUaf",
        "26:0": "L9oC2K4A6d", "27:0": "CJIrlTjW3v", "28:0": "TCfJUaybRD", "29:0": "xpzo51eGwV",
        "30:0": "VslHDJDPeR", "31:0": "HYzVeaE3UI", "32:0": "eQJRAIP6AD", "33:0": "uo92Fzq53h",
        "34:0": "RxmV4Kq05H", "35:0": "3qxfetB9pM", "36:0": "gXNfmZDZFM", "37:0": "7IjGXrFzXV",
    },
    "modern-o-0-2": {
        "2:0": "vUaB3tRV39", "3:0": "Z7EMP1oNzn", "4:0": "iwgt2DrMa0", "5:0": "46CwNWrjkD",
        "6:0": "pVVaeVzFAF", "7:0": "BnG124yUdc", "8:0": "OiE86QgBmm", "9:0": "UFF2MpfAqS",
        "10:0": "TnMUBev7rU", "11:0": "eSHnpyTjse", "12:0": "p75iDYMKs6", "13:0": "MGrzDvZndU",
        "14:0": "y7SoAPkaTM", "15:0": "q1JL5H7j0p", "16:0": "IlM721j9l0", "17:0": "xutktV7tzU",
        "18:0": "1SJ5q582sq", "19:0": "YYsVVqpn0Q", "20:0": "8QeVJBU3gS", "21:0": "98FMVVGk9m",
        "22:0": "t3eJDV82EI", "23:0": "IPSq2mCahn", "24:0": "7Dk0OMscly", "25:0": "jNAS2C6L2v",
        "26:0": "bpn253OWtJ", "27:0": "SWqURVUhVx", "28:0": "u5wxUwQN8M",
    },
}

entries, missing = [], []
for scene, table in codes.items():
    lines = json.loads((ROOT / f"artifacts/voices/{scene}-en.json").read_text(encoding="utf-8"))
    for line in lines:
        tail = ":".join(line["id"].split(":")[1:])
        if not line["text"].strip():
            continue
        code = table.get(tail)
        if not code:
            missing.append(line["id"])
            continue
        entries.append({"id": line["id"], "url": f"https://aka.doubaocdn.com/s/{code}",
                        "speaker": line["speaker"], "text": line["text"]})

jobs = [{"audioDir": "public/audio/voice-en-modern", "registry": "src/data/voices-en.json", "entries": entries}]
(ROOT / "artifacts/voices/job-modern-en.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")
print("entries", len(entries), "missing", missing)
