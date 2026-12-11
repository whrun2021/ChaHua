import {
  BouquetConfig,
  BouquetSlot,
  EnvelopeId,
  EnvelopeMeta,
  FlowerId,
  FlowerMeta,
  GreeneryId,
  GreeneryMeta,
  Locale,
  MoodMeta,
  PageThemeId,
  PageThemeMeta,
  PressedMemory,
  VaseId,
  VaseMeta,
} from '../types';

const assetUrl = (relativePath: string) =>
  `${import.meta.env.BASE_URL}assets/botanicals/${relativePath}`;

export const FLOWERS: FlowerMeta[] = [
  {
    id: 'peony',
    emoji: '🌸',
    name: { en: 'Pink Peony', zh: '粉芍药' },
    moodTag: { en: 'Crush & Romance', zh: '怦然心动' },
    meaning: { en: 'You cross my mind all day', zh: '今天也忍不住想起你' },
    primaryHex: '#F0B6C1',
    secondaryHex: '#C96D80',
    centerHex: '#F3D297',
    assetUrl: assetUrl('flowers/peony.png'),
    headSize: 100,
    stemAttachLocalX: 2,
    stemAttachLocalY: 18,
    stemStyle: {
      width: 3.3,
      highlightWidth: 1.1,
      baseColor: '#5D7253',
      highlightColor: '#91A37F',
      detailColor: '#69524D',
      archFactor: 1.0,
      detailKind: 'peonyLeaves',
    },
    physics: { mass: 1.38, stiffness: 54, damping: 4.8 },
  },
  {
    id: 'rose',
    emoji: '🌹',
    name: { en: 'Blush Rose', zh: '粉雾玫瑰' },
    moodTag: { en: 'Deeply Loved', zh: '偏爱与温柔' },
    meaning: { en: 'Gentle devotion only for you', zh: '把所有的偏爱都留给你' },
    primaryHex: '#E497A6',
    secondaryHex: '#AE556A',
    centerHex: '#C96A7E',
    assetUrl: assetUrl('flowers/rose.png'),
    headSize: 92,
    stemAttachLocalX: 0,
    stemAttachLocalY: 18,
    stemStyle: {
      width: 2.9,
      highlightWidth: 1.0,
      baseColor: '#506449',
      highlightColor: '#829577',
      detailColor: '#754C47',
      archFactor: 0.9,
      detailKind: 'roseThorns',
    },
    physics: { mass: 1.18, stiffness: 62, damping: 5.0 },
  },
  {
    id: 'tulip',
    emoji: '🌷',
    name: { en: 'Cream Tulip', zh: '奶油郁金香' },
    moodTag: { en: 'Thinking of You', zh: '正在想你' },
    meaning: { en: 'Quiet affection from afar', zh: '隔着距离也在默默牵挂你' },
    primaryHex: '#F6DFCD',
    secondaryHex: '#D8A28A',
    centerHex: '#F5D1AE',
    assetUrl: assetUrl('flowers/tulip.png'),
    headSize: 88,
    stemAttachLocalX: 1,
    stemAttachLocalY: 24,
    stemStyle: {
      width: 3.9,
      highlightWidth: 1.5,
      baseColor: '#789681',
      highlightColor: '#B5CCB9',
      detailColor: '#6E8C77',
      archFactor: 0.78,
      detailKind: 'tulipLeaf',
    },
    physics: { mass: 0.98, stiffness: 68, damping: 5.1 },
  },
  {
    id: 'chamomile',
    emoji: '🌼',
    name: { en: 'Chamomile', zh: '洋甘菊' },
    moodTag: { en: 'Rest Well', zh: '愿你好眠' },
    meaning: { en: 'Take a deep breath tonight', zh: '忙完今天，今晚好好休息' },
    primaryHex: '#FAF7F0',
    secondaryHex: '#DDD5C7',
    centerHex: '#E4B74E',
    assetUrl: assetUrl('flowers/chamomile.png'),
    headSize: 94,
    stemAttachLocalX: 1.5,
    stemAttachLocalY: 34,
    stemStyle: {
      width: 1.7,
      highlightWidth: 0.65,
      baseColor: '#728F5E',
      highlightColor: '#A9C292',
      detailColor: '#6D8A5A',
      archFactor: 1.25,
      detailKind: 'chamomileWisps',
    },
    physics: { mass: 0.72, stiffness: 86, damping: 5.4 },
  },
  {
    id: 'ranunculus',
    emoji: '🌺',
    name: { en: 'Ranunculus', zh: '洋牡丹' },
    moodTag: { en: "You're Radiant", zh: '闪闪发光' },
    meaning: { en: 'Everything feels brighter with you', zh: '有你在的日子都在发光' },
    primaryHex: '#F2B89A',
    secondaryHex: '#D17861',
    centerHex: '#AE5A46',
    assetUrl: assetUrl('flowers/ranunculus.png'),
    headSize: 90,
    stemAttachLocalX: 0,
    stemAttachLocalY: 18,
    stemStyle: {
      width: 2.1,
      highlightWidth: 0.85,
      baseColor: '#759164',
      highlightColor: '#B4C89E',
      detailColor: '#86A175',
      archFactor: 1.45,
      detailKind: 'ranunculusSmooth',
    },
    physics: { mass: 1.05, stiffness: 64, damping: 5.0 },
  },
  {
    id: 'forgetmenot',
    emoji: '💠',
    name: { en: 'Forget-Me-Not', zh: '勿忘我' },
    moodTag: { en: 'Miss You', zh: '正在想念你' },
    meaning: { en: 'Count the days until we meet', zh: '在心里默默数着见面的日子' },
    primaryHex: '#AEC7E6',
    secondaryHex: '#7395C5',
    centerHex: '#F3D478',
    assetUrl: assetUrl('flowers/forgetmenot.png'),
    headSize: 98,
    stemAttachLocalX: 3.5,
    stemAttachLocalY: 38,
    stemStyle: {
      width: 1.6,
      highlightWidth: 0.6,
      baseColor: '#6A8560',
      highlightColor: '#A0B892',
      detailColor: '#6A8560',
      archFactor: 1.15,
      detailKind: 'forgetmenotFine',
    },
    physics: { mass: 0.74, stiffness: 84, damping: 5.3 },
  },
  {
    id: 'sunflower',
    emoji: '🌻',
    name: { en: 'Sunflower', zh: '向日葵' },
    moodTag: { en: 'My Sunshine', zh: '我的小太阳' },
    meaning: { en: 'You always light up my mood', zh: '你总能轻易点亮我的心情' },
    primaryHex: '#EEC14D',
    secondaryHex: '#C98529',
    centerHex: '#63432F',
    assetUrl: assetUrl('flowers/sunflower.png'),
    headSize: 100,
    stemAttachLocalX: 0,
    stemAttachLocalY: 18,
    stemStyle: {
      width: 4.8,
      highlightWidth: 1.7,
      baseColor: '#4B6740',
      highlightColor: '#7F9C6E',
      detailColor: '#516E45',
      archFactor: 0.62,
      detailKind: 'sunflowerLeaf',
    },
    physics: { mass: 1.44, stiffness: 52, damping: 4.8 },
  },
  {
    id: 'hydrangea',
    emoji: '🩵',
    name: { en: 'Blue Hydrangea', zh: '蓝绣球' },
    moodTag: { en: 'Grateful for You', zh: '感恩有你' },
    meaning: { en: 'Thank you for always listening', zh: '谢谢你一直都在我身边' },
    primaryHex: '#BACFE6',
    secondaryHex: '#84A3CA',
    centerHex: '#EFF6FC',
    assetUrl: assetUrl('flowers/hydrangea.png'),
    headSize: 102,
    stemAttachLocalX: 0,
    stemAttachLocalY: 20,
    stemStyle: {
      width: 3.6,
      highlightWidth: 1.2,
      baseColor: '#6B644A',
      highlightColor: '#9C9476',
      detailColor: '#4E4735',
      archFactor: 0.75,
      detailKind: 'hydrangeaNodes',
    },
    physics: { mass: 1.42, stiffness: 50, damping: 4.7 },
  },
  {
    id: 'orchid',
    emoji: '🦋',
    name: { en: 'White Orchid', zh: '白蝴蝶兰' },
    moodTag: { en: 'One of a Kind', zh: '独一无二' },
    meaning: { en: 'Nobody else compares to you', zh: '在我心里你永远无可替代' },
    primaryHex: '#FCF7F6',
    secondaryHex: '#DEC9D1',
    centerHex: '#D7849C',
    assetUrl: assetUrl('flowers/orchid.png'),
    headSize: 96,
    stemAttachLocalX: 0,
    stemAttachLocalY: 18,
    stemStyle: {
      width: 2.2,
      highlightWidth: 0.8,
      baseColor: '#4B5E46',
      highlightColor: '#7E9375',
      detailColor: '#5E6E52',
      archFactor: 1.35,
      detailKind: 'orchidNodes',
    },
    physics: { mass: 0.92, stiffness: 72, damping: 5.1 },
  },
];

