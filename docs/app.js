// Static dashboard: reads data/latest.json (precomputed by scripts/fetch.mjs). No API key ever reaches the browser.
const COLORS = { ai: '#8b5cf6', depin: '#06b6d4', rwa: '#f59e0b', gaming: '#ec4899', consumer: '#14b8a6', defi: '#3b82f6', infra: '#64748b', meme: '#f97316', other: '#a3a3a3' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = v => { if (v == null || !isFinite(v)) return 'n/a'; const a = Math.abs(v); return a >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : a >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : a >= 1e3 ? `$${(v / 1e3).toFixed(0)}K` : `$${v.toFixed(a < 1 ? 4 : 2)}`; };
const pct = (v, d = 1) => v == null || !isFinite(v) ? 'n/a' : `${v >= 0 ? '+' : ''}${v.toFixed(d)}%`;
const pp = v => v == null || !isFinite(v) ? 'n/a' : `${v >= 0 ? '+' : ''}${v.toFixed(2)} pp`;
const cls = v => v == null ? '' : v >= 0 ? 'up' : 'down';
const quadrant = s => s.rel7 == null || s.rel30 == null ? 'n/a' : s.rel30 >= 0 ? (s.rel7 >= 0 ? 'Leading' : 'Weakening') : (s.rel7 >= 0 ? 'Improving' : 'Lagging');
const solscan = mint => `https://solscan.io/token/${encodeURIComponent(mint)}`;
const SRC = '<p class="src">Source: <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener">CoinGecko API</a></p>';
const SRC_ONCHAIN = '<p class="src">On-chain data provided by <a href="https://www.geckoterminal.com/solana/pools" target="_blank" rel="noopener">GeckoTerminal</a> via CoinGecko API</p>';

function md(text) {
  // tiny renderer for the generated note: headings, bullets, bold
  const out = []; let inList = false;
  for (const raw of text.split('\n')) {
    let line = esc(raw).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    if (line.startsWith('- ')) { if (!inList) { out.push('<ul>'); inList = true; } out.push(`<li>${line.slice(2)}</li>`); continue; }
    if (inList) { out.push('</ul>'); inList = false; }
    if (line.startsWith('## ')) out.push(`<h3>${line.slice(3)}</h3>`);
    else if (line.startsWith('# ')) continue;
    else if (line.trim()) out.push(`<p>${line}</p>`);
  }
  if (inList) out.push('</ul>');
  return out.join('');
}

function shareBars(sectors) {
  const max = Math.max(...sectors.map(s => Math.max(s.share, s.share7))) * 1.05;
  return `<div class="bars">${sectors.map(s => `
    <div class="row"><div><span class="dot" style="background:${COLORS[s.id]}"></span>${esc(s.name)}</div>
      <div class="track" title="now ${s.share.toFixed(2)}% · a week ago ${s.share7.toFixed(2)}%">
        <div class="fill" style="width:${s.share / max * 100}%;background:${COLORS[s.id]}"></div>
        <div class="ghost" style="left:${s.share7 / max * 100}%"></div></div>
      <div class="num"><b>${s.share.toFixed(1)}%</b> <span class="${cls(s.shareChange7)}">${pp(s.shareChange7).replace(' pp', '')}</span></div></div>`).join('')}</div>
    <p class="small">Bar = share of Solana-native market cap now; black tick = share 7 days ago; number = change in percentage points.</p>`;
}

function lineChart(sectors) {
  const withH = sectors.filter(s => s.history?.points?.length > 1 && s.history.points[0].length > 2);
  if (!withH.length) return '<p class="small">History needs a CoinGecko API key (see README).</p>';
  const W = 560, H = 300, L = 36, R = 118, T = 10, B = 24;
  const days = withH[0].history.points.map(p => p[0]);
  const ys = withH.flatMap(s => s.history.points.map(p => p[2]));
  const ymax = Math.ceil(Math.max(...ys) / 5) * 5;
  const x = i => L + i / (days.length - 1) * (W - L - R);
  const y = v => T + (1 - v / ymax) * (H - T - B);
  let g = '';
  for (let v = 0; v <= ymax; v += ymax > 30 ? 10 : 5) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#eee"/><text x="${L - 6}" y="${y(v) + 4}" font-size="10" text-anchor="end" fill="#888">${v}%</text>`;
  [0, Math.floor(days.length / 2), days.length - 1].forEach((i, k) => g += `<text x="${x(i)}" y="${H - 6}" font-size="10" text-anchor="${['start', 'middle', 'end'][k]}" fill="#888">${days[i].slice(5)}</text>`);
  const labels = withH.map(s => ({ s, v: s.history.points.at(-1)[2] })).sort((a, b) => b.v - a.v);
  let lastY = -99; labels.forEach(l => { l.y = Math.max(y(l.v) + 4, lastY + 11); lastY = l.y; });
  let limit = H - B + 6; for (const l of [...labels].reverse()) { if (l.y > limit) l.y = limit; limit = l.y - 11; }
  for (const s of withH) {
    const d = s.history.points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[2]).toFixed(1)}`).join('');
    g += `<path d="${d}" fill="none" stroke="${COLORS[s.id]}" stroke-width="2"/>`;
  }
  for (const l of labels) g += `<text x="${W - R + 6}" y="${l.y}" font-size="11" fill="${COLORS[l.s.id]}">${esc(l.s.name.split(/[ ,&]/)[0])} ${l.v.toFixed(1)}%</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Share of market cap over ${days.length} days">${g}</svg>
    <p class="small">Daily share of Solana-native market cap, ${days[0]} → ${days.at(-1)}. Each sector is approximated by its largest tokens (coverage in the table below), scaled to the full sector.</p>`;
}

function scatter(sectors) {
  const pts = sectors.filter(s => s.rel7 != null && s.rel30 != null && s.id !== 'other');
  const W = 540, H = 300, P = 34;
  const sq = v => Math.sign(v) * Math.sqrt(Math.abs(v));   // square-root axes so one outlier does not squash the rest
  const mx = Math.max(2, ...pts.map(s => Math.abs(sq(s.rel30)))) * 1.12, my = Math.max(1.5, ...pts.map(s => Math.abs(sq(s.rel7)))) * 1.12;
  const x = v => W / 2 + sq(v) / mx * (W / 2 - P), y = v => H / 2 - sq(v) / my * (H / 2 - P);
  let g = `<rect x="${W / 2}" y="0" width="${W / 2}" height="${H / 2}" fill="#f0fdf4"/><rect x="0" y="0" width="${W / 2}" height="${H / 2}" fill="#eff6ff"/><rect x="0" y="${H / 2}" width="${W / 2}" height="${H / 2}" fill="#fef2f2"/><rect x="${W / 2}" y="${H / 2}" width="${W / 2}" height="${H / 2}" fill="#fefce8"/>`;
  g += `<line x1="${W / 2}" x2="${W / 2}" y1="0" y2="${H}" stroke="#bbb"/><line y1="${H / 2}" y2="${H / 2}" x1="0" x2="${W}" stroke="#bbb"/>`;
  g += `<text x="${W - 8}" y="16" text-anchor="end" font-size="11" fill="#166534">LEADING</text><text x="8" y="16" font-size="11" fill="#1e40af">IMPROVING</text><text x="8" y="${H - 8}" font-size="11" fill="#991b1b">LAGGING</text><text x="${W - 8}" y="${H - 8}" text-anchor="end" font-size="11" fill="#854d0e">WEAKENING</text>`;
  g += `<text x="${W / 2 + 4}" y="${H - 20}" font-size="10" fill="#888">30d vs universe →</text><text x="${W / 2 + 4}" y="28" font-size="10" fill="#888">↑ 7d vs universe</text>`;
  const dots = pts.map(s => ({ s, cx: x(s.rel30), cy: y(s.rel7), r: 5 + Math.sqrt(s.share) * 2.2 }));
  for (const d of dots) g += `<circle cx="${d.cx}" cy="${d.cy}" r="${d.r}" fill="${COLORS[d.s.id]}" fill-opacity=".75" stroke="#fff"><title>${esc(d.s.name)}: 30d ${pp(d.s.rel30)}, 7d ${pp(d.s.rel7)} vs universe</title></circle>`;
  const placed = [];
  for (const d of [...dots].sort((a, b) => b.s.share - a.s.share)) {
    const label = d.s.name.split(/[ ,&]/)[0], right = d.cx < W - 90;
    const lx = right ? d.cx + d.r + 3 : d.cx - d.r - 3;
    let ly = d.cy + 4;
    for (const off of [0, -12, 12, -24, 24, -36, 36]) { ly = d.cy + 4 + off; if (!placed.some(p => Math.abs(p.y - ly) < 11 && Math.abs(p.x - lx) < 70)) break; }
    placed.push({ x: lx, y: ly });
    g += `<text x="${lx}" y="${ly}" font-size="11" text-anchor="${right ? 'start' : 'end'}">${esc(label)}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Rotation map">${g}</svg>
    <p class="small">x = sector's 30-day market-cap-weighted return minus the universe's; y = the same over 7 days (percentage points, square-root scaled axes). Bubble size = share. Other / untagged is left out (see table). Sectors tend to move clockwise: Improving → Leading → Weakening → Lagging.</p>`;
}

function attention(sectors) {
  const max = Math.max(...sectors.map(s => Math.max(s.volShare, s.share)));
  return `<div class="bars">${sectors.map(s => `
    <div class="row"><div><span class="dot" style="background:${COLORS[s.id]}"></span>${esc(s.name)}</div>
      <div><div class="track" style="height:9px;margin-bottom:3px"><div class="fill" style="width:${s.volShare / max * 100}%;background:${COLORS[s.id]}"></div></div>
      <div class="track" style="height:9px"><div class="fill" style="width:${s.share / max * 100}%;background:${COLORS[s.id]};opacity:.35"></div></div></div>
      <div class="num"><b>${s.attention != null ? s.attention.toFixed(2) + '×' : 'n/a'}</b></div></div>`).join('')}</div>
    <p class="small">Top bar = share of 24h trading volume, lower bar = share of market cap. Above 1× means the sector trades more than its size.</p>`;
}

function table(m) {
  return `<div class="scroll"><table><thead><tr><th>Sector</th><th>Tokens</th><th>Market cap</th><th>Share</th><th>Δ 7d</th><th>Δ 30d</th><th>7d</th><th>30d</th><th>Up 7d</th><th>Attention</th><th>DEX share</th><th>Rotation</th><th>Hist. cov.</th></tr></thead><tbody>
  ${m.sectors.map(s => `<tr><td><span class="dot" style="background:${COLORS[s.id]}"></span>${esc(s.name)}</td><td>${s.coins}</td><td>${usd(s.cap)}</td><td>${s.share.toFixed(1)}%</td>
  <td class="${cls(s.shareChange7)}">${pp(s.shareChange7)}</td><td class="${cls(s.shareChange30)}">${pp(s.shareChange30)}</td>
  <td class="${cls(s.ret7)}">${pct(s.ret7)}</td><td class="${cls(s.ret30)}">${pct(s.ret30)}</td><td>${s.breadth7 != null ? s.breadth7.toFixed(0) + '%' : 'n/a'}</td>
  <td>${s.attention != null ? s.attention.toFixed(2) + '×' : 'n/a'}</td><td>${s.dexShareOfVol == null || !s.dexCovered ? 'n/a' : s.dexRatio >= 1 ? '≈100%' : s.dexShareOfVol.toFixed(0) + '%'}</td>
  <td><span class="q q-${quadrant(s)}">${quadrant(s)}</span></td><td>${s.history ? (s.history.coverage * 100).toFixed(0) + '%' : 'n/a'}</td></tr>`).join('')}
  <tr><td><b>Universe</b></td><td>${m.universe.coins}</td><td>${usd(m.universe.cap)}</td><td>100%</td><td></td><td></td><td class="${cls(m.universe.ret7)}">${pct(m.universe.ret7)}</td><td class="${cls(m.universe.ret30)}">${pct(m.universe.ret30)}</td><td>${m.universe.breadth7?.toFixed(0)}%</td><td>1.00×</td><td></td><td></td><td></td></tr>
  </tbody></table></div>
  <p class="small">Δ = change in share (percentage points). 7d / 30d = market-cap-weighted return. Up 7d = share of tokens that rose. DEX share = 24h volume on Solana DEX pools (GeckoTerminal on-chain data) ÷ total 24h volume on all venues; "≈100%" when on-chain volume is at or above the reported total. New listings (price up >1000%) count in today's share but are neutral in changes.</p>`;
}

