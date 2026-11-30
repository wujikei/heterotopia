import rows from './data/shenci-mother-voices.json';
import type { Beat } from './types';

export interface MotherVoice { file: string; seconds: number; text: string; recording: number; sourceRange: number[]; sourceSha256: string }
export const SHENCI_MOTHER_VOICES: Readonly<Partial<Record<string, MotherVoice>>> = rows;
export const motherVoiceEventId = (id: string) => `dialogue:${id}`;

/** Match the exact source page and speaker, never the translated text or a fuzzy keyword. */
export function motherVoiceFor(beat: Beat | null): MotherVoice | undefined {
  if (beat?.kind !== 'text' || beat.speaker !== '母亲') return;
  const entry = SHENCI_MOTHER_VOICES[beat.id];
  return entry?.text === beat.text ? entry : undefined;
}