export const FLOWER_MAP: Record<FlowerId, FlowerMeta> = Object.fromEntries(
  FLOWERS.map((f) => [f.id, f])
) as Record<FlowerId, FlowerMeta>;

export const VASES: VaseMeta[] = [
  {
    id: 'cream',
    name: { en: 'Cream Ceramic', zh: '奶油陶瓶' },
    subtitle: { en: 'Matte speckled stoneware', zh: '圆润 · 窑斑哑光' },
    bodyHex: '#F3ECE2',
    shadowHex: '#DDD1C2',
    assetUrl: assetUrl('vases/cream.png'),
    mouthY: 298,
    rimSideY: 297.5,
    rimFrontY: 303.5,
    stemHalfSpan: 13,
  },
  {
    id: 'blush',
    name: { en: 'Blush Amphora', zh: '粉釉细颈瓶' },
    subtitle: { en: 'Romantic glazed ceramic', zh: '温柔 · 釉面' },
    bodyHex: '#EFC6CE',
    shadowHex: '#D59EAA',
    assetUrl: assetUrl('vases/blush.png'),
    mouthY: 298,
    rimSideY: 297.0,
    rimFrontY: 303.0,
    stemHalfSpan: 11,
  },
  {
    id: 'celadon',
    name: { en: 'Celadon Facet', zh: '青瓷棱瓶' },
    subtitle: { en: 'Calm jade porcelain', zh: '折面 · 温润' },
    bodyHex: '#C8DDD3',
    shadowHex: '#9EBCAE',
    assetUrl: assetUrl('vases/celadon.png'),
    mouthY: 298,
    rimSideY: 297.5,
    rimFrontY: 303.5,
    stemHalfSpan: 12,
  },
];

