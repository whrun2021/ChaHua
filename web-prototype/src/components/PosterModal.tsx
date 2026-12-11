import React, { useEffect, useState } from 'react';
import { Download, Sparkles, X } from 'lucide-react';
import { UI_COPY } from '../data/botanicals';
import { BouquetConfig, Locale, PosterAspect, PosterTemplate } from '../types';
import { downloadPosterPng, renderPosterDataUrl } from '../utils/share';

interface PosterModalProps {
  open: boolean;
  locale: Locale;
  config: BouquetConfig;
  onClose: () => void;
  onDownloaded?: (msg: string) => void;
}

const TEMPLATES: PosterTemplate[] = ['editorial', 'polaroid', 'minimal'];
const ASPECTS: PosterAspect[] = ['9:16', '3:4'];

export const PosterModal: React.FC<PosterModalProps> = ({
  open,
  locale,
  config,
  onClose,
  onDownloaded,
}) => {
  const [template, setTemplate] = useState<PosterTemplate>('editorial');
  const [aspect, setAspect] = useState<PosterAspect>('9:16');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [rendering, setRendering] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const t = UI_COPY.poster;

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    setRendering(true);

    renderPosterDataUrl(config, locale, template, aspect)
      .then((url) => {
        if (!cancelled && url) {
          setPreviewUrl(url);
        }
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, config, locale, template, aspect]);

  if (!open) return null;

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadPosterPng(config, locale, template, aspect);
      onDownloaded?.(
        locale === 'zh'
          ? `已下载高清 ${aspect} 海报 PNG`
          : `Downloaded high-res ${aspect} poster PNG`
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={t.title[locale]}>
      <div className="poster-modal" onClick={(e) => e.stopPropagation()}>
        <div className="poster-modal-header">
          <div>
            <h3>{t.title[locale]}</h3>
            <p>{t.subtitle[locale]}</p>
          </div>
          <button
            type="button"
            className="close-icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="poster-modal-body">
          {/* Live High-Res Preview Canvas */}
          <div className="poster-preview-stage">
            <div className={`poster-frame ratio-${aspect === '9:16' ? 'tall' : 'xhs'}`}>
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Poster preview"
                  className={`poster-preview-img ${rendering ? 'is-updating' : ''}`}
                />
              ) : (
                <div className="poster-loading-placeholder">
                  <Sparkles size={20} />
                  <span>{t.rendering[locale]}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="poster-controls">
            <div>
              <div className="section-label">{t.templateLabel[locale]}</div>
              <div className="poster-option-list">
                {TEMPLATES.map((tpl) => {
                  const meta = t.templates[tpl];
                  return (
                    <button
                      key={tpl}
                      type="button"
                      className={`poster-option-card ${template === tpl ? 'active' : ''}`}
                      onClick={() => setTemplate(tpl)}
                    >
                      <div className="poster-option-title">{meta.title[locale]}</div>
                      <div className="poster-option-sub">{meta.sub[locale]}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="section-label">{t.aspectLabel[locale]}</div>
              <div className="aspect-grid">
                {ASPECTS.map((ratio) => {
                  const meta = t.aspects[ratio];
                  return (
                    <button
                      key={ratio}
                      type="button"
                      className={`aspect-card ${aspect === ratio ? 'active' : ''}`}
                      onClick={() => setAspect(ratio)}
                    >
                      <strong>{meta.label[locale]}</strong>
                      <span>{meta.dims}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="poster-tip">{t.tip[locale]}</p>

            <button
              type="button"
              className="primary-btn"
              disabled={downloading || rendering}
              onClick={handleDownload}
            >
              <Download size={16} />
              <span>{downloading ? t.rendering[locale] : t.downloadBtn[locale]}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
