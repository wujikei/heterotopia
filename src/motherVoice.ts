import rows from './data/shenci-mother-voices.json';
import type { Beat } from './types';
import { dialectOnly, packedVoiceFor } from './voicePack';

export interface MotherVoice { file: string; seconds: number; text: string; recording: number; sourceRange: number[]; sourceSha256: string }
export const SHENCI_MOTHER_VOICES: Readonly<Partial<Record<string, MotherVoice>>> = rows;
export const motherVoiceEventId = (id: string) => `dialogue:${id}`;

/** Match the exact source page and speaker, never the translated text or a fuzzy keyword. */
export function motherVoiceFor(beat: Beat | null): MotherVoice | undefined {
  if (beat?.kind !== 'text' || beat.speaker !== '母亲') return;
  const entry = SHENCI_MOTHER_VOICES[beat.id];
  return entry?.text === beat.text ? entry : undefined;
}

export interface SpokenLine { file: string; seconds: number }

/**
 * 取声的唯一入口。中文里：沈辞线方言版只给母亲原录音，其余走逐句新配；
 * 英文里只认英文配音；日文与德文不出声，任何语种都不会借到别的语种的录音。
 */
export function spokenVoiceFor(beat: Beat | null): SpokenLine | undefined {
  if (dialectOnly(beat)) {
    const mother = motherVoiceFor(beat);
    return mother ? { file: mother.file, seconds: mother.seconds } : undefined;
  }
  const packed = packedVoiceFor(beat);
  return packed ? { file: packed.file, seconds: packed.seconds } : undefined;
}
