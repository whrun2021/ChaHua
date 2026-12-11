import { Locale } from '../types';

const LOCALE_STORAGE_KEY = 'petaldrop_locale_v1';

/**
 * Detects user language from saved preference or browser navigator.languages.
 * Any Chinese locale (zh, zh-CN, zh-TW, zh-HK, etc.) resolves to 'zh';
 * all other languages cleanly fall back to 'en'.
 */
export function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'zh' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }

  try {
    const candidates =
      navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language];
    for (const lang of candidates) {
      if (!lang) continue;
      const normalized = lang.trim().toLowerCase();
      if (normalized.startsWith('zh')) return 'zh';
      return 'en';
    }
  } catch {
    // Ignore navigator access errors
  }

  return 'en';
}

export function persistLocale(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage errors
  }
}

export function syncDocumentLocale(locale: Locale): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
  document.title =
    locale === 'zh'
      ? 'PetalDrop · 桌面共养花瓶与午后光影插花'
      : 'PetalDrop — Flowers on Their Home Screen';
}
