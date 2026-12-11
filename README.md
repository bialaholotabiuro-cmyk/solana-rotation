# Solana Narrative Rotation

**Which Solana narratives are gaining or losing money and attention this week, with a weekly note you can post.**
*Long Tail hackathon (CoinGecko × Superteam): Analytics, Data & Media track.* Data provided by [CoinGecko](https://www.coingecko.com/en/api).

Live dashboard: **https://bialaholotabiuro-cmyk.github.io/solana-rotation/**
Demo video (3 min): see the [v0.1.0 release](https://github.com/bialaholotabiuro-cmyk/solana-rotation/releases/tag/v0.1.0).

"AI is back on Solana", "memes are dead", "RWA is the next thing": these claims are usually made from one chart or one token. This tool measures them. It takes every Solana-native token above $3M market cap from CoinGecko, sorts them into sectors, and shows:

- **share of Solana-native market cap** per sector now vs 7 and 30 days ago (who is gaining, who is losing);
- a **rotation map**: each sector's 30-day and 7-day performance relative to the whole Solana universe (Leading / Weakening / Lagging / Improving);
- **35 days of daily share history**, so you can tell a new move from a trend;
- **attention**: share of 24h volume vs share of market cap (which narratives trade far more than their size);
- **Solana DEX share**: how much of each sector's volume happens in on-chain Solana pools vs exchanges;
- **trending Solana pools** right now, matched to sectors;
- per-sector **top tokens, movers and the tokens that moved the sector's cap most**, with Solscan links to each mint;
- an auto-written **weekly note** (Markdown) and a 5-post **X thread draft**. Every sentence is a template filled with numbers from the snapshot, so nothing is made up.

![Overview](media/screenshot-overview.png)

## Quick start

```bash
node -v                       # 20+; zero dependencies, no npm install
cp .env.example .env          # add your CoinGecko API key (free Demo key works)
npm run refresh               # ~120 API calls, ~5-8 min on the Demo plan's rate limit
npm run serve                 # open http://localhost:8080
npm test
```

Without a key, `npm run refresh` still works (markets, categories, trending pools) but is slower and skips on-chain DEX volume and the 35-day history. The site is static: `docs/` reads `docs/data/latest.json`, so the API key never reaches the browser.

**Daily refresh (optional):** `ci/refresh.yml` is a ready GitHub Actions workflow that runs every day at 06:15 UTC and commits a new snapshot. To turn it on, copy it to `.github/workflows/refresh.yml` and add the repository secret `COINGECKO_API_KEY` (Settings → Secrets → Actions). Without the secret it skips.

Outputs of each run:
| file | what |
|---|---|
| `docs/data/latest.json` | full model: sectors, history, coins, trending pools, note, every API request with timestamp |
| `docs/data/history/YYYY-MM-DD.json` | small daily snapshot, so week-over-week comparisons build up over time |
| `docs/data/notes/YYYY-MM-DD.md`, `notes/latest.md` | the weekly note |

## How CoinGecko API is used

CoinGecko data is the whole product: every number on the page comes from it.

| endpoint | used for |
|---|---|
| `/coins/markets?category=solana-ecosystem&price_change_percentage=7d,30d` | the universe: market cap, volume, price, 7d and 30d change of every Solana-ecosystem token |
| `/coins/list?include_platform=true` | Solana mint address of each token; keeps only **Solana-native** tokens (Solana is the only or first platform) |
| `/coins/markets?category=<id>` for ~40 categories | category membership: sector assignment (AI, DePIN, RWA, Gaming, DeFi, Consumer, Infrastructure, Meme) and exclusions (stablecoins, liquid staking, wrapped/bridged, tokenized treasuries) |
| `/coins/{id}/market_chart?days=35&interval=daily` | daily market caps of each sector's largest tokens → 35-day share history |
| `/onchain/networks/solana/tokens/multi/{mints}` | 24h volume of each token on Solana DEX pools (GeckoTerminal on-chain data) |
| `/onchain/networks/solana/trending_pools?include=base_token` | trending Solana pools, matched to sectors by mint |

Every request is recorded (label, URL without key, time) in `latest.json` and listed on the page under *Method → All API requests*. Attribution follows the [CoinGecko attribution guide](https://brand.coingecko.com/resources/attribution-guide): CoinGecko logo with "Data provided by" in the header, "Source: CoinGecko API" under each chart, and "On-chain data provided by GeckoTerminal" under on-chain data.

## How Solana is used

- The universe is **Solana-native tokens only**, identified by their Solana SPL mint address (from CoinGecko's platform data). Multi-chain tokens whose home is another chain are left out; SOL is shown separately as the benchmark.
- **On-chain Solana data**: 24h DEX volume per mint across Solana pools, and the trending Solana pools, via CoinGecko's on-chain (GeckoTerminal) API for the `solana` network.
- Every token links to its mint on **Solscan**; every pool links to GeckoTerminal.

## Method

- **Universe:** CoinGecko *Solana Ecosystem* category, Solana-native, market cap ≥ $3M, excluding stablecoins, liquid-staking SOL, wrapped and bridged assets, LP / vault / strategy tokens and tokenized treasuries, credit and gold (reported separately on the page).
- **Sectors:** each token goes to the first matching sector in this order: AI → DePIN → RWA & tokenized stocks → Gaming & NFT → DeFi, exchanges & launchpads → Consumer, SocialFi & payments → Infrastructure → Meme (`lib/config.mjs`). An AI-themed meme therefore counts as AI. Tokens with none of these categories are "Other / untagged". All CoinGecko categories used are listed on each sector card.
- **Share change:** the week-ago and month-ago market cap of each token is implied from its 7d / 30d price change (constant supply assumed). A token up more than 1000% is treated as a new listing: counted in today's share, neutral in changes, left out of movers.
- **Rotation map:** x = sector's 30d market-cap-weighted return minus the universe's, y = the same over 7d.
- **Attention:** sector share of 24h volume ÷ share of market cap.
- **History:** daily market caps of each sector's largest tokens (up to 12 or 90% of the sector), scaled up to the full sector. Coverage per sector is shown in the table.

**Limitations:** market cap depends on CoinGecko's circulating supply; supply changes (unlocks, burns) show up as price-driven share changes; sectors depend on CoinGecko's category tags; DEX volume can include wash trading; history uses the largest tokens only. Not financial advice.

## Project layout

```
lib/config.mjs      sectors, exclusions, thresholds
lib/coingecko.mjs   small API client: demo/pro/keyless, rate limiting, retries, source log
lib/analyze.mjs     pure functions: classification, aggregation, rotation, weekly note
scripts/fetch.mjs   pulls data, runs the analysis, writes docs/data
scripts/rebuild.mjs re-renders the note from the saved snapshot (no API calls)
docs/               static dashboard (GitHub Pages): index.html, app.js, style.css
test/               node --test unit tests
```

## Screenshots

| | |
|---|---|
| ![Rotation](media/screenshot-rotation.png) | ![Table](media/screenshot-table.png) |
| ![Sectors](media/screenshot-sectors.png) | ![Overview](media/screenshot-overview.png) |

## About

Built from 11 December 2026 for the Long Tail hackathon, Analytics, Data & Media track, by [@Bronson_BRS](https://x.com/Bronson_BRS). It is a separate project from our AI-agents-track entry (SwapGuard) with its own codebase.

MIT License.
