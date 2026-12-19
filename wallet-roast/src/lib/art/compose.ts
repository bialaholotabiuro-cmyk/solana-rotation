import {
  book,
  bubble,
  candle,
  chartPanel,
  chyron,
  clock,
  coins,
  comicCharacter,
  desk,
  dumpButton,
  energyDrinks,
  flames,
  grass,
  halftone,
  INK,
  knife,
  lantern,
  monitor,
  mug,
  phone,
  rocket,
  shovel,
  speedLines,
  toilet,
  tombstone,
  type ComicExpr,
  type ComicKind,
} from "@/lib/art/comic";
import { SIGNATURE_IDS } from "@/lib/art/signatures";
import type { RoastTitle, SceneSpec } from "@/lib/types";

type EnvName =
  | "night"
  | "grave"
  | "fire"
  | "pump"
  | "green"
  | "casino"
  | "office"
  | "grass"
  | "ocean"
  | "bathroom"
  | "gym"
  | "kitchen"
  | "museum"
  | "hospital"
  | "road"
  | "holiday"
  | "server"
  | "studio";

type PropName =
  | "chart-down"
  | "chart-up"
  | "knife"
  | "toilet"
  | "phone"
  | "rocket"
  | "grass"
  | "book"
  | "coins"
  | "candle-green"
  | "candle-red"
  | "dump"
  | "clock"
  | "drinks"
  | "lantern"
  | "shovel"
  | "mug"
  | "monitor"
  | "tomb"
  | "desk";

interface Recipe {
  kind: ComicKind;
  expr: ComicExpr;
  env: EnvName;
  prop: PropName;
  label: string;
  line?: string;
}