function coinRow(c) {
  const name = c.mint ? `<a href="${solscan(c.mint)}" target="_blank" rel="noopener" title="${esc(c.name)} on Solscan">${esc(c.symbol)}</a>` : esc(c.symbol);
  const img = c.image ? `<img src="${esc(c.image)}" alt="" >` : '';
  return `<tr class="coin"><td>${img}${name}${c.newListing ? '<span class="tag">new</span>' : ''}</td><td>${usd(c.cap)}</td><td class="${cls(c.p7)}">${c.newListing ? 'new' : pct(c.p7)}</td><td class="${cls(c.p30)}">${c.newListing ? 'new' : pct(c.p30)}</td></tr>`;
}

function sectorCards(m) {
  return `<div class="sectors">${m.sectors.map(s => `
  <div class="card sec"><h3><span class="dot" style="background:${COLORS[s.id]}"></span>${esc(s.name)} <span class="q q-${quadrant(s)}">${quadrant(s)}</span></h3>
    <div class="ks"><span>share <b>${s.share.toFixed(1)}%</b></span><span>7d <b class="${cls(s.ret7)}">${pct(s.ret7)}</b></span><span>tokens <b>${s.coins}</b></span><span>DEX vol 24h <b>${usd(s.dexVol24h)}</b></span></div>
    <table><thead><tr><th>Token (Solscan)</th><th>Mkt cap</th><th>7d</th><th>30d</th></tr></thead><tbody>${s.top.map(coinRow).join('')}</tbody></table>
    <div class="movers">${s.drivers?.length ? `Moved the sector's cap most (7d): ${s.drivers.map(c => `${esc(c.symbol)} <span class="${cls(c.d7)}">${c.d7 >= 0 ? '+' : '-'}${usd(Math.abs(c.d7))}</span>`).join(', ')}<br>` : ''}Best 7d: ${s.gainers.map(c => `${esc(c.symbol)} <span class="up">${pct(c.p7)}</span>`).join(', ') || 'n/a'}<br>Worst 7d: ${s.losers.map(c => `${esc(c.symbol)} <span class="down">${pct(c.p7)}</span>`).join(', ') || 'n/a'}</div>
    <p class="small">CoinGecko categories: ${s.categories.length ? s.categories.map(esc).join(', ') : 'none of the above'}</p>
  </div>`).join('')}</div>`;
}

