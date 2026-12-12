import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Globe, X } from 'lucide-react';
import { getDefaultBouquet, PAGE_THEME_MAP, UI_COPY } from './data/botanicals';
import { AppMode, BouquetConfig, Locale, PageThemeId, PressedMemory } from './types';
import {
  decodeBouquetFromHash,
  encodeBouquetToHash,
  loadPressedMemories,
  savePressedMemory,
} from './utils/share';
import { detectInitialLocale, persistLocale, syncDocumentLocale } from './utils/locale';
import { detectInitialTheme, persistTheme, syncDocumentTheme } from './utils/theme';
import { ArrangeView } from './components/ArrangeView';
import { WidgetPreviewView } from './components/WidgetPreviewView';
import { ReceiverView } from './components/ReceiverView';
import { BotanicalSVG } from './components/BotanicalSVG';
import { PosterModal } from './components/PosterModal';
import { EnvelopeStage } from './components/EnvelopeStage';
import { ThemeSwitcher } from './components/ThemeSwitcher';

const MODES: AppMode[] = ['arrange', 'widget', 'receiver'];

export const App: React.FC = () => {
  const [locale, setLocale] = useState<Locale>(() => detectInitialLocale());
  const [themeId, setThemeId] = useState<PageThemeId>(() => detectInitialTheme());
  const [syncThemeMood, setSyncThemeMood] = useState(true);
  const [mode, setMode] = useState<AppMode>('arrange');
  const [config, setConfig] = useState<BouquetConfig>(() =>
    getDefaultBouquet(detectInitialLocale())
  );
  const [memories, setMemories] = useState<PressedMemory[]>([]);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [sealingOpen, setSealingOpen] = useState(false);
  const [receiverKey, setReceiverKey] = useState(0);
  const [globalToast, setGlobalToast] = useState<string | null>(null);

  useEffect(() => {
    syncDocumentLocale(locale);
  }, [locale]);

  useEffect(() => {
    syncDocumentTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    setMemories(loadPressedMemories());
    const decoded = decodeBouquetFromHash(window.location.hash);
    if (decoded) {
      setConfig(decoded);
      setMode('receiver');
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (sealingOpen) setSealingOpen(false);
        else if (posterOpen) setPosterOpen(false);
        else if (archiveOpen) setArchiveOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sealingOpen, posterOpen, archiveOpen]);

  const showGlobalToast = useCallback((msg: string) => {
    setGlobalToast(msg);
    window.setTimeout(() => {
      setGlobalToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const shareUrl = useMemo(() => {
    const hash = encodeBouquetToHash(config);
    return `${window.location.origin}${window.location.pathname}${hash}`;
  }, [config]);

  const handleToggleLocale = () => {
    const nextLocale: Locale = locale === 'en' ? 'zh' : 'en';
    const prevDefault = getDefaultBouquet(locale);
    const nextDefault = getDefaultBouquet(nextLocale);

    setLocale(nextLocale);
    persistLocale(nextLocale);

    setConfig((curr) => {
      const isUntouchedNote = curr.note === prevDefault.note;
      const isUntouchedNames =
        curr.fromName === prevDefault.fromName && curr.toName === prevDefault.toName;
      if (!isUntouchedNote && !isUntouchedNames) return curr;
      return {
        ...curr,
        fromName: isUntouchedNames ? nextDefault.fromName : curr.fromName,
        toName: isUntouchedNames ? nextDefault.toName : curr.toName,
        note: isUntouchedNote ? nextDefault.note : curr.note,
      };
    });
  };

  const handleShareAndReceive = async () => {
    const hash = encodeBouquetToHash(config);
    window.history.replaceState(null, '', hash);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      // Clipboard optional in non-HTTPS environments
    }
    setSealingOpen(true);
  };

  const handleSealingComplete = useCallback(() => {
    setSealingOpen(false);
    setReceiverKey((k) => k + 1);
    setMode('receiver');
    showGlobalToast(UI_COPY.arrange.ctaCopied[locale]);
  }, [locale, showGlobalToast]);

  const handleSendBack = () => {
    setConfig((prev) => ({
      ...prev,
      fromName: prev.toName || (locale === 'zh' ? '小满' : 'Chloe'),
      toName: prev.fromName || (locale === 'zh' ? '林晚' : 'Maya'),
      note:
        locale === 'zh'
          ? '收到你的小花啦，也回赠你一枝今日份的温柔 🌷'
          : 'Got your flowers! Sending a fresh bloom right back to your vase 🌷',
      unlockMode: 'now',
    }));
    setMode('arrange');
  };

  const handleSaveMemory = () => {
    const updated = savePressedMemory(config);
    setMemories(updated);
  };

  const handleSelectTheme = useCallback(
    (nextTheme: PageThemeId) => {
      setThemeId(nextTheme);
      persistTheme(nextTheme);
      const themeMeta = PAGE_THEME_MAP[nextTheme];
      if (syncThemeMood && themeMeta) {
        setConfig((curr) => ({ ...curr, moodId: themeMeta.recommendedMoodId }));
      }
      showGlobalToast(`${UI_COPY.theme.switchedToast[locale]} · ${themeMeta.name[locale]}`);
    },
    [locale, showGlobalToast, syncThemeMood]
  );

  const activeModeIndex = MODES.indexOf(mode);
  const stagePaused = sealingOpen || posterOpen || archiveOpen;

  return (
    <div className="app-root" data-theme={themeId}>
      <header className="top-nav">
        <div className="brand-block">
          <span className="brand-mark">🌷</span>
          <div>
            <div className="brand-name">PetalDrop</div>
            <div className="brand-tag">{UI_COPY.brandTagline[locale]}</div>
          </div>
        </div>

        <nav className="mode-switcher" aria-label="Prototype Modes">
          <span
            className="mode-indicator"
            style={{ transform: `translateX(${activeModeIndex * 100}%)` }}
            aria-hidden="true"
          />
          <button
            type="button"
            className={`mode-pill ${mode === 'arrange' ? 'active' : ''}`}
            onClick={() => setMode('arrange')}
          >
            💐 {UI_COPY.nav.arrange[locale]}
          </button>
          <button
            type="button"
            className={`mode-pill ${mode === 'widget' ? 'active' : ''}`}
            onClick={() => setMode('widget')}
          >
            📱 {UI_COPY.nav.widget[locale]}
          </button>
          <button
            type="button"
            className={`mode-pill ${mode === 'receiver' ? 'active' : ''}`}
            onClick={() => {
              setReceiverKey((k) => k + 1);
              setMode('receiver');
            }}
          >
            💌 {UI_COPY.nav.receiver[locale]}
          </button>
        </nav>

        <div className="nav-right">
          <ThemeSwitcher
            themeId={themeId}
            locale={locale}
            syncMood={syncThemeMood}
            onToggleSyncMood={() => setSyncThemeMood((v) => !v)}
            onSelectTheme={handleSelectTheme}
          />

          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => setArchiveOpen(true)}
          >
            <BookOpen size={15} />
            <span className="nav-btn-label">{UI_COPY.nav.archive[locale]}</span>
            <span className="count-badge">{memories.length}</span>
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            onClick={handleToggleLocale}
            aria-label="Switch language"
          >
            <Globe size={15} />
            <span>{locale === 'en' ? '中文' : 'EN'}</span>
          </button>
        </div>
      </header>

      {globalToast && <div className="global-copy-banner">{globalToast}</div>}

      <main className="main-container">
        {mode === 'arrange' && (
          <ArrangeView
            locale={locale}
            config={config}
            paused={stagePaused}
            onChange={setConfig}
            onGoWidget={() => setMode('widget')}
            onShareAndReceive={handleShareAndReceive}
            onOpenPoster={() => setPosterOpen(true)}
          />
        )}

        {mode === 'widget' && (
          <WidgetPreviewView
            locale={locale}
            config={config}
            paused={stagePaused}
            onChange={setConfig}
            onBackToArrange={() => setMode('arrange')}
            onQuickReply={handleSendBack}
            onOpenPoster={() => setPosterOpen(true)}
          />
        )}

        {mode === 'receiver' && (
          <ReceiverView
            key={receiverKey}
            locale={locale}
            config={config}
            shareUrl={shareUrl}
            paused={stagePaused}
            onGoWidget={() => setMode('widget')}
            onSendBack={handleSendBack}
            onSaveMemory={handleSaveMemory}
            onOpenPoster={() => setPosterOpen(true)}
          />
        )}
      </main>

      {/* Sealing Envelope Ceremony Modal (when sending a bouquet) */}
      {sealingOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="sealing-modal">
            <EnvelopeStage
              mode="seal"
              config={config}
              locale={locale}
              onComplete={handleSealingComplete}
            />
          </div>
        </div>
      )}

      <PosterModal
        open={posterOpen}
        locale={locale}
        config={config}
        onClose={() => setPosterOpen(false)}
        onDownloaded={showGlobalToast}
      />

      {/* Pressed Flower Archive Drawer */}
      {archiveOpen && (
        <div className="drawer-backdrop" onClick={() => setArchiveOpen(false)}>
          <aside className="archive-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h3>{UI_COPY.archive.title[locale]}</h3>
                <p>{UI_COPY.archive.subtitle[locale]}</p>
              </div>
              <button
                type="button"
                className="close-icon-btn"
                onClick={() => setArchiveOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="archive-list">
              {memories.length === 0 ? (
                <p className="archive-empty">{UI_COPY.archive.empty[locale]}</p>
              ) : (
                memories.map((mem) => (
                  <div key={mem.id} className="archive-item">
                    <div className="archive-thumb">
                      <BotanicalSVG config={mem.config} compact animated={false} className="archive-svg" />
                    </div>
                    <div className="archive-meta">
                      <div className="archive-date">
                        {mem.createdAt} · {mem.config.fromName || 'Maya'} →{' '}
                        {mem.config.toName || 'You'}
                      </div>
                      <p className="archive-note">“{mem.config.note}”</p>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => {
                          setConfig(mem.config);
                          setReceiverKey((k) => k + 1);
                          setMode('receiver');
                          setArchiveOpen(false);
                        }}
                      >
                        {UI_COPY.archive.loadBtn[locale]}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default App;
