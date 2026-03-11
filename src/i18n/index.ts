import { tr } from './tr';
import { en } from './en';

export type Language = 'tr' | 'en';

export const translations = { tr, en } as const;

export function t(key: string, lang: Language = 'tr'): string {
  return translations[lang][key] || key;
}
