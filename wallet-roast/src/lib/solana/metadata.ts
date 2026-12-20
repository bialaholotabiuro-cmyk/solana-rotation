import { createHash } from "node:crypto";
import bs58 from "bs58";
import { rpcCall } from "@/lib/solana/rpc";

const METADATA_PROGRAM = "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s";
const TOKEN_2022_PROGRAM = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const P = (BigInt(1) << BigInt(255)) - BigInt(19);
const D = BigInt("37095705934669439343138083508754565189542113879843219016388785533085940283555");
const I = BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");

export interface TokenIdentity {
  symbol: string;
  name: string;
}

function mod(value: bigint): bigint {
  const remainder = value % P;
  return remainder >= BigInt(0) ? remainder : remainder + P;
}

function pow(base: bigint, exp: bigint): bigint {
  let result = BigInt(1);
  let factor = mod(base);
  let power = exp;
  while (power > BigInt(0)) {
    if (power & BigInt(1)) result = mod(result * factor);
    factor = mod(factor * factor);
    power >>= BigInt(1);
  }
  return result;
}

function onCurve(bytes: Uint8Array): boolean {
  if (bytes.length !== 32) return false;
  const buf = Buffer.from(bytes);
  const sign = buf[31] >> 7;
  buf[31] &= 0x7f;
  let y = BigInt(0);
  for (let i = 31; i >= 0; i -= 1) y = (y << BigInt(8)) + BigInt(buf[i]);
  if (y >= P) return false;
  const y2 = mod(y * y);
  const u = mod(y2 - BigInt(1));
  const v = mod(D * y2 + BigInt(1));
  if (v === BigInt(0)) return false;
  const v3 = mod(v * mod(v * v));
  const v7 = mod(v3 * mod(v3 * v));
  let x = mod(u * v3 * pow(mod(u * v7), (P - BigInt(5)) / BigInt(8)));
  const vx2 = mod(v * mod(x * x));
  if (vx2 === mod(-u)) x = mod(x * I);
  else if (vx2 !== u) return false;
  if (x === BigInt(0) && sign === 1) return false;
  return true;
}

function clean(value: string): string {
  return value.replace(/\0/g, "").trim();
}

export function metadataPda(mint: string): string | null {
  try {
    const mintBytes = Buffer.from(bs58.decode(mint));
    const program = Buffer.from(bs58.decode(METADATA_PROGRAM));
    if (mintBytes.length !== 32 || program.length !== 32) return null;
    for (let bump = 255; bump >= 0; bump -= 1) {
      const hash = createHash("sha256");
      hash.update(Buffer.from("metadata"));
      hash.update(program);
      hash.update(mintBytes);
      hash.update(Buffer.from([bump]));
      hash.update(program);
      hash.update(Buffer.from("ProgramDerivedAddress"));
      const digest = hash.digest();
      if (!onCurve(digest)) return bs58.encode(Uint8Array.from(digest));
    }
    return null;
  } catch {
    return null;
  }
}

export function parseMetaplexMetadata(data: Buffer): TokenIdentity | null {
  if (data.length < 1 + 32 + 32 + 4 + 32 + 4 + 10) return null;
  let offset = 1 + 32 + 32;
  const nameLen = data.readUInt32LE(offset);
  offset += 4;
  if (nameLen > 32 || offset + 32 > data.length) return null;
  const name = clean(data.slice(offset, offset + nameLen).toString("utf8"));
  offset += 32;
  const symbolLen = data.readUInt32LE(offset);
  offset += 4;
  if (symbolLen > 10 || offset + 10 > data.length) return null;
  const symbol = clean(data.slice(offset, offset + symbolLen).toString("utf8"));
  if (!name && !symbol) return null;
  return { name, symbol };
}

