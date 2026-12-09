import { campaignScenes } from './engine';
import { loadStory } from './story';
import { BACKGROUNDS, charactersForCampaign, endingsForCampaign } from './data/world';
import { CGS } from './data/cgs';
import { EXTRAS, AVAILABLE_EXTRAS } from './data/extras';
import { MODERN_BACKGROUNDS } from './modern';
import { loadProfile, persist } from './storage';
import type { Campaign, EndingId, Profile } from './types';

/** Every chapter, face, print, ending and track the campaign has, as a finished notebook. */
export function fullyUnlocked(base: Profile, campaign: Campaign): Profile {
  const scenes = campaignScenes(campaign);
  const art = new Set(base.art);
  for (const key of Object.keys(BACKGROUNDS)) art.add(key);
  if (campaign === 'overseas') for (const key of Object.keys(MODERN_BACKGROUNDS)) art.add(key);
  for (const cg of CGS) if (cg.file) art.add(cg.file);
  const read = new Set(base.read);
  for (const scene of scenes) scene.blocks.forEach((block, index) => {
    const id = scene.id + ':' + index;
    if (block.tag === '选择') read.add(id);
    else (block.pages ?? block.lines).forEach((_, page) => read.add(id + ':' + page));
  });
  const met = new Set(base.met);
  for (const character of charactersForCampaign(campaign)) met.add(character.key);
  for (const extra of EXTRAS) if (AVAILABLE_EXTRAS.has(extra.key)) met.add(extra.key);
  return {
    ...base,
    campaign: campaign === 'original' ? base.campaign : campaign,
    visited: scenes.map(scene => scene.id),
    read: [...read],
    art: [...art],
    met: [...met],
    endings: Object.keys(endingsForCampaign(campaign)) as EndingId[],
  };
}

export async function unlockEverything(): Promise<boolean> {
  const campaigns: Campaign[] = ['original', 'overseas', 'shenci'];
  let written = 0;
  for (const campaign of campaigns) {
    try { await loadStory(campaign); } catch { continue; }
    if (persist('profile', fullyUnlocked(loadProfile(campaign), campaign), campaign)) written += 1;
  }
  return written === campaigns.length;
}
