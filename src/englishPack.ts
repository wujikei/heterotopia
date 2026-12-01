import type { LanguagePack } from './localeText';
import opening from './data/locales/en/opening-auto.json';
import overseas from './data/locales/en/overseas-auto.json';
import shenci from './data/locales/en/shenci-auto.json';
import overseasReviewed from './data/locales/en/overseas-reviewed.json';
import reviewed from './data/locales/en/two-volume-reviewed.json';
import volumeUi from './data/locales/en/two-volume-ui.json';
import originalStory from './data/locales/en/story.json';
import originalUi from './data/locales/en/ui.json';

export const englishPack: LanguagePack = {
  ui: { ...overseas.ui, ...shenci.ui, ...opening.ui, ...originalUi, ...volumeUi },
  story: { ...originalStory, ...overseas.story, ...shenci.story, ...opening.story, ...overseasReviewed, ...reviewed },
};
