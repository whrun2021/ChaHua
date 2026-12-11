import React, { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { PAGE_THEMES, PAGE_THEME_MAP, UI_COPY } from '../data/botanicals';
import { Locale, PageThemeId } from '../types';

interface ThemeSwitcherProps {
  themeId: PageThemeId;
  locale: Locale;
  syncMood: boolean;
  onToggleSyncMood: () => void;
  onSelectTheme: (id: PageThemeId) => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  themeId,
  locale,
  syncMood,
  onToggleSyncMood,
  onSelectTheme,
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const activeMeta = PAGE_THEME_MAP[themeId] ?? PAGE_THEMES[0];

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="theme-switcher-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`nav-icon-btn theme-trigger-btn ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`${UI_COPY.theme.buttonLabel[locale]}: ${activeMeta.name[locale]}`}
        onClick={() => setOpen((v) => !v)}
      >
        <Palette size={14} />
        <span className="theme-triad" aria-hidden="true">
          {activeMeta.swatches.map((hex, i) => (
            <span key={i} className="theme-triad-dot" style={{ background: hex }} />
          ))}
        </span>
        <span>{activeMeta.shortName[locale]}</span>
      </button>

      {open && (
        <div
          className="theme-popover"
          role="dialog"
          aria-label={UI_COPY.theme.popoverTitle[locale]}
        >
          <div className="theme-popover-header">
            <div className="theme-popover-title">{UI_COPY.theme.popoverTitle[locale]}</div>
            <div className="theme-popover-sub">{UI_COPY.theme.popoverSubtitle[locale]}</div>
          </div>

          <div className="theme-option-list">
            {PAGE_THEMES.map((theme) => {
              const isActive = theme.id === themeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  className={`theme-option-card ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    onSelectTheme(theme.id);
                  }}
                >
                  <div
                    className="theme-mini-preview"
                    style={{ background: theme.previewBg }}
                    aria-hidden="true"
                  >
                    <div
                      className="theme-mini-card"
                      style={{
                        background: theme.previewCard,
                        borderColor: theme.previewBorder,
                      }}
                    >
                      <span
                        className="theme-mini-bloom"
                        style={{ background: theme.swatches[1] }}
                      />
                      <span
                        className="theme-mini-stem"
                        style={{ background: theme.swatches[2] }}
                      />
                    </div>
                  </div>

                  <div className="theme-option-copy">
                    <div className="theme-option-top">
                      <strong>{theme.name[locale]}</strong>
                      <div className="theme-swatch-row" aria-hidden="true">
                        {theme.swatches.map((hex, idx) => (
                          <span key={idx} className="theme-swatch-pip" style={{ background: hex }} />
                        ))}
                      </div>
                    </div>
                    <div className="theme-option-desc">{theme.tagline[locale]}</div>
                  </div>

                  <span className={`theme-check-badge ${isActive ? 'active' : ''}`}>
                    {isActive && <Check size={13} />}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="theme-sync-row">
            <input
              type="checkbox"
              checked={syncMood}
              onChange={onToggleSyncMood}
            />
            <span>{UI_COPY.theme.syncCanvas[locale]}</span>
          </label>
        </div>
      )}
    </div>
  );
};
