#!/usr/bin/env node
// Pull CoinGecko data, run the analysis and write docs/data/latest.json, a dated snapshot and the weekly note.
// Usage: COINGECKO_API_KEY=... node scripts/fetch.mjs   (keyless works too, with fewer features)
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { makeClient } from '../lib/coingecko.mjs';
import { SECTORS, EXCLUDE_CATEGORIES, FLOOR_USD, UNIVERSE_PAGES, HISTORY_DAYS, HISTORY_MAX_COINS, HISTORY_TARGET_COVERAGE } from '../lib/config.mjs';
import { classify, buildModel, writeNote, sum } from '../lib/analyze.mjs';

const OUT = new URL('../docs/data/', import.meta.url);
const log = (...a) => console.error('[fetch]', ...a);

if (existsSync(new URL('../.env', import.meta.url))) {
  for (const line of (await readFile(new URL('../.env', import.meta.url), 'utf8')).split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
const cg = makeClient();
log(`plan: ${cg.plan}`);

// 1) Solana ecosystem universe with 7d / 30d changes
const coins = [];
for (let page = 1; page <= UNIVERSE_PAGES; page++) {
  const rows = await cg.get(`/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=250&page=${page}&price_change_percentage=7d,30d`, `Solana ecosystem markets p${page}`);
  coins.push(...rows);
  if (rows.length < 250 || (rows.at(-1)?.market_cap ?? 0) < FLOOR_USD) break;
}
log(`universe rows: ${coins.length}`);

// 2) Platforms (Solana mint addresses)
const list = await cg.get('/coins/list?include_platform=true', 'Coin list with platforms');
const platforms = Object.fromEntries(list.map(c => [c.id, c.platforms || {}]));

// 3) Category membership, read from category market lists down to the floor
const membership = {};
const cats = [...new Set([...EXCLUDE_CATEGORIES, ...SECTORS.flatMap(s => s.categories)])];
for (const cat of cats) {
  membership[cat] = new Set();
  for (let page = 1; page <= 6; page++) {
    let rows;
    try { rows = await cg.get(`/coins/markets?vs_currency=usd&category=${cat}&order=market_cap_desc&per_page=250&page=${page}`, `Category ${cat} p${page}`); }
    catch (e) { log(`category ${cat}: ${e.message}`); break; }
    rows.forEach(r => membership[cat].add(r.id));
    if (rows.length < 250 || (rows.at(-1)?.market_cap ?? 0) < FLOOR_USD) break;
  }
  log(`category ${cat}: ${membership[cat].size}`);
}
const classified = classify(coins, platforms, membership, EXCLUDE_CATEGORIES);
log(`assigned ${classified.assigned.length}, excluded ${classified.excluded.length}`);

// 4) On-chain: 24h volume on Solana DEXes per token (needs a key), and trending Solana pools
const onchain = {};
let trending = [];
if (cg.keyed) {
  const mints = classified.assigned.map(c => c.mint).filter(Boolean);
  for (let i = 0; i < mints.length; i += 30) {
    const batch = mints.slice(i, i + 30);
    try {
      const r = await cg.get(`/onchain/networks/solana/tokens/multi/${batch.join(',')}`, `Solana on-chain tokens ${i / 30 + 1}`);
      for (const t of r.data || []) {
        const a = t.attributes || {};
        onchain[a.address] = { dexVol24h: Number(a.volume_usd?.h24) || 0, reserveUsd: Number(a.total_reserve_in_usd) || 0 };
      }
    } catch (e) { log(`onchain batch: ${e.message}`); }
  }
  log(`on-chain tokens: ${Object.keys(onchain).length}`);
}
try {
  const tp = await cg.get('/onchain/networks/solana/trending_pools?include=base_token', 'Solana trending pools');
  const mintToCoin = Object.fromEntries(classified.assigned.filter(c => c.mint).map(c => [c.mint, c]));
  trending = (tp.data || []).slice(0, 15).map(p => {
    const baseId = p.relationships?.base_token?.data?.id || '';
    const mint = baseId.replace(/^solana_/, '');
    const coin = mintToCoin[mint];
    return {
      name: p.attributes?.name, address: p.attributes?.address, mint,
      vol24h: Number(p.attributes?.volume_usd?.h24) || 0, change24h: Number(p.attributes?.price_change_percentage?.h24) || null,
      reserveUsd: Number(p.attributes?.reserve_in_usd) || 0, createdAt: p.attributes?.pool_created_at,
      sector: coin?.sector || null, symbol: coin?.symbol?.toUpperCase() || null,
    };
  });
} catch (e) { log(`trending: ${e.message}`); }

// 5) History: daily market caps of each sector's largest tokens (needs a key for the call budget)
const history = {};
if (cg.keyed) {
  for (const def of [...SECTORS, { id: 'other' }]) {
    const members = classified.assigned.filter(c => c.sector === def.id).sort((a, b) => b.market_cap - a.market_cap);
    const total = sum(members.map(c => c.market_cap));
    if (!total) continue;
    const series = {}; let covered = 0; const used = [];
    for (const c of members) {
      if (used.length >= HISTORY_MAX_COINS || covered / total >= HISTORY_TARGET_COVERAGE) break;
      try {
        const r = await cg.get(`/coins/${c.id}/market_chart?vs_currency=usd&days=${HISTORY_DAYS}&interval=daily`, `History ${c.id}`);
        for (const [ts, cap] of r.market_caps || []) {
          const day = new Date(ts).toISOString().slice(0, 10);
          series[day] = (series[day] || 0) + (cap || 0);
        }
        covered += c.market_cap; used.push(c.id);
      } catch (e) { log(`history ${c.id}: ${e.message}`); }
    }
    const scale = covered ? total / covered : 1;   // scale covered tokens up to the full sector
    history[def.id] = { coverage: covered / total, coins: used, scale, points: Object.entries(series).sort().map(([d, v]) => [d, v * scale]) };
  }
  // keep only days present for every sector, and turn caps into shares
  const days = Object.values(history).map(h => new Set(h.points.map(p => p[0])));
  const common = [...(days[0] || [])].filter(d => days.every(s => s.has(d))).sort();
  for (const h of Object.values(history)) {
    const map = Object.fromEntries(h.points);
    h.points = common.map(d => [d, map[d]]);
  }
  for (const d of common) {
    const tot = sum(Object.values(history).map(h => h.points.find(p => p[0] === d)[1]));
    for (const h of Object.values(history)) { const p = h.points.find(x => x[0] === d); p.push(p[1] / tot * 100); }
  }
}

const generatedAt = new Date().toISOString();
const model = buildModel({ classified, history, onchain, trending, generatedAt, keyed: cg.keyed });
model.note = writeNote(model);
model.sources = cg.sources.map(s => ({ ...s, url: s.url }));
model.attribution = { text: 'Data by CoinGecko API', url: 'https://www.coingecko.com/en/api' };
model.apiCalls = cg.calls();

await mkdir(new URL('history/', OUT), { recursive: true });
await mkdir(new URL('notes/', OUT), { recursive: true });
const day = generatedAt.slice(0, 10);
await writeFile(new URL('latest.json', OUT), JSON.stringify(model));
await writeFile(new URL(`history/${day}.json`, OUT), JSON.stringify({
  generatedAt, universe: model.universe,
  sectors: model.sectors.map(s => ({ id: s.id, cap: s.cap, share: s.share, ret7: s.ret7, vol: s.vol, coins: s.coins })),
}));
await writeFile(new URL(`notes/${day}.md`, OUT), model.note.markdown + '\n');
await writeFile(new URL('notes/latest.md', OUT), model.note.markdown + '\n');
// index of snapshots for the dashboard
const idxUrl = new URL('history/index.json', OUT);
const idx = existsSync(idxUrl) ? JSON.parse(await readFile(idxUrl, 'utf8')) : [];
if (!idx.includes(day)) idx.push(day);
await writeFile(idxUrl, JSON.stringify(idx.sort()));
log(`done: ${model.sectors.length} sectors, ${cg.calls()} API calls`);
