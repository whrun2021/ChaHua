import { PageThemeId } from '../types';

const THEME_STORAGE_KEY = 'petaldrop_page_theme_v1';

const VALID_THEMES = new Set<PageThemeId>([
  'conservatory',
  'herbarium',
  'monet',
  'ikebana',
  'velvet',
]);

export function detectInitialTheme(): PageThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as PageThemeId | null;
    if (saved && VALID_THEMES.has(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage read errors in private browsing
  }
  return 'conservatory';
}

export function persistTheme(theme: PageThemeId): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors
  }
}

export function syncDocumentTheme(theme: PageThemeId): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme === 'velvet' ? 'dark' : 'light';
  }
}
