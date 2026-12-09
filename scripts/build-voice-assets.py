# -*- coding: utf-8 -*-
"""逐句配音落盘（多线、多语种通用版）。

输入：jobs JSON
[
  {
    "audioDir": "public/audio/voice-zh-modern",
    "registry": "src/data/modern-voices-zh.json",
    "entries": [{"id": "modern-o-0-1:2:0", "url": "https://...", "speaker": "旁白", "text": "……"}]
  }
]
输出：转好的 mp3 与登记表（键 beatId，值 file/seconds/speaker/text）。
"""
import json
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TMP = ROOT / "artifacts" / "_dl"


def safe(beat_id: str) -> str:
    return beat_id.replace(":", "-")


def fetch(url: str, dest: Path) -> None:
    raw = TMP / (dest.stem + ".wav")
    urllib.request.urlretrieve(url, raw)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(raw),
         "-ac", "1", "-ar", "24000", "-b:a", "64k", str(dest)],
        check=True)
    raw.unlink(missing_ok=True)


def main() -> None:
    jobs = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    TMP.mkdir(parents=True, exist_ok=True)
    for job in jobs:
        audio_dir = ROOT / job["audioDir"]
        registry_path = ROOT / job["registry"]
        audio_dir.mkdir(parents=True, exist_ok=True)
        existed = json.loads(registry_path.read_text(encoding="utf-8")) if registry_path.exists() else {}
        registry = dict(existed)
        for entry in job["entries"]:
            name = safe(entry["id"]) + ".mp3"
            dest = audio_dir / name
            if not dest.exists():
                fetch(entry["url"], dest)
            seconds = float(subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration",
                 "-of", "csv=p=0", str(dest)],
                capture_output=True, text=True, check=True).stdout.strip())
            registry[entry["id"]] = {
                "file": f"{audio_dir.name}/{name}",
                "seconds": round(seconds, 2),
                "speaker": entry.get("speaker", ""),
                "text": entry.get("text", ""),
            }
        registry_path.write_text(json.dumps(registry, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{job['registry']}: {len(registry)} clips")


if __name__ == "__main__":
    main()
