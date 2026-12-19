import { RoastApp } from "@/components/RoastApp";

export default async function WalletPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  return <RoastApp initialWallet={address} />;
}
