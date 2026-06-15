import { useAppStore } from '../store/appStore';
import { getTranslation } from '../locales';
import type { TranslationKeys } from '../locales';

export function useTranslation(): TranslationKeys {
  const language = useAppStore((s) => s.language);
  return getTranslation(language);
}
