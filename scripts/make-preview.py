import json, subprocess
from pathlib import Path
root = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main")
reg = json.loads((root / "src/data/modern-voices-zh.json").read_text(encoding="utf-8"))
ids = sorted([k for k in reg if k.startswith("modern-o-0-1:")], key=lambda k: [int(x) for x in k.split(":")[1:]])
out = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\异托邦·配音与立绘\配音")
out.mkdir(parents=True, exist_ok=True)
lst = out / "_o01.txt"
lines = []
for i in ids:
    f = root / "public/audio" / reg[i]["file"]
    lines.append("file '%s'" % str(f).replace("\\", "/"))
    lines.append("file '%s'" % str(out / "_gap.wav").replace("\\", "/"))
subprocess.run(["ffmpeg","-y","-v","error","-f","lavfi","-i","anullsrc=r=24000:cl=mono","-t","0.35", str(out/"_gap.wav")], check=True)
lst.write_text("\n".join(lines) + "\n", encoding="utf-8")
dest = out / "海外现代线01_问字摊·中文配音试听.mp3"
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",str(lst),"-ac","1","-ar","24000","-b:a","64k",str(dest)], check=True)
dur = subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(dest)],capture_output=True,text=True,check=True).stdout.strip()
print(dest.name, round(float(dur),1), "s", len(ids), "clips")
lst.unlink(missing_ok=True); (out/"_gap.wav").unlink(missing_ok=True)
