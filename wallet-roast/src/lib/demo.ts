export const DEMO_WALLETS = [
  {
    label: "Active memecoin trader",
    hint: "Public KOL wallet",
    address: "8deJ9xeUvXSJwicYptA9mHsU2rN2pDx37KWzkDkEXhU6",
  },
  {
    label: "High-profile trader",
    hint: "Public CT wallet",
    address: "AVAZvHLR2PcWpDf8BXY4rVxNHYRBytycHkcB5z5QNXYm",
  },
  {
    label: "Quieter public wallet",
    hint: "Lower recent activity",
    address: "ATKi3ZvMbo31pbgBgGSGQPDPKEbQ4oGzoDrwG2sms56k",
  },
  {
    label: "Brand-new empty wallet",
    hint: "Zero history",
    address: "4aS5XtPGPfyuPwbCpsj4wj4c4pB48HKTKns6DRnJP2q7",
  },
] as const;

export const LOADING_STEPS = [
  "Knocking on Solana's front door...",
  "Digging through your memecoin graveyard...",
  "Counting priority fees donated to validators...",
  "Replaying every buy-high, sell-cry candle...",
  "Checking which bags still have a pulse...",
  "Measuring how often you traded after midnight...",
  "Asking the chain if you ever took profit...",
  "Matching your on-chain sins to a roast title...",
] as const;
