export type Locale = 'en' | 'zh';

export type AppMode = 'arrange' | 'widget' | 'receiver';

export type PosterTemplate = 'editorial' | 'polaroid' | 'minimal';

export type PosterAspect = '9:16' | '3:4';

export type FlowerId =
  | 'peony'
  | 'rose'
  | 'tulip'
  | 'chamomile'
  | 'ranunculus'
  | 'forgetmenot'
  | 'sunflower'
  | 'hydrangea'
  | 'orchid';

export type VaseId = 'cream' | 'blush' | 'celadon';

export type GreeneryId = 'eucalyptus' | 'eucalyptus_lush' | 'none';

export type MoodId = 'blush' | 'golden' | 'mist' | 'lavender' | 'linen' | 'starlit';

export type EnvelopeId = 'linen' | 'blush' | 'sage' | 'velvet';

export type PageThemeId = 'conservatory' | 'herbarium' | 'monet' | 'ikebana' | 'velvet';

export interface PageThemeMeta {
  id: PageThemeId;
  name: Record<Locale, string>;
  shortName: Record<Locale, string>;
  tagline: Record<Locale, string>;
  swatches: [string, string, string];
  previewBg: string;
  previewCard: string;
  previewBorder: string;
  recommendedMoodId: MoodId;
  isDark: boolean;
}

export interface PlacedFlower {
  id: string;
  flowerId: FlowerId;
  slotIndex: number;
  rotationOffset: number;
  scale: number;
  offsetX?: number;
  offsetY?: number;
}

export interface BouquetConfig {
  flowers: PlacedFlower[];
  vaseId: VaseId;
  greeneryId: GreeneryId;
  moodId: MoodId;
  envelopeId: EnvelopeId;
  fromName: string;
  toName: string;
  note: string;
  unlockMode: 'now' | 'date';
  unlockMonth: number;
  unlockDay: number;
}

export interface PressedMemory {
  id: string;
  createdAt: string;
  config: BouquetConfig;
}

export interface FlowerPhysicsSpec {
  mass: number;
  stiffness: number;
  damping: number;
}

export type StemDetailKind =
  | 'peonyLeaves'
  | 'roseThorns'
  | 'tulipLeaf'
  | 'chamomileWisps'
  | 'ranunculusSmooth'
  | 'forgetmenotFine'
  | 'sunflowerLeaf'
  | 'hydrangeaNodes'
  | 'orchidNodes';

export interface StemStyleSpec {
  width: number;
  highlightWidth: number;
  baseColor: string;
  highlightColor: string;
  detailColor: string;
  archFactor: number;
  detailKind: StemDetailKind;
}

export interface FlowerMeta {
  id: FlowerId;
  emoji: string;
  name: Record<Locale, string>;
  moodTag: Record<Locale, string>;
  meaning: Record<Locale, string>;
  primaryHex: string;
  secondaryHex: string;
  centerHex: string;
  assetUrl: string;
  headSize: number;
  stemAttachLocalX: number;
  stemAttachLocalY: number;
  stemStyle: StemStyleSpec;
  physics: FlowerPhysicsSpec;
}

export interface VaseMeta {
  id: VaseId;
  name: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  bodyHex: string;
  shadowHex: string;
  assetUrl: string;
  mouthY: number;
  rimSideY: number;
  rimFrontY: number;
  stemHalfSpan: number;
}

export interface GreeneryMeta {
  id: GreeneryId;
  name: Record<Locale, string>;
  accentHex: string;
  assetUrl: string | null;
}

export interface MoodMeta {
  id: MoodId;
  name: Record<Locale, string>;
  bgTop: string;
  bgBottom: string;
  glowHex: string;
  textHex: string;
  tableTopHex: string;
  tableShadowHex: string;
  sunlightHex: string;
  goboShadowHex: string;
  isDark: boolean;
}

export interface EnvelopeMeta {
  id: EnvelopeId;
  name: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  paperHex: string;
  paperShadeHex: string;
  linerHex: string;
  borderHex: string;
  sealLightHex: string;
  sealDarkHex: string;
  inkHex: string;
  isDark: boolean;
}

export interface BouquetSlot {
  index: number;
  x: number;
  y: number;
  angle: number;
  stemTargetX: number;
  stemTargetY: number;
  defaultScale: number;
  zIndex: number;
}