const RECIPES: Record<string, Recipe> = {
  "bad-luck-brian-entry": { kind: "wojak", expr: "cry", env: "casino", prop: "chart-down", label: "BAD LUCK BRIAN", line: "bought the exact top" },
  "grumpy-cat-hodl": { kind: "cat", expr: "rage", env: "grave", prop: "mug", label: "GRUMPY CAT HODL", line: "no" },
  "they-dont-know-im-down": { kind: "smile", expr: "cope", env: "office", prop: "chart-down", label: "THEY DON'T KNOW", line: "I'm down 80%" },
  "always-has-been-a-rug": { kind: "wojak", expr: "shock", env: "grave", prop: "tomb", label: "ALWAYS HAS BEEN", line: "always has been a rug" },
  "theyre-the-same-picture": { kind: "detective", expr: "sideeye", env: "studio", prop: "chart-down", label: "SAME PICTURE", line: "top and my entry" },
  "trade-offer-accepted": { kind: "chad", expr: "smug", env: "casino", prop: "coins", label: "TRADE OFFER", line: "I receive: a rug" },
  "you-guys-getting-paid": { kind: "wojak", expr: "sideeye", env: "office", prop: "coins", label: "GETTING PAID?", line: "you guys are getting paid?" },
  "uno-reverse-rug": { kind: "clown", expr: "grin", env: "casino", prop: "dump", label: "UNO REVERSE", line: "reverse the rug" },
  "its-happening-gif": { kind: "wojak", expr: "shock", env: "pump", prop: "rocket", label: "IT'S HAPPENING", line: "it's happening.gif" },
  "why-not-both": { kind: "chad", expr: "smug", env: "casino", prop: "chart-down", label: "WHY NOT BOTH?", line: "buy high AND sell low" },
  "i-dont-want-peace": { kind: "doomer", expr: "rage", env: "night", prop: "candle-green", label: "I WANT GREEN", line: "I don't want peace" },
  "nobody-me-at-3-am": { kind: "wojak", expr: "dead", env: "night", prop: "clock", label: "NOBODY: ME AT 3 AM", line: "one more candle" },
  "cope-seethe-hold": { kind: "smile", expr: "cope", env: "grave", prop: "chart-down", label: "COPE SEETHE HOLD" },
  "touch-grass-denied": { kind: "doomer", expr: "dead", env: "night", prop: "grass", label: "TOUCH GRASS DENIED" },
  "npc-buy-signal": { kind: "npc", expr: "dead", env: "studio", prop: "rocket", label: "NPC BUY SIGNAL", line: "gm. buying." },
  "main-character-syndrome": { kind: "chad", expr: "smug", env: "studio", prop: "chart-down", label: "MAIN CHARACTER", line: "the chart is about me" },
  "mocking-spongebob-buyer": { kind: "wojak", expr: "sideeye", env: "casino", prop: "candle-green", label: "MOCKING BUYER", line: "oH yOu BoUgHt ThE tOp" },
  "success-kid-sold-early": { kind: "chad", expr: "grin", env: "green", prop: "chart-up", label: "SOLD EARLY", line: "then it 10x'd" },
  "roll-safe-cant-lose": { kind: "chad", expr: "smug", env: "office", prop: "chart-down", label: "CAN'T LOSE", line: "can't lose if you never sell" },
  "top-tick-connoisseur": { kind: "wojak", expr: "shock", env: "casino", prop: "candle-green", label: "TOP TICK CONNOISSEUR" },
  "bottom-seller": { kind: "wojak", expr: "cry", env: "grave", prop: "candle-red", label: "BOTTOM SELLER" },
  "knife-catcher": { kind: "wojak", expr: "panic", env: "fire", prop: "knife", label: "KNIFE CATCHER" },
  "roundtrip-champion": { kind: "wojak", expr: "cry", env: "casino", prop: "chart-down", label: "ROUNDTRIP CHAMPION", line: "up 400%, closed red" },
  "stop-loss-denier": { kind: "diamond", expr: "cope", env: "grave", prop: "chart-down", label: "STOP LOSS DENIER" },
  "bag-collector": { kind: "wojak", expr: "dead", env: "museum", prop: "coins", label: "BAG COLLECTOR" },
  "liquidity-donor": { kind: "wojak", expr: "cope", env: "green", prop: "coins", label: "LIQUIDITY DONOR" },
  "priority-fee-philanthropist": { kind: "wojak", expr: "cry", env: "server", prop: "coins", label: "PRIORITY FEE PHILANTHROPIST" },
  "fomo-final-boss": { kind: "wojak", expr: "panic", env: "pump", prop: "rocket", label: "FOMO FINAL BOSS" },
  "revenge-trader": { kind: "wojak", expr: "rage", env: "night", prop: "chart-down", label: "REVENGE TRADER" },
  "average-down-enjoyer": { kind: "wojak", expr: "cope", env: "grave", prop: "candle-red", label: "AVERAGE DOWN ENJOYER" },
  "take-profit-allergic": { kind: "wojak", expr: "sweat", env: "green", prop: "chart-up", label: "TAKE PROFIT ALLERGIC" },
  "slippage-sommelier": { kind: "detective", expr: "sideeye", env: "kitchen", prop: "mug", label: "SLIPPAGE SOMMELIER", line: "notes of 12% slip" },
  "limit-order-ghost": { kind: "ghost", expr: "dead", env: "night", prop: "monitor", label: "LIMIT ORDER GHOST" },
  "market-buy-menace": { kind: "wojak", expr: "panic", env: "pump", prop: "dump", label: "MARKET BUY MENACE" },
  "jeet-of-the-year": { kind: "paper", expr: "grin", env: "green", prop: "rocket", label: "JEET OF THE YEAR" },
  "paper-hands-hall-of-fame": { kind: "paper", expr: "sweat", env: "museum", prop: "rocket", label: "PAPER HANDS HOF" },
  "sold-the-bottom-twice": { kind: "wojak", expr: "cry", env: "grave", prop: "candle-red", label: "SOLD THE BOTTOM TWICE" },
  "bought-the-local-top": { kind: "wojak", expr: "shock", env: "casino", prop: "candle-green", label: "BOUGHT THE LOCAL TOP" },
  "chart-pattern-illiterate": { kind: "wojak", expr: "shock", env: "office", prop: "book", label: "CHART ILLITERATE" },
  "support-becomes-resistance": { kind: "wojak", expr: "cry", env: "grave", prop: "chart-down", label: "SUPPORT BECAME RESISTANCE" },
  "wick-catcher": { kind: "wojak", expr: "panic", env: "casino", prop: "candle-red", label: "WICK CATCHER" },
  "candle-worshipper": { kind: "wojak", expr: "cope", env: "studio", prop: "candle-green", label: "CANDLE WORSHIPPER" },
  "green-candle-tourist": { kind: "wojak", expr: "grin", env: "pump", prop: "candle-green", label: "GREEN CANDLE TOURIST" },
  "red-candle-tourist": { kind: "wojak", expr: "cry", env: "grave", prop: "candle-red", label: "RED CANDLE TOURIST" },
  "breakout-buyer": { kind: "wojak", expr: "shock", env: "pump", prop: "chart-up", label: "BREAKOUT BUYER" },
  "fakeout-victim": { kind: "wojak", expr: "cry", env: "casino", prop: "chart-down", label: "FAKEOUT VICTIM" },
  "chop-survivor": { kind: "doomer", expr: "dead", env: "office", prop: "chart-down", label: "CHOP SURVIVOR" },
  "range-bound-prisoner": { kind: "wojak", expr: "dead", env: "server", prop: "monitor", label: "RANGE BOUND PRISONER" },
  "spot-only-cope": { kind: "smile", expr: "cope", env: "office", prop: "chart-down", label: "SPOT ONLY COPE" },
  "dca-into-oblivion": { kind: "wojak", expr: "cope", env: "grave", prop: "coins", label: "DCA INTO OBLIVION" },
  "one-trade-wonder": { kind: "wojak", expr: "sideeye", env: "studio", prop: "chart-down", label: "ONE TRADE WONDER" },
  "serial-roundtripper": { kind: "wojak", expr: "cry", env: "casino", prop: "chart-down", label: "SERIAL ROUNDTRIPPER" },
  "scalp-addict": { kind: "doomer", expr: "sweat", env: "night", prop: "monitor", label: "SCALP ADDICT" },
  "swing-trade-tourist": { kind: "wojak", expr: "sideeye", env: "road", prop: "chart-up", label: "SWING TRADE TOURIST" },
  "position-size-criminal": { kind: "wojak", expr: "panic", env: "casino", prop: "coins", label: "POSITION SIZE CRIMINAL" },
  "all-in-andy": { kind: "wojak", expr: "shock", env: "casino", prop: "dump", label: "ALL-IN ANDY", line: "all of it. now." },
  "dust-trade-enjoyer": { kind: "wojak", expr: "grin", env: "museum", prop: "coins", label: "DUST TRADE ENJOYER" },
  "micro-size-coward": { kind: "wojak", expr: "sideeye", env: "office", prop: "coins", label: "MICRO SIZE COWARD" },
  "whale-cosplayer": { kind: "whale", expr: "smug", env: "ocean", prop: "coins", label: "WHALE COSPLAYER" },
  "copy-trade-casualty": { kind: "wojak", expr: "cry", env: "casino", prop: "phone", label: "COPY TRADE CASUALTY" },
  "leverage-curious": { kind: "wojak", expr: "sweat", env: "casino", prop: "chart-down", label: "LEVERAGE CURIOUS" },
  "lunch-break-liquidator": { kind: "wojak", expr: "panic", env: "kitchen", prop: "mug", label: "LUNCH BREAK LIQUIDATOR" },
  "insomnia-capital": { kind: "doomer", expr: "dead", env: "night", prop: "drinks", label: "INSOMNIA CAPITAL" },
  "touch-grass-candidate": { kind: "doomer", expr: "dead", env: "grass", prop: "grass", label: "TOUCH GRASS CANDIDATE" },
  "weekend-warrior": { kind: "chad", expr: "grin", env: "night", prop: "monitor", label: "WEEKEND WARRIOR" },
  "monday-open-victim": { kind: "wojak", expr: "cry", env: "office", prop: "chart-down", label: "MONDAY OPEN VICTIM" },
  "after-hours-ape": { kind: "ape", expr: "sweat", env: "night", prop: "clock", label: "AFTER HOURS APE" },
  "pre-market-panic": { kind: "wojak", expr: "panic", env: "night", prop: "clock", label: "PRE-MARKET PANIC" },
  "commute-scalper": { kind: "wojak", expr: "sweat", env: "road", prop: "phone", label: "COMMUTE SCALPER" },
  "meeting-multitasker": { kind: "wojak", expr: "sideeye", env: "office", prop: "phone", label: "MEETING MULTITASKER" },
  "gym-between-candles": { kind: "chad", expr: "grin", env: "gym", prop: "monitor", label: "GYM BETWEEN CANDLES" },
  "sleep-optional": { kind: "doomer", expr: "dead", env: "night", prop: "drinks", label: "SLEEP OPTIONAL" },
  "timezone-homeless": { kind: "wojak", expr: "dead", env: "night", prop: "clock", label: "TIMEZONE HOMELESS" },
  "sunday-scaries-seller": { kind: "wojak", expr: "panic", env: "night", prop: "chart-down", label: "SUNDAY SCARIES SELLER" },
  "friday-night-liquidator": { kind: "wojak", expr: "cry", env: "casino", prop: "dump", label: "FRIDAY NIGHT LIQUIDATOR" },
  "holiday-bagholder": { kind: "wojak", expr: "cope", env: "holiday", prop: "tomb", label: "HOLIDAY BAGHOLDER" },
  "new-year-same-bags": { kind: "wojak", expr: "dead", env: "holiday", prop: "chart-down", label: "NEW YEAR, SAME BAGS" },
  "clocked-in-charts-out": { kind: "wojak", expr: "sideeye", env: "office", prop: "monitor", label: "CLOCKED IN, CHARTS OUT" },
  "dust-museum-owner": { kind: "detective", expr: "sideeye", env: "museum", prop: "coins", label: "DUST MUSEUM OWNER" },
  "bonding-curve-believer": { kind: "frog", expr: "grin", env: "pump", prop: "rocket", label: "BONDING CURVE BELIEVER" },
  "micro-cap-gambler": { kind: "wojak", expr: "sweat", env: "casino", prop: "coins", label: "MICRO-CAP GAMBLER" },
  "cat-coin-maximalist": { kind: "cat", expr: "smug", env: "grave", prop: "tomb", label: "CAT COIN MAXIMALIST" },
  "ai-slop-connoisseur": { kind: "robot", expr: "grin", env: "server", prop: "chart-down", label: "AI SLOP CONNOISSEUR" },
  "ticker-tape-hoarder": { kind: "wojak", expr: "cope", env: "museum", prop: "book", label: "TICKER TAPE HOARDER" },
  "token-account-maximalist": { kind: "wojak", expr: "dead", env: "museum", prop: "coins", label: "TOKEN ACCOUNT MAXI" },
  "airdrop-farmer-dropout": { kind: "wojak", expr: "cry", env: "grass", prop: "coins", label: "AIRDROP FARMER DROPOUT" },
  "nft-floor-survivor": { kind: "wojak", expr: "dead", env: "museum", prop: "chart-down", label: "NFT FLOOR SURVIVOR" },
  "stablecoin-tourist": { kind: "wojak", expr: "sideeye", env: "office", prop: "coins", label: "STABLECOIN TOURIST" },
  "sol-maxi-in-denial": { kind: "chad", expr: "cope", env: "green", prop: "chart-down", label: "SOL MAXI IN DENIAL" },
  "diversified-into-zero": { kind: "wojak", expr: "cry", env: "grave", prop: "coins", label: "DIVERSIFIED INTO ZERO" },
  "concentration-risk-enjoyer": { kind: "wojak", expr: "sweat", env: "casino", prop: "coins", label: "CONCENTRATION RISK" },
  "narrative-hopper": { kind: "frog", expr: "grin", env: "pump", prop: "rocket", label: "NARRATIVE HOPPER" },
  "meta-chaser": { kind: "wojak", expr: "panic", env: "pump", prop: "candle-green", label: "META CHASER" },
  "trend-late-arrival": { kind: "wojak", expr: "shock", env: "road", prop: "chart-up", label: "TREND LATE ARRIVAL" },
  "ecosystem-tourist": { kind: "wojak", expr: "sideeye", env: "road", prop: "book", label: "ECOSYSTEM TOURIST" },
  "validator-tip-jar": { kind: "wojak", expr: "cope", env: "server", prop: "coins", label: "VALIDATOR TIP JAR" },
  "rent-exempt-philanthropist": { kind: "wojak", expr: "cry", env: "museum", prop: "coins", label: "RENT EXEMPT DONOR" },
  "ata-rent-donor": { kind: "wojak", expr: "dead", env: "server", prop: "coins", label: "ATA RENT DONOR" },
  "frozen-account-collector": { kind: "skull", expr: "dead", env: "grave", prop: "tomb", label: "FROZEN ACCOUNT COLLECTOR" },
  "unverified-token-enjoyer": { kind: "wojak", expr: "sideeye", env: "grave", prop: "coins", label: "UNVERIFIED TOKEN ENJOYER" },
  "honeypot-curious": { kind: "wojak", expr: "sweat", env: "grave", prop: "mug", label: "HONEYPOT CURIOUS" },
  "tax-token-victim": { kind: "wojak", expr: "cry", env: "office", prop: "coins", label: "TAX TOKEN VICTIM" },
  "transfer-hook-survivor": { kind: "wojak", expr: "shock", env: "server", prop: "chart-down", label: "TRANSFER HOOK SURVIVOR" },
  "illiquid-bag-enjoyer": { kind: "wojak", expr: "cope", env: "grave", prop: "coins", label: "ILLIQUID BAG ENJOYER" },
  "no-bid-no-problem": { kind: "smile", expr: "cope", env: "grave", prop: "chart-down", label: "NO BID, NO PROBLEM" },
  "ct-main-character": { kind: "chad", expr: "smug", env: "studio", prop: "chart-up", label: "CT MAIN CHARACTER" },
  "whale-whisperer": { kind: "whale", expr: "grin", env: "ocean", prop: "chart-up", label: "WHALE WHISPERER" },
  "cold-blooded-scalper": { kind: "chad", expr: "smug", env: "night", prop: "monitor", label: "COLD-BLOODED SCALPER" },
  "generational-runner": { kind: "chad", expr: "grin", env: "green", prop: "rocket", label: "GENERATIONAL RUNNER" },
  "quiet-compounder": { kind: "chad", expr: "smug", env: "office", prop: "chart-up", label: "QUIET COMPOUNDER" },
  "risk-manager-unicorn": { kind: "chad", expr: "smug", env: "green", prop: "book", label: "RISK MANAGER UNICORN" },
  "took-profit-touched-grass": { kind: "chad", expr: "grin", env: "grass", prop: "grass", label: "TOOK PROFIT, TOUCHED GRASS" },
  "win-rate-warlord": { kind: "chad", expr: "smug", env: "green", prop: "chart-up", label: "WIN RATE WARLORD" },
  "sniper-with-receipts": { kind: "detective", expr: "smug", env: "night", prop: "book", label: "SNIPER WITH RECEIPTS" },
  "early-and-right": { kind: "chad", expr: "grin", env: "green", prop: "candle-green", label: "EARLY AND RIGHT" },
  "sold-the-top-allegedly": { kind: "chad", expr: "smug", env: "green", prop: "chart-up", label: "SOLD THE TOP (ALLEGEDLY)" },
  "green-candle-magnet": { kind: "chad", expr: "grin", env: "pump", prop: "candle-green", label: "GREEN CANDLE MAGNET" },
  "portfolio-looks-illegal": { kind: "hooded", expr: "smug", env: "green", prop: "coins", label: "PORTFOLIO LOOKS ILLEGAL" },
  "diamond-hands-paid-off": { kind: "diamond", expr: "grin", env: "green", prop: "chart-up", label: "DIAMOND HANDS PAID OFF" },
  "patient-ape": { kind: "ape", expr: "cope", env: "grass", prop: "chart-up", label: "PATIENT APE" },
  "size-when-it-matters": { kind: "chad", expr: "smug", env: "green", prop: "coins", label: "SIZE WHEN IT MATTERS" },
  "fee-aware-chad": { kind: "chad", expr: "smug", env: "server", prop: "coins", label: "FEE AWARE CHAD" },
  "clean-exit-artist": { kind: "chad", expr: "grin", env: "green", prop: "chart-up", label: "CLEAN EXIT ARTIST" },
  "smartest-person-here": { kind: "chad", expr: "smug", env: "office", prop: "book", label: "SMARTEST PERSON HERE" },
  "tiny-sol-dreamer": { kind: "ghost", expr: "dead", env: "night", prop: "coins", label: "0.001 SOL DREAMER" },
  "touch-grass-champion": { kind: "chad", expr: "grin", env: "grass", prop: "grass", label: "TOUCH GRASS CHAMPION" },
  "fresh-wallet-energy": { kind: "wojak", expr: "grin", env: "green", prop: "coins", label: "FRESH WALLET ENERGY" },
  "still-reading-the-docs": { kind: "wojak", expr: "sideeye", env: "office", prop: "book", label: "STILL READING THE DOCS" },
  "seed-phrase-tourist": { kind: "wojak", expr: "sweat", env: "office", prop: "book", label: "SEED PHRASE TOURIST" },
  "airdrop-waiting-room": { kind: "wojak", expr: "dead", env: "office", prop: "clock", label: "AIRDROP WAITING ROOM" },
  "one-deposit-wonder": { kind: "wojak", expr: "grin", env: "studio", prop: "coins", label: "ONE DEPOSIT WONDER" },
  "dust-collector-intern": { kind: "wojak", expr: "sideeye", env: "museum", prop: "coins", label: "DUST COLLECTOR INTERN" },
  "spectator-mode": { kind: "wojak", expr: "sideeye", env: "studio", prop: "monitor", label: "SPECTATOR MODE" },
  "paper-trading-irl": { kind: "paper", expr: "sideeye", env: "office", prop: "book", label: "PAPER TRADING IRL" },
  "wallet-created-courage-pending": { kind: "wojak", expr: "sweat", env: "studio", prop: "phone", label: "COURAGE PENDING" },
  "sol-faucet-graduate": { kind: "wojak", expr: "grin", env: "green", prop: "coins", label: "SOL FAUCET GRADUATE" },
  "rent-paid-trades-none": { kind: "wojak", expr: "dead", env: "office", prop: "coins", label: "RENT PAID, TRADES NONE" },
  "empty-bags-full-hope": { kind: "wojak", expr: "cope", env: "studio", prop: "mug", label: "EMPTY BAGS, FULL HOPE" },
  "lurker-liquidity": { kind: "ghost", expr: "dead", env: "night", prop: "monitor", label: "LURKER LIQUIDITY" },
  "first-sol-last-nerve": { kind: "wojak", expr: "sweat", env: "studio", prop: "coins", label: "FIRST SOL, LAST NERVE" },
  "onboarding-complete-trading-not": { kind: "wojak", expr: "sideeye", env: "office", prop: "book", label: "ONBOARDING COMPLETE" },
  "cursed-candle-magnet": { kind: "skull", expr: "dead", env: "fire", prop: "candle-red", label: "CURSED CANDLE MAGNET" },
  "haunted-token-account": { kind: "ghost", expr: "dead", env: "grave", prop: "lantern", label: "HAUNTED TOKEN ACCOUNT" },
  "unlucky-mint-enjoyer": { kind: "wojak", expr: "cry", env: "grave", prop: "tomb", label: "UNLUCKY MINT ENJOYER" },
  "black-swan-regular": { kind: "wojak", expr: "shock", env: "night", prop: "chart-down", label: "BLACK SWAN REGULAR" },
  "rug-pull-speedrun": { kind: "wojak", expr: "panic", env: "fire", prop: "dump", label: "RUG PULL SPEEDRUN" },
  "negative-ev-enjoyer": { kind: "clown", expr: "grin", env: "casino", prop: "chart-down", label: "NEGATIVE EV ENJOYER" },
  "hopium-overdose": { kind: "wojak", expr: "grin", env: "hospital", prop: "candle-green", label: "HOPIUM OVERDOSE" },
  "copium-iv-drip": { kind: "smile", expr: "cope", env: "hospital", prop: "mug", label: "COPIUM IV DRIP" },
  "certified-exit-liquidity": { kind: "wojak", expr: "cry", env: "green", prop: "dump", label: "CERTIFIED EXIT LIQUIDITY" },
};