function readBorshString(data: Buffer, offset: number): { value: string; next: number } | null {
  if (offset + 4 > data.length) return null;
  const len = data.readUInt32LE(offset);
  const start = offset + 4;
  const end = start + len;
  if (len > 200 || end > data.length) return null;
  return { value: clean(data.slice(start, end).toString("utf8")), next: end };
}

export function parseToken2022Metadata(data: Buffer): { identity: TokenIdentity | null; pointer: string | null } {
  if (data.length <= 165) return { identity: null, pointer: null };
  let offset = 166;
  let identity: TokenIdentity | null = null;
  let pointer: string | null = null;
  while (offset + 4 <= data.length) {
    const type = data.readUInt16LE(offset);
    const len = data.readUInt16LE(offset + 2);
    const start = offset + 4;
    const end = start + len;
    if (end > data.length) break;
    if (type === 18 && len >= 64) {
      const address = data.slice(start + 32, start + 64);
      if (!address.every((byte) => byte === 0)) pointer = bs58.encode(Uint8Array.from(address));
    }
    if (type === 19 && len >= 64) {
      let cursor = start + 64;
      const name = readBorshString(data, cursor);
      if (name) {
        cursor = name.next;
        const symbol = readBorshString(data, cursor);
        if (symbol && (name.value || symbol.value)) {
          identity = { name: name.value, symbol: symbol.value };
        }
      }
    }
    offset = end;
  }
  return { identity, pointer };
}

async function getAccounts(addresses: string[]): Promise<Array<{ owner?: string; data?: [string, string] } | null>> {
  if (addresses.length === 0) return [];
  const result = await rpcCall<{
    value: Array<{ owner?: string; data?: [string, string] } | null>;
  }>("getMultipleAccounts", [addresses, { encoding: "base64" }]);
  return result.value ?? [];
}

function decodeAccount(account: { data?: [string, string] } | null): Buffer | null {
  const encoded = account?.data?.[0];
  if (!encoded) return null;
  try {
    return Buffer.from(encoded, "base64");
  } catch {
    return null;
  }
}

export async function getOnChainTokenMetadata(mints: string[]): Promise<Map<string, TokenIdentity>> {
  const unique = [...new Set(mints)].slice(0, 60);
  const found = new Map<string, TokenIdentity>();
  if (unique.length === 0) return found;

  const lookups = unique
    .map((mint) => ({ mint, pda: metadataPda(mint) }))
    .filter((row): row is { mint: string; pda: string } => Boolean(row.pda));
  try {
    const accounts = await getAccounts(lookups.map((row) => row.pda));
    lookups.forEach((row, index) => {
      const parsed = decodeAccount(accounts[index] ?? null);
      const identity = parsed ? parseMetaplexMetadata(parsed) : null;
      if (identity) found.set(row.mint, identity);
    });
  } catch {
    // fall through to Token-2022 mint metadata
  }

  const missing = unique.filter((mint) => !found.get(mint)?.symbol && !found.get(mint)?.name);
  if (missing.length === 0) return found;

  try {
    const mintAccounts = await getAccounts(missing);
    const pointers: Array<{ mint: string; address: string }> = [];
    missing.forEach((mint, index) => {
      const account = mintAccounts[index];
      const data = decodeAccount(account ?? null);
      if (!data || account?.owner !== TOKEN_2022_PROGRAM) return;
      const parsed = parseToken2022Metadata(data);
      if (parsed.identity) found.set(mint, parsed.identity);
      else if (parsed.pointer && parsed.pointer !== mint) pointers.push({ mint, address: parsed.pointer });
    });
    if (pointers.length > 0) {
      const pointed = await getAccounts(pointers.map((row) => row.address));
      pointers.forEach((row, index) => {
        const data = decodeAccount(pointed[index] ?? null);
        if (!data) return;
        const identity = parseMetaplexMetadata(data) ?? parseToken2022Metadata(data).identity;
        if (identity) found.set(row.mint, identity);
      });
    }
  } catch {
    // shortened mint fallback happens in the scanner
  }

  return found;
}
