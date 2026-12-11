import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  Hand,
  RotateCcw,
  RotateCw,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Undo2,
  Wind,
} from 'lucide-react';
import {
  BOUQUET_SLOTS,
  ENVELOPES,
  ENVELOPE_MAP,
  FLOWERS,
  FLOWER_MAP,
  GREENERIES,
  MOODS,
  PRESET_RECIPES,
  QUICK_NOTES,
  UI_COPY,
  VASES,
  getDefaultBouquet,
} from '../data/botanicals';
import { BouquetConfig, FlowerId, Locale, PlacedFlower } from '../types';
import { BotanicalSVG, FlowerIconMini } from './BotanicalSVG';
import { EnvelopeSwatchMini } from './EnvelopeStage';

interface ArrangeViewProps {
  locale: Locale;
  config: BouquetConfig;
  paused?: boolean;
  onChange: (next: BouquetConfig) => void;
  onGoWidget: () => void;
  onShareAndReceive: () => void;
  onOpenPoster: () => void;
}

type StudioTab = 'flowers' | 'vase' | 'note';
const TABS: StudioTab[] = ['flowers', 'vase', 'note'];

export const ArrangeView: React.FC<ArrangeViewProps> = ({
  locale,
  config,
  paused = false,
  onChange,
  onGoWidget,
  onShareAndReceive,
  onOpenPoster,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('flowers');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [breezeNonce, setBreezeNonce] = useState(0);
  const [shakeNonce, setShakeNonce] = useState(0);
  const [history, setHistory] = useState<BouquetConfig[]>([]);
  const [hasInteracted, setHasInteracted] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const t = UI_COPY.arrange;

  const selectedFlower = useMemo(
    () => config.flowers.find((f) => f.id === selectedId) ?? null,
    [config.flowers, selectedId]
  );

  const flowerCounts = useMemo(() => {
    const counts = new Map<FlowerId, number>();
    config.flowers.forEach((f) => {
      counts.set(f.flowerId, (counts.get(f.flowerId) ?? 0) + 1);
    });
    return counts;
  }, [config.flowers]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const commitChange = useCallback(
    (next: BouquetConfig, recordHistory = true) => {
      if (recordHistory) {
        setHistory((prev) => [...prev.slice(-19), config]);
      }
      onChange(next);
    },
    [config, onChange]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prevSnapshot = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setSelectedId(null);
    onChange(prevSnapshot);
    showToast(locale === 'zh' ? '已撤销上一步调整' : 'Undid last change');
  }, [history, locale, onChange, showToast]);

  const handleRemoveSelected = useCallback(() => {
    if (!selectedFlower) return;
    commitChange({
      ...config,
      flowers: config.flowers.filter((f) => f.id !== selectedFlower.id),
    });
    setSelectedId(null);
  }, [commitChange, config, selectedFlower]);

  // Keyboard shortcuts: Cmd/Ctrl+Z to Undo, Backspace/Delete to remove selected stem
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.key === 'Backspace' || e.key === 'Delete') && selectedFlower) {
        e.preventDefault();
        handleRemoveSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRemoveSelected, handleUndo, history.length, selectedFlower]);

  const handleAddFlower = (flowerId: FlowerId) => {
    const usedSlots = new Set(config.flowers.map((f) => f.slotIndex));
    const nextSlot = BOUQUET_SLOTS.find((s) => !usedSlots.has(s.index));

    if (!nextSlot) {
      if (selectedFlower) {
        commitChange({
          ...config,
          flowers: config.flowers.map((f) =>
            f.id === selectedFlower.id ? { ...f, flowerId } : f
          ),
        });
        const meta = FLOWER_MAP[flowerId];
        showToast(`${meta.emoji} ${meta.name[locale]} · ${meta.moodTag[locale]}`);
      } else {
        showToast(t.slotFull[locale]);
      }
      return;
    }

    const newFlower: PlacedFlower = {
      id: `fl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      flowerId,
      slotIndex: nextSlot.index,
      rotationOffset: 0,
      scale: nextSlot.defaultScale,
    };
    commitChange({
      ...config,
      flowers: [...config.flowers, newFlower],
    });
    setSelectedId(newFlower.id);
    const meta = FLOWER_MAP[flowerId];
    showToast(`${meta.emoji} ${meta.name[locale]} · ${meta.meaning[locale]}`);
  };

  const handleUpdateSelected = (updater: (item: PlacedFlower) => PlacedFlower) => {
    if (!selectedFlower) return;
    commitChange({
      ...config,
      flowers: config.flowers.map((f) => (f.id === selectedFlower.id ? updater(f) : f)),
    });
  };

  const handleMoveFlower = (id: string, offsetX: number, offsetY: number) => {
    setHasInteracted(true);
    commitChange({
      ...config,
      flowers: config.flowers.map((f) => (f.id === id ? { ...f, offsetX, offsetY } : f)),
    });
  };

  const handleSwapSlot = () => {
    if (!selectedFlower) return;
    const used = new Set(
      config.flowers.filter((f) => f.id !== selectedFlower.id).map((f) => f.slotIndex)
    );
    for (let step = 1; step <= 7; step += 1) {
      const candidate = (selectedFlower.slotIndex + step) % 7;
      if (!used.has(candidate)) {
        handleUpdateSelected((f) => ({
          ...f,
          slotIndex: candidate,
          offsetX: 0,
          offsetY: 0,
        }));
        return;
      }
    }
    const partner = config.flowers.find((f) => f.id !== selectedFlower.id);
    if (partner) {
      const targetSlot = partner.slotIndex;
      const currentSlot = selectedFlower.slotIndex;
      commitChange({
        ...config,
        flowers: config.flowers.map((f) => {
          if (f.id === selectedFlower.id) {
            return { ...f, slotIndex: targetSlot, offsetX: 0, offsetY: 0 };
          }
          if (f.id === partner.id) {
            return { ...f, slotIndex: currentSlot, offsetX: 0, offsetY: 0 };
          }
          return f;
        }),
      });
    }
  };

  const handleSurpriseMe = () => {
    const count = 4 + Math.floor(Math.random() * 3);
    const shuffledFlowers = [...FLOWERS].sort(() => Math.random() - 0.5);
    const placed: PlacedFlower[] = Array.from({ length: count }).map((_, idx) => ({
      id: `rand-${Date.now()}-${idx}`,
      flowerId: shuffledFlowers[idx % shuffledFlowers.length].id,
      slotIndex: idx,
      rotationOffset: Math.round((Math.random() - 0.5) * 10),
      scale: BOUQUET_SLOTS[idx].defaultScale,
    }));
    const randomVase = VASES[Math.floor(Math.random() * VASES.length)].id;
    const randomGreenery = GREENERIES[Math.floor(Math.random() * GREENERIES.length)].id;
    const randomMood = MOODS[Math.floor(Math.random() * MOODS.length)].id;

    commitChange({
      ...config,
      flowers: placed,
      vaseId: randomVase,
      greeneryId: randomGreenery,
      moodId: randomMood,
    });
    setSelectedId(null);
  };

  const activeTabIndex = TABS.indexOf(activeTab);

  return (
    <div className="studio-grid">
      {/* Left: Vase Stage */}
      <section className="stage-card">
        <div className="stage-topbar">
          <div className="stem-progress-wrap">
            <span className="pill-badge">
              {config.flowers.length} / 7 {t.stemsCount[locale]}
            </span>
            <div className="petal-dots" aria-hidden="true">
              {Array.from({ length: 7 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`petal-dot ${idx < config.flowers.length ? 'filled' : ''}`}
                />
              ))}
            </div>
          </div>

          <div className="stage-actions">
            <button
              type="button"
              className="ghost-btn physics-btn"
              onClick={() => {
                setHasInteracted(true);
                setBreezeNonce((n) => n + 1);
              }}
            >
              <Wind size={14} />
              <span>{t.breeze[locale]}</span>
            </button>
            <button
              type="button"
              className="ghost-btn physics-btn"
              onClick={() => {
                setHasInteracted(true);
                setShakeNonce((n) => n + 1);
              }}
            >
              <Hand size={14} />
              <span>{t.shake[locale]}</span>
            </button>
            {history.length > 0 && (
              <button
                type="button"
                className="ghost-btn"
                onClick={handleUndo}
                title={locale === 'zh' ? '撤销 (⌘Z)' : 'Undo (⌘Z)'}
              >
                <Undo2 size={14} />
                <span>{t.undo[locale]}</span>
              </button>
            )}
            <button type="button" className="ghost-btn" onClick={handleSurpriseMe}>
              <Sparkles size={14} />
              <span>{t.surprise[locale]}</span>
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => {
                commitChange(getDefaultBouquet(locale));
                setSelectedId(null);
              }}
            >
              <RotateCcw size={14} />
              <span>{t.clear[locale]}</span>
            </button>
          </div>
        </div>

        <div className="stage-canvas-wrap">
          <BotanicalSVG
            svgRef={svgRef}
            config={config}
            selectedFlowerId={selectedId}
            onSelectFlower={(id) => setSelectedId((prev) => (prev === id ? null : id))}
            onMoveFlower={handleMoveFlower}
            interactive
            paused={paused}
            breezeNonce={breezeNonce}
            shakeNonce={shakeNonce}
            className="stage-svg"
          />

          {toastMsg && <div className="stage-toast">{toastMsg}</div>}
        </div>

        {selectedFlower ? (
          <div className="selected-toolbar">
            <span className="selected-name">
              {FLOWER_MAP[selectedFlower.flowerId].emoji}{' '}
              {FLOWER_MAP[selectedFlower.flowerId].name[locale]}
            </span>
            <div className="selected-controls">
              <button type="button" className="mini-btn" onClick={handleSwapSlot}>
                <ArrowLeftRight size={14} />
                <span>{t.selectedBar.slot[locale]}</span>
              </button>
              <button
                type="button"
                className="mini-btn"
                onClick={() =>
                  handleUpdateSelected((f) => ({ ...f, rotationOffset: f.rotationOffset - 10 }))
                }
              >
                <RotateCcw size={14} />
                <span>-10°</span>
              </button>
              <button
                type="button"
                className="mini-btn"
                onClick={() =>
                  handleUpdateSelected((f) => ({ ...f, rotationOffset: f.rotationOffset + 10 }))
                }
              >
                <RotateCw size={14} />
                <span>+10°</span>
              </button>
              <button
                type="button"
                className="mini-btn"
                onClick={() =>
                  handleUpdateSelected((f) => ({
                    ...f,
                    scale: f.scale >= 1.18 ? 0.82 : Number((f.scale + 0.12).toFixed(2)),
                  }))
                }
              >
                <span>
                  {t.selectedBar.size[locale]} {Math.round(selectedFlower.scale * 100)}%
                </span>
              </button>
              <button type="button" className="mini-btn danger" onClick={handleRemoveSelected}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ) : (
          <p className={`stage-hint ${hasInteracted ? 'is-subtle' : ''}`}>{t.tapTip[locale]}</p>
        )}
      </section>

      {/* Right: Studio Controls */}
      <aside className="panel-card">
        <div className="tab-bar" role="tablist">
          <span
            className="tab-indicator"
            style={{ transform: `translateX(${activeTabIndex * 100}%)` }}
            aria-hidden="true"
          />
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'flowers'}
            className={`tab-btn ${activeTab === 'flowers' ? 'active' : ''}`}
            onClick={() => setActiveTab('flowers')}
          >
            🌸 {t.tabs.flowers[locale]}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vase'}
            className={`tab-btn ${activeTab === 'vase' ? 'active' : ''}`}
            onClick={() => setActiveTab('vase')}
          >
            🏺 {t.tabs.vaseMood[locale]}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'note'}
            className={`tab-btn ${activeTab === 'note' ? 'active' : ''}`}
            onClick={() => setActiveTab('note')}
          >
            💌 {t.tabs.noteSend[locale]}
          </button>
        </div>

        {activeTab === 'flowers' && (
          <div className="panel-section">
            <div className="section-label">{t.presetsLabel[locale]}</div>
            <div className="preset-row">
              {PRESET_RECIPES.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    commitChange(preset.config);
                    setSelectedId(null);
                  }}
                >
                  {preset.label[locale]}
                </button>
              ))}
            </div>

            <div className="flower-grid">
              {FLOWERS.map((flower) => {
                const count = flowerCounts.get(flower.id) ?? 0;
                return (
                  <button
                    key={flower.id}
                    type="button"
                    className={`flower-card ${count > 0 ? 'in-vase' : ''}`}
                    onClick={() => handleAddFlower(flower.id)}
                  >
                    {count > 0 && <span className="flower-count-badge">×{count}</span>}
                    <div className="flower-thumb">
                      <FlowerIconMini flowerId={flower.id} size={48} />
                    </div>
                    <div className="flower-card-name">{flower.name[locale]}</div>
                    <div className="flower-card-tag">{flower.moodTag[locale]}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'vase' && (
          <div className="panel-section">
            <div className="section-label">{t.vaseLabel[locale]}</div>
            <div className="vase-grid">
              {VASES.map((vase) => (
                <button
                  key={vase.id}
                  type="button"
                  className={`vase-card ${config.vaseId === vase.id ? 'active' : ''}`}
                  onClick={() => commitChange({ ...config, vaseId: vase.id })}
                >
                  <img
                    src={vase.assetUrl}
                    alt={vase.name[locale]}
                    className="vase-thumb-img"
                  />
                  <div>
                    <div className="vase-title">{vase.name[locale]}</div>
                    <div className="vase-sub">{vase.subtitle[locale]}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="section-label">{t.greeneryLabel[locale]}</div>
            <div className="preset-row">
              {GREENERIES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`chip-btn ${config.greeneryId === g.id ? 'active' : ''}`}
                  onClick={() => commitChange({ ...config, greeneryId: g.id })}
                >
                  <span className="dot" style={{ backgroundColor: g.accentHex }} />
                  {g.name[locale]}
                </button>
              ))}
            </div>

            <div className="section-label">{t.moodLabel[locale]}</div>
            <div className="mood-grid">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`mood-card ${config.moodId === m.id ? 'active' : ''}`}
                  onClick={() => commitChange({ ...config, moodId: m.id })}
                >
                  <span className="mood-orb-split" aria-hidden="true">
                    <span
                      className="orb-wall"
                      style={{ background: `linear-gradient(180deg, ${m.bgTop}, ${m.bgBottom})` }}
                    />
                    <span className="orb-table" style={{ backgroundColor: m.tableTopHex }} />
                  </span>
                  <span>{m.name[locale]}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'note' && (
          <div className="panel-section">
            <div className="section-label">{t.cardPreviewLabel[locale]}</div>
            {(() => {
              const env = ENVELOPE_MAP[config.envelopeId] ?? ENVELOPE_MAP.linen;
              return (
                <div
                  className="live-note-preview"
                  style={{
                    background: env.paperHex,
                    borderColor: env.borderHex,
                    color: env.inkHex,
                  }}
                >
                  <div className="live-note-to" style={{ color: env.sealLightHex }}>
                    {env.name[locale]} · {locale === 'zh' ? '致' : 'To'}{' '}
                    {config.toName || (locale === 'zh' ? '你' : 'You')}
                  </div>
                  <p className="live-note-body" style={{ color: env.inkHex }}>
                    “{config.note || (locale === 'zh' ? '写一句想说的话吧…' : 'Write a little wish…')}”
                  </p>
                  <div
                    className="live-note-from"
                    style={{ color: env.isDark ? 'rgba(248,242,236,0.75)' : undefined }}
                  >
                    — {config.fromName || 'Maya'}
                  </div>
                </div>
              );
            })()}

            <div className="section-label">{t.envelopeLabel[locale]}</div>
            <div className="envelope-grid">
              {ENVELOPES.map((env) => (
                <button
                  key={env.id}
                  type="button"
                  className={`envelope-option ${config.envelopeId === env.id ? 'active' : ''}`}
                  onClick={() => commitChange({ ...config, envelopeId: env.id })}
                >
                  <EnvelopeSwatchMini envelopeId={env.id} />
                  <div>
                    <div className="vase-title">{env.name[locale]}</div>
                    <div className="vase-sub">{env.subtitle[locale]}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="two-col">
              <label className="field-label">
                <span>{t.fromLabel[locale]}</span>
                <input
                  type="text"
                  maxLength={20}
                  value={config.fromName}
                  onChange={(e) => onChange({ ...config, fromName: e.target.value })}
                  placeholder="Maya"
                />
              </label>
              <label className="field-label">
                <span>{t.toLabel[locale]}</span>
                <input
                  type="text"
                  maxLength={20}
                  value={config.toName}
                  onChange={(e) => onChange({ ...config, toName: e.target.value })}
                  placeholder="Chloe"
                />
              </label>
            </div>

            <label className="field-label">
              <span>{t.noteLabel[locale]}</span>
              <textarea
                rows={3}
                maxLength={140}
                value={config.note}
                onChange={(e) => onChange({ ...config, note: e.target.value })}
              />
              <small className="char-counter">{config.note.length} / 140</small>
            </label>

            <div className="section-label">{t.quickNotesLabel[locale]}</div>
            <div className="quick-notes">
              {QUICK_NOTES[locale].map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="quick-note-btn"
                  onClick={() => commitChange({ ...config, note: q })}
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="section-label">{t.unlockLabel[locale]}</div>
            <div className="preset-row">
              <button
                type="button"
                className={`chip-btn ${config.unlockMode === 'now' ? 'active' : ''}`}
                onClick={() => onChange({ ...config, unlockMode: 'now' })}
              >
                {t.unlockNow[locale]}
              </button>
              <button
                type="button"
                className={`chip-btn ${config.unlockMode === 'date' ? 'active' : ''}`}
                onClick={() => onChange({ ...config, unlockMode: 'date' })}
              >
                {t.unlockDate[locale]}
              </button>
            </div>

            {config.unlockMode === 'date' && (
              <div className="date-picker-box">
                <div className="two-col">
                  <label className="field-label">
                    <span>{locale === 'zh' ? '月份' : 'Month'}</span>
                    <select
                      value={config.unlockMonth}
                      onChange={(e) =>
                        onChange({ ...config, unlockMonth: Number(e.target.value) })
                      }
                    >
                      {Array.from({ length: 12 }).map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field-label">
                    <span>{locale === 'zh' ? '日期' : 'Day'}</span>
                    <select
                      value={config.unlockDay}
                      onChange={(e) => onChange({ ...config, unlockDay: Number(e.target.value) })}
                    >
                      {Array.from({ length: 31 }).map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="privacy-hint">{t.monthDayHint[locale]}</p>
              </div>
            )}
          </div>
        )}

        {/* Sticky Primary Actions */}
        <div className="panel-footer">
          <button type="button" className="primary-btn" onClick={onShareAndReceive}>
            <Send size={16} />
            <span>{t.ctaSendWeb[locale]}</span>
          </button>
          <div className="secondary-actions">
            <button type="button" className="secondary-btn" onClick={onGoWidget}>
              <Smartphone size={15} />
              <span>{t.ctaWidget[locale]}</span>
            </button>
            <button type="button" className="secondary-btn" onClick={onOpenPoster}>
              <Download size={15} />
              <span>{t.ctaExportPng[locale]}</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
