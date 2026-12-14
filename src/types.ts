export type CardRarity =
  | 'common'
  | 'rare'
  | 'holo'
  | 'ultra'
  | 'n'
  | 'r'
  | 'sr'
  | 'ssr'
  | 'gr'
  | 'fa'
  | 'ur';

export type CardLayout = 'illustrated' | 'editorial' | 'embossed' | 'plaque';

export type EditorialMotif =
  | 'circle'
  | 'rings'
  | 'arc'
  | 'grid'
  | 'diamond'
  | 'aurora'
  | 'celestial';

export type PackState = 'sealed' | 'tearing' | 'burst' | 'revealed';

export interface PackTheme {
  id: string;
  name: string;
  seriesLabel: string;
  packColor: string;
  accentColor: string;
}

export interface CardItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  badge: string;
  rarity: CardRarity;
  description: string;
  example?: string;
  exampleZh?: string;
  mnemonic?: string;
  synonyms?: string[];
  edgeColor: string;
  frameBg: string;
  textColor: string;
  layout?: CardLayout;
  motif?: EditorialMotif;
  mastery?: number;
  windowBg?: string;
  artworkSvg?: string;
}

export interface PackPreset {
  id: string;
  name: string;
  packTitle: string;
  packSubtitle: string;
  cards: CardItem[];
}

export interface HoloPackOptions {
  themeId?: string;
  presetId?: string;
  customPack?: PackPreset;
  customTheme?: PackTheme;
  embedded?: boolean;
  soundEnabled?: boolean;
  shineIntensity?: number;
  /** Card flip animation duration in ms (default 1250, clamped 450..2400). */
  flipDuration?: number;
  /** Card rise & fan-out duration in ms (default 1050, clamped 400..2200). */
  revealDuration?: number;
  /** Optional layout variant override for non-illustrated vocab cards. */
  cardLayout?: CardLayout;
  onStateChange?: (state: PackState) => void;
  onCardSelect?: (card: CardItem | null) => void;
}