export const VASE_MAP: Record<VaseId, VaseMeta> = Object.fromEntries(
  VASES.map((v) => [v.id, v])
) as Record<VaseId, VaseMeta>;

export const GREENERIES: GreeneryMeta[] = [
  {
    id: 'eucalyptus',
    name: { en: 'Eucalyptus', zh: '银叶尤加利' },
    accentHex: '#7A9B83',
    assetUrl: assetUrl('greenery/eucalyptus.png'),
  },
  {
    id: 'eucalyptus_lush',
    name: { en: 'Lush Eucalyptus', zh: '丰盈双枝尤加利' },
    accentHex: '#648B6E',
    assetUrl: assetUrl('greenery/eucalyptus.png'),
  },
  {
    id: 'none',
    name: { en: 'Bare Stems', zh: '纯花枝' },
    accentHex: '#C7BFB5',
    assetUrl: null,
  },
];

export const GREENERY_MAP: Record<GreeneryId, GreeneryMeta> = Object.fromEntries(
  GREENERIES.map((g) => [g.id, g])
) as Record<GreeneryId, GreeneryMeta>;

export const MOODS: MoodMeta[] = [
  {
    id: 'golden',
    name: { en: 'Sunlit Atelier', zh: '午后光影' },
    bgTop: '#BFA997',
    bgBottom: '#8C7565',
    glowHex: '#F3D0A8',
    textHex: '#2C221D',
    tableTopHex: '#F2E8DF',
    tableShadowHex: '#C2AE9F',
    sunlightHex: '#FFE4BC',
    goboShadowHex: '#4F3C30',
    isDark: false,
  },
  {
    id: 'linen',
    name: { en: 'Morning Silk', zh: '晨露纱幔' },
    bgTop: '#E5DDD3',
    bgBottom: '#C5B8A8',
    glowHex: '#FFF1DF',
    textHex: '#2F2823',
    tableTopHex: '#FAF5EE',
    tableShadowHex: '#D5C7B8',
    sunlightHex: '#FFF6E6',
    goboShadowHex: '#7E6E5F',
    isDark: false,
  },
  {
    id: 'blush',
    name: { en: 'Rose Gallery', zh: '玫瑰画室' },
    bgTop: '#DEC7C4',
    bgBottom: '#B59896',
    glowHex: '#FADCD9',
    textHex: '#352626',
    tableTopHex: '#F8EEEC',
    tableShadowHex: '#CFAFAD',
    sunlightHex: '#FFECE4',
    goboShadowHex: '#6D4E4E',
    isDark: false,
  },
  {
    id: 'mist',
    name: { en: 'Sage Courtyard', zh: '青苔小院' },
    bgTop: '#CBD3C9',
    bgBottom: '#9CA89A',
    glowHex: '#EAF3E4',
    textHex: '#242F25',
    tableTopHex: '#F3F2EC',
    tableShadowHex: '#C1C2B8',
    sunlightHex: '#FFF5DF',
    goboShadowHex: '#505D4F',
    isDark: false,
  },
  {
    id: 'lavender',
    name: { en: 'Iris Dusk', zh: '暮色鸢尾' },
    bgTop: '#BDB3C3',
    bgBottom: '#8A7F95',
    glowHex: '#EAE0F2',
    textHex: '#2B2432',
    tableTopHex: '#F5EFF5',
    tableShadowHex: '#C3B6CB',
    sunlightHex: '#FCEEE2',
    goboShadowHex: '#4B4055',
    isDark: false,
  },
  {
    id: 'starlit',
    name: { en: 'Velvet Still-Life', zh: '暗调静物' },
    bgTop: '#2E272D',
    bgBottom: '#1B171D',
    glowHex: '#C4A07B',
    textHex: '#F8F2EC',
    tableTopHex: '#473D44',
    tableShadowHex: '#221C22',
    sunlightHex: '#F2C693',
    goboShadowHex: '#0F0C11',
    isDark: true,
  },
];

export const MOOD_MAP: Record<MoodMeta['id'], MoodMeta> = Object.fromEntries(
  MOODS.map((m) => [m.id, m])
) as Record<MoodMeta['id'], MoodMeta>;