function trending(m) {
  if (!m.trending?.length) return '<p class="small">No trending pools in this snapshot.</p>';
  const outside = m.trending.filter(p => !p.sector).length;
  return `<p class="hint"><b>${outside} of ${m.trending.length}</b> trending pools trade tokens outside the universe (new or under ${usd(m.floorUsd)})${outside > m.trending.length / 2 ? ': short-term attention sits on fresh launches more than on established narratives' : ''}.</p><div class="scroll"><table><thead><tr><th>Pool</th><th>Sector</th><th>24h volume</th><th>24h price</th><th>Liquidity</th></tr></thead><tbody>
  ${m.trending.map(p => `<tr><td><a href="https://www.geckoterminal.com/solana/pools/${encodeURIComponent(p.address)}" target="_blank" rel="noopener">${esc(p.name)}</a></td>
  <td>${p.sector ? `<span class="dot" style="background:${COLORS[p.sector]}"></span>${esc(m.sectors.find(s => s.id === p.sector)?.name || p.sector)}` : '<span class="small">not in universe (small or new)</span>'}</td>
  <td>${usd(p.vol24h)}</td><td class="${cls(p.change24h)}">${pct(p.change24h)}</td><td>${usd(p.reserveUsd)}</td></tr>`).join('')}</tbody></table></div>`;
}

