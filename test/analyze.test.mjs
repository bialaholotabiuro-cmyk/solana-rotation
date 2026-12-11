import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSolanaNative, capDaysAgo, classify, aggregate, quadrant, writeNote, buildModel, isNewListing } from '../lib/analyze.mjs';

const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, msg || `${a} != ${b}`);
const coin = (id, cap, p7, p30 = 0, extra = {}) => ({
  id, symbol: id, name: id, market_cap: cap, total_volume: cap / 10,
  price_change_percentage_7d_in_currency: p7, price_change_percentage_30d_in_currency: p30, ...extra,
});

test('isSolanaNative: only / first platform / override', () => {
  assert.equal(isSolanaNative('a', { solana: 'mint' }), true);
  assert.equal(isSolanaNative('b', { solana: 'm', ethereum: '0x' }), true);
  assert.equal(isSolanaNative('c', { ethereum: '0x', solana: 'm' }), false);
  assert.equal(isSolanaNative('render-token', { ethereum: '0x', solana: 'm' }), true);
  assert.equal(isSolanaNative('d', {}), false);
});

test('capDaysAgo implies the old cap from the % change', () => {
  near(capDaysAgo(110, 10), 100);
  near(capDaysAgo(50, -50), 100);
  assert.equal(capDaysAgo(100, null), null);
  assert.equal(capDaysAgo(100, -100), null);
  assert.equal(capDaysAgo(100, 5000), null, 'new listings have no meaningful week-ago cap');
});

test('classify: SOL, non-native, floor, exclusions, first matching sector wins', () => {
  const coins = [
    coin('solana', 1e11, 1), coin('aimeme', 5e7, 1), coin('dog', 4e7, 1), coin('usdc', 9e9, 0),
    coin('eth-thing', 5e7, 1), coin('tiny', 1e5, 1), coin('jitosol-like', 5e7, 1, 0, { name: 'Jito Staked SOL' }), coin('plain', 1e7, 1),
  ];
  const platforms = { aimeme: { solana: 'M1' }, dog: { solana: 'M2' }, usdc: { solana: 'M3' }, 'eth-thing': { ethereum: '0x' }, tiny: { solana: 'M4' }, 'jitosol-like': { solana: 'M5' }, plain: { solana: 'M6' } };
  const membership = { 'artificial-intelligence': new Set(['aimeme']), 'meme-token': new Set(['aimeme', 'dog']), stablecoins: new Set(['usdc']) };
  const r = classify(coins, platforms, membership, ['stablecoins']);
  assert.equal(r.sol.id, 'solana');
  assert.equal(r.nonNative, 1);
  assert.equal(r.belowFloor, 1);
  assert.deepEqual(r.excluded.map(c => c.id).sort(), ['jitosol-like', 'usdc']);
  const by = Object.fromEntries(r.assigned.map(c => [c.id, c]));
  assert.equal(by.aimeme.sector, 'ai');
  assert.deepEqual(by.aimeme.tags, ['ai', 'meme']);
  assert.equal(by.dog.sector, 'meme');
  assert.equal(by.plain.sector, 'other');
  assert.equal(by.dog.mint, 'M2');
});

test('aggregate: weighted return, breadth, top share', () => {
  const a = aggregate([coin('x', 110, 10), coin('y', 90, -10)]);
  near(a.cap, 200);
  assert.ok(Math.abs(a.cap7 - 200) < 1e-9);
  assert.ok(Math.abs(a.ret7) < 1e-9);
  near(a.breadth7, 50);
  near(a.topShare, 55);
});

test('new listings are neutral in returns and breadth', () => {
  const nl = coin('new', 100, 50000);
  assert.equal(isNewListing(nl), true);
  const a = aggregate([nl, coin('old', 100, 0)]);
  assert.equal(a.ret7, 0);
  assert.equal(a.breadth7, 0);
});

test('quadrant', () => {
  assert.equal(quadrant({ rel30: 1, rel7: 1 }), 'Leading');
  assert.equal(quadrant({ rel30: 1, rel7: -1 }), 'Weakening');
  assert.equal(quadrant({ rel30: -1, rel7: 1 }), 'Improving');
  assert.equal(quadrant({ rel30: -1, rel7: -1 }), 'Lagging');
  assert.equal(quadrant({ rel30: null, rel7: 1 }), 'n/a');
});

test('buildModel shares sum to 100 and the note names the share gainer', () => {
  const assigned = [
    { ...coin('a1', 300, 20), sector: 'ai', tags: ['ai'], mint: 'A1' },
    { ...coin('d1', 500, -10), sector: 'defi', tags: ['defi'], mint: 'D1' },
    { ...coin('m1', 200, 0), sector: 'meme', tags: ['meme'], mint: 'M1' },
  ];
  const m = buildModel({ classified: { assigned, excluded: [], sol: coin('solana', 1e10, -5), nonNative: 0, belowFloor: 0 }, onchain: { D1: { dexVol24h: 10 } }, generatedAt: '2026-12-11T12:00:00Z', keyed: true });
  const total = m.sectors.reduce((s, x) => s + x.share, 0);
  assert.ok(Math.abs(total - 100) < 1e-9);
  const ch = m.sectors.reduce((s, x) => s + x.shareChange7, 0);
  assert.ok(Math.abs(ch) < 1e-9, 'share changes net to zero');
  const note = writeNote(m);
  assert.match(note.markdown, /AI gained the most share/);
  assert.match(note.markdown, /Data by CoinGecko API/);
  assert.ok(note.thread.length >= 3 && note.thread.every(t => t.length <= 280), 'thread posts fit in 280 chars');
});
