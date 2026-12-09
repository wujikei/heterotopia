import json, subprocess, tempfile
from pathlib import Path
root = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\heterotopia-main")
out = Path(r"C:\Users\24085\Doubao\chats\2026-12-08\new-chat\异托邦·配音与立绘\配音")
reg = json.loads((root/"src/data/voices-en.json").read_text(encoding="utf-8"))
ids = [k for k in reg if k.startswith("modern-o-0-1:") or k.startswith("modern-o-0-2:")]
ids.sort(key=lambda k: (k.split(":")[0], [int(x) for x in k.split(":")[1:]]))
tmp = Path(tempfile.mkdtemp())
parts = []
for n, i in enumerate(ids):
    w = tmp / f"{n:03d}.wav"
    subprocess.run(["ffmpeg","-y","-v","error","-i",str(root/"public/audio"/reg[i]["file"]),"-ac","1","-ar","24000",str(w)],check=True)
    parts.append(w)
gap = tmp/"gap.wav"
subprocess.run(["ffmpeg","-y","-v","error","-f","lavfi","-i","anullsrc=r=24000:cl=mono","-t","0.35",str(gap)],check=True)
seq=[]
for p in parts: seq += [p, gap]
lst = tmp/"list.txt"
lst.write_text("\n".join("file '%s'" % p.as_posix() for p in seq)+"\n", encoding="utf-8")
dest = out/"海外现代线01-02_林越·穿越前·英文配音.mp3"
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",str(lst),"-ac","1","-ar","24000","-b:a","64k",str(dest)],check=True)
dur=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(dest)],capture_output=True,text=True,check=True).stdout.strip()
print(dest.name, round(float(dur),1),"s", len(ids),"clips")
