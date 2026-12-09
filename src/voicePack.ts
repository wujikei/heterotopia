import zhShenci from './data/shenci-new-voices.json';
import zhModern from './data/modern-voices-zh.json';
import enBank from './data/voices-en.json';
import type { Beat } from './types';

/** 沈辞线开场两副人声：方言版沿用母亲本人的录音，新版换成逐句新配。 */
export type VoicePack = 'dialect' | 'new';

export const VOICE_PACK_SCENE = 'shenci-d-0-0';
export const VOICE_PACK_KEY = 'voice-pack';

export interface PackedLine { file: string; seconds: number; speaker: string; text: string }

const ZH: Record<string, PackedLine> = { ...(zhShenci as Record<string, PackedLine>), ...(zhModern as Record<string, PackedLine>) };
const EN: Record<string, PackedLine> = enBank as Record<string, PackedLine>;

let active: VoicePack = 'dialect';
let language = 'zh';

export const voicePack = () => active;
export const setVoicePack = (pack: VoicePack) => { active = pack; };
export const voiceLanguage = () => language;
export const setVoiceLanguage = (lang: string) => { language = lang; };
export const voicePackOf = (choices: Record<string, string> | undefined): VoicePack =>
  choices?.[VOICE_PACK_KEY] === 'new' ? 'new' : 'dialect';
export const packedLineCount = Object.keys(ZH).length + Object.keys(EN).length;

/**
 * 配音跟着界面语言走，绝不跨语种：中配只在中文里出现，英配只在英文里出现，
 * 日文与德文一律安静。方言版只影响沈辞线那位母亲。
 */
export function packedVoiceFor(beat: Beat | null): PackedLine | undefined {
  if (beat?.kind !== 'text') return;
  if (language === 'en') return EN[beat.id];
  if (language !== 'zh') return;
  const entry = ZH[beat.id];
  return entry && entry.text === beat.text ? entry : undefined;
}

export const dialectOnly = (beat: Beat | null) =>
  voiceLanguage() === 'zh' && beat?.id.startsWith('shenci-') === true && active === 'dialect';
