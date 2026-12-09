import { campaignScenes, compileScene, newProfile } from "../src/engine.ts";
import { loadStory } from "../src/story.ts";
await loadStory("overseas");
const p = newProfile("overseas");
const b = compileScene("modern-o-0-1", p, { choices: {}, inventory: [] }).filter(x => x.kind === "text");
for (const x of b) console.log(`${x.id}\t${x.speaker || "旁白"}\t${x.text}`);
