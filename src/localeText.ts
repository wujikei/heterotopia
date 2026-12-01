import type { Language } from './types';
import { presentChoiceLabel, presentStoryText } from './editorial';

export type Catalog = Record<string, string>;
export interface LanguagePack { ui: Catalog; story: Catalog }

/** Source strings are keys only at the display boundary, never engine inputs. */
export function translate(source: string, catalog: Catalog, parameters: unknown[] = []): string {
  const text = catalog[source] ?? source;
  return text.replace(/\{(\d+)\}/g, (token, index: string) => {
    if (Number(index) >= parameters.length) return token;
    const value = parameters[Number(index)];
    return typeof value === 'string' ? catalog[value] ?? value : String(value ?? '');
  });
}

export function storyText(id: string, source: string, pack?: LanguagePack): string {
  const display = presentStoryText(id, source);
  if (!display) return display;
  const memory = id.startsWith('modern-') && /^（“(.+)”——那一边的句子，还留在你心里。）$/.exec(display);
  if (memory && pack?.ui[memory[1]] && pack.ui['那一边的句子，还留在你心里。']) {
    return `“${pack.ui[memory[1]]}” — ${pack.ui['那一边的句子，还留在你心里。']}`;
  }
  if (memory) return display;
  // New-volume translations are page keyed. Dynamic return memories are
  // translated by their displayed phrase, not the template page.
  if (display !== source) return pack?.ui[display] ?? pack?.story[id] ?? display;
  return pack?.story[id] ?? pack?.ui[source] ?? source;
}

export function choiceText(id: string, source: string, pack?: LanguagePack): string {
  const display = presentChoiceLabel(id, source);
  return pack?.ui[display] ?? display;
}

export const LANGUAGES: { id: Language; name: string; html: string }[] = [
  { id: 'zh', name: '中文', html: 'zh-CN' },
  { id: 'en', name: 'English', html: 'en' },
  { id: 'ja', name: '日本語', html: 'ja' },
  { id: 'de', name: 'Deutsch', html: 'de' },
];
export const isLanguage = (value: unknown): value is Language => LANGUAGES.some(language => language.id === value);
