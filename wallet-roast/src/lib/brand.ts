export const BRAND_NAME = "MyWalletRank";
export const BRAND_DOMAIN = "mywalletrank.xyz";
export const BRAND_ORIGIN = "https://mywalletrank.xyz";

export function brandWalletUrl(address: string): string {
  return `${BRAND_ORIGIN}/wallet/${address}`;
}