export const ENVELOPES: EnvelopeMeta[] = [
  {
    id: 'linen',
    name: { en: 'Warm Linen', zh: '亚麻暖棉' },
    subtitle: { en: 'Terracotta wax seal', zh: '暖陶红火漆印' },
    paperHex: '#F6EFE6',
    paperShadeHex: '#E7DBCC',
    linerHex: '#EDE0D1',
    borderHex: '#CEBEAC',
    sealLightHex: '#C57870',
    sealDarkHex: '#8B4640',
    inkHex: '#2C221D',
    isDark: false,
  },
  {
    id: 'blush',
    name: { en: 'Dusty Rose', zh: '玫瑰棉纸' },
    subtitle: { en: 'Champagne gold seal', zh: '香槟金火漆印' },
    paperHex: '#F3E2DF',
    paperShadeHex: '#E2C8C4',
    linerHex: '#ECD5D0',
    borderHex: '#CFB1AD',
    sealLightHex: '#D8BA84',
    sealDarkHex: '#A4814D',
    inkHex: '#352626',
    isDark: false,
  },
  {
    id: 'sage',
    name: { en: 'Sage Botanical', zh: '青苔植物' },
    subtitle: { en: 'Antique brass seal', zh: '复古铜火漆印' },
    paperHex: '#E3E9E0',
    paperShadeHex: '#CCD6C8',
    linerHex: '#D6DFD2',
    borderHex: '#B6C3B1',
    sealLightHex: '#A89C74',
    sealDarkHex: '#736846',
    inkHex: '#242F25',
    isDark: false,
  },
  {
    id: 'velvet',
    name: { en: 'Midnight Velvet', zh: '暮夜丝绒' },
    subtitle: { en: 'Gilded gold seal', zh: '鎏金火漆印' },
    paperHex: '#2F272D',
    paperShadeHex: '#211B20',
    linerHex: '#3E333B',
    borderHex: '#4E404A',
    sealLightHex: '#E1C182',
    sealDarkHex: '#A27E42',
    inkHex: '#F8F2EC',
    isDark: true,
  },
];

export const ENVELOPE_MAP: Record<EnvelopeId, EnvelopeMeta> = Object.fromEntries(
  ENVELOPES.map((e) => [e.id, e])
) as Record<EnvelopeId, EnvelopeMeta>;

export const PAGE_THEMES: PageThemeMeta[] = [
  {
    id: 'conservatory',
    name: { en: 'Morning Conservatory', zh: '晨露法式花房' },
    shortName: { en: 'Conservatory', zh: '晨露花房' },
    tagline: {
      en: 'Dewy Parisian glasshouse & airy petal mist',
      zh: '通透白玻璃花房与清晨露水柔光',
    },
    swatches: ['#FAF7F4', '#C96D79', '#6F8E72'],
    previewBg: 'linear-gradient(135deg, #FBEFF1 0%, #FAF7F4 55%, #EDF3EC 100%)',
    previewCard: '#FFFFFF',
    previewBorder: '#DDE5DC',
    recommendedMoodId: 'blush',
    isDark: false,
  },
  {
    id: 'herbarium',
    name: { en: 'Botanical Herbarium', zh: '植物标本手账' },
    shortName: { en: 'Herbarium', zh: '标本手账' },
    tagline: {
      en: 'Cotton paper, double hairlines & pressed seals',
      zh: '水彩棉纸、双细线装帧与复古压花册',
    },
    swatches: ['#F5EFE4', '#A64B52', '#4A6650'],
    previewBg: 'linear-gradient(135deg, #F5EFE4 0%, #EDE3D2 100%)',
    previewCard: '#FBF8F1',
    previewBorder: '#D4C7B4',
    recommendedMoodId: 'linen',
    isDark: false,
  },
  {
    id: 'monet',
    name: { en: 'Sunlit Monet Garden', zh: '午后莫奈花室' },
    shortName: { en: 'Monet', zh: '莫奈花室' },
    tagline: {
      en: 'Provence afternoon apricot & whisper lilac glow',
      zh: '南法暖杏斜阳与莫奈浅紫柔光画室',
    },
    swatches: ['#F6ECE4', '#C67262', '#8D7BA8'],
    previewBg: 'linear-gradient(135deg, #F7DFD2 0%, #F6ECE4 50%, #EAE2F0 100%)',
    previewCard: '#FFFBF7',
    previewBorder: '#DFCFC7',
    recommendedMoodId: 'golden',
    isDark: false,
  },
  {
    id: 'ikebana',
    name: { en: 'Ikebana Tea Salon', zh: '京都侘寂花道' },
    shortName: { en: 'Ikebana', zh: '京都花道' },
    tagline: {
      en: 'Washi paper whitespace & calm celadon poise',
      zh: '和纸留白、青瓷苔绿与东方花道诗意',
    },
    swatches: ['#F2F1EC', '#496150', '#B85A56'],
    previewBg: 'linear-gradient(135deg, #F2F1EC 0%, #E7EBE6 100%)',
    previewCard: '#FAF9F5',
    previewBorder: '#D5DCD4',
    recommendedMoodId: 'mist',
    isDark: false,
  },
  {
    id: 'velvet',
    name: { en: 'Velvet Moonlit Florist', zh: '暮光秘密花店' },
    shortName: { en: 'Velvet', zh: '暮光花店' },
    tagline: {
      en: 'Deep pine velvet & gilded candlelight atelier',
      zh: '深松绿丝绒、香槟金线与静物油画夜色',
    },
    swatches: ['#18211C', '#DF939D', '#D6B887'],
    previewBg: 'linear-gradient(135deg, #18211C 0%, #26352C 100%)',
    previewCard: '#212E26',
    previewBorder: '#5D5340',
    recommendedMoodId: 'starlit',
    isDark: true,
  },
];

