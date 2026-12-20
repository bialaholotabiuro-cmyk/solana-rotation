import { RoastApp } from "@/components/RoastApp";
import { BRAND_NAME } from "@/lib/brand";

export async function generateMetadata({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  return {
    title: `${BRAND_NAME} · ${address.slice(0, 4)}…${address.slice(-4)}`,
  };
}

export default async function WalletPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  return <RoastApp initialWallet={address} />;
}
