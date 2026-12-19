const PUBLIC_RPCS = [
  "https://api.mainnet-beta.solana.com",
  "https://solana-rpc.publicnode.com",
  "https://solana.drpc.org",
];

const ALLOWED_HOSTS = new Set([
  "api.mainnet-beta.solana.com",
  "solana-rpc.publicnode.com",
  "solana.drpc.org",
  "rpc.ankr.com",
]);

function configuredRpc(): string | null {
  const raw = process.env.SOLANA_RPC_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    if (url.hostname === "localhost" || url.hostname.endsWith(".local")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function rpcEndpoints(): string[] {
  const custom = configuredRpc();
  const list = custom ? [custom, ...PUBLIC_RPCS] : [...PUBLIC_RPCS];
  return [...new Set(list)];
}

function hostAllowed(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    if (configuredRpc() && parsed.toString() === configuredRpc()) return true;
    return ALLOWED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export async function rpcCall<T>(method: string, params: unknown[], timeoutMs = 12000): Promise<T> {
  const endpoints = rpcEndpoints().filter(hostAllowed);
  let lastError: Error | null = null;

  for (const endpoint of endpoints) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
          signal: controller.signal,
          cache: "no-store",
        });
        if (response.status === 429 || response.status >= 500) {
          throw new Error(`RPC ${response.status} from ${new URL(endpoint).hostname}`);
        }
        if (!response.ok) {
          throw new Error(`RPC HTTP ${response.status}`);
        }
        const json = (await response.json()) as { result?: T; error?: { message?: string } };
        if (json.error) throw new Error(json.error.message || "RPC error");
        return json.result as T;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("RPC failed");
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
      } finally {
        clearTimeout(timer);
      }
    }
  }

  throw lastError ?? new Error("All Solana RPC endpoints failed");
}

export async function mapPool<T, R>(items: T[], limit: number, worker: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
  return results;
}
