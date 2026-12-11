import React, { useCallback, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Heart,
  Lock,
  RotateCcw,
  Smartphone,
  Sparkles,
  Wind,
} from 'lucide-react';
import { FLOWER_MAP, UI_COPY } from '../data/botanicals';
import { BouquetConfig, FlowerId, Locale } from '../types';
import { BotanicalSVG } from './BotanicalSVG';
import { EnvelopeStage } from './EnvelopeStage';

interface ReceiverViewProps {
  locale: Locale;
  config: BouquetConfig;
  shareUrl: string;
  paused?: boolean;
  onGoWidget: () => void;
  onSendBack: () => void;
  onSaveMemory: () => void;
  onOpenPoster: () => void;
}

export const ReceiverView: React.FC<ReceiverViewProps> = ({
  locale,
  config,
  shareUrl,
  paused = false,
  onGoWidget,
  onSendBack,
  onSaveMemory,
  onOpenPoster,
}) => {
  const [unwrapped, setUnwrapped] = useState(false);
  const [earlyPeek, setEarlyPeek] = useState(false);
  const [highlightType, setHighlightType] = useState<FlowerId | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [breezeNonce, setBreezeNonce] = useState(0);

  const t = UI_COPY.receiver;

  const isDateLocked = useMemo(() => {
    if (config.unlockMode !== 'date' || earlyPeek) return false;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentDay = now.getDate();
    if (currentMonth < config.unlockMonth) return true;
    if (currentMonth === config.unlockMonth && currentDay < config.unlockDay) return true;
    return false;
  }, [config.unlockMode, config.unlockMonth, config.unlockDay, earlyPeek]);

  const uniqueFlowerTypes = useMemo(() => {
    const seen = new Set<FlowerId>();
    const list: FlowerId[] = [];
    config.flowers.forEach((f) => {
      if (!seen.has(f.flowerId)) {
        seen.add(f.flowerId);
        list.push(f.flowerId);
      }
    });
    return list;
  }, [config.flowers]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleUnwrapComplete = useCallback(() => {
    setUnwrapped(true);
    window.setTimeout(() => setBreezeNonce((n) => n + 1), 180);
  }, []);

  if (!unwrapped) {
    return (
      <div className="receiver-shell">
        <div className="envelope-card">
          <div className="envelope-inner-frame">
            <EnvelopeStage
              mode="open"
              config={config}
              locale={locale}
              onComplete={handleUnwrapComplete}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="receiver-shell">
      <div className="receiver-card">
        <div className="receiver-vase-wrap">
          <BotanicalSVG
            config={config}
            interactive={!isDateLocked}
            paused={paused}
            breezeNonce={breezeNonce}
            locked={isDateLocked}
            highlightedFlowerType={highlightType}
            className="receiver-svg"
          />
        </div>

        {isDateLocked ? (
          <div className="locked-box">
            <div className="locked-pill">
              <Lock size={14} />
              <span>
                {t.lockedTitle[locale]} {config.unlockMonth}/{config.unlockDay}
              </span>
            </div>
            <p className="locked-sub">{t.lockedSub[locale]}</p>
            <button type="button" className="ghost-btn" onClick={() => setEarlyPeek(true)}>
              <Sparkles size={14} />
              <span>{t.demoReveal[locale]}</span>
            </button>
          </div>
        ) : (
          <>
            <div className="receiver-note-card">
              <p className="receiver-note-text">“{config.note}”</p>
              <div className="receiver-signature">
                — {config.fromName || 'Maya'}
                {config.toName ? ` → ${config.toName}` : ''}
              </div>
            </div>

            <div className="flower-language-box">
              <p className="language-hint">{t.tapMeaning[locale]}</p>
              <div className="language-chips">
                {uniqueFlowerTypes.map((fid) => {
                  const meta = FLOWER_MAP[fid];
                  const active = highlightType === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      className={`lang-chip ${active ? 'active' : ''}`}
                      onClick={() => setHighlightType((prev) => (prev === fid ? null : fid))}
                    >
                      <span>{meta.emoji}</span>
                      <strong>{meta.name[locale]}</strong>
                      <span>· {meta.meaning[locale]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="receiver-utility-row">
              <button
                type="button"
                className="ghost-btn physics-btn"
                onClick={() => setBreezeNonce((n) => n + 1)}
              >
                <Wind size={15} />
                <span>{UI_COPY.arrange.breeze[locale]}</span>
              </button>

              <button
                type="button"
                className={`ghost-btn ${saved ? 'saved-state' : ''}`}
                onClick={() => {
                  if (!saved) {
                    onSaveMemory();
                    setSaved(true);
                  }
                }}
              >
                {saved ? <Check size={15} /> : <Bookmark size={15} />}
                <span>{saved ? t.savedArchive[locale] : t.saveArchive[locale]}</span>
              </button>

              <button type="button" className="ghost-btn" onClick={onOpenPoster}>
                <Download size={15} />
                <span>{t.exportPoster[locale]}</span>
              </button>

              <button type="button" className="ghost-btn" onClick={handleCopyLink}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? UI_COPY.arrange.ctaCopied[locale] : t.copyLink[locale]}</span>
              </button>

              <button
                type="button"
                className="ghost-btn"
                onClick={() => setUnwrapped(false)}
              >
                <RotateCcw size={14} />
                <span>{UI_COPY.envelope.replayUnwrap[locale]}</span>
              </button>
            </div>
          </>
        )}

        {/* Direction A Web-to-Widget Conversion Funnel */}
        <div className="funnel-banner">
          <div className="funnel-badge">✨ Web-to-Widget Funnel</div>
          <h3>{t.funnelTitle[locale]}</h3>
          <p>{t.funnelDesc[locale]}</p>
          <div className="funnel-ctas">
            <button type="button" className="primary-btn" onClick={onGoWidget}>
              <Smartphone size={16} />
              <span>{t.funnelCtaPrimary[locale]}</span>
            </button>
            <button type="button" className="secondary-btn" onClick={onSendBack}>
              <Heart size={15} />
              <span>{t.funnelCtaSecondary[locale]}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
