import {
  BouquetConfig,
  EnvelopeId,
  FlowerId,
  GreeneryId,
  Locale,
  PosterAspect,
  PosterTemplate,
  PressedMemory,
  VaseId,
} from '../types';
import {
  BOUQUET_SLOTS,
  DEFAULT_BOUQUET,
  ENVELOPE_MAP,
  FLOWER_MAP,
  GREENERY_MAP,
  INITIAL_MEMORIES,
  MOOD_MAP,
  VASE_MAP,
} from '../data/botanicals';
import {
  buildStemDetailPath,
  computeElasticStemGeometry,
  computeRotatedAttachPoint,
} from './physics';

const STORAGE_KEY = 'petaldrop_pressed_memories_v4';

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(base64url: string): string {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function sanitizeConfig(raw: BouquetConfig): BouquetConfig {
  const validFlowers = raw.flowers.filter((f) => Boolean(FLOWER_MAP[f.flowerId as FlowerId]));
  const vaseId: VaseId = VASE_MAP[raw.vaseId as VaseId] ? raw.vaseId : 'celadon';
  const greeneryId: GreeneryId = GREENERY_MAP[raw.greeneryId as GreeneryId]
    ? raw.greeneryId
    : 'eucalyptus_lush';
  const moodId = MOOD_MAP[raw.moodId] ? raw.moodId : 'golden';
  const envelopeId: EnvelopeId = ENVELOPE_MAP[raw.envelopeId as EnvelopeId]
    ? raw.envelopeId
    : 'linen';
  return {
    ...DEFAULT_BOUQUET,
    ...raw,
    flowers: validFlowers.length > 0 ? validFlowers : DEFAULT_BOUQUET.flowers,
    vaseId,
    greeneryId,
    moodId,
    envelopeId,
  };
}

export function encodeBouquetToHash(config: BouquetConfig): string {
  try {
    const json = JSON.stringify(config);
    return `#b=${utf8ToBase64Url(json)}`;
  } catch {
    return '';
  }
}

export function decodeBouquetFromHash(hash: string): BouquetConfig | null {
  if (!hash || !hash.startsWith('#b=')) return null;
  try {
    const encoded = hash.slice(3);
    const parsed = JSON.parse(base64UrlToUtf8(encoded)) as BouquetConfig;
    if (!parsed || !Array.isArray(parsed.flowers) || !parsed.vaseId) {
      return null;
    }
    return sanitizeConfig(parsed);
  } catch {
    return null;
  }
}

export function loadPressedMemories(): PressedMemory[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MEMORIES));
      return INITIAL_MEMORIES;
    }
    const parsed = JSON.parse(raw) as PressedMemory[];
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_MEMORIES;
    return parsed.map((item) => ({ ...item, config: sanitizeConfig(item.config) }));
  } catch {
    return INITIAL_MEMORIES;
  }
}

export function savePressedMemory(config: BouquetConfig): PressedMemory[] {
  const existing = loadPressedMemories();
  const entry: PressedMemory = {
    id: `mem-${Date.now()}`,
    createdAt: new Date().toISOString().slice(0, 10),
    config: sanitizeConfig(config),
  };
  const next = [entry, ...existing].slice(0, 24);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in private mode
  }
  return next;
}

const NO_LINE_START_PUNCT = new Set([
  ',',
  '.',
  '!',
  '?',
  ';',
  ':',
  '，',
  '。',
  '！',
  '？',
  '、',
  '；',
  '：',
  '”',
  '’',
  ')',
  '）',
]);

/**
 * CJK + Latin smart line wrapper that prevents orphan leading punctuation
 * and splits cleanly on word boundaries when spaces are present.
 */