export const PAGE_THEME_MAP: Record<PageThemeId, PageThemeMeta> = Object.fromEntries(
  PAGE_THEMES.map((t) => [t.id, t])
) as Record<PageThemeId, PageThemeMeta>;

/**
 * 7 asymmetric editorial still-life slots inspired by organic floral photography:
 * Slot 0 acts as a gentle collar bloom hugging the vase lip; outer slots rise and cascade naturally.
 */
export const BOUQUET_SLOTS: BouquetSlot[] = [
  { index: 0, x: 204, y: 244, angle: -4, stemTargetX: 209, stemTargetY: 318, defaultScale: 0.94, zIndex: 5 },
  { index: 1, x: 158, y: 172, angle: -14, stemTargetX: 204, stemTargetY: 318, defaultScale: 1.06, zIndex: 4 },
  { index: 2, x: 264, y: 204, angle: 15, stemTargetX: 215, stemTargetY: 318, defaultScale: 0.98, zIndex: 4 },
  { index: 3, x: 242, y: 114, angle: 13, stemTargetX: 213, stemTargetY: 318, defaultScale: 0.92, zIndex: 2 },
  { index: 4, x: 178, y: 106, angle: -11, stemTargetX: 206, stemTargetY: 318, defaultScale: 0.88, zIndex: 2 },
  { index: 5, x: 118, y: 222, angle: -24, stemTargetX: 201, stemTargetY: 318, defaultScale: 0.86, zIndex: 3 },
  { index: 6, x: 300, y: 162, angle: 22, stemTargetX: 218, stemTargetY: 318, defaultScale: 0.86, zIndex: 3 },
];

export const DEFAULT_BOUQUET: BouquetConfig = {
  flowers: [
    { id: 'def-1', flowerId: 'orchid', slotIndex: 0, rotationOffset: 0, scale: 0.96 },
    { id: 'def-2', flowerId: 'peony', slotIndex: 1, rotationOffset: -2, scale: 1.06 },
    { id: 'def-3', flowerId: 'hydrangea', slotIndex: 2, rotationOffset: 3, scale: 0.98 },
    { id: 'def-4', flowerId: 'forgetmenot', slotIndex: 3, rotationOffset: 0, scale: 0.92 },
    { id: 'def-5', flowerId: 'tulip', slotIndex: 4, rotationOffset: -3, scale: 0.88 },
  ],
  vaseId: 'celadon',
  greeneryId: 'eucalyptus_lush',
  moodId: 'golden',
  envelopeId: 'linen',
  fromName: 'Maya',
  toName: 'Chloe',
  note: 'Afternoon sunlight hit these blooms and made me think of you 🌷',
  unlockMode: 'now',
  unlockMonth: 12,
  unlockDay: 25,
};

export function getDefaultBouquet(locale: Locale): BouquetConfig {
  if (locale === 'zh') {
    return {
      ...DEFAULT_BOUQUET,
      fromName: '林晚',
      toName: '小满',
      note: '午后的光正好落在这些花上，突然很想送你一束不会凋谢的温柔 🌷',
    };
  }
  return DEFAULT_BOUQUET;
}

export interface PresetRecipe {
  id: string;
  label: Record<Locale, string>;
  config: BouquetConfig;
}

