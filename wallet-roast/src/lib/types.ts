export type Rarity = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary" | "Cursed";

export type RoastCategory =
  | "meme"
  | "trading"
  | "lifestyle"
  | "portfolio"
  | "flex"
  | "newcomer"
  | "cursed";

export type CardVariant = "classic" | "usd" | "percent" | "degen" | "meme";
export type CardAspect = "landscape" | "square";

export interface RoastTitle {
  id: string;
  title: string;
  rarity: Rarity;
  category: RoastCategory;
  punchline: string;
  commentary: string;
  tags: string[];
}

export interface TradeHighlight {
  mint: string;
  symbol: string;
  pnlUsd: number | null;
  pnlSol: number | null;
  side: "win" | "loss";
}

export interface GraveyardCoin {
  mint: string;
  symbol: string;
  name: string;
  amount: number;
  valueUsd: number | null;
  reason: string;
}

export interface WalletMetrics {
  address: string;
  solBalance: number;
  solUsdPrice: number | null;
  portfolioUsd: number | null;
  pnlUsd: number | null;
  pnlPct: number | null;
  pnlSol: number | null;
  tradeCount: number;
  winRate: number | null;
  avgHoldSeconds: number | null;
  bestTrade: TradeHighlight | null;
  worstTrade: TradeHighlight | null;
  graveyardCount: number;
  graveyard: GraveyardCoin[];
  nightRatio: number | null;
  peakHourUtc: number | null;
  hourlyActivity: number[];
  feeBurnSol: number;
  tokenDiversity: number;
  dustCount: number;
  pumpRatio: number | null;
  scannedTxCount: number;
  signatureCount: number;
  windowLabel: string;
  windowStart: number | null;
  windowEnd: number | null;
  historyTruncated: boolean;
  pricedTradeCoverage: number | null;
  isEmpty: boolean;
  isLowActivity: boolean;
  methodology: string[];
}

export interface RoastBadge {
  id: string;
  label: string;
}

export interface RoastResult {
  metrics: WalletMetrics;
  title: RoastTitle;
  commentary: string;
  badges: RoastBadge[];
  sharePath: string;
}

export interface SceneSpec {
  titleId: string;
  visualKey: string;
  signature: string;
  bg: string;
  character: string;
  expression: string;
  pose: string;
  layout: string;
  props: string[];
  motif: string;
  palette: {
    bg: string;
    bg2: string;
    accent: string;
    accent2: string;
    ink: string;
    glow: string;
    skin: string;
  };
}
