import { en } from './en';
import { fr } from './fr';
import { rw } from './rw';
import { sw } from './sw';
import type { Language } from '../types';

export const translations = { en, fr, rw, sw };
export type TranslationKeys = typeof en;

export function getTranslation(lang: Language): TranslationKeys {
  return translations[lang] ?? translations.en;
}
