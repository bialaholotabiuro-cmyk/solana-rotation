import bs58 from "bs58";

const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]+$/;

export function normalizeWalletInput(raw: string): string {
  return raw.trim();
}

export function isValidSolanaAddress(raw: string): boolean {
  const value = normalizeWalletInput(raw);
  if (value.length < 32 || value.length > 44) return false;
  if (!BASE58_RE.test(value)) return false;
  try {
    const decoded = bs58.decode(value);
    return decoded.length === 32;
  } catch {
    return false;
  }
}

export function shortenAddress(address: string, size = 4): string {
  if (address.length <= size * 2 + 1) return address;
  return `${address.slice(0, size)}…${address.slice(-size)}`;
}