function envArt(env: EnvName, palette: SceneSpec["palette"]): string {
  switch (env) {
    case "night":
      return `<rect width="400" height="400" fill="#070b16"/>${monitor(250, 42, true)}`;
    case "grave":
      return `<rect width="400" height="400" fill="#0b1220"/><circle cx="324" cy="58" r="24" fill="#f4e7b2"/><ellipse cx="200" cy="348" rx="190" ry="34" fill="#1a1f18"/>${tombstone(18, 246, "RIP")}${tombstone(308, 250, "-99%")}`;
    case "fire":
      return `<rect width="400" height="400" fill="#3b1d12"/>${flames()}`;
    case "pump":
      return `<rect width="400" height="400" fill="#1c1917"/>${speedLines("#fde68a")}${rocket(300, 36)}`;
    case "green":
      return `<rect width="400" height="400" fill="#052e16"/>${speedLines("#bbf7d0")}${chartPanel(262, 36, false, "GREEN")}`;
    case "casino":
      return `<rect width="400" height="400" fill="#1f1230"/><circle cx="70" cy="58" r="22" fill="#ef4444"/><circle cx="200" cy="42" r="22" fill="#f59e0b"/><circle cx="330" cy="58" r="22" fill="#22c55e"/>`;
    case "office":
      return `<rect width="400" height="400" fill="#1e293b"/><rect x="0" y="280" width="400" height="120" fill="#0f172a"/>${desk(210, 250)}`;
    case "grass":
      return `<rect width="400" height="400" fill="#14532d"/><rect y="280" width="400" height="120" fill="#166534"/>${grass(24, 270)}${grass(280, 276)}`;
    case "ocean":
      return `<rect width="400" height="400" fill="#082f49"/><path d="M0 90 q50 20 100 0 t100 0 t100 0 t100 0 v310 h-400z" fill="#0c4a6e"/>`;
    case "bathroom":
      return `<rect width="400" height="400" fill="#0f172a"/>${toilet(250, 210)}`;
    case "gym":
      return `<rect width="400" height="400" fill="#1c1917"/><rect x="250" y="250" width="90" height="16" fill="#6b7280" stroke="${INK}" stroke-width="3"/><circle cx="250" cy="258" r="18" fill="#9ca3af" stroke="${INK}" stroke-width="3"/><circle cx="340" cy="258" r="18" fill="#9ca3af" stroke="${INK}" stroke-width="3"/>`;
    case "kitchen":
      return `<rect width="400" height="400" fill="#3f2a14"/><rect x="0" y="250" width="400" height="20" fill="#6b3f28"/>${mug(300, 220)}`;
    case "museum":
      return `<rect width="400" height="400" fill="#1f2937"/><rect x="30" y="230" width="80" height="90" fill="#111827" stroke="${INK}" stroke-width="3"/><rect x="290" y="230" width="80" height="90" fill="#111827" stroke="${INK}" stroke-width="3"/>`;
    case "hospital":
      return `<rect width="400" height="400" fill="#134e4a"/><rect x="300" y="70" width="18" height="70" fill="#f8fafc"/><rect x="274" y="96" width="70" height="18" fill="#f8fafc"/>`;
    case "road":
      return `<rect width="400" height="400" fill="#1e293b"/><rect y="300" width="400" height="100" fill="#111827"/><path d="M0 340 h400" stroke="#f8fafc" stroke-width="6" stroke-dasharray="24 18"/>`;
    case "holiday":
      return `<rect width="400" height="400" fill="#1e1b4b"/><circle cx="320" cy="60" r="22" fill="#f4e7b2"/><path d="M40 300 l30 -70 30 70z" fill="#166534" stroke="${INK}" stroke-width="3"/>`;
    case "server":
      return `<rect width="400" height="400" fill="#0f172a"/><rect x="24" y="40" width="64" height="200" fill="#111827" stroke="${palette.accent}" stroke-width="3"/><rect x="312" y="40" width="64" height="200" fill="#111827" stroke="${palette.accent2}" stroke-width="3"/>`;
    default:
      return `<rect width="400" height="400" fill="${palette.bg}"/><rect y="260" width="400" height="140" fill="${palette.bg2}"/>`;
  }
}

