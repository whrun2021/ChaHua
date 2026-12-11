import React, { useEffect, useRef, useState } from 'react';
import { ENVELOPE_MAP, UI_COPY } from '../data/botanicals';
import { BouquetConfig, EnvelopeId, Locale } from '../types';
import { BotanicalSVG } from './BotanicalSVG';

export const EnvelopeSwatchMini: React.FC<{ envelopeId: EnvelopeId }> = ({ envelopeId }) => {
  const env = ENVELOPE_MAP[envelopeId];
  return (
    <svg width="46" height="32" viewBox="0 0 46 32" aria-hidden="true" className="env-swatch-svg">
      <rect
        x="1"
        y="2"
        width="44"
        height="28"
        rx="4"
        fill={env.paperHex}
        stroke={env.borderHex}
        strokeWidth="1.4"
      />
      <path d="M 2,3 L 23,18 L 44,3" fill={env.paperShadeHex} stroke={env.borderHex} strokeWidth="1.2" />
      <path d="M 2,29 L 17,15 M 44,29 L 29,15" stroke={env.borderHex} strokeWidth="1" opacity="0.7" />
      <circle cx="23" cy="18" r="4.5" fill={env.sealLightHex} stroke={env.sealDarkHex} strokeWidth="0.9" />
    </svg>
  );
};

interface EnvelopeStageProps {
  mode: 'seal' | 'open';
  config: BouquetConfig;
  locale: Locale;
  onComplete: () => void;
}

type SealStep = 'ready' | 'tuck' | 'fold' | 'stamp' | 'done';
type OpenStep = 'sealed' | 'unseal' | 'open' | 'rise' | 'handoff';