export const PRESET_RECIPES: PresetRecipe[] = [
  {
    id: 'sunlit',
    label: { en: 'Sunlit Atelier', zh: '午后静物' },
    config: DEFAULT_BOUQUET,
  },
  {
    id: 'distance',
    label: { en: 'Long Distance', zh: '异地想念' },
    config: {
      flowers: [
        { id: 'p-1', flowerId: 'rose', slotIndex: 0, rotationOffset: 0, scale: 0.96 },
        { id: 'p-2', flowerId: 'forgetmenot', slotIndex: 1, rotationOffset: -4, scale: 0.98 },
        { id: 'p-3', flowerId: 'tulip', slotIndex: 2, rotationOffset: 2, scale: 0.96 },
        { id: 'p-4', flowerId: 'orchid', slotIndex: 3, rotationOffset: 0, scale: 0.9 },
      ],
      vaseId: 'blush',
      greeneryId: 'eucalyptus_lush',
      moodId: 'blush',
      envelopeId: 'blush',
      fromName: 'Lucas',
      toName: 'Mia',
      note: '3,000 miles away, still dropping fresh blooms on your phone every morning.',
      unlockMode: 'now',
      unlockMonth: 2,
      unlockDay: 14,
    },
  },
  {
    id: 'rest',
    label: { en: 'Cozy Rest', zh: '愿你好眠' },
    config: {
      flowers: [
        { id: 'r-1', flowerId: 'chamomile', slotIndex: 0, rotationOffset: 0, scale: 0.95 },
        { id: 'r-2', flowerId: 'hydrangea', slotIndex: 1, rotationOffset: -3, scale: 0.98 },
        { id: 'r-3', flowerId: 'orchid', slotIndex: 2, rotationOffset: 2, scale: 0.96 },
        { id: 'r-4', flowerId: 'tulip', slotIndex: 4, rotationOffset: 0, scale: 0.9 },
      ],
      vaseId: 'cream',
      greeneryId: 'eucalyptus',
      moodId: 'lavender',
      envelopeId: 'sage',
      fromName: 'Sophie',
      toName: 'Hana',
      note: 'Finals week will pass. Drink warm tea and sleep early tonight 🤍',
      unlockMode: 'now',
      unlockMonth: 12,
      unlockDay: 18,
    },
  },
  {
    id: 'starlit',
    label: { en: 'Velvet Dusk', zh: '油画暗调' },
    config: {
      flowers: [
        { id: 's-1', flowerId: 'ranunculus', slotIndex: 0, rotationOffset: 0, scale: 0.95 },
        { id: 's-2', flowerId: 'sunflower', slotIndex: 1, rotationOffset: 0, scale: 1.04 },
        { id: 's-3', flowerId: 'rose', slotIndex: 2, rotationOffset: 3, scale: 0.96 },
        { id: 's-4', flowerId: 'chamomile', slotIndex: 5, rotationOffset: -2, scale: 0.86 },
        { id: 's-5', flowerId: 'orchid', slotIndex: 6, rotationOffset: 2, scale: 0.88 },
      ],
      vaseId: 'cream',
      greeneryId: 'eucalyptus_lush',
      moodId: 'starlit',
      envelopeId: 'velvet',
      fromName: 'Bestie Club',
      toName: 'Emma',
      note: 'Even on late nights, our little vase glows for you ✨',
      unlockMode: 'now',
      unlockMonth: 12,
      unlockDay: 31,
    },
  },
];

export const QUICK_NOTES: Record<Locale, string[]> = {
  en: [
    'Afternoon sunlight hit these blooms and made me think of you 🌷',
    'Sending a tiny pocket hug straight to your Home Screen.',
    'You survived Monday! Here is a fresh bloom for your desk.',
    'Counting down the days until our next coffee date ☕️',
  ],
  zh: [
    '午后的光落在花上，突然很想给你寄一束不会凋谢的温柔 🌷',
    '祝你今天也有好心情，累了就看看手机桌面呀。',
    '远距离也没关系，我想你的时候花瓶就会多一朵花。',
    '熬过这周啦！送你一束桌边晒着太阳的小花 🤍',
  ],
};

export const INITIAL_MEMORIES: PressedMemory[] = [
  {
    id: 'mem-sample-1',
    createdAt: '2026-12-09',
    config: DEFAULT_BOUQUET,
  },
  {
    id: 'mem-sample-2',
    createdAt: '2026-12-06',
    config: PRESET_RECIPES[1].config,
  },
  {
    id: 'mem-sample-3',
    createdAt: '2026-12-02',
    config: PRESET_RECIPES[3].config,
  },
];

export const INCOMING_BLOOM_POOL: Array<{
  flowerId: FlowerId;
  from: string;
  note: Record<Locale, string>;
}> = [
  {
    flowerId: 'peony',
    from: 'Maya',
    note: {
      en: 'Maya tucked a pink peony into your vase: "Miss our late night talks 💕"',
      zh: 'Maya 往你的花瓶里插了一枝粉芍药：“想念我们熬夜聊天的晚上 💕”',
    },
  },
  {
    flowerId: 'sunflower',
    from: 'Lucas',
    note: {
      en: 'Lucas sent a sunflower: "Good luck on your presentation today!"',
      zh: 'Lucas 送来一朵向日葵：“今天汇报加油，你一定超棒！”',
    },
  },
  {
    flowerId: 'forgetmenot',
    from: 'Sophie',
    note: {
      en: 'Sophie added forget-me-nots: "Coffee after class? ☕️"',
      zh: 'Sophie 插了一枝勿忘我：“下课去喝热拿铁吗？☕️”',
    },
  },
  {
    flowerId: 'orchid',
    from: 'Hana',
    note: {
      en: 'Hana dropped a white orchid: "Sweetest weekend ahead 🤍"',
      zh: 'Hana 送了一枝白蝴蝶兰：“祝你度过超甜的一个周末 🤍”',
    },
  },
];

