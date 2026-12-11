// Sector definitions. A coin goes to the FIRST sector in this list whose CoinGecko category it carries
// (so an "AI meme" counts as AI, a DePIN token that is also DeFi counts as DePIN). Order is a choice, documented in the README.
export const SECTORS = [
  { id: 'ai',       name: 'AI',                        categories: ['artificial-intelligence', 'ai-agents'] },
  { id: 'depin',    name: 'DePIN',                     categories: ['depin'] },
  { id: 'rwa',      name: 'RWA & tokenized stocks',    categories: ['real-world-assets-rwa', 'tokenized-stock', 'xstocks-ecosystem'] },
  { id: 'gaming',   name: 'Gaming & NFT',              categories: ['gaming', 'non-fungible-tokens-nft'] },
  { id: 'defi',     name: 'DeFi, exchanges & launchpads',  categories: ['decentralized-finance-defi', 'exchange-based-tokens', 'centralized-exchange-token-cex', 'lending-borrowing', 'launchpad', 'metadao-launchpad', 'prediction-markets'] },
  { id: 'consumer', name: 'Consumer, SocialFi & payments', categories: ['socialfi', 'gambling', 'payment-solutions', 'sports', 'fan-token', 'quest-to-earn'] },
  { id: 'infra',    name: 'Infrastructure',            categories: ['infrastructure', 'interoperability', 'cross-chain-communication', 'wallets', 'privacy', 'privacy-infrastructure', 'identity', 'analytics'] },
  { id: 'meme',     name: 'Meme',                      categories: ['meme-token', 'dog-themed-coins'] },
];
export const OTHER = { id: 'other', name: 'Other / untagged' };

// Coins that are not "narratives": cash-like, SOL wrappers/derivatives, bridged assets, LP and vault tokens.
// They are removed from the share calculation and reported separately.
export const EXCLUDE_CATEGORIES = [
  'stablecoins', 'yield-bearing-stablecoins', 'liquid-staking-tokens', 'wrapped-tokens', 'bridged-tokens',
  'tokenized-treasuries', 'tokenized-t-bills', 'tokenized-money-market-fund-mmfs', 'tokenized-private-credit',
  'tokenized-credit', 'tokenized-gold',
];
export const EXCLUDE_NAME = /(staked sol|wrapped|bridged|liquidity provider|\blp\b token|vault|strategy token|\busd[ct]?\b)/i;

// Tokens that migrated to Solana but whose CoinGecko platform list starts with another chain.
export const NATIVE_OVERRIDES = ['render-token'];

export const FLOOR_USD = 3_000_000;          // ignore coins below $3M market cap
export const UNIVERSE_PAGES = 4;             // solana-ecosystem, 250 per page
export const HISTORY_DAYS = 35;
export const HISTORY_MAX_COINS = 12;         // per sector, largest first
export const HISTORY_TARGET_COVERAGE = 0.9;  // stop adding coins once 90% of sector market cap is covered

// A 7d or 30d move above this is almost always a token that just listed (its "week-ago cap" is meaningless).
// Such tokens count in today's share but are neutral in share change / returns and are left out of the movers lists.
export const NEW_LISTING_PCT = 1000;
