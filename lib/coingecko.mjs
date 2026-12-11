// Minimal CoinGecko API client. Every response is logged as a source (URL without key + fetch time).
const sleep = ms => new Promise(r => setTimeout(r, ms));

export function makeClient(env = process.env) {
  const key = (env.COINGECKO_API_KEY || '').trim();
  const plan = (env.COINGECKO_PLAN || 'demo').toLowerCase();
  const base = key && plan === 'pro' ? 'https://pro-api.coingecko.com/api/v3' : 'https://api.coingecko.com/api/v3';
  const headers = { accept: 'application/json', 'user-agent': 'solana-rotation/0.1' };
  if (key) headers[plan === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key'] = key;
  const gap = key ? (plan === 'pro' ? 250 : 2200) : 6500;   // stay under the rate limit of each plan
  const sources = [];
  let last = 0, calls = 0;

  async function get(path, label) {
    for (let attempt = 0; ; attempt++) {
      const wait = last + gap - Date.now();
      if (wait > 0) await sleep(wait);
      last = Date.now(); calls++;
      const url = base + path;
      let res;
      try { res = await fetch(url, { headers }); } catch (e) {
        if (attempt < 3) { await sleep(5000); continue; }
        throw e;
      }
      if ((res.status === 429 || res.status >= 500) && attempt < 4) { await sleep(15000 * (attempt + 1)); continue; }
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(`CoinGecko ${res.status} on ${path}: ${JSON.stringify(body).slice(0, 200)}`);
      sources.push({ label, url, fetchedAt: new Date().toISOString() });
      return body;
    }
  }
  return { get, keyed: Boolean(key), plan: key ? plan : 'keyless', sources, calls: () => calls };
}
