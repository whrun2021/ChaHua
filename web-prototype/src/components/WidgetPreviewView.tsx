import React, { useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Download,
  Heart,
  Lock,
  Smartphone,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { BOUQUET_SLOTS, FLOWER_MAP, INCOMING_BLOOM_POOL, UI_COPY } from '../data/botanicals';
import { BouquetConfig, Locale, PlacedFlower } from '../types';
import { BotanicalSVG } from './BotanicalSVG';

interface WidgetPreviewViewProps {
  locale: Locale;
  config: BouquetConfig;
  paused?: boolean;
  onChange: (next: BouquetConfig) => void;
  onBackToArrange: () => void;
  onQuickReply: () => void;
  onOpenPoster: () => void;
}

type ScreenMode = 'home' | 'lock';
type WidgetSize = 'small' | 'medium';

const WALLPAPERS = [
  { id: 'blush', name: { en: 'Blush Silk', zh: '柔雾粉绸' }, bg: 'linear-gradient(155deg, #E8D5CF 0%, #C8A69E 52%, #9A746E 100%)' },
  { id: 'sage', name: { en: 'Sage Morning', zh: '晨光鼠尾草' }, bg: 'linear-gradient(155deg, #DFE6DD 0%, #ACBEAE 55%, #758F79 100%)' },
  { id: 'dusk', name: { en: 'Sunlit Atelier', zh: '午后暖光' }, bg: 'linear-gradient(155deg, #E8D4C2 0%, #C5A188 52%, #8F6D5A 100%)' },
  { id: 'starlit', name: { en: 'Velvet Dusk', zh: '静谧暮夜' }, bg: 'linear-gradient(155deg, #272228 0%, #372F3C 55%, #4A3E52 100%)' },
];

export const WidgetPreviewView: React.FC<WidgetPreviewViewProps> = ({
  locale,
  config,
  paused = false,
  onChange,
  onBackToArrange,
  onQuickReply,
  onOpenPoster,
}) => {
  const [screenMode, setScreenMode] = useState<ScreenMode>('home');
  const [widgetSize, setWidgetSize] = useState<WidgetSize>('medium');
  const [wallpaperIdx, setWallpaperIdx] = useState(2);
  const [bannerText, setBannerText] = useState<string | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const [dropNonce, setDropNonce] = useState(0);
  const [bloomIdx, setBloomIdx] = useState(0);
  const [widgetSheetOpen, setWidgetSheetOpen] = useState(false);

  const t = UI_COPY.widget;
  const currentWallpaper = WALLPAPERS[wallpaperIdx];

  const handleSimulateIncoming = () => {
    const incoming = INCOMING_BLOOM_POOL[bloomIdx % INCOMING_BLOOM_POOL.length];
    setBloomIdx((i) => i + 1);
    setBannerText(incoming.note[locale]);

    window.setTimeout(() => {
      const nextSlotIndex = config.flowers.length % BOUQUET_SLOTS.length;
      const usedSlots = new Set(config.flowers.map((f) => f.slotIndex));
      const freeSlot = BOUQUET_SLOTS.find((s) => !usedSlots.has(s.index));

      let updatedFlowers: PlacedFlower[];
      if (freeSlot) {
        updatedFlowers = [
          ...config.flowers,
          {
            id: `inc-${Date.now()}`,
            flowerId: incoming.flowerId,
            slotIndex: freeSlot.index,
            rotationOffset: 0,
            scale: freeSlot.defaultScale,
          },
        ];
      } else {
        updatedFlowers = config.flowers.map((f, idx) =>
          idx === nextSlotIndex ? { ...f, flowerId: incoming.flowerId } : f
        );
      }

      onChange({
        ...config,
        flowers: updatedFlowers,
        fromName: incoming.from,
        note: incoming.note[locale].replace(/^.*?[:：]\s*/, '').replace(/^[“"]|[”"]$/g, ''),
      });
      setPulseKey((k) => k + 1);
      setDropNonce((d) => d + 1);
    }, 550);

    window.setTimeout(() => {
      setBannerText(null);
    }, 4400);
  };

  return (
    <div className="widget-studio-grid">
      {/* Left: Realistic iPhone 16 Pro Titanium Mockup */}
      <div className="iphone-stage">
        <div className="iphone-hardware-wrap">
          <span className="hw-btn hw-action" aria-hidden="true" />
          <span className="hw-btn hw-vol-up" aria-hidden="true" />
          <span className="hw-btn hw-vol-down" aria-hidden="true" />
          <span className="hw-btn hw-power" aria-hidden="true" />

          <div className="iphone-bezel">
            <div className="iphone-screen" style={{ background: currentWallpaper.bg }}>
              {/* Status Bar & Dynamic Island */}
              <div className="ios-status-bar">
                <span className="ios-time-small">9:41</span>
                <div className="dynamic-island">
                  <span className="island-camera" />
                </div>
                <div className="ios-icons-right">
                  <Wifi size={13} />
                  <span className="battery-pill">
                    <span className="battery-level" />
                  </span>
                </div>
              </div>

              {/* Simulated APNs Push Banner */}
              {bannerText && (
                <div className="ios-push-banner" key={`banner-${pulseKey}`}>
                  <div className="push-app-dot">🌷</div>
                  <div className="push-text-col">
                    <div className="push-title">PetalDrop · {locale === 'zh' ? '刚刚' : 'now'}</div>
                    <div className="push-body">{bannerText}</div>
                  </div>
                </div>
              )}

              {screenMode === 'home' ? (
                <div className="ios-home-layout">
                  {/* PetalDrop Widget */}
                  <button
                    type="button"
                    key={`widget-${pulseKey}`}
                    className={`petal-widget ${widgetSize} ${pulseKey > 0 ? 'widget-bloom-pulse' : ''}`}
                    onClick={() => setWidgetSheetOpen(true)}
                  >
                    {widgetSize === 'medium' ? (
                      <div className="widget-medium-inner">
                        <div className="widget-vase-box">
                          <BotanicalSVG
                            config={config}
                            compact
                            paused={paused || widgetSheetOpen}
                            dropNonce={dropNonce}
                            className="widget-svg"
                          />
                        </div>
                        <div className="widget-info-col">
                          <div className="widget-badge-row">
                            <span className="widget-live-dot" />
                            <span>{t.sharedWith[locale]}</span>
                          </div>
                          <div className="widget-from-title">
                            {config.fromName || 'Maya'} → {config.toName || 'You'}
                          </div>
                          <p className="widget-note-snippet">“{config.note}”</p>
                          <div className="widget-chip-mini">
                            🌷 {config.flowers.length} {locale === 'zh' ? '枝绽放中' : 'blooms'}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="widget-small-inner">
                        <span className="small-widget-tag">
                          <span className="widget-live-dot" />
                          {config.fromName || 'Maya'}
                        </span>
                        <BotanicalSVG
                          config={config}
                          compact
                          paused={paused || widgetSheetOpen}
                          dropNonce={dropNonce}
                          className="widget-svg-small"
                        />
                      </div>
                    )}
                  </button>
                  <div className="widget-caption">PetalDrop</div>

                  {/* Aesthetic companion app icons */}
                  <div className="ios-app-grid">
                    {[
                      { name: 'Photos', bg: 'linear-gradient(135deg,#FFF,#F4E6E1)', icon: '🪷' },
                      { name: 'Spotify', bg: '#212D24', icon: '🎵' },
                      { name: 'Journal', bg: '#F7EFE4', icon: '📖' },
                      { name: 'Camera', bg: '#383432', icon: '📷' },
                    ].map((app) => (
                      <div key={app.name} className="ios-app-item">
                        <div className="ios-app-icon" style={{ background: app.bg }}>
                          {app.icon}
                        </div>
                        <span>{app.name}</span>
                      </div>
                    ))}
                  </div>

                  {/* Glass Dock */}
                  <div className="ios-dock">
                    <div className="dock-icon" style={{ background: '#5AC463' }}>📞</div>
                    <div className="dock-icon" style={{ background: '#4CC764' }}>💬</div>
                    <div className="dock-icon" style={{ background: '#5D9BF3' }}>🧭</div>
                    <div className="dock-icon" style={{ background: '#C57F78' }}>🌷</div>
                  </div>
                </div>
              ) : (
                <div className="ios-lock-layout">
                  <div className="lock-top-meta">
                    <Lock size={13} />
                    <span>Friday, Dec 11</span>
                  </div>
                  <div className="lock-clock">9:41</div>

                  {/* Lock screen widget row */}
                  <div className="lock-widget-row">
                    <div className="lock-circle-widget">
                      <BotanicalSVG config={config} compact animated={false} className="lock-svg" />
                    </div>
                    <div className="lock-rect-widget">
                      <div className="lock-rect-title">
                        🌸 {config.fromName || 'Maya'} · {t.newBloomBadge[locale]}
                      </div>
                      <div className="lock-rect-sub">{config.note}</div>
                    </div>
                  </div>

                  {/* Notification Stack */}
                  <div className="lock-noti-card" onClick={() => setWidgetSheetOpen(true)}>
                    <div className="noti-icon">🌷</div>
                    <div className="noti-content">
                      <div className="noti-head">
                        <strong>PetalDrop</strong>
                        <span>2m ago</span>
                      </div>
                      <p>
                        {config.fromName || 'Maya'}{' '}
                        {locale === 'zh'
                          ? `在你的花瓶新插了 ${
                              FLOWER_MAP[config.flowers[config.flowers.length - 1]?.flowerId ?? 'peony']
                                .name.zh
                            }`
                          : `dropped a ${
                              FLOWER_MAP[config.flowers[config.flowers.length - 1]?.flowerId ?? 'peony']
                                .name.en
                            } into your vase`}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* In-phone Quick Bloom Sheet when user taps the widget */}
              {widgetSheetOpen && (
                <div className="inphone-modal-backdrop" onClick={() => setWidgetSheetOpen(false)}>
                  <div className="inphone-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="inphone-modal-bar" />
                    <div className="inphone-vase-preview">
                      <BotanicalSVG config={config} interactive paused={paused} dropNonce={dropNonce} className="inphone-svg" />
                    </div>
                    <p className="inphone-note">“{config.note}”</p>
                    <div className="inphone-from">— {config.fromName || 'Maya'}</div>
                    <button
                      type="button"
                      className="inphone-reply-btn"
                      onClick={() => {
                        setWidgetSheetOpen(false);
                        onQuickReply();
                      }}
                    >
                      <Heart size={14} />
                      <span>{t.replyQuick[locale]}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="ios-home-indicator" />
            </div>
          </div>
        </div>
        <p className="stage-hint">{t.widgetHint[locale]}</p>
      </div>

      {/* Right: POV Recording & Testing Controls */}
      <aside className="panel-card widget-controls-panel">
        <div>
          <h2 className="panel-heading">{t.title[locale]}</h2>
          <p className="panel-subtext">{t.subtitle[locale]}</p>
        </div>

        <button type="button" className="simulate-bloom-btn" onClick={handleSimulateIncoming}>
          <BellRing size={18} />
          <span>{t.simulateBtn[locale]}</span>
          <Sparkles size={16} />
        </button>

        <div className="control-group">
          <div className="section-label">{t.screenMode[locale]}</div>
          <div className="preset-row">
            <button
              type="button"
              className={`chip-btn ${screenMode === 'home' ? 'active' : ''}`}
              onClick={() => setScreenMode('home')}
            >
              <Smartphone size={14} />
              <span>{t.homeScreen[locale]}</span>
            </button>
            <button
              type="button"
              className={`chip-btn ${screenMode === 'lock' ? 'active' : ''}`}
              onClick={() => setScreenMode('lock')}
            >
              <Lock size={14} />
              <span>{t.lockScreen[locale]}</span>
            </button>
          </div>
        </div>

        {screenMode === 'home' && (
          <div className="control-group">
            <div className="section-label">{t.widgetSize[locale]}</div>
            <div className="preset-row">
              <button
                type="button"
                className={`chip-btn ${widgetSize === 'small' ? 'active' : ''}`}
                onClick={() => setWidgetSize('small')}
              >
                Small (2×2)
              </button>
              <button
                type="button"
                className={`chip-btn ${widgetSize === 'medium' ? 'active' : ''}`}
                onClick={() => setWidgetSize('medium')}
              >
                Medium (4×2)
              </button>
            </div>
          </div>
        )}

        <div className="control-group">
          <div className="section-label">{t.wallpaper[locale]}</div>
          <div className="mood-grid">
            {WALLPAPERS.map((wp, idx) => (
              <button
                key={wp.id}
                type="button"
                className={`mood-card ${wallpaperIdx === idx ? 'active' : ''}`}
                onClick={() => setWallpaperIdx(idx)}
              >
                <span className="mood-orb" style={{ background: wp.bg }} />
                <span>{wp.name[locale]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="panel-footer">
          <button type="button" className="primary-btn" onClick={onOpenPoster}>
            <Download size={16} />
            <span>{t.exportBtn[locale]}</span>
          </button>
          <button type="button" className="secondary-btn full-width" onClick={onBackToArrange}>
            <ArrowLeft size={15} />
            <span>{t.backEdit[locale]}</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