export const UI_COPY = {
  brandTagline: {
    en: 'Sunlit Botanicals · Home Screen Vase',
    zh: '午后光影插花 · 桌面共养花瓶',
  },
  nav: {
    arrange: { en: 'Arrange', zh: '插花创作' },
    widget: { en: 'iPhone Widget', zh: 'iPhone 桌面' },
    receiver: { en: 'Receiver Card', zh: '收花拆封页' },
    archive: { en: 'Pressed Book', zh: '压花记忆本' },
  },
  theme: {
    buttonLabel: { en: 'Style', zh: '风格' },
    popoverTitle: { en: 'Floral Atmosphere', zh: '切换页面花艺风格' },
    popoverSubtitle: {
      en: '5 curated themes tailored for botanicals',
      zh: '5 套花艺主题配色，实时切换全站视觉',
    },
    syncCanvas: {
      en: 'Sync bouquet studio lighting',
      zh: '同步切换花束画布光影',
    },
    switchedToast: { en: 'Switched style', zh: '已切换风格' },
  },
  arrange: {
    stemsCount: { en: 'stems', zh: '枝花材' },
    breeze: { en: 'Breeze', zh: '拂风' },
    shake: { en: 'Shake', zh: '轻晃' },
    undo: { en: 'Undo', zh: '撤销' },
    surprise: { en: 'Surprise', zh: '灵感' },
    clear: { en: 'Reset', zh: '重置' },
    tapTip: {
      en: 'Brush across the blooms to sway, drag any flower to bend its stem, or tap to refine',
      zh: '轻扫花束感受微风摆动，按住花朵拖拽可自由摆姿，轻点单枝可微调',
    },
    slotFull: {
      en: 'Vase holds up to 7 stems to stay balanced — tap a stem to replace or remove.',
      zh: '为保持构图美感，单束最多插 7 枝花；可轻点已有花朵替换或移除。',
    },
    tabs: {
      flowers: { en: 'Flowers', zh: '选花材' },
      vaseMood: { en: 'Vase & Light', zh: '花瓶与光影' },
      noteSend: { en: 'Note & Send', zh: '卡片与送花' },
    },
    presetsLabel: { en: 'Curated Vibes', zh: '一键氛围灵感' },
    vaseLabel: { en: 'Ceramic Vessel', zh: '精选花器' },
    greeneryLabel: { en: 'Foliage Density', zh: '叶材层次' },
    moodLabel: { en: 'Room Light & Linen', zh: '光影墙面与桌布' },
    fromLabel: { en: 'From', zh: '署名 (From)' },
    toLabel: { en: 'To (Optional)', zh: '收花人 (To)' },
    noteLabel: { en: 'Handwritten Note', zh: '手写便签 (限 140 字)' },
    quickNotesLabel: { en: 'Quick wishes', zh: '快捷短句' },
    cardPreviewLabel: { en: 'Live Card Preview', zh: '便签卡片预览' },
    envelopeLabel: { en: 'Envelope Stationery', zh: '选择信封样式' },
    unlockLabel: { en: 'When should wishes open?', zh: '何时开启祝福？' },
    unlockNow: { en: 'Open anytime', zh: '立即拆封' },
    unlockDate: { en: 'Reveal on date', zh: '指定日期解锁' },
    monthDayHint: {
      en: 'Only Month & Day — no birth year needed for teen privacy.',
      zh: '仅需月/日，不询问出生年份，保护青少年隐私。',
    },
    ctaSendWeb: { en: 'Create Share Link & Preview Card', zh: '生成赠花链接 & 预览收花页' },
    ctaCopied: { en: 'Share link copied!', zh: '赠花链接已复制！' },
    ctaWidget: { en: 'Preview on iPhone', zh: '预览 iPhone 桌面' },
    ctaExportPng: { en: 'Poster Studio (9:16 / 3:4)', zh: '画报导出工坊' },
    selectedBar: {
      slot: { en: 'Swap Slot', zh: '换槽位' },
      rotate: { en: 'Angle', zh: '角度' },
      size: { en: 'Size', zh: '大小' },
      remove: { en: 'Remove', zh: '移除' },
    },
  },
  widget: {
    title: { en: 'Live Home Screen & Lock Screen', zh: 'iPhone 桌面与锁屏小组件实景' },
    subtitle: {
      en: 'Test the retention & TikTok/XHS POV video flow: tap "Simulate Incoming Bloom" to see a friend drop a flower straight onto your Home Screen with real drop-in bounce.',
      zh: '用于验证“桌面占领留存”与拍摄小红书/TikTok POV 种草视频：点击下方按钮，实时演示对象/闺蜜向你桌面送来一枝带重力回弹的新花。',
    },
    screenMode: { en: 'iPhone Screen', zh: '手机视图' },
    homeScreen: { en: 'Home Screen', zh: '主屏幕桌面' },
    lockScreen: { en: 'Lock Screen', zh: '锁屏界面' },
    widgetSize: { en: 'Widget Size', zh: '小组件尺寸' },
    wallpaper: { en: 'Wallpaper Theme', zh: '手机壁纸' },
    simulateBtn: { en: 'Simulate Incoming Bloom', zh: '模拟对象/闺蜜发来一枝花' },
    backEdit: { en: 'Back to Edit Bouquet', zh: '返回调整花束' },
    exportBtn: { en: 'Open Poster Studio', zh: '打开画报导出工坊' },
    widgetHint: {
      en: 'Tap the widget on the iPhone to open the bloom card',
      zh: '点击手机里的花瓶小组件，可模拟打开新花卡片',
    },
    sharedWith: { en: 'Shared Vase', zh: '共养花瓶' },
    newBloomBadge: { en: 'New bloom', zh: '新花绽放' },
    replyQuick: { en: 'Send a flower back', zh: '一键回赠一枝花' },
  },
  receiver: {
    sealedTag: { en: 'A digital flower delivery arrived', zh: '你收到一束来自朋友的电子鲜花' },
    sealedTitle: { en: 'Picked fresh for', zh: '专属花礼 · 寄给' },
    fromPrefix: { en: 'From', zh: '寄件人' },
    openSeal: { en: 'Tap Wax Seal to Unwrap', zh: '轻触火漆印章拆开花束' },
    lockedTitle: { en: 'Blooming soon on', zh: '花蕾将在约定日期绽放：' },
    lockedSub: {
      en: 'Until that morning, this vase stays softly wrapped in buds.',
      zh: '在约定日期到来前，花束会先以含苞形态静静等待。',
    },
    demoReveal: { en: 'Demo: Peek Early', zh: '演示模式：提前拆封预览' },
    tapMeaning: {
      en: 'Tap a bloom tag to highlight, or brush the petals!',
      zh: '点击花语标签高亮花朵，也可轻扫花束触发拂风花瓣雨',
    },
    saveArchive: { en: 'Save to Pressed Book', zh: '收入压花记忆本' },
    savedArchive: { en: 'Saved in Pressed Book', zh: '已收入压花记忆本' },
    exportPoster: { en: 'Save as Poster', zh: '存为典藏海报' },
    funnelTitle: { en: 'Put this vase on your Home Screen', zh: '把这个花瓶放到你的 iPhone 桌面' },
    funnelDesc: {
      en: 'Instead of a one-time link, share a live Home Screen vase so your favorite person can drop a fresh flower whenever they miss you.',
      zh: '不只是看一次的网页卡片——安装小组件后，对方每次想你，你的手机桌面都会自动多出一枝新花。',
    },
    funnelCtaPrimary: { en: 'Preview on Your iPhone', zh: '预览我的桌面小组件' },
    funnelCtaSecondary: { en: 'Send a Flower Back', zh: '回赠一枝花给 TA' },
    copyLink: { en: 'Copy Link', zh: '复制链接' },
  },
  envelope: {
    sealingTuck: { en: 'Tucking your bouquet card inside…', zh: '正在将花束卡片装入信封…' },
    sealingFold: { en: 'Folding flap & pressing wax seal…', zh: '折合信封并压上火漆印章…' },
    sealingDone: { en: 'Sealed with love · Link copied!', zh: '已火漆封缄，赠花链接已复制' },
    skip: { en: 'Skip', zh: '跳过' },
    unsealing: { en: 'Breaking the wax seal…', zh: '轻启火漆印章…' },
    opening: { en: 'Unwrapping your flowers…', zh: '正在缓缓抽出花束…' },
    replayUnwrap: { en: 'Replay Unwrap', zh: '重看拆封' },
  },
  poster: {
    title: { en: 'Poster Studio', zh: '画报导出工坊' },
    subtitle: {
      en: 'Curated editorial layouts crafted on textured cotton paper.',
      zh: '针对小红书封面与 iPhone 锁屏壁纸精调的杂志级排版。',
    },
    templateLabel: { en: 'Layout Style', zh: '画报版式' },
    aspectLabel: { en: 'Canvas Ratio', zh: '画幅比例' },
    templates: {
      editorial: {
        title: { en: 'Editorial Print', zh: '杂志画报' },
        sub: { en: 'Kinfolk typography + specimen index', zh: '衬线标题 · 双列花语图鉴' },
      },
      polaroid: {
        title: { en: 'Polaroid Keepsake', zh: '拍立得典藏' },
        sub: { en: 'Thick cream frame + wax stamp', zh: '厚卡纸拍立得 · 暖陶印章' },
      },
      minimal: {
        title: { en: 'Minimal Wallpaper', zh: '极简锁屏壁纸' },
        sub: { en: 'Full-bleed sunlight + top clock room', zh: '满版光影 · 顶部留白避时钟' },
      },
    },
    aspects: {
      '9:16': {
        label: { en: '9:16 Story & Lock Screen', zh: '9:16 竖屏壁纸 / Story' },
        dims: '1080 × 1920',
      },
      '3:4': {
        label: { en: '3:4 Xiaohongshu Cover', zh: '3:4 小红书黄金封面' },
        dims: '1080 × 1440',
      },
    },
    downloadBtn: { en: 'Download High-Res PNG', zh: '下载高清无损 PNG' },
    rendering: { en: 'Rendering fine print...', zh: '正在精绘棉纸画报...' },
    tip: {
      en: 'Tip: 3:4 fits Xiaohongshu feed covers cleanly; 9:16 leaves clean space for your iPhone lock screen clock.',
      zh: '提示：3:4 比例适配小红书信息流封面；9:16 极简版式专为 iPhone 锁屏时钟预留顶部光影留白。',
    },
  },
  archive: {
    title: { en: 'Pressed Flower Archive', zh: '压花记忆本' },
    subtitle: {
      en: 'Every bloom ever dropped in your vase is pressed here forever.',
      zh: '每一枝收到过的花与心意，都会按时间温柔压制成标本。',
    },
    loadBtn: { en: 'Open in Receiver', zh: '重新拆封回看' },
    empty: { en: 'No pressed flowers yet.', zh: '暂无收藏的花束记忆。' },
  },
};