async function main() {
  const app = document.getElementById('app');
  let m;
  try { m = await (await fetch('data/latest.json', { cache: 'no-cache' })).json(); }
  catch (e) { app.innerHTML = `<p class="loading">Could not load data/latest.json (${esc(e.message)}).</p>`; return; }
  const named = m.sectors;
  const when = new Date(m.generatedAt);
  const u = m.universe;
  const thread = m.note.thread;
  app.innerHTML = `
  <div class="meta"><span class="pill">Snapshot ${esc(m.generatedAt.slice(0, 16).replace('T', ' '))} UTC</span><span>${when.toLocaleString()} your time</span><span>· ${m.apiCalls} CoinGecko API calls · ${m.keyed ? 'full mode' : 'keyless mode'}</span></div>
  <div class="kpis">
    <div class="kpi"><div class="l">Solana-native universe</div><div class="v">${usd(u.cap)}</div><div class="s">${u.coins} tokens ≥ ${usd(m.floorUsd)}</div></div>
    <div class="kpi"><div class="l">Universe 7d</div><div class="v ${cls(u.ret7)}">${pct(u.ret7)}</div><div class="s">30d <span class="${cls(u.ret30)}">${pct(u.ret30)}</span></div></div>
    <div class="kpi"><div class="l">Breadth 7d</div><div class="v">${u.breadth7?.toFixed(0)}%</div><div class="s">of tokens up on the week</div></div>
    <div class="kpi"><div class="l">SOL</div><div class="v">${usd(m.sol?.price)}</div><div class="s">7d <span class="${cls(m.sol?.p7)}">${pct(m.sol?.p7)}</span> · 30d <span class="${cls(m.sol?.p30)}">${pct(m.sol?.p30)}</span></div></div>
    <div class="kpi"><div class="l">Solana DEX volume 24h</div><div class="v">${usd(u.dexVol24h)}</div><div class="s">for universe tokens (on-chain)</div></div>
  </div>
  <div class="grid2">
    <section class="card"><h2>This week's note</h2><p class="hint">Generated from the numbers on this page; every sentence is a template filled with data.</p>
      <div class="note">${md(m.note.markdown)}</div>
      <div class="actions"><button id="cpNote">Copy note (Markdown)</button><a href="data/notes/latest.md" target="_blank">raw .md</a></div>${SRC}</section>
    <section class="card"><h2>X thread draft</h2><p class="hint">${thread.length} posts, each under 280 characters.</p>
      <div class="thread">${thread.map((t, i) => `<div class="tw">${esc(t)}<span class="c">${i + 1}/${thread.length} · ${t.length} ch</span></div>`).join('')}</div>
      <div class="actions"><button id="cpThread">Copy thread</button></div></section>
  </div>
  <div class="grid2">
    <section class="card"><h2>Share of Solana-native market cap</h2><p class="hint">Who gained and who lost share over the last 7 days.</p>${shareBars(named)}${SRC}</section>
    <section class="card"><h2>Rotation map</h2><p class="hint">Each sector's performance relative to the whole Solana-native universe.</p>${scatter(named)}${SRC}</section>
  </div>
  <div class="grid2">
    <section class="card"><h2>Share over the last ${HISTORY_LEN(named)} days</h2><p class="hint">Is the rotation new or a trend?</p>${lineChart(named)}${SRC}</section>
    <section class="card"><h2>Attention: volume vs size</h2><p class="hint">Which narratives trade far more than their weight.</p>${attention(named)}${SRC}</section>
  </div>
  <section class="card"><h2>Sector table</h2>${table(m)}${SRC}${SRC_ONCHAIN}</section>
  <section class="card"><h2>Trending Solana pools right now</h2><p class="hint">GeckoTerminal trending pools on Solana, matched to sectors by token mint.</p>${trending(m)}${SRC_ONCHAIN}</section>
  <h2 style="margin:22px 0 10px">Inside each sector</h2>
  ${sectorCards(m)}
  <section class="card"><h2>Method</h2>
    <ul class="small" style="font-size:13.5px">
      <li><b>Universe:</b> CoinGecko "Solana Ecosystem" category, kept only if Solana is the token's only or first platform (Solana-native), market cap ≥ ${usd(m.floorUsd)}. SOL is shown separately. ${u.nonNative} multi-chain tokens and ${u.belowFloor} tokens below the floor were skipped.</li>
      <li><b>Excluded</b> (not narratives): stablecoins, liquid-staking SOL, wrapped/bridged assets, tokenized treasuries/credit/gold: ${u.excludedCount} tokens, ${usd(u.excludedCap)}. Largest: ${u.excludedTop.slice(0, 6).map(c => esc((c.symbol || '').toUpperCase())).join(', ')}.</li>
      <li><b>Sectors:</b> each token goes to the first matching sector in the order AI → DePIN → RWA → Gaming → DeFi → Consumer → Infrastructure → Meme, using CoinGecko category membership. So an AI-themed meme counts as AI. Tokens with none of these categories are "Other / untagged".</li>
      <li><b>Share change:</b> the week-ago (month-ago) market cap is implied from the 7d (30d) price change, assuming constant supply. Tokens up more than 1000% are treated as new listings: included today, neutral in the change.${u.newListings?.length ? ' This week: ' + u.newListings.map(c => esc(c.symbol)).join(', ') + '.' : ''}</li>
      <li><b>History:</b> daily market caps of each sector's largest tokens (up to 12, or 90% of the sector) from /coins/{id}/market_chart, scaled to the whole sector.</li>
      <li><b>Solana on-chain:</b> 24h DEX volume per token mint from CoinGecko's on-chain (GeckoTerminal) Solana endpoints; trending Solana pools mapped to sectors by mint.</li>
    </ul>
    <details><summary>All ${m.sources.length} API requests behind this snapshot</summary><div class="sources">${m.sources.map(s => `${esc(s.fetchedAt.slice(11, 19))} · ${esc(s.label)} · <code>${esc(s.url.replace('https://api.coingecko.com/api/v3', ''))}</code>`).join('<br>')}</div></details>
    ${SRC}
  </section>`;
  const copy = (id, text) => document.getElementById(id).onclick = async e => { await navigator.clipboard.writeText(text); e.target.textContent = 'Copied ✓'; };
  copy('cpNote', m.note.markdown);
  copy('cpThread', thread.join('\n\n---\n\n'));
}
const HISTORY_LEN = s => s.find(x => x.history?.points?.length)?.history.points.length || 35;
main();