function wrapEditorialText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.trim();
  if (!clean) return [];

  // Tokenize into English words/spaces or individual CJK/emoji characters
  const tokens = clean.match(/[A-Za-z0-9'’-]+|\s+|./gu) ?? Array.from(clean);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (!current && token.trim() === '') continue;

    const candidate = current + token;
    if (ctx.measureText(candidate).width <= maxWidth || NO_LINE_START_PUNCT.has(token)) {
      current = candidate;
    } else {
      lines.push(current.trimEnd());
      if (lines.length >= maxLines) {
        // Add subtle ellipsis if truncated
        const lastIdx = lines.length - 1;
        lines[lastIdx] = `${lines[lastIdx].replace(/[.,，。!！?？\s]+$/, '')}…`;
        return lines;
      }
      current = token.trimStart();
    }
  }
  if (current.trim() && lines.length < maxLines) {
    lines.push(current.trimEnd());
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  alignBottom = false
): void {
  const scale = Math.min(boxW / img.width, boxH / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  const dx = boxX + (boxW - dw) / 2;
  const dy = alignBottom ? boxY + (boxH - dh) : boxY + (boxH - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function applyCottonPaperGrain(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext('2d');
  if (!tctx) return;

  const imgData = tctx.createImageData(128, 128);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 32;
    data[i] = 140 + n;
    data[i + 1] = 128 + n;
    data[i + 2] = 116 + n;
    data[i + 3] = 11;
  }
  tctx.putImageData(imgData, 0, 0);
  const pattern = ctx.createPattern(tile, 'repeat');
  if (pattern) {
    ctx.save();
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

interface LoadedAssets {
  vaseImg: HTMLImageElement;
  greeneryImg: HTMLImageElement | null;
  flowerImgMap: Map<string, HTMLImageElement>;
}

async function preloadBouquetAssets(config: BouquetConfig): Promise<LoadedAssets> {
  const vaseMeta = VASE_MAP[config.vaseId];
  const greeneryMeta = GREENERY_MAP[config.greeneryId];
  const uniqueFlowerIds = Array.from(new Set(config.flowers.map((f) => f.flowerId)));

  const [vaseImg, greeneryImg, ...flowerImgs] = await Promise.all([
    loadImage(vaseMeta.assetUrl),
    greeneryMeta.assetUrl ? loadImage(greeneryMeta.assetUrl) : Promise.resolve(null),
    ...uniqueFlowerIds.map((fid) => loadImage(FLOWER_MAP[fid].assetUrl)),
  ]);

  const flowerImgMap = new Map<string, HTMLImageElement>();
  uniqueFlowerIds.forEach((fid, idx) => flowerImgMap.set(fid, flowerImgs[idx]));
  return { vaseImg, greeneryImg, flowerImgMap };
}

/**
 * Draws the exact sunlit still-life botanical scene (420x460 stage) inside an arbitrary
 * box on the poster canvas, supporting optional full-bleed mode for lock screen wallpapers.
 */
function drawStillLifeStage(
  ctx: CanvasRenderingContext2D,
  config: BouquetConfig,
  assets: LoadedAssets,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  options?: { cornerRadius?: number; skipBackdrop?: boolean }
): void {
  const mood = MOOD_MAP[config.moodId];
  const vaseMeta = VASE_MAP[config.vaseId];
  const scale = boxW / 420;
  const stageHeightInTarget = 460 * scale;
  const offsetY = boxY + (boxH - stageHeightInTarget) / 2;

  ctx.save();
  ctx.beginPath();
  if (options?.cornerRadius) {
    ctx.roundRect(boxX, boxY, boxW, boxH, options.cornerRadius);
  } else {
    ctx.rect(boxX, boxY, boxW, boxH);
  }
  ctx.clip();

  if (!options?.skipBackdrop) {
    // Wall gradient across full box
    const wallGrad = ctx.createLinearGradient(boxX, boxY, boxX + boxW * 0.35, boxY + boxH);
    wallGrad.addColorStop(0, mood.bgTop);
    wallGrad.addColorStop(1, mood.bgBottom);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(boxX, boxY, boxW, boxH);

    // Diagonal sunbeam
    const beam = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH * 0.75);
    beam.addColorStop(0, `${mood.sunlightHex}54`);
    beam.addColorStop(0.55, `${mood.sunlightHex}18`);
    beam.addColorStop(1, `${mood.sunlightHex}00`);
    ctx.fillStyle = beam;
    ctx.fillRect(boxX, boxY, boxW, boxH);

    // Dappled foliage gobo shadow
    ctx.save();
    ctx.filter = `blur(${Math.round(6 * scale)}px)`;
    ctx.fillStyle = mood.goboShadowHex;
    ctx.globalAlpha = mood.isDark ? 0.34 : 0.21;
    [
      [42, 48, 44, 18, -0.42],
      [98, 36, 34, 15, 0.24],
      [64, 94, 48, 17, -0.21],
      [18, 126, 38, 16, 0.31],
      [122, 82, 28, 13, -0.56],
      [152, 34, 26, 12, -0.35],
    ].forEach(([lx, ly, rx, ry, rot]) => {
      ctx.beginPath();
      ctx.ellipse(
        boxX + lx * scale,
        boxY + ly * scale,
        rx * scale,
        ry * scale,
        rot,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });
    ctx.restore();
  }

  ctx.save();
  ctx.translate(boxX, offsetY);
  ctx.scale(scale, scale);

  // Soft back-wall bouquet shadow
  ctx.save();
  ctx.filter = 'blur(12px)';
  ctx.fillStyle = mood.goboShadowHex;
  ctx.globalAlpha = 0.14;
  ctx.beginPath();
  ctx.ellipse(236, 208, 105, 118, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Draped linen tablecloth (extend below 460 in case boxH is taller)
  const tableGrad = ctx.createLinearGradient(0, 405, 180, 480);
  tableGrad.addColorStop(0, mood.tableTopHex);
  tableGrad.addColorStop(1, mood.tableShadowHex);
  ctx.fillStyle = tableGrad;
  ctx.beginPath();
  ctx.moveTo(-20, 414);
  ctx.quadraticCurveTo(95, 402, 210, 410);
  ctx.quadraticCurveTo(325, 418, 440, 408);
  ctx.lineTo(440, 680);
  ctx.lineTo(-20, 680);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = mood.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.32)';
  ctx.beginPath();
  ctx.moveTo(-20, 425);
  ctx.quadraticCurveTo(110, 415, 225, 428);
  ctx.quadraticCurveTo(335, 435, 440, 422);
  ctx.lineTo(440, 680);
  ctx.lineTo(-20, 680);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = mood.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.62)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-20, 414);
  ctx.quadraticCurveTo(95, 402, 210, 410);
  ctx.quadraticCurveTo(325, 418, 440, 408);
  ctx.stroke();

  // Directional vase cast shadow
  ctx.save();
  ctx.translate(228, 441);
  ctx.rotate((4 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(38, 27, 23, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 60, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // LAYER 1: Vase Back Wall + inner cavity shadow
  ctx.save();
  ctx.shadowColor = 'rgba(37, 26, 22, 0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 8;
  drawImageContain(ctx, assets.vaseImg, 130, 290, 160, 154, true);
  ctx.restore();

  ctx.fillStyle = 'rgba(30, 24, 21, 0.24)';
  ctx.beginPath();
  ctx.ellipse(210, vaseMeta.mouthY, vaseMeta.stemHalfSpan + 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // LAYER 2: Inside-vase clipped Greenery + Species-specific Stems
  const mouthLeftX = 210 - vaseMeta.stemHalfSpan - 5;
  const mouthRightX = 210 + vaseMeta.stemHalfSpan + 5;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(420, 0);
  ctx.lineTo(420, vaseMeta.rimFrontY + 2);
  ctx.lineTo(mouthRightX, vaseMeta.rimFrontY + 2);
  ctx.lineTo(mouthRightX, 336);
  ctx.lineTo(mouthLeftX, 336);
  ctx.lineTo(mouthLeftX, vaseMeta.rimFrontY + 2);
  ctx.lineTo(0, vaseMeta.rimFrontY + 2);
  ctx.closePath();
  ctx.clip();

  if (assets.greeneryImg) {
    ctx.save();
    ctx.globalAlpha = 0.94;
    if (config.greeneryId === 'eucalyptus_lush') {
      ctx.save();
      ctx.translate(210, 322);
      ctx.rotate((-18 * Math.PI) / 180);
      ctx.translate(-210, -322);
      drawImageContain(ctx, assets.greeneryImg, 106.4, 61.7, 222.8, 264, true);
      ctx.restore();

      ctx.save();
      ctx.translate(210, 322);
      ctx.scale(-1, 1);
      ctx.rotate((-18 * Math.PI) / 180);
      ctx.translate(-210, -322);
      drawImageContain(ctx, assets.greeneryImg, 106.4, 61.7, 222.8, 264, true);
      ctx.restore();
    } else {
      drawImageContain(ctx, assets.greeneryImg, 106.4, 61.7, 222.8, 264, true);
    }
    ctx.restore();
  }

  const sortedFlowers = config.flowers
    .map((placed) => ({
      placed,
      slot: BOUQUET_SLOTS[placed.slotIndex] ?? BOUQUET_SLOTS[0],
    }))
    .sort((a, b) => a.slot.zIndex - b.slot.zIndex);

  for (const { placed, slot } of sortedFlowers) {
    const meta = FLOWER_MAP[placed.flowerId];
    const style = meta.stemStyle;
    const headX = slot.x + (placed.offsetX ?? 0);
    const headY = slot.y + (placed.offsetY ?? 0);
    const anchorX = 210 + ((slot.stemTargetX - 210) * vaseMeta.stemHalfSpan) / 12;
    const angleDeg = slot.angle + placed.rotationOffset;
    const attach = computeRotatedAttachPoint(
      headX,
      headY,
      angleDeg,
      placed.scale,
      meta.stemAttachLocalX,
      meta.stemAttachLocalY
    );
    const geo = computeElasticStemGeometry(
      anchorX,
      324,
      attach.x,
      attach.y,
      placed.offsetX ?? 0,
      angleDeg,
      style.archFactor
    );
    const path = new Path2D(geo.d);

    ctx.lineCap = 'round';
    ctx.strokeStyle = style.baseColor;
    ctx.lineWidth = style.width;
    ctx.stroke(path);

    ctx.strokeStyle = style.highlightColor;
    ctx.globalAlpha = 0.64;
    ctx.lineWidth = style.highlightWidth;
    ctx.stroke(path);
    ctx.globalAlpha = 1;

    const detailD = buildStemDetailPath(style.detailKind, geo);
    if (detailD) {
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = style.detailColor;
      ctx.fill(new Path2D(detailD));
      ctx.restore();
    }
  }
  ctx.restore();

  // LAYER 2B: Flower Heads
  for (const { placed, slot } of sortedFlowers) {
    const meta = FLOWER_MAP[placed.flowerId];
    const img = assets.flowerImgMap.get(placed.flowerId);
    if (!img) continue;
    const headX = slot.x + (placed.offsetX ?? 0);
    const headY = slot.y + (placed.offsetY ?? 0);
    const angleRad = ((slot.angle + placed.rotationOffset) * Math.PI) / 180;
    const size = meta.headSize * placed.scale;

    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(angleRad);
    ctx.shadowColor = 'rgba(37, 26, 22, 0.2)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 6;
    drawImageContain(ctx, img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  // LAYER 3: Vase Front Lip & Body clip
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(120, 460);
  ctx.lineTo(120, vaseMeta.rimSideY);
  ctx.quadraticCurveTo(210, vaseMeta.rimFrontY + 2, 300, vaseMeta.rimSideY);
  ctx.lineTo(300, 460);
  ctx.closePath();
  ctx.clip();
  drawImageContain(ctx, assets.vaseImg, 130, 290, 160, 154, true);
  ctx.restore();

  // Scattered petals resting on tablecloth
  const pColor0 = FLOWER_MAP[config.flowers[0]?.flowerId ?? 'peony'].primaryHex;
  const pColor1 = FLOWER_MAP[config.flowers[1]?.flowerId ?? 'hydrangea'].primaryHex;
  [
    { x: 132, y: 434, rot: -0.38, c: pColor0 },
    { x: 284, y: 438, rot: 0.31, c: pColor1 },
  ].forEach((pt) => {
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.fillStyle = pt.c;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.restore(); // end stage scale
  ctx.restore(); // end clip
}

function formatDateBadge(locale: Locale): string {
  const now = new Date();
  if (locale === 'zh') {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}.${m}.${d}`;
  }
  return now
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    .toUpperCase();
}

function renderEditorialTemplate(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  aspect: PosterAspect,
  config: BouquetConfig,
  locale: Locale,
  assets: LoadedAssets
): void {
  const isTall = aspect === '9:16';

  // Warm museum cotton-paper background
  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(0, 0, width, height);

  // Subtle double hairline gallery border + corner registration marks
  ctx.strokeStyle = 'rgba(42, 35, 31, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, width - 84, height - 84);
  ctx.strokeStyle = 'rgba(42, 35, 31, 0.08)';
  ctx.lineWidth = 1;
  ctx.strokeRect(50, 50, width - 100, height - 100);

  // Top publication masthead
  ctx.fillStyle = '#75665E';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('EDITION 01 · BOTANICAL NOTE', 76, 94);
  ctx.textAlign = 'right';
  ctx.fillText(formatDateBadge(locale), width - 76, 94);

  ctx.strokeStyle = 'rgba(42, 35, 31, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(76, 114);
  ctx.lineTo(width - 76, 114);
  ctx.stroke();

  // Artwork box
  const artW = isTall ? 840 : 620;
  const artH = Math.round(artW * (460 / 420));
  const artX = (width - artW) / 2;
  const artY = isTall ? 156 : 138;

  drawStillLifeStage(ctx, config, assets, artX, artY, artW, artH, { cornerRadius: 18 });
  ctx.strokeStyle = 'rgba(42, 35, 31, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(artX, artY, artW, artH, 18);
  ctx.stroke();

  // Editorial Serif Headline
  const headY = artY + artH + (isTall ? 84 : 62);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2A231F';
  ctx.font =
    locale === 'zh'
      ? `600 ${isTall ? 60 : 50}px "Noto Serif SC", "Cormorant Garamond", serif`
      : `600 ${isTall ? 66 : 54}px "Cormorant Garamond", Georgia, serif`;
  const title = config.toName
    ? locale === 'zh'
      ? `致 · ${config.toName}`
      : `For ${config.toName}`
    : locale === 'zh'
      ? '今日份的温柔花束'
      : 'Picked Fresh for You';
  ctx.fillText(title, width / 2, headY);

  // Ornamental divider
  const divY = headY + (isTall ? 38 : 28);
  ctx.fillStyle = '#A8645E';
  ctx.font = '500 22px "Cormorant Garamond", serif';
  ctx.fillText('—  ✦  —', width / 2, divY);

  // Note text
  const noteY = divY + (isTall ? 56 : 44);
  ctx.fillStyle = '#3B312B';
  ctx.font =
    locale === 'zh'
      ? `500 ${isTall ? 32 : 28}px "Noto Serif SC", serif`
      : `500 ${isTall ? 44 : 36}px "Caveat", "Cormorant Garamond", cursive, serif`;
  const lines = wrapEditorialText(
    ctx,
    config.note || (locale === 'zh' ? '愿你今天也被温柔以待。' : 'Thinking of you today.'),
    width - 196,
    isTall ? 4 : 3
  );
  const lineGap = isTall ? 52 : 42;
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, noteY + idx * lineGap);
  });

  // Two-column Botanical Specimen Index
  const uniqueMeta = Array.from(new Set(config.flowers.map((f) => f.flowerId)))
    .slice(0, 4)
    .map((fid) => FLOWER_MAP[fid]);

  const specY = noteY + lines.length * lineGap + (isTall ? 42 : 24);
  ctx.strokeStyle = 'rgba(42, 35, 31, 0.1)';
  ctx.beginPath();
  ctx.moveTo(140, specY - 22);
  ctx.lineTo(width - 140, specY - 22);
  ctx.stroke();

  const colLeftX = 160;
  const colRightX = width / 2 + 30;
  uniqueMeta.forEach((meta, idx) => {
    const colX = idx % 2 === 0 ? colLeftX : colRightX;
    const rowY = specY + Math.floor(idx / 2) * (isTall ? 46 : 38);
    ctx.textAlign = 'left';
    ctx.fillStyle = meta.secondaryHex;
    ctx.beginPath();
    ctx.arc(colX, rowY - 6, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2A231F';
    ctx.font = '600 22px "Plus Jakarta Sans", "Noto Serif SC", sans-serif';
    const label = `${meta.name[locale]}  ·  `;
    ctx.fillText(label, colX + 18, rowY);
    const labelW = ctx.measureText(label).width;
    ctx.fillStyle = '#75665E';
    ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(meta.moodTag[locale], colX + 18 + labelW, rowY);
  });

  // Bottom Signature & Imprint
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2A231F';
  ctx.font =
    locale === 'zh'
      ? '500 26px "Noto Serif SC", serif'
      : 'italic 600 32px "Cormorant Garamond", Georgia, serif';
  const fromLine = config.fromName
    ? `${locale === 'zh' ? '来自' : 'From'} ${config.fromName}`
    : 'PetalDrop Atelier';
  ctx.fillText(fromLine, width / 2, height - 102);

  ctx.fillStyle = '#8E7F76';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText('PETALDROP · FLOWERS ON THEIR HOME SCREEN', width / 2, height - 68);
}

function renderPolaroidTemplate(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  aspect: PosterAspect,
  config: BouquetConfig,
  locale: Locale,
  assets: LoadedAssets
): void {
  const isTall = aspect === '9:16';

  // Soft sunlit linen studio table background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#EFE6DB');
  bg.addColorStop(1, '#D8C8B8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle top-left sunlight wash
  const glow = ctx.createRadialGradient(220, 260, 40, 220, 260, 760);
  glow.addColorStop(0, 'rgba(255, 244, 226, 0.55)');
  glow.addColorStop(1, 'rgba(255, 244, 226, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Tilted museum Polaroid card
  const cardW = isTall ? 880 : 800;
  const cardH = isTall ? 1420 : 1140;
  const tilt = isTall ? -0.02 : -0.014;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(tilt);

  ctx.save();
  ctx.shadowColor = 'rgba(42, 31, 24, 0.24)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = '#FDFBF7';
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
  ctx.fill();
  ctx.restore();

  // Inner photo window
  const padSide = 44;
  const photoW = cardW - padSide * 2;
  const photoH = isTall ? Math.round(photoW * (460 / 420)) : Math.round(photoW * 0.92);
  const photoX = -photoW / 2;
  const photoY = -cardH / 2 + padSide;

  drawStillLifeStage(ctx, config, assets, photoX, photoY, photoW, photoH, { cornerRadius: 8 });
  ctx.strokeStyle = 'rgba(42, 35, 31, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(photoX, photoY, photoW, photoH);

  // Handwritten note in bottom Polaroid margin
  const marginTop = photoY + photoH + (isTall ? 92 : 70);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2A231F';
  ctx.font =
    locale === 'zh'
      ? `500 ${isTall ? 34 : 28}px "Noto Serif SC", serif`
      : `500 ${isTall ? 46 : 38}px "Caveat", cursive, serif`;
  const lines = wrapEditorialText(
    ctx,
    config.note || (locale === 'zh' ? '送你一束桌边的小花。' : 'Dropped fresh flowers for you.'),
    photoW - 40,
    isTall ? 3 : 2
  );
  const gap = isTall ? 54 : 42;
  lines.forEach((line, idx) => {
    ctx.fillText(line, 0, marginTop + idx * gap);
  });

  // Bottom-left date & recipient
  const footerY = cardH / 2 - 54;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7A6B62';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  const fromTo = `${config.fromName || 'Maya'} → ${config.toName || (locale === 'zh' ? '你' : 'You')}`;
  ctx.fillText(fromTo, photoX + 6, footerY - 30);
  ctx.font = '400 18px "IBM Plex Mono", monospace';
  ctx.fillText(formatDateBadge(locale), photoX + 6, footerY);

  // Circular botanical stamp in bottom-right of Polaroid
  const stampX = photoX + photoW - 64;
  const stampY = footerY - 22;
  ctx.save();
  ctx.translate(stampX, stampY);
  ctx.rotate(0.14);
  ctx.strokeStyle = 'rgba(168, 100, 94, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = 'rgba(168, 100, 94, 0.85)';
  ctx.textAlign = 'center';
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText('PETAL', 0, -4);
  ctx.fillText('DROP', 0, 14);
  ctx.restore();

  ctx.restore();
}

function renderMinimalWallpaperTemplate(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  aspect: PosterAspect,
  config: BouquetConfig,
  locale: Locale,
  assets: LoadedAssets
): void {
  const mood = MOOD_MAP[config.moodId];
  const isTall = aspect === '9:16';

  // Full-bleed sunlit room wall
  const wallGrad = ctx.createLinearGradient(0, 0, width * 0.38, height);
  wallGrad.addColorStop(0, mood.bgTop);
  wallGrad.addColorStop(1, mood.bgBottom);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, width, height);

  // Full-bleed diagonal afternoon sunbeam
  const beam = ctx.createLinearGradient(0, 0, width, height * 0.72);
  beam.addColorStop(0, `${mood.sunlightHex}5C`);
  beam.addColorStop(0.55, `${mood.sunlightHex}18`);
  beam.addColorStop(1, `${mood.sunlightHex}00`);
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, width, height);

  // Upper-left foliage shadows (placed thoughtfully so lock screen clock stays crisp)
  ctx.save();
  ctx.filter = 'blur(20px)';
  ctx.fillStyle = mood.goboShadowHex;
  ctx.globalAlpha = mood.isDark ? 0.34 : 0.22;
  [
    [120, 150, 120, 46, -0.4],
    [290, 110, 95, 36, 0.2],
    [160, 290, 130, 44, -0.25],
    [60, 380, 90, 38, 0.32],
    [350, 240, 86, 32, -0.5],
  ].forEach(([cx, cy, rx, ry, rot]) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Position still-life stage lower so top 26% remains calm for iPhone Lock Screen clock
  const stageW = isTall ? 1020 : 960;
  const stageH = Math.round(stageW * (460 / 420));
  const stageX = (width - stageW) / 2;
  const stageY = isTall ? Math.round(height * 0.29) : Math.round(height * 0.16);

  // Extend tablecloth seamlessly to bottom edge behind stage
  const tableTopY = stageY + stageH * (410 / 460);
  const tableGrad = ctx.createLinearGradient(0, tableTopY, 0, height);
  tableGrad.addColorStop(0, mood.tableTopHex);
  tableGrad.addColorStop(1, mood.tableShadowHex);
  ctx.fillStyle = tableGrad;
  ctx.fillRect(0, tableTopY, width, height - tableTopY);

  drawStillLifeStage(ctx, config, assets, stageX, stageY, stageW, stageH, {
    skipBackdrop: true,
  });

  // Understated caption at very bottom
  ctx.textAlign = 'center';
  ctx.fillStyle = mood.isDark ? 'rgba(248, 242, 236, 0.88)' : 'rgba(42, 35, 31, 0.82)';
  ctx.font =
    locale === 'zh'
      ? `500 ${isTall ? 30 : 26}px "Noto Serif SC", serif`
      : `500 ${isTall ? 40 : 34}px "Caveat", cursive, serif`;
  const lines = wrapEditorialText(ctx, config.note || '', width - 220, 2);
  const baseLineY = height - (lines.length > 1 ? 150 : 122);
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, baseLineY + idx * 44);
  });

  ctx.fillStyle = mood.isDark ? 'rgba(248, 242, 236, 0.56)' : 'rgba(42, 35, 31, 0.52)';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  const sig = config.fromName
    ? `${config.fromName.toUpperCase()}  ·  PETALDROP`
    : 'PETALDROP ATELIER';
  ctx.fillText(sig, width / 2, height - 60);
}

export async function renderPosterDataUrl(
  rawConfig: BouquetConfig,
  locale: Locale,
  template: PosterTemplate = 'editorial',
  aspect: PosterAspect = '9:16'
): Promise<string> {
  const config = sanitizeConfig(rawConfig);
  const width = 1080;
  const height = aspect === '9:16' ? 1920 : 1440;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }

  const assets = await preloadBouquetAssets(config);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (template === 'editorial') {
    renderEditorialTemplate(ctx, width, height, aspect, config, locale, assets);
  } else if (template === 'polaroid') {
    renderPolaroidTemplate(ctx, width, height, aspect, config, locale, assets);
  } else {
    renderMinimalWallpaperTemplate(ctx, width, height, aspect, config, locale, assets);
  }

  applyCottonPaperGrain(ctx, width, height);
  return canvas.toDataURL('image/png');
}

export async function downloadPosterPng(
  config: BouquetConfig,
  locale: Locale,
  template: PosterTemplate,
  aspect: PosterAspect
): Promise<void> {
  const dataUrl = await renderPosterDataUrl(config, locale, template, aspect);
  if (!dataUrl) return;
  const link = document.createElement('a');
  link.download = `petaldrop-${template}-${aspect.replace(':', 'x')}-${Date.now()}.png`;
  link.href = dataUrl;
  link.click();
}

export async function exportStoryCardPng(
  _svgElement: SVGSVGElement | null,
  rawConfig: BouquetConfig,
  locale: Locale
): Promise<void> {
  await downloadPosterPng(rawConfig, locale, 'editorial', '9:16');
}
