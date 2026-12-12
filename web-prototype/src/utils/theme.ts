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

export const THEME_CHROME_COLOR: Record<PageThemeId, string> = {
  conservatory: '#faf7f4',
  herbarium: '#f5efe4',
  monet: '#f6ece4',
  ikebana: '#f2f1ec',
  velvet: '#161f1a',
};

export function syncDocumentTheme(theme: PageThemeId): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme === 'velvet' ? 'dark' : 'light';

    const chromeColor = THEME_CHROME_COLOR[theme] ?? THEME_CHROME_COLOR.conservatory;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = chromeColor;
  }
}
