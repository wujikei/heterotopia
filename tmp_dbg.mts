import { SCENES } from "./src/engine.ts";
import { extraFor, EXTRAS } from "./src/data/extras.ts";
import { loadStory } from "./src/story.ts";
await loadStory();
console.log("scenes", SCENES.length);
for (const c of EXTRAS) {
  const scenes = SCENES.filter(s => s.blocks.some(b => b.tag && extraFor(b.tag)?.key === c.key));
  console.log(c.key, scenes.map(s => s.id).slice(0, 5).join(",") || "NONE");
}
const s = SCENES.find(x => x.id === "1-10");
console.log("1-10 tags:", [...new Set(s?.blocks.map(b => b.tag))].slice(0, 15));
