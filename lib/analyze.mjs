// Pure analysis: no network. Input = raw CoinGecko data, output = dashboard model + weekly note.
import { SECTORS, OTHER, EXCLUDE_NAME, NATIVE_OVERRIDES, FLOOR_USD, NEW_LISTING_PCT } from './config.mjs';

export const sum = a => a.reduce((s, x) => s + x, 0);
const n = x => (typeof x === 'number' && Number.isFinite(x) ? x : null);

/** Solana-native: Solana is the only platform, or the first one listed, or the coin is in NATIVE_OVERRIDES. */
export function isSolanaNative(id, platforms = {}) {
  if (NATIVE_OVERRIDES.includes(id)) return true;
  const keys = Object.keys(platforms || {}).filter(Boolean);
  return keys.includes('solana') && (keys.length === 1 || keys[0] === 'solana');
}

/** Market cap 7 days ago, implied by today's cap and the 7d price change (assumes constant supply). */
export function capDaysAgo(cap, pct) {
  if (n(cap) === null || n(pct) === null || pct <= -100 || pct > NEW_LISTING_PCT) return null;
  return cap / (1 + pct / 100);
}

/**
 * Classify the universe.
 * coins: /coins/markets rows; platforms: id -> platforms; membership: categoryId -> Set(ids)
 */
export function classify(coins, platforms, membership, excludeCats) {
  const out = { sol: null, excluded: [], nonNative: 0, belowFloor: 0, assigned: [] };
  for (const c of coins) {
    if (c.id === 'solana') { out.sol = c; continue; }
    if (!isSolanaNative(c.id, platforms[c.id])) { out.nonNative++; continue; }
    if (!(n(c.market_cap) >= FLOOR_USD)) { out.belowFloor++; continue; }
    const exCat = excludeCats.find(cat => membership[cat]?.has(c.id));
    if (exCat || EXCLUDE_NAME.test(c.name)) { out.excluded.push({ id: c.id, symbol: c.symbol, name: c.name, market_cap: c.market_cap, reason: exCat || 'name' }); continue; }
    const sector = SECTORS.find(s => s.categories.some(cat => membership[cat]?.has(c.id))) || OTHER;
    const tags = SECTORS.filter(s => s.categories.some(cat => membership[cat]?.has(c.id))).map(s => s.id);
    out.assigned.push({ ...c, sector: sector.id, tags, mint: platforms[c.id]?.solana || null });
  }
  return out;
}

/** Aggregate one sector from its coins. */
export function aggregate(coins) {
  const cap = sum(coins.map(c => c.market_cap));
  const cap7 = sum(coins.map(c => capDaysAgo(c.market_cap, c.price_change_percentage_7d_in_currency) ?? c.market_cap));
  const cap30 = sum(coins.map(c => capDaysAgo(c.market_cap, c.price_change_percentage_30d_in_currency) ?? c.market_cap));
  const vol = sum(coins.map(c => n(c.total_volume) ?? 0));
  const with7 = coins.filter(c => n(c.price_change_percentage_7d_in_currency) !== null && !isNewListing(c));
  const up = with7.filter(c => c.price_change_percentage_7d_in_currency > 0).length;
  const sorted = [...coins].sort((a, b) => b.market_cap - a.market_cap);
  return {
    coins: coins.length, cap, cap7, cap30, vol,
    ret7: cap7 ? (cap / cap7 - 1) * 100 : null,
    ret30: cap30 ? (cap / cap30 - 1) * 100 : null,
    breadth7: with7.length ? (up / with7.length) * 100 : null,
    topShare: cap ? (sorted[0]?.market_cap ?? 0) / cap * 100 : null,
    volToCap: cap ? vol / cap * 100 : null,
  };
}

/** Price up more than NEW_LISTING_PCT in 7d or 30d: treat as a fresh listing, not a real move. */
export const isNewListing = c => (n(c.price_change_percentage_7d_in_currency) ?? 0) > NEW_LISTING_PCT || (n(c.price_change_percentage_30d_in_currency) ?? 0) > NEW_LISTING_PCT;