function propArt(prop: PropName): string {
  switch (prop) {
    case "chart-down":
      return chartPanel(262, 48, true);
    case "chart-up":
      return chartPanel(262, 48, false);
    case "knife":
      return knife(268, 150);
    case "toilet":
      return toilet(250, 210);
    case "phone":
      return phone(286, 210);
    case "rocket":
      return rocket(286, 48);
    case "grass":
      return grass(270, 250);
    case "book":
      return book(268, 220);
    case "coins":
      return coins(276, 230);
    case "candle-green":
      return candle(310, 70, true);
    case "candle-red":
      return candle(310, 70, false);
    case "dump":
      return dumpButton(230, 250, "DUMP");
    case "clock":
      return clock(292, 28);
    case "drinks":
      return energyDrinks(276, 250);
    case "lantern":
      return lantern(286, 210);
    case "shovel":
      return shovel(286, 200);
    case "mug":
      return mug(286, 230);
    case "monitor":
      return monitor(250, 48, true);
    case "tomb":
      return tombstone(248, 214, "BAG");
    case "desk":
      return desk(210, 250);
    default:
      return "";
  }
}

export function recipeFor(titleId: string): Recipe | undefined {
  return RECIPES[titleId];
}

export function composedTitleIds(): string[] {
  return Object.keys(RECIPES);
}

export function missingRecipeIds(titleIds: string[]): string[] {
  const signatures = new Set<string>(SIGNATURE_IDS);
  return titleIds.filter((id) => !signatures.has(id) && !RECIPES[id]);
}

export function composeTitleScene(title: RoastTitle, scene: SceneSpec): string {
  const recipe = RECIPES[title.id] ?? {
    kind: "wojak" as const,
    expr: "sideeye" as const,
    env: "studio" as const,
    prop: "chart-down" as const,
    label: title.title.toUpperCase().slice(0, 26),
  };
  const scale = recipe.kind === "whale" ? 0.72 : 0.8;
  return `<g>
    ${envArt(recipe.env, scene.palette)}
    ${halftone(scene.palette.glow, 0.1)}
    <g transform="translate(18 86) scale(${scale})">${comicCharacter(recipe.kind, recipe.expr, scene.palette)}</g>
    ${propArt(recipe.prop)}
    ${recipe.line ? bubble(recipe.line, 18, 18, 210) : ""}
    ${chyron(recipe.label, 326, title.category === "flex" ? "#166534" : title.category === "cursed" ? "#7f1d1d" : "#1e293b")}
  </g>`;
}