export const EnvelopeStage: React.FC<EnvelopeStageProps> = ({
  mode,
  config,
  locale,
  onComplete,
}) => {
  const env = ENVELOPE_MAP[config.envelopeId] ?? ENVELOPE_MAP.linen;
  const [sealStep, setSealStep] = useState<SealStep>('ready');
  const [openStep, setOpenStep] = useState<OpenStep>('sealed');
  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);
  const completedRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    rafsRef.current.forEach((id) => window.cancelAnimationFrame(id));
    rafsRef.current = [];
  };

  useEffect(() => {
    completedRef.current = false;
    clearTimers();

    if (mode !== 'seal') {
      setOpenStep('sealed');
      return clearTimers;
    }

    setSealStep('ready');
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      timersRef.current.push(
        window.setTimeout(() => setSealStep('done'), 140),
        window.setTimeout(() => {
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        }, 360)
      );
      return clearTimers;
    }

    const raf1 = window.requestAnimationFrame(() => {
      const raf2 = window.requestAnimationFrame(() => {
        setSealStep('tuck');
      });
      rafsRef.current.push(raf2);
    });
    rafsRef.current.push(raf1);

    timersRef.current.push(
      window.setTimeout(() => setSealStep('fold'), 480),
      window.setTimeout(() => setSealStep('stamp'), 920),
      window.setTimeout(() => setSealStep('done'), 1280),
      window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
      }, 1680)
    );

    return clearTimers;
  }, [mode, config.envelopeId, onComplete]);

  const handleTapWaxSeal = () => {
    if (mode !== 'open' || openStep !== 'sealed') return;
    clearTimers();

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setOpenStep('handoff');
      timersRef.current.push(
        window.setTimeout(() => {
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        }, 200)
      );
      return;
    }

    setOpenStep('unseal');
    timersRef.current.push(
      window.setTimeout(() => setOpenStep('open'), 180),
      window.setTimeout(() => setOpenStep('rise'), 480),
      window.setTimeout(() => setOpenStep('handoff'), 1040),
      window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
      }, 1260)
    );
  };

  const handleSkip = () => {
    clearTimers();
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  };

  const isFlapOpen =
    mode === 'seal'
      ? sealStep === 'ready' || sealStep === 'tuck'
      : openStep === 'open' || openStep === 'rise' || openStep === 'handoff';

  const isCardOut =
    mode === 'seal'
      ? sealStep === 'ready'
      : openStep === 'rise' || openStep === 'handoff';

  const isSealVisible =
    mode === 'seal'
      ? sealStep === 'stamp' || sealStep === 'done'
      : openStep === 'sealed';

  const isSealPressing = mode === 'seal' && sealStep === 'stamp';
  const isSealFading = mode === 'open' && openStep !== 'sealed';
  const isHandoff = mode === 'open' && openStep === 'handoff';

  let statusLabel = '';
  if (mode === 'seal') {
    if (sealStep === 'ready' || sealStep === 'tuck') statusLabel = UI_COPY.envelope.sealingTuck[locale];
    else if (sealStep === 'fold') statusLabel = UI_COPY.envelope.sealingFold[locale];
    else statusLabel = UI_COPY.envelope.sealingDone[locale];
  } else {
    if (openStep === 'unseal') statusLabel = UI_COPY.envelope.unsealing[locale];
    else if (openStep === 'open' || openStep === 'rise' || openStep === 'handoff') {
      statusLabel = UI_COPY.envelope.opening[locale];
    }
  }

  return (
    <div className={`env3d-wrapper ${isHandoff ? 'is-handoff' : ''}`}>
      {mode === 'open' && (
        <div className={`env-header-copy ${openStep !== 'sealed' ? 'is-fading' : ''}`}>
          <div className="envelope-tag">{UI_COPY.receiver.sealedTag[locale]}</div>
          <h1 className="envelope-title">
            {UI_COPY.receiver.sealedTitle[locale]}{' '}
            {config.toName || (locale === 'zh' ? '你' : 'You')}
          </h1>
          <p className="envelope-from">
            {UI_COPY.receiver.fromPrefix[locale]}:{' '}
            <strong>{config.fromName || 'Maya'}</strong>
          </p>
        </div>
      )}

      <div
        className={`env3d-scene ${isFlapOpen ? 'flap-is-open' : 'flap-is-closed'} ${
          isCardOut ? 'card-is-out' : 'card-is-inside'
        }`}
      >
        {/* Layer 1: Envelope Back & Inner Liner */}
        <div
          className="env3d-back"
          style={{
            background: env.linerHex,
            borderColor: env.borderHex,
          }}
        >
          <div
            className="env3d-liner-pattern"
            style={{
              backgroundImage: `radial-gradient(${env.borderHex}44 1px, transparent 1px)`,
              backgroundSize: '14px 14px',
            }}
          />
        </div>

        {/* Layer 2: Rising / Tucking Bouquet Letter Card */}
        <div className="env3d-letter">
          <div className="env3d-letter-inner">
            <BotanicalSVG config={config} compact animated={false} className="env3d-mini-bouquet" />
            <div className="env3d-letter-meta">
              <span>
                {config.fromName || 'Maya'} → {config.toName || (locale === 'zh' ? '你' : 'You')}
              </span>
            </div>
          </div>
        </div>

        {/* Layer 3: Front Pocket (SVG crisp fold lines masking card inside) */}
        <div className="env3d-pocket">
          <svg viewBox="0 0 340 230" className="env3d-pocket-svg" aria-hidden="true">
            {/* Left & Right side flaps */}
            <polygon
              points="0,0 170,122 0,230"
              fill={env.paperShadeHex}
              stroke={env.borderHex}
              strokeWidth="1"
            />
            <polygon
              points="340,0 170,122 340,230"
              fill={env.paperShadeHex}
              stroke={env.borderHex}
              strokeWidth="1"
            />
            {/* Bottom front triangular pocket */}
            <polygon
              points="0,230 170,104 340,230"
              fill={env.paperHex}
              stroke={env.borderHex}
              strokeWidth="1.2"
            />
          </svg>

          {/* Front stationery recipient imprint when sealed */}
          {!isCardOut && (
            <div
              className="env3d-front-address"
              style={{ color: env.inkHex }}
            >
              <span className="env-addr-label">{env.name[locale]}</span>
              <span className="env-addr-names">
                {config.toName
                  ? `${locale === 'zh' ? '致' : 'To'} ${config.toName}`
                  : locale === 'zh'
                    ? '专属花礼'
                    : 'Fresh Blooms'}
              </span>
            </div>
          )}
        </div>

        {/* Layer 4: 3D Folding Top Flap */}
        <div className={`env3d-flap ${isFlapOpen ? 'is-open' : 'is-closed'}`}>
          {/* Outer front face (visible when folded closed) */}
          <div className="env3d-flap-face env3d-flap-front">
            <svg viewBox="0 0 340 132" className="env3d-flap-svg" aria-hidden="true">
              <path
                d="M 0,14 Q 0,0 14,0 L 326,0 Q 340,0 340,14 L 178,124 Q 170,130 162,124 Z"
                fill={env.paperHex}
                stroke={env.borderHex}
                strokeWidth="1.3"
              />
            </svg>
          </div>

          {/* Inner liner face (visible when flipped upward open; inverted so wide base stays on hinge) */}
          <div className="env3d-flap-face env3d-flap-back">
            <svg viewBox="0 0 340 132" className="env3d-flap-svg" aria-hidden="true">
              <path
                d="M 0,118 Q 0,132 14,132 L 326,132 Q 340,132 340,118 L 178,8 Q 170,2 162,8 Z"
                fill={env.linerHex}
                stroke={env.borderHex}
                strokeWidth="1.3"
              />
            </svg>
          </div>
        </div>

        {/* Layer 5: Interactive 3D Wax Seal */}
        <button
          type="button"
          className={`env3d-seal ${isSealVisible ? 'is-visible' : ''} ${
            isSealPressing ? 'is-stamping' : ''
          } ${isSealFading ? 'is-breaking' : ''}`}
          style={{
            background: `radial-gradient(circle at 34% 30%, ${env.sealLightHex}, ${env.sealDarkHex} 76%)`,
            pointerEvents: mode === 'open' && openStep === 'sealed' ? 'auto' : 'none',
          }}
          onClick={handleTapWaxSeal}
          aria-label={UI_COPY.receiver.openSeal[locale]}
        >
          <span>🌷</span>
        </button>
      </div>

      {/* Prompt / Status Footer */}
      {mode === 'open' && openStep === 'sealed' ? (
        <button type="button" className="env-tap-prompt" onClick={handleTapWaxSeal}>
          {UI_COPY.receiver.openSeal[locale]}
        </button>
      ) : (
        <div className="env-status-row">
          <span className="env-status-pill">{statusLabel}</span>
          {mode === 'seal' && (
            <button type="button" className="env-skip-btn" onClick={handleSkip}>
              {UI_COPY.envelope.skip[locale]} →
            </button>
          )}
        </div>
      )}
    </div>
  );
};