const pick = c => ({
  id: c.id, symbol: (c.symbol || '').toUpperCase(), name: c.name, image: c.image, mint: c.mint,
  cap: c.market_cap, vol: c.total_volume, p7: n(c.price_change_percentage_7d_in_currency),
  p30: n(c.price_change_percentage_30d_in_currency), price: c.current_price, tags: c.tags, newListing: isNewListing(c),
});

export function buildModel({ classified, history = {}, onchain = {}, trending = [], generatedAt, keyed }) {
  const all = classified.assigned;
  const total = aggregate(all);
  const defs = [...SECTORS, OTHER];
  const sectors = defs.map(def => {
    const coins = all.filter(c => c.sector === def.id);
    const a = aggregate(coins);
    const share = total.cap ? a.cap / total.cap * 100 : 0;
    const share7 = total.cap7 ? a.cap7 / total.cap7 * 100 : 0;
    const share30 = total.cap30 ? a.cap30 / total.cap30 * 100 : 0;
    const volShare = total.vol ? a.vol / total.vol * 100 : 0;
    const dexVol = sum(coins.map(c => onchain[c.mint]?.dexVol24h ?? 0));
    const dexCovered = coins.filter(c => onchain[c.mint]).length;
    const sorted = [...coins].sort((x, y) => y.market_cap - x.market_cap);
    const movers = [...coins].filter(c => n(c.price_change_percentage_7d_in_currency) !== null && !isNewListing(c))
      .sort((x, y) => y.price_change_percentage_7d_in_currency - x.price_change_percentage_7d_in_currency);
    return {
      id: def.id, name: def.name, categories: def.categories || [], ...a,
      share, share7, share30, shareChange7: share - share7, shareChange30: share - share30,
      rel7: a.ret7 !== null && total.ret7 !== null ? a.ret7 - total.ret7 : null,
      rel30: a.ret30 !== null && total.ret30 !== null ? a.ret30 - total.ret30 : null,
      volShare, attention: share ? volShare / share : null,
      dexVol24h: dexVol, dexCovered, dexShareOfVol: a.vol ? Math.min(100, dexVol / a.vol * 100) : null, dexRatio: a.vol ? dexVol / a.vol : null,
      top: sorted.slice(0, 8).map(pick),
      // tokens that moved the sector's market cap the most over 7 days (in dollars)
      drivers: coins.map(c => ({ ...pick(c), d7: c.market_cap - (capDaysAgo(c.market_cap, c.price_change_percentage_7d_in_currency) ?? c.market_cap) }))
        .sort((x, y) => Math.abs(y.d7) - Math.abs(x.d7)).slice(0, 3),
      gainers: movers.slice(0, 3).map(pick), losers: movers.slice(-3).reverse().map(pick),
      history: history[def.id] || null,
    };
  }).filter(s => s.coins > 0);
  return {
    generatedAt, keyed, floorUsd: FLOOR_USD,
    sol: classified.sol ? pick(classified.sol) : null,
    universe: {
      coins: all.length, cap: total.cap, vol: total.vol, ret7: total.ret7, ret30: total.ret30, breadth7: total.breadth7,
      excludedCount: classified.excluded.length, excludedCap: sum(classified.excluded.map(c => c.market_cap)),
      excludedTop: [...classified.excluded].sort((a, b) => b.market_cap - a.market_cap).slice(0, 10),
      nonNative: classified.nonNative, belowFloor: classified.belowFloor,
      dexVol24h: sum(sectors.map(s => s.dexVol24h)),
      newListings: all.filter(isNewListing).map(pick),
    },
    sectors,
    trending,
    coins: all.map(c => ({ id: c.id, symbol: (c.symbol || '').toUpperCase(), name: c.name, mint: c.mint, sector: c.sector, cap: c.market_cap, p7: n(c.price_change_percentage_7d_in_currency), p30: n(c.price_change_percentage_30d_in_currency), vol: c.total_volume, newListing: isNewListing(c) })),
  };
}

