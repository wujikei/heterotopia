# -*- coding: utf-8 -*-
"""把新媒体配音（逐句）落进游戏资源：下载 → 转 mp3 → 写登记表。

输入：voice-map.tsv（beatId<TAB>音频短链），beats.json（beatId→speaker）
输出：public/audio/voice-new/<beat>.mp3 与 src/data/shenci-new-voices.json
"""
import json
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT.parent  # 会话目录
MAP = SRC / "voicemap.tsv"
BEATS = SRC / "beats.json"
OUT_AUDIO = ROOT / "public" / "audio" / "voice-new"
OUT_JSON = ROOT / "src" / "data" / "shenci-new-voices.json"
TMP = SRC / "_dl"


def safe(beat_id: str) -> str:
    return beat_id.replace(":", "-")


def main():
    OUT_AUDIO.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(exist_ok=True)
    beats = {b["id"]: b for b in json.loads(BEATS.read_text(encoding="utf-8"))}
    rows = []
    for line in MAP.read_text(encoding="utf-8").splitlines():
        if "\t" not in line:
            continue
        beat_id, code = line.split("\t", 1)
        code = code.strip()
        if not code:
            continue
        rows.append((beat_id, f"https://aka.doubaocdn.com/s/{code}"))

    registry = {}
    for beat_id, url in rows:
        name = safe(beat_id) + ".mp3"
        dest = OUT_AUDIO / name
        if not dest.exists():
            raw = TMP / (safe(beat_id) + ".wav")
            urllib.request.urlretrieve(url, raw)
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-i", str(raw),
                 "-ac", "1", "-ar", "24000", "-b:a", "64k", str(dest)],
                check=True)
            raw.unlink(missing_ok=True)
        seconds = float(subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", str(dest)],
            capture_output=True, text=True, check=True).stdout.strip())
        beat = beats.get(beat_id, {})
        registry[beat_id] = {
            "file": f"voice-new/{name}",
            "seconds": round(seconds, 2),
            "speaker": beat.get("speaker", ""),
            "text": beat.get("text", ""),
        }

    OUT_JSON.write_text(
        json.dumps(registry, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"clips={len(registry)} json={OUT_JSON}")


if __name__ == "__main__":
    main()