/** Relative-rotation quadrant from 30d and 7d performance vs the whole Solana universe. */
export function quadrant(s) {
  if (s.rel7 === null || s.rel30 === null) return 'n/a';
  if (s.rel30 >= 0 && s.rel7 >= 0) return 'Leading';
  if (s.rel30 >= 0 && s.rel7 < 0) return 'Weakening';
  if (s.rel30 < 0 && s.rel7 >= 0) return 'Improving';
  return 'Lagging';
}

export const fmtUsd = v => {
  if (v === null || v === undefined || !Number.isFinite(v)) return 'n/a';
  const a = Math.abs(v);
  if (a >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `$${(v / 1e3).toFixed(0)}K`;
  return `$${v.toFixed(2)}`;
};
export const fmtPct = (v, d = 1) => (v === null || v === undefined || !Number.isFinite(v) ? 'n/a' : `${v >= 0 ? '+' : ''}${v.toFixed(d)}%`);
export const fmtPp = v => (v === null || !Number.isFinite(v) ? 'n/a' : `${v >= 0 ? '+' : ''}${v.toFixed(2)} pp`);

/** Deterministic weekly note: every sentence is built from numbers in the model (no free text). */
export function writeNote(m) {
  const named = m.sectors.filter(s => s.id !== 'other');
  const byShare = [...named].sort((a, b) => b.shareChange7 - a.shareChange7);
  const gainer = byShare[0], loser = byShare[byShare.length - 1];
  const hot = [...named].filter(s => s.attention !== null).sort((a, b) => b.attention - a.attention)[0];
  const cold = [...named].filter(s => s.attention !== null).sort((a, b) => a.attention - b.attention)[0];
  const date = m.generatedAt.slice(0, 10);
  const lines = [];
  lines.push(`# Solana narrative rotation: week to ${date}`);
  lines.push('');
  lines.push(`Universe: ${m.universe.coins} Solana-native tokens above ${fmtUsd(m.floorUsd)} market cap, ${fmtUsd(m.universe.cap)} in total, excluding SOL, stablecoins, liquid-staking and wrapped tokens. Over 7 days the universe moved ${fmtPct(m.universe.ret7)} (market-cap weighted); ${m.universe.breadth7?.toFixed(0)}% of tokens were up. SOL itself moved ${fmtPct(m.sol?.p7)}.`);
  lines.push('');
  lines.push('## What rotated');
  const how = gainer.ret7 >= 0 ? `it rose ${gainer.ret7.toFixed(1)}% (market-cap weighted)` : `it fell ${Math.abs(gainer.ret7).toFixed(1)}%, less than the universe`;
  lines.push(`- **${gainer.name} gained the most share.** ${gainer.share7.toFixed(1)}% → ${gainer.share.toFixed(1)}% of the universe (${fmtPp(gainer.shareChange7)}): ${how}, vs ${fmtPct(m.universe.ret7)} for all tokens.`);
  lines.push(`- **${loser.name} gave up the most share:** ${loser.share7.toFixed(1)}% → ${loser.share.toFixed(1)}% (${fmtPp(loser.shareChange7)}), weighted move ${fmtPct(loser.ret7)}.`);
  const broad = gainer.breadth7 !== null ? (gainer.breadth7 >= 50 ? `broad: ${gainer.breadth7.toFixed(0)}% of its ${gainer.coins} tokens rose` : `narrow: only ${gainer.breadth7.toFixed(0)}% of its ${gainer.coins} tokens rose, so a few large names did the work`) : '';
  if (broad) lines.push(`- The ${gainer.name} move was ${broad}. The largest token is ${gainer.topShare.toFixed(0)}% of the sector.`);
  const drv = gainer.drivers?.[0];
  if (drv && Math.abs(drv.d7) > 0) lines.push(`- Biggest driver: ${drv.symbol} (${fmtPct(drv.p7)}), ${drv.d7 >= 0 ? '+' : '-'}${fmtUsd(Math.abs(drv.d7))} of the sector's ${gainer.cap - gainer.cap7 >= 0 ? '+' : '-'}${fmtUsd(Math.abs(gainer.cap - gainer.cap7))} 7-day change in market cap.`);
  const other = m.sectors.find(s => s.id === 'other');
  if (other && Math.abs(other.shareChange7) > Math.abs(gainer.shareChange7)) lines.push(`- Untagged tokens (no sector category on CoinGecko) moved ${fmtPp(other.shareChange7)} of share; see the dashboard for names.`);
  if (m.universe.newListings?.length) lines.push(`- New listings (up >${NEW_LISTING_PCT}%, treated as neutral): ${m.universe.newListings.map(c => c.symbol).join(', ')}.`);
  lines.push('');
  lines.push('## Where attention is');
  if (hot) lines.push(`- **${hot.name}** trades the hardest for its size: ${hot.volShare.toFixed(1)}% of 24h volume on ${hot.share.toFixed(1)}% of market cap (${hot.attention.toFixed(1)}× its weight).`);
  if (cold && cold !== hot) lines.push(`- **${cold.name}** is the quietest: ${cold.volShare.toFixed(1)}% of volume on ${cold.share.toFixed(1)}% of market cap (${cold.attention.toFixed(2)}×).`);
  const dex = named.filter(s => s.dexShareOfVol !== null && s.dexCovered > 0).sort((a, b) => b.dexShareOfVol - a.dexShareOfVol);
  const dexPct = s => (s.dexRatio >= 1 ? '≈100%' : `${s.dexShareOfVol.toFixed(0)}%`);
  if (dex.length) lines.push(`- On-chain vs exchanges: ${dex[0].name} has the highest share of its volume on Solana DEXes (${dexPct(dex[0])}); ${dex[dex.length - 1].name} the lowest (${dexPct(dex[dex.length - 1])}).`);
  lines.push('');
  lines.push('## Rotation map (vs the Solana universe)');
  for (const s of named) lines.push(`- ${s.name}: **${quadrant(s)}** (30d ${fmtPp(s.rel30).replace(' pp', ' pts')}, 7d ${fmtPp(s.rel7).replace(' pp', ' pts')})`);
  lines.push('');
  lines.push('## Biggest 7-day movers');
  for (const s of named) {
    const g = s.gainers[0], l = s.losers[0];
    if (g && l) lines.push(`- ${s.name}: ${g.symbol} ${fmtPct(g.p7)} · ${l.symbol} ${fmtPct(l.p7)}`);
  }
  lines.push('');
  lines.push(`Method: shares use CoinGecko market caps; the week-ago share is implied from each token's 7-day price change (constant supply assumed). Not financial advice. Data by CoinGecko API, ${m.generatedAt.replace('T', ' ').slice(0, 16)} UTC.`);
  const thread = [
    `Solana narrative rotation, week to ${date} 🧵\n\n${m.universe.coins} Solana-native tokens, ${fmtUsd(m.universe.cap)}. The universe moved ${fmtPct(m.universe.ret7)} in 7 days; SOL ${fmtPct(m.sol?.p7)}.`,
    `Share gained: ${gainer.name} ${gainer.share7.toFixed(1)}% → ${gainer.share.toFixed(1)}% (${fmtPp(gainer.shareChange7)}).\nShare lost: ${loser.name} ${loser.share7.toFixed(1)}% → ${loser.share.toFixed(1)}% (${fmtPp(loser.shareChange7)}).`,
    hot ? `Attention: ${hot.name} has ${hot.volShare.toFixed(1)}% of 24h volume on ${hot.share.toFixed(1)}% of market cap, ${hot.attention.toFixed(1)}× its weight.` : null,
    `Rotation map vs the Solana universe:\n${named.map(s => `${s.name}: ${quadrant(s)}`).join('\n')}`,
    `Data by CoinGecko API. Method and live dashboard in the repo. Not financial advice.`,
  ].filter(Boolean);
  return { title: `Solana narrative rotation: week to ${date}`, markdown: lines.join('\n'), thread };
}
