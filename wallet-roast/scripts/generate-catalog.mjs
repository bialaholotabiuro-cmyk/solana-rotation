import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

/** @typedef {"Common"|"Uncommon"|"Rare"|"Epic"|"Legendary"|"Cursed"} Rarity */
/** @typedef {"meme"|"trading"|"lifestyle"|"portfolio"|"flex"|"newcomer"|"cursed"} Category */

const rows = [
  // MEME — 50
  ["are-you-winning-son", "Are You Winning, Son?", "Rare", "meme", "Dad opened the door. The chart did not.", "The chain walked in on you mid-cope. Yearly tape says the answer is no, and the candles already told him.", ["loss", "night", "hold"]],
  ["why-are-you-gay", "Why Are You Gay?", "Cursed", "meme", "The timeline asked. Your bags answered.", "Somebody zoomed in on the trade history and asked the forbidden question. The entries were not helping your case.", ["cursed", "loss"]],
  ["this-is-fine", "This Is Fine", "Uncommon", "meme", "Portfolio on fire. Smile still loaded.", "Everything is burning in a tasteful little room and you are sipping hopium like the smoke is ambience.", ["loss", "graveyard", "hold"]],
  ["he-bought-dump-it", "He Bought? Dump It", "Rare", "meme", "Your buy button is a sell signal.", "The second you aped, the chart treated your entry like a community service announcement to exit.", ["loss", "fomo", "top"]],
  ["first-time", "First Time?", "Common", "meme", "Welcome to the casino. The house noticed.", "Fresh fingerprints on the buy button. The market loves a tourist with a funded wallet and no scars yet.", ["new", "loss"]],
  ["clown-makeup-complete", "Clown Makeup Complete", "Uncommon", "meme", "Honk. The makeup was the strategy.", "You painted the full face: late entry, no stop, and a thesis written in Discord emojis.", ["loss", "fomo"]],
  ["hide-the-pain-holder", "Hide the Pain Holder", "Uncommon", "meme", "Smiling through the unrealized damage.", "The grin is corporate. The bags are not. You are holding with the calm of a man who muted the group chat.", ["hold", "loss", "graveyard"]],
  ["sir-this-is-a-wendys", "Sir, This Is a Wendy's", "Rare", "meme", "You ordered alpha. They handed you a receipt.", "You walked into the market asking for generational wealth and got a combo meal of fees, dust, and regret.", ["loss", "confused"]],
  ["galaxy-brain-exit", "Galaxy Brain Exit", "Epic", "meme", "Sold the top in a higher dimension.", "While everyone else was drawing hopium triangles, you exited like the chart owed you rent.", ["profit", "win", "exit"]],
  ["task-failed-successfully", "Task Failed Successfully", "Uncommon", "meme", "Missed the plan. Hit a worse outcome.", "The trade did not do what you wanted. It did something educational, expensive, and extremely on-chain.", ["loss"]],
  ["never-financially-recovering", "I Am Never Financially Recovering", "Rare", "meme", "The yearly PnL filed a missing persons report.", "This was not a dip. This was a lifestyle change with a Solscan link attached.", ["loss", "heavy"]],
  ["wojak-at-3-am", "Wojak at 3 AM", "Uncommon", "meme", "One candle. Zero sleep. Full thesis.", "The room is dark, the chart is darker, and you are negotiating with a wick like it can hear you.", ["night", "hold"]],
  ["stonks-not", "Stonks (Not)", "Common", "meme", "The arrow pointed up in the meme only.", "You bought the motivational poster. The market sold you the director's cut.", ["loss"]],
  ["shut-up-take-my-sol", "Shut Up and Take My SOL", "Common", "meme", "Due diligence was a vibe.", "A ticker moved, a timeline screamed, and your SOL left the wallet before the sentence finished.", ["fomo", "trades"]],
  ["one-does-not-simply-take-profit", "One Does Not Simply Take Profit", "Uncommon", "meme", "The sell button remains mythological.", "You walked into Mordor with a green bag and decided the real quest was watching it roundtrip.", ["hold", "roundtrip"]],
  ["drake-said-no-to-profit", "Drake Said No to Profit", "Uncommon", "meme", "Rejected the green. Embraced the lore.", "Taking profit was the option in the no jacket. Holding the local top was the one you pointed at.", ["hold", "loss"]],
  ["distracted-boyfriend-chart", "Distracted Boyfriend Chart", "Common", "meme", "Left a decent bag for a shinier ticker.", "Your portfolio watched you turn around for the next narrative while the old one quietly died.", ["fomo", "diversity"]],
  ["expanding-brain-ape", "Expanding Brain Ape", "Rare", "meme", "Each bigger brain made a worse entry.", "The thesis evolved from 'this looks cheap' to 'this is a movement' to 'I live here now'.", ["fomo", "hold"]],
  ["two-buttons-both-rugs", "Two Buttons, Both Rugs", "Rare", "meme", "Sweating over two equally cursed options.", "Sell and cope, or hold and cope. The buttons were different fonts of the same outcome.", ["loss", "graveyard"]],
  ["change-my-mind-early", "Change My Mind: I'm Early", "Common", "meme", "The sign said early. The candle said exit liquidity.", "You set up the folding table. The market changed your mind with a 70% wick.", ["fomo", "top"]],
  ["surprised-pikachu-candle", "Surprised Pikachu Candle", "Common", "meme", "Shocked that the obvious thing happened.", "You bought the vertical candle, then acted stunned when gravity remembered your ticker.", ["fomo", "loss"]],
  ["woman-yelling-at-chart", "Woman Yelling at Chart", "Uncommon", "meme", "The chart declined to comment.", "A full argument with a candlestick. The candlestick won on volume.", ["loss", "night"]],
  ["confused-math-lady", "Confused Math Lady", "Common", "meme", "The PnL equation refused to simplify.", "You added hopium, subtracted a stop loss, and somehow arrived at a smaller wallet.", ["confused", "loss"]],
  ["roll-safe-cant-lose", "Roll Safe Can't Lose", "Uncommon", "meme", "Tapped the temple. Ignored the risk.", "If you never set a stop, the stop can never hunt you. That was the plan. The plan was loud.", ["hold", "loss"]],
  ["mocking-spongebob-buyer", "Mocking SpongeBob Buyer", "Common", "meme", "Repeated the ticker in a tiny voice.", "You mocked the last buyer, then became the last buyer with better spelling.", ["fomo", "top"]],
  ["disaster-girl-portfolio", "Disaster Girl Portfolio", "Rare", "meme", "Smiling in front of the wreckage.", "Behind you: a tasteful inferno of dead tickers. In front of you: a grin and a refresh button.", ["graveyard", "loss"]],
  ["success-kid-sold-early", "Success Kid Sold Early", "Uncommon", "meme", "Tiny win. Immediate victory lap.", "You took a microscopic green and posted like the cycle was over. Then the runner ran without you.", ["profit", "paper"]],
  ["bad-luck-brian-entry", "Bad Luck Brian Entry", "Common", "meme", "Bought the exact pixel of the top.", "Of all the minutes in the year, your wallet selected the one historians will circle.", ["top", "loss"]],
  ["grumpy-cat-hodl", "Grumpy Cat HODL", "Common", "meme", "No. Just no. Still holding.", "You refused to sell, refused to buy more, and refused to enjoy the experience.", ["hold", "graveyard"]],
  ["doge-much-loss", "Doge Much Loss", "Common", "meme", "Wow. Very red. Such fees.", "The caption writes itself. The yearly number writes the rest.", ["loss"]],
  ["they-dont-know-im-down", "They Don't Know I'm Down", "Uncommon", "meme", "Party outside. Chart inside.", "You are smiling in the function while the wallet quietly hosts a wake.", ["loss", "hold"]],
  ["always-has-been-a-rug", "Always Has Been a Rug", "Rare", "meme", "Astronaut realizes the thesis.", "Wait, it was always going to zero? Always has been.", ["graveyard", "loss"]],
  ["theyre-the-same-picture", "They're The Same Picture", "Common", "meme", "Your entry and the local top.", "Corporate asked you to find the difference between your fill and the wick high.", ["top"]],
  ["is-this-a-loss", "Is This a Loss?", "Uncommon", "meme", "Butterfly meme, wallet edition.", "You held the little picture up to the yearly PnL and asked a question you already knew.", ["loss"]],
  ["panik-kalm-panik", "Panik Kalm Panik", "Common", "meme", "Three-panel speedrun of a candle.", "Green: panik you missed it. Tiny dip: kalm. Bigger dip: panik, but with more size.", ["fomo", "trades"]],
  ["trade-offer-accepted", "Trade Offer Accepted", "Uncommon", "meme", "Dignity for hopium. Deal closed.", "You received a bag. They received your SOL, your evening, and a little piece of your group-chat reputation.", ["fomo", "loss"]],
  ["you-guys-getting-paid", "You Guys Are Getting Paid?", "Rare", "meme", "Everyone else found the exit.", "The timeline is posting wins. Your wallet is posting a documentary.", ["loss"]],
  ["press-f-to-pay-respects", "Press F to Pay Respects", "Uncommon", "meme", "A moment of silence for the bags.", "The graveyard loaded. Chat pressed F. You pressed buy on the next launch.", ["graveyard"]],
  ["guess-ill-die-holding", "Guess I'll Die Holding", "Uncommon", "meme", "Exit plan: none. Vibe: committed.", "The shrug is doing a lot of work. The bags are doing none.", ["hold", "graveyard"]],
  ["uno-reverse-rug", "Uno Reverse Rug", "Rare", "meme", "You tried to dump. The dump dumped you.", "You reached for the reverse card. The liquidity reached first.", ["loss", "rug"]],
  ["its-happening-gif", "It's Happening.gif", "Common", "meme", "Every green candle was the one.", "You refreshed, whispered the prophecy, and watched the gif loop harder than the chart.", ["fomo"]],
  ["why-not-both", "Why Not Both?", "Common", "meme", "Bought the top and sold the bottom.", "The taco commercial asked a question. Your wallet answered with a roundtrip.", ["roundtrip", "loss"]],
  ["i-dont-want-peace", "I Don't Want Peace, I Want Green", "Uncommon", "meme", "Negotiated with the candle like a villain.", "Peace was available. You asked for a breakout and received a lesson.", ["fomo", "night"]],
  ["floor-is-lava", "The Floor Is Lava", "Common", "meme", "Support broke. You stayed seated.", "Everyone else jumped. You called it a long-term floor and became furniture.", ["hold", "loss"]],
  ["nobody-me-at-3-am", "Nobody: Me at 3 AM", "Uncommon", "meme", "No catalyst. Full send anyway.", "The timeline was asleep. You were not. The fill reflects that.", ["night", "trades"]],
  ["skill-issue", "Skill Issue", "Common", "meme", "The chart was not the problem.", "A clean diagnosis. The entries, exits, and sizing all filed the same report.", ["loss"]],
  ["cope-seethe-hold", "Cope, Seethe, Hold", "Uncommon", "meme", "Three-step recovery program.", "Step one wrote the thread. Step two refreshed Solscan. Step three refused the sell button.", ["hold", "loss"]],
  ["touch-grass-denied", "Touch Grass Denied", "Common", "meme", "Outside exists. You declined.", "The sun came up. The chart did not. You stayed for the sequel.", ["night", "hold"]],
  ["npc-buy-signal", "NPC Buy Signal", "Common", "meme", "Dialogue option: ape.", "A timeline prompt appeared and you selected the only answer your wallet knew.", ["fomo"]],
  ["main-character-syndrome", "Main Character Syndrome", "Rare", "meme", "Sized like the plot armor was real.", "You traded like the episode could not end on your liquidation. The episode ended.", ["size", "loss"]],

  // TRADING — 50
  ["exit-liquidity", "Exit Liquidity", "Uncommon", "trading", "You arrived so someone else could leave.", "Your fill was not a thesis. It was a doorway with your name on the mat.", ["loss", "top", "fomo"]],
  ["three-minute-paper-hands", "3-Minute Paper Hands", "Common", "trading", "Held just long enough to panic.", "The average hold time is a jump scare. You bought a narrative and sold a noise candle.", ["paper", "trades"]],
  ["buy-high-sell-cry", "Buy High, Sell Cry", "Common", "trading", "The classic two-step.", "Entry near the wick. Exit near the floor. The middle was a short film about regret.", ["top", "bottom", "loss"]],
  ["millisecond-sniper", "Millisecond Sniper", "Epic", "trading", "In and out before the candle blinked.", "Hold times measured in heartbeats. Either you are hunting, or the fees are hunting you.", ["sniper", "trades", "paper"]],
  ["top-tick-connoisseur", "Top Tick Connoisseur", "Rare", "trading", "A refined palate for local highs.", "You do not chase. You arrive, with ceremony, at the most expensive pixel available.", ["top"]],
  ["bottom-seller", "Bottom Seller", "Uncommon", "trading", "Sold the floor with conviction.", "The bounce started the moment your sell confirmed. Timing is a talent.", ["bottom", "paper", "loss"]],
  ["knife-catcher", "Knife Catcher", "Uncommon", "trading", "Grabbed the falling blade by the handle. And the blade.", "Every red candle looked like a discount. Some of them were just the first half.", ["dip", "loss"]],
  ["roundtrip-champion", "Roundtrip Champion", "Rare", "trading", "Up huge. Back to entry. Applause.", "You visited profit, took photos, and returned the tickets at the door.", ["roundtrip"]],
  ["diamond-hands-to-zero", "Diamond Hands to Zero", "Rare", "trading", "Held with legendary strength. Into the floor.", "The hands were diamond. The destination was not.", ["hold", "graveyard", "loss"]],
  ["stop-loss-denier", "Stop Loss Denier", "Uncommon", "trading", "Risk management is a psyop.", "Stops are for people who believe charts can go down. Your history has notes.", ["hold", "loss"]],
  ["devs-favorite-customer", "Dev's Favorite Customer", "Rare", "trading", "You funded the roadmap. Twice.", "Early, loyal, and still holding the receipt. The team thanks you for your continued support.", ["hold", "graveyard", "pump"]],
  ["rug-collector", "Rug Collector", "Rare", "trading", "A curated set of sudden endings.", "Other people collect art. You collect liquidity events with custom tickers.", ["rug", "graveyard"]],
  ["bag-collector", "Bag Collector", "Common", "trading", "Selling is a rumor you have heard.", "The wallet is a museum of unfinished exits. Every bag has a story and no bid.", ["hold", "graveyard", "diversity"]],
  ["liquidity-donor", "Liquidity Donor", "Uncommon", "trading", "Philanthropy, but for pools.", "You did not trade so much as sponsor other people's exits.", ["loss", "fees"]],
  ["mev-sandwich-filling", "MEV Sandwich Filling", "Epic", "trading", "Bought the bread. Became the filling.", "Your swap arrived with company. The company left with the better price.", ["loss", "trades"]],
  ["priority-fee-philanthropist", "Priority Fee Philanthropist", "Uncommon", "trading", "Validators know your name.", "The trades were optional. The tips were not. You kept the chain warm.", ["fees"]],
  ["fomo-final-boss", "FOMO Final Boss", "Rare", "trading", "Last to enter. First to refresh.", "If a candle was green and loud, your wallet filed the paperwork.", ["fomo", "top", "trades"]],
  ["revenge-trader", "Revenge Trader", "Uncommon", "trading", "The next trade was personal.", "A loss happened. Then a bigger size happened. The chain recorded the argument.", ["trades", "loss", "size"]],
  ["average-down-enjoyer", "Average Down Enjoyer", "Common", "trading", "The dip was a buy. So was the next dip.", "You improved the average entry and worsened the emotional one.", ["dip", "hold"]],
  ["take-profit-allergic", "Take Profit Allergic", "Uncommon", "trading", "Green candles cause a rash.", "Profit appeared. You developed a sudden thesis about higher targets.", ["hold", "roundtrip"]],
  ["slippage-sommelier", "Slippage Sommelier", "Rare", "trading", "Notes of pain, finish of regret.", "You can taste the difference between 1% and 'why is my fill in another zip code'.", ["trades", "loss"]],
  ["limit-order-ghost", "Limit Order Ghost", "Common", "trading", "The order sat. The market left.", "You placed the perfect bid. Price waved from a distance and never came back.", ["paper"]],
  ["market-buy-menace", "Market Buy Menace", "Common", "trading", "Patience was not in the wallet.", "Limit orders are for cowards. You paid the spread like it was a cover charge.", ["fomo", "trades"]],
  ["jeet-of-the-year", "Jeet of the Year", "Rare", "trading", "Sold early with Olympic form.", "The runner kept running. You kept explaining why 12% was enough.", ["paper", "profit"]],
  ["paper-hands-hall-of-fame", "Paper Hands Hall of Fame", "Uncommon", "trading", "A plaque for every early exit.", "Diamond hands were a costume. The sell button was the real personality.", ["paper"]],
  ["sold-the-bottom-twice", "Sold the Bottom Twice", "Rare", "trading", "Lightning, same wallet.", "You found the floor, sold it, bought the bounce, and sold the next floor for symmetry.", ["bottom", "paper"]],
  ["bought-the-local-top", "Bought the Local Top", "Common", "trading", "A specialist in expensive entries.", "Not the cycle top. Just every local one that mattered to your PnL.", ["top", "loss"]],
  ["chart-pattern-illiterate", "Chart Pattern Illiterate", "Common", "trading", "The pattern was 'up, then you'.", "Head and shoulders, flags, wedges: all of them translated to market buy.", ["confused", "loss"]],
  ["support-becomes-resistance", "Support Becomes Resistance Enjoyer", "Common", "trading", "Bought the retest of your own pain.", "The old floor became a ceiling. You treated the ceiling like a trampoline.", ["dip", "loss"]],
  ["wick-catcher", "Wick Catcher", "Uncommon", "trading", "Collected the sharpest parts of the candle.", "Bodies are for tourists. You specialized in the needles.", ["top", "bottom"]],
  ["candle-worshipper", "Candle Worshipper", "Common", "trading", "Lit a candle. Prayed to a candle.", "Technical analysis, but spiritual. The wick was a sign. The sign was expensive.", ["fomo"]],
  ["green-candle-tourist", "Green Candle Tourist", "Common", "trading", "Visited only when it was already loud.", "You arrived for the festival and left during the cleanup.", ["fomo", "top"]],
  ["red-candle-tourist", "Red Candle Tourist", "Common", "trading", "Showed up to catch a falling piano.", "Discounts attracted you the way porch lights attract moths.", ["dip"]],
  ["breakout-buyer", "Breakout Buyer", "Common", "trading", "Bought the break. Met the fakeout.", "Resistance broke. You broke with it, in the other direction.", ["fomo", "top"]],
  ["fakeout-victim", "Fakeout Victim", "Uncommon", "trading", "The breakout had a return policy.", "You entered on confirmation. The confirmation entered on a joke.", ["top", "loss"]],
  ["chop-survivor", "Chop Survivor", "Common", "trading", "Sideways market. Down-only wallet.", "Price went nowhere. Your fees went somewhere specific.", ["trades", "fees"]],
  ["range-bound-prisoner", "Range Bound Prisoner", "Common", "trading", "Bought high in the range. Sold low in the range.", "The box was obvious. You still found a way to pay both edges.", ["trades", "loss"]],
  ["spot-only-cope", "Spot Only Cope", "Common", "trading", "No leverage. Still a cinematic loss.", "You told yourself spot was safe. Spot heard that and took notes.", ["loss"]],
  ["dca-into-oblivion", "DCA Into Oblivion", "Uncommon", "trading", "Disciplined buying. Undisciplined asset.", "The schedule was perfect. The ticker was not invited to the same meeting.", ["dip", "hold", "loss"]],
  ["one-trade-wonder", "One Trade Wonder", "Common", "trading", "One shot. Full documentary.", "A single swap wrote the whole personality of the wallet.", ["few"]],
  ["serial-roundtripper", "Serial Roundtripper", "Uncommon", "trading", "Profit was a layover.", "You keep visiting green and flying home in the same clothes.", ["roundtrip", "trades"]],
  ["scalp-addict", "Scalp Addict", "Uncommon", "trading", "Tiny targets. Endless clicks.", "The hold time is a caffeine reading. The fee burn is the receipt.", ["paper", "trades", "fees"]],
  ["swing-trade-tourist", "Swing Trade Tourist", "Common", "trading", "Came for the swing. Stayed for the bag.", "The plan was a few days. The calendar filed a missing persons report.", ["hold"]],
  ["position-size-criminal", "Position Size Criminal", "Rare", "trading", "Sized like the outcome was already known.", "Risk per trade was a suggestion. You treated it like a dare.", ["size"]],
  ["all-in-andy", "All-In Andy", "Rare", "trading", "Diversification is for people with less conviction.", "One ticker. Full wallet. Maximum cinema.", ["size", "concentration"]],
  ["dust-trade-enjoyer", "Dust Trade Enjoyer", "Common", "trading", "Moved crumbs with ceremony.", "The notionals were tiny. The emotional stakes were not.", ["dust", "trades"]],
  ["micro-size-coward", "Micro Size Coward", "Common", "trading", "Tiny clips. Loud opinions.", "You called the move, then sized it like a tip jar.", ["dust"]],
  ["whale-cosplayer", "Whale Cosplayer", "Uncommon", "trading", "Talked large. Swapped medium.", "The energy was eight figures. The fills were a costume rental.", ["size"]],
  ["copy-trade-casualty", "Copy Trade Casualty", "Uncommon", "trading", "Followed a wallet into a wall.", "Somebody else's entry became your personality. Their exit became your problem.", ["fomo", "loss"]],
  ["leverage-curious", "Leverage Curious", "Uncommon", "trading", "Spot wallet. Futures imagination.", "You traded like the position was bigger than the balance. The balance noticed.", ["size", "loss"]],

  // LIFESTYLE — 20
  ["night-shift-degen", "Night Shift Degen", "Uncommon", "lifestyle", "Clocked in when the timeline clocked out.", "Most of the damage, and maybe the glory, happened after midnight UTC.", ["night", "trades"]],
  ["three-am-chart-staring", "3 AM Chart Staring", "Uncommon", "lifestyle", "The candle blinked. You did not.", "Peak activity landed in the hour when good decisions are a rumor.", ["night"]],
  ["toilet-trader", "Toilet Trader", "Common", "lifestyle", "Alpha, but seated.", "The fills have the rhythm of a person who said they would be right back.", ["trades", "paper"]],
  ["lunch-break-liquidator", "Lunch Break Liquidator", "Common", "lifestyle", "Sold the bag between bites.", "Midday UTC activity says the portfolio was managed like a calendar invite.", ["day"]],
  ["insomnia-capital", "Insomnia Capital", "Rare", "lifestyle", "Sleep schedule: marked to market.", "Night ratio is not a phase. It is the business model.", ["night", "trades"]],
  ["touch-grass-candidate", "Touch Grass Candidate", "Common", "lifestyle", "Eligible for sunlight. Not enrolled.", "The wallet has seen more candles than weather.", ["night", "hold"]],
  ["weekend-warrior", "Weekend Warrior", "Common", "lifestyle", "Weekdays quiet. Weekend loud.", "The serious trading happened when the group chat had nowhere else to be.", ["trades"]],
  ["monday-open-victim", "Monday Open Victim", "Common", "lifestyle", "Started the week already behind.", "The first session of the week treated your bags like unfinished homework.", ["loss"]],
  ["after-hours-ape", "After Hours Ape", "Common", "lifestyle", "Bought when the adults left.", "Late sessions, thin patience, full sends.", ["night", "fomo"]],
  ["pre-market-panic", "Pre-Market Panic", "Common", "lifestyle", "Sold before the day even started.", "Early UTC exits. The bounce filed a complaint.", ["paper", "bottom"]],
  ["commute-scalper", "Commute Scalper", "Common", "lifestyle", "Traded in the cracks of the day.", "Short holds, scattered hours, phone-brightness energy.", ["paper", "trades"]],
  ["meeting-multitasker", "Meeting Multitasker", "Common", "lifestyle", "Muted mic. Unmuted market buy.", "The timestamps cluster like someone alt-tabbed through a workday.", ["day", "trades"]],
  ["gym-between-candles", "Gym Between Candles", "Common", "lifestyle", "One more set. One more ticker.", "Activity spikes say the workout and the watchlist shared a timeslot.", ["trades"]],
  ["sleep-optional", "Sleep Optional", "Rare", "lifestyle", "Rest was a setting you turned off.", "The hourly chart looks like a night shift with extra steps.", ["night"]],
  ["timezone-homeless", "Timezone Homeless", "Uncommon", "lifestyle", "Active in every hour that exists.", "There is no peak because the wallet never left the building.", ["trades", "night"]],
  ["sunday-scaries-seller", "Sunday Scaries Seller", "Common", "lifestyle", "Dumped the weekend anxiety.", "Sunday tape shows a person trying to feel ready for Monday.", ["paper"]],
  ["friday-night-liquidator", "Friday Night Liquidator", "Common", "lifestyle", "Closed the week by closing the bags.", "Friday fills have the energy of someone who wanted the weekend clean.", ["paper"]],
  ["holiday-bagholder", "Holiday Bagholder", "Uncommon", "lifestyle", "Markets moved. You hosted.", "While the timeline posted dinners, the bags posted lower.", ["hold", "graveyard"]],
  ["new-year-same-bags", "New Year Same Bags", "Uncommon", "lifestyle", "Fresh calendar. Familiar tickers.", "The graveyard did not get the memo about a new cycle.", ["graveyard", "hold"]],
  ["clocked-in-charts-out", "Clocked In, Charts Out", "Common", "lifestyle", "Work hours. Degen output.", "The timestamps say employed. The fills say otherwise.", ["day", "trades"]],

  // PORTFOLIO — 30
  ["graveyard-curator", "Graveyard Curator", "Rare", "portfolio", "Every dead ticker has a plaque.", "The token accounts read like a cemetery map with excellent labeling.", ["graveyard"]],
  ["dust-museum-owner", "Dust Museum Owner", "Common", "portfolio", "Tiny balances. Serious exhibition.", "Dozens of leftovers, each too small to sell and too sentimental to close.", ["dust", "diversity"]],
  ["dead-coin-archaeologist", "Dead Coin Archaeologist", "Uncommon", "portfolio", "Brushing dirt off extinct tickers.", "You did not lose coins. You preserved them for future study.", ["graveyard", "dust"]],
  ["pump-fun-regular", "Pump.fun Regular", "Uncommon", "portfolio", "Bonding curve loyalty program.", "A large share of the tape smells like launch-pad fills and fast endings.", ["pump", "trades"]],
  ["bonding-curve-believer", "Bonding Curve Believer", "Uncommon", "portfolio", "Trusted the curve more than the exit.", "You bought the story while it was still a progress bar.", ["pump", "hold"]],
  ["micro-cap-gambler", "Micro-Cap Gambler", "Common", "portfolio", "Small caps. Large feelings.", "The portfolio prefers tickers that can double or vanish before lunch.", ["pump", "dust", "diversity"]],
  ["cat-coin-maximalist", "Cat Coin Maximalist", "Rare", "portfolio", "If it meows, it belongs in the wallet.", "The graveyard has whiskers. The thesis was vibes with a ticker.", ["graveyard", "meme-token"]],
  ["ai-slop-connoisseur", "AI Slop Connoisseur", "Rare", "portfolio", "Bought the narrative with a robot in the logo.", "If the ticker sounded like a model name, your wallet opened a tab.", ["graveyard", "meme-token"]],
  ["ticker-tape-hoarder", "Ticker Tape Hoarder", "Common", "portfolio", "More mints than memories.", "Token diversity is doing numbers. Conviction is not.", ["diversity"]],
  ["token-account-maximalist", "Token Account Maximalist", "Common", "portfolio", "Rent paid on a small city of ATAs.", "Every new mint got a home. Very few got an exit.", ["diversity", "dust"]],
  ["airdrop-farmer-dropout", "Airdrop Farmer Dropout", "Common", "portfolio", "Farmed the points. Missed the plot.", "The wallet looks busy in a way that never quite became a trade.", ["few", "dust"]],
  ["nft-floor-survivor", "NFT Floor Survivor", "Uncommon", "portfolio", "Lived through a floor that kept falling.", "The collectibles chapter left residue in the accounts and the personality.", ["graveyard", "hold"]],
  ["stablecoin-tourist", "Stablecoin Tourist", "Common", "portfolio", "Visited safety. Did not stay.", "Stables appeared like a layover between two worse ideas.", ["few"]],
  ["sol-maxi-in-denial", "SOL Maxi in Denial", "Common", "portfolio", "Said SOL only. Held a zoo.", "The speech was maximalist. The token list was a group project.", ["diversity"]],
  ["diversified-into-zero", "Diversified Into Zero", "Uncommon", "portfolio", "Spread the risk. Collected the zeros.", "Many tickers. One outcome. The textbook example, inverted.", ["diversity", "graveyard", "loss"]],
  ["concentration-risk-enjoyer", "Concentration Risk Enjoyer", "Uncommon", "portfolio", "One bag to rule the mood.", "Diversity is low because one ticker ate the wallet.", ["concentration"]],
  ["narrative-hopper", "Narrative Hopper", "Common", "portfolio", "AI, cats, politics, repeat.", "The holdings read like a timeline with commitment issues.", ["diversity", "fomo"]],
  ["meta-chaser", "Meta Chaser", "Common", "portfolio", "Arrived after the meta had a name.", "By the time the narrative was obvious, your fill was too.", ["fomo", "top"]],
  ["trend-late-arrival", "Trend Late Arrival", "Common", "portfolio", "Fashionably late. Financially early to the dump.", "You found the trend the week it started charging admission.", ["fomo", "top"]],
  ["ecosystem-tourist", "Ecosystem Tourist", "Common", "portfolio", "Touched every protocol. Married none.", "Swaps across the map. A thesis that never unpacked.", ["diversity", "trades"]],
  ["validator-tip-jar", "Validator Tip Jar", "Common", "portfolio", "Fees first. Thesis second.", "Priority fees stacked up like a loyalty program you never meant to join.", ["fees"]],
  ["rent-exempt-philanthropist", "Rent Exempt Philanthropist", "Common", "portfolio", "Paid rent for bags worth less than rent.", "Token accounts stayed open out of hope and minimum balances.", ["dust"]],
  ["ata-rent-donor", "ATA Rent Donor", "Common", "portfolio", "Opened accounts like party favors.", "Each new mint cost a little SOL just to exist in your wallet.", ["diversity", "dust"]],
  ["frozen-account-collector", "Frozen Account Collector", "Uncommon", "portfolio", "Some bags cannot even leave.", "The token list includes accounts that look more like exhibits than positions.", ["graveyard", "dust"]],
  ["unverified-token-enjoyer", "Unverified Token Enjoyer", "Common", "portfolio", "If it had a mint, it had a chance.", "Verification was optional. Curiosity was not.", ["diversity", "graveyard"]],
  ["honeypot-curious", "Honeypot Curious", "Rare", "portfolio", "Clicked the sweet thing. Stayed for the trap.", "Some holdings look easy to enter and strangely hard to love afterward.", ["graveyard", "rug"]],
  ["tax-token-victim", "Tax Token Victim", "Uncommon", "portfolio", "Every transfer took a souvenir.", "The fills suggest tokens that charged you for the privilege of moving them.", ["loss", "fees"]],
  ["transfer-hook-survivor", "Transfer Hook Survivor", "Uncommon", "portfolio", "The token had opinions about leaving.", "You interacted with mints that treated selling like a puzzle.", ["graveyard"]],
  ["illiquid-bag-enjoyer", "Illiquid Bag Enjoyer", "Uncommon", "portfolio", "No bid. No problem. Apparently.", "Several holdings have a balance and no meaningful market.", ["graveyard", "hold"]],
  ["no-bid-no-problem", "No Bid, No Problem", "Common", "portfolio", "Marked to hope.", "If nobody is buying, the bag is technically still yours. That is the whole strategy.", ["graveyard", "hold"]],

  // FLEX — 20
  ["inside-info-suspect", "Inside Info Suspect", "Legendary", "flex", "The entries look a little too clean.", "Win rate and timing are raising eyebrows. The chain cannot prove a group chat, but it can raise one.", ["profit", "win", "sniper"]],
  ["ct-main-character", "CT Main Character", "Legendary", "flex", "The timeline would quote this card.", "Profit, activity, and timing lined up like a post that gets ratioed in your favor.", ["profit", "trades"]],
  ["actual-profit-rare", "Actual Profit (Rare)", "Epic", "flex", "Green yearly PnL. Screenshot immediately.", "In this economy, a positive scanned window is a cryptid sighting.", ["profit"]],
  ["whale-whisperer", "Whale Whisperer", "Legendary", "flex", "Sized up and still walked out green.", "Balance, activity, and PnL suggest someone the pool notices.", ["profit", "size", "whale"]],
  ["cold-blooded-scalper", "Cold-Blooded Scalper", "Epic", "flex", "Small edges. No feelings.", "High trade count, short holds, and a win rate that does not flinch.", ["sniper", "win", "trades"]],
  ["generational-runner", "Generational Runner", "Legendary", "flex", "Caught the move that pays for the year.", "One trade, or a handful, did the kind of damage people write threads about.", ["profit", "best"]],
  ["quiet-compounder", "Quiet Compounder", "Epic", "flex", "No circus. Just a better number.", "Low drama, positive PnL, and holds that look intentional.", ["profit", "hold"]],
  ["risk-manager-unicorn", "Risk Manager Unicorn", "Legendary", "flex", "Stops existed. So did profits.", "Win rate, hold time, and PnL look like someone read the boring chapter.", ["profit", "win"]],
  ["took-profit-touched-grass", "Took Profit, Touched Grass", "Epic", "flex", "Sold green. Left the app.", "The rare ending where the wallet improved and the night ratio stayed human.", ["profit", "exit"]],
  ["win-rate-warlord", "Win Rate Warlord", "Epic", "flex", "More greens than the timeline deserves.", "Closed trades leaned your way often enough to look unfair.", ["win", "profit"]],
  ["sniper-with-receipts", "Sniper With Receipts", "Epic", "flex", "Fast fills. Positive math.", "Short holds usually mean panic. Yours look like a job.", ["sniper", "profit"]],
  ["early-and-right", "Early and Right", "Legendary", "flex", "Early was not a cope. It was a fill.", "The best trade did the talking. The rest of the tape stayed out of the way.", ["profit", "best"]],
  ["sold-the-top-allegedly", "Sold the Top (Allegedly)", "Epic", "flex", "Exited like you had the group chat.", "Best trade timing looks rude in the best way.", ["profit", "exit", "win"]],
  ["green-candle-magnet", "Green Candle Magnet", "Rare", "flex", "Somehow stood where the bounce landed.", "Entries clustered near the useful part of the candle.", ["profit", "win"]],
  ["portfolio-looks-illegal", "Portfolio Looks Illegal", "Legendary", "flex", "The number is going to start arguments.", "Yearly PnL is loud enough that people will ask for the wallet, then regret asking.", ["profit", "whale"]],
  ["diamond-hands-paid-off", "Diamond Hands, Paid Off", "Epic", "flex", "Held. And the hold paid rent.", "Longer holds usually become graveyards. Yours became a flex.", ["hold", "profit"]],
  ["patient-ape", "Patient Ape", "Rare", "flex", "Waited. Then clicked once.", "Low trade count, decent outcome. The opposite of a casino residency.", ["few", "profit"]],
  ["size-when-it-matters", "Size When It Matters", "Epic", "flex", "Small when unsure. Loud when right.", "The best trade was not an accident of dust sizing.", ["profit", "size"]],
  ["fee-aware-chad", "Fee Aware Chad", "Rare", "flex", "Tipped the chain without donating the year.", "Activity happened. Fee burn stayed in proportion.", ["profit", "fees"]],
  ["clean-exit-artist", "Clean Exit Artist", "Epic", "flex", "Left before the painting fell.", "Exits look deliberate. The graveyard stayed small.", ["profit", "exit"]],

  // NEWCOMER — 20
  ["zero-trades-zero-losses", "Zero Trades, Zero Losses", "Rare", "newcomer", "Undefeated. Untraded.", "No swaps in the scanned window. The only winning move so far is not clicking.", ["empty", "few"]],
  ["smartest-person-here", "Smartest Person Here", "Epic", "newcomer", "Watched the casino. Kept the chips.", "Low activity is either wisdom or fear. The card is choosing wisdom.", ["empty", "few"]],
  ["tiny-sol-dreamer", "0.001 SOL Dreamer", "Common", "newcomer", "A balance with cinematic ambition.", "The wallet is technically funded. The market has not been invited yet.", ["empty", "dust"]],
  ["ghost-wallet", "Ghost Wallet", "Uncommon", "newcomer", "Address exists. Footprints do not.", "No meaningful history. Just a public key haunting the explorer.", ["empty"]],
  ["touch-grass-champion", "Touch Grass Champion", "Rare", "newcomer", "Outside champion. Inside inactive.", "While others farmed candles, this wallet farmed absence.", ["empty", "few"]],
  ["fresh-wallet-energy", "Fresh Wallet Energy", "Common", "newcomer", "Still smells like a new seed phrase.", "Brand-new tape. The roast is gentle because the damage has not spawned.", ["empty", "new"]],
  ["still-reading-the-docs", "Still Reading the Docs", "Common", "newcomer", "Research phase. Extended cut.", "Little to no trading. Either due diligence, or the buy button is still scary.", ["few"]],
  ["seed-phrase-tourist", "Seed Phrase Tourist", "Common", "newcomer", "Created a wallet. Took a photo.", "The address is real. The trading career is still in onboarding.", ["empty", "new"]],
  ["airdrop-waiting-room", "Airdrop Waiting Room", "Common", "newcomer", "Holding SOL like a lottery ticket.", "Balance exists. Swaps do not. The strategy is patience with a referral link.", ["few", "hold"]],
  ["one-deposit-wonder", "One Deposit Wonder", "Common", "newcomer", "Funded. Then froze.", "SOL arrived. Courage did not.", ["few"]],
  ["dust-collector-intern", "Dust Collector Intern", "Common", "newcomer", "First job: collecting leftovers.", "A few tiny tokens, almost no trades, maximum intern energy.", ["dust", "few"]],
  ["spectator-mode", "Spectator Mode", "Common", "newcomer", "Watching the arena from the wallet.", "The chain shows a viewer, not a participant.", ["empty", "few"]],
  ["paper-trading-irl", "Paper Trading IRL", "Common", "newcomer", "All the opinions. None of the fills.", "Activity is too low to roast the PnL. The inactivity is the PnL.", ["few"]],
  ["wallet-created-courage-pending", "Wallet Created, Courage Pending", "Common", "newcomer", "Setup complete. Arc not started.", "The address is ready. The first real trade is still buffering.", ["empty", "new"]],
  ["sol-faucet-graduate", "SOL Faucet Graduate", "Common", "newcomer", "Tiny starter SOL. Huge starter dreams.", "A starter balance and a quiet history. Every degen begins somewhere.", ["empty", "dust"]],
  ["rent-paid-trades-none", "Rent Paid, Trades None", "Common", "newcomer", "Accounts exist. Swaps do not.", "You paid the cost of being on-chain and then declined the casino.", ["few", "dust"]],
  ["empty-bags-full-hope", "Empty Bags, Full Hope", "Common", "newcomer", "No positions. Unlimited narrative.", "The graveyard is empty because the adventure has not started.", ["empty"]],
  ["lurker-liquidity", "Lurker Liquidity", "Common", "newcomer", "Present. Not participating.", "A quiet wallet in a loud market. The roast is mostly curiosity.", ["few"]],
  ["first-sol-last-nerve", "First SOL, Last Nerve", "Common", "newcomer", "Funded just enough to feel dangerous.", "A small balance and almost no history. The next click writes the title.", ["few", "dust"]],
  ["onboarding-complete-trading-not", "Onboarding Complete, Trading Not", "Common", "newcomer", "Wallet online. Arc offline.", "Everything is set up except the part where you trade.", ["empty", "few"]],

  // CURSED / EXTRA — 10
  ["cursed-candle-magnet", "Cursed Candle Magnet", "Cursed", "cursed", "Every wick found your entry.", "The tape looks hexed. Tops, bottoms, and fees arrived in a coordinated ritual.", ["cursed", "loss", "top"]],
  ["haunted-token-account", "Haunted Token Account", "Cursed", "cursed", "The bags whisper at night.", "Dead tickers, odd hours, and a graveyard that feels occupied.", ["cursed", "graveyard", "night"]],
  ["unlucky-mint-enjoyer", "Unlucky Mint Enjoyer", "Cursed", "cursed", "Collected mints with bad endings.", "If a ticker could rug, stall, or vanish, it found a seat in this wallet.", ["cursed", "graveyard", "rug"]],
  ["black-swan-regular", "Black Swan Regular", "Cursed", "cursed", "Rare disasters. Frequent visits.", "Worst trade energy is not a one-off. It is a residency.", ["cursed", "loss"]],
  ["rug-pull-speedrun", "Rug Pull Speedrun", "Cursed", "cursed", "Any% route through sudden zeros.", "The graveyard filled fast. The timer is still running.", ["cursed", "rug", "graveyard"]],
  ["negative-ev-enjoyer", "Negative EV Enjoyer", "Cursed", "cursed", "The math was a suggestion.", "Win rate and PnL agree: the expected value was a warning label.", ["cursed", "loss"]],
  ["hopium-overdose", "Hopium Overdose", "Cursed", "cursed", "Held past the point of medicine.", "Diamond hands, graveyard bags, and a chart that stopped negotiating.", ["cursed", "hold", "graveyard"]],
  ["copium-iv-drip", "Copium IV Drip", "Cursed", "cursed", "Continuous infusion. No discharge.", "The yearly number is ugly. The holding period is uglier. The cope is clinical.", ["cursed", "hold", "loss"]],
  ["financially-cooked", "Financially Cooked", "Cursed", "cursed", "Well done. No notes.", "Heavy loss, busy tape, and a graveyard that brought a plus-one.", ["cursed", "loss", "heavy"]],
  ["certified-exit-liquidity", "Certified Exit Liquidity", "Cursed", "cursed", "Licensed, bonded, and filled.", "The certification is on-chain: late entries, fast dumps by others, and a wallet that kept showing up.", ["cursed", "top", "loss", "fomo"]],
];

if (rows.length !== 200) {
  throw new Error(`Expected 200 titles, got ${rows.length}`);
}

const titles = rows.map(([id, title, rarity, category, punchline, commentary, tags]) => ({
  id,
  title,
  rarity,
  category,
  punchline,
  commentary,
  tags,
}));

const ids = new Set(titles.map((t) => t.id));
const names = new Set(titles.map((t) => t.title));
if (ids.size !== 200 || names.size !== 200) {
  throw new Error("Titles or IDs are not unique");
}

const required = [
  "Are You Winning, Son?",
  "Why Are You Gay?",
  "This Is Fine",
  "He Bought? Dump It",
  "First Time?",
  "Clown Makeup Complete",
  "Hide the Pain Holder",
  "Sir, This Is a Wendy's",
  "Galaxy Brain Exit",
  "Task Failed Successfully",
  "I Am Never Financially Recovering",
  "Wojak at 3 AM",
  "Stonks (Not)",
  "Shut Up and Take My SOL",
  "One Does Not Simply Take Profit",
  "Exit Liquidity",
  "3-Minute Paper Hands",
  "Buy High, Sell Cry",
  "Millisecond Sniper",
  "Zero Trades, Zero Losses",
  "0.001 SOL Dreamer",
  "Touch Grass Champion",
];
for (const title of required) {
  if (!names.has(title)) throw new Error(`Missing required title: ${title}`);
}

const backgrounds = [
  "night-room", "graveyard", "burning-room", "wendys", "trading-desk", "toilet",
  "galaxy", "museum", "rain-city", "casino", "launchpad", "courtroom", "dojo",
  "subway", "rooftop", "basement", "server-room", "beach", "office", "meme-stage",
];
const characters = [
  "wojak", "doomer", "chad", "clown", "dog", "frog", "ghost", "dad", "kid",
  "smile", "brain", "paper", "diamond", "sniper", "archaeologist", "whale",
  "skeleton", "cat", "robot", "npc",
];
const expressions = ["panic", "cope", "smug", "dead", "rage", "shock", "smirk", "cry", "zen", "sus"];
const poses = ["stand", "sit", "point", "shrug", "facepalm", "flex", "hide", "run", "kneel", "float"];
const layouts = ["left", "right", "center", "split", "closeup"];
const propPool = [
  "laptop", "chart-down", "chart-up", "tombstone", "burning-chair", "clown-wig",
  "paper-hands", "diamond-hands", "scope", "trash", "crown", "rocket-crash",
  "toilet-paper", "phone", "coffee", "skull", "candle", "sandwich", "flag-red",
  "flag-green", "money-bag", "empty-wallet", "moon", "clock-3am", "wendys-bag",
  "uno-card", "butterfly", "sign", "trophy", "broom",
];
const motifs = [
  "scanlines", "foil-rays", "halftone", "grid", "stars", "embers", "rain",
  "confetti", "cracks", "bubbles", "runes", "ticker", "hex", "waves", "sparks",
];

function hsl(h, s, l) {
  return `hsl(${h} ${s}% ${l}%)`;
}

const scenes = titles.map((title, index) => {
  const bg = backgrounds[index % backgrounds.length];
  const character = characters[(index * 3) % characters.length];
  const expression = expressions[(index * 5) % expressions.length];
  const pose = poses[(index * 7) % poses.length];
  const layout = layouts[index % layouts.length];
  const motif = motifs[(index * 11) % motifs.length];
  const props = [
    propPool[index % propPool.length],
    propPool[(index * 3 + 7) % propPool.length],
    propPool[(index * 5 + 13) % propPool.length],
  ];
  const hue = (index * 47) % 360;
  const hue2 = (hue + 38 + (index % 17)) % 360;
  const signature = [
    "are-you-winning-son", "why-are-you-gay", "this-is-fine", "he-bought-dump-it",
    "first-time", "clown-makeup-complete", "hide-the-pain-holder", "sir-this-is-a-wendys",
    "galaxy-brain-exit", "task-failed-successfully", "never-financially-recovering",
    "wojak-at-3-am", "stonks-not", "shut-up-take-my-sol", "one-does-not-simply-take-profit",
    "drake-said-no-to-profit", "distracted-boyfriend-chart", "disaster-girl-portfolio",
    "is-this-a-loss", "press-f-to-pay-respects", "graveyard-curator", "night-shift-degen",
    "millisecond-sniper", "diamond-hands-to-zero", "ghost-wallet", "actual-profit-rare",
    "pump-fun-regular", "priority-fee-philanthropist", "exit-liquidity", "this-is-fine",
    "zero-trades-zero-losses",
  ].includes(title.id)
    ? title.id
    : `scene-${index + 1}`;

  const visualKey = [
    title.id,
    bg,
    character,
    expression,
    pose,
    layout,
    motif,
    props.join("+"),
    signature,
  ].join("|");

  return {
    titleId: title.id,
    visualKey,
    signature,
    bg,
    character,
    expression,
    pose,
    layout,
    props,
    motif,
    palette: {
      bg: hsl(hue, 42, 10),
      bg2: hsl(hue2, 50, 16),
      accent: hsl(hue, 86, 58),
      accent2: hsl(hue2, 90, 62),
      ink: "#f6f1e8",
      glow: hsl(hue, 100, 70),
      skin: index % 2 === 0 ? "#f0d2b4" : "#e7c09a",
    },
  };
});

const visualKeys = new Set(scenes.map((s) => s.visualKey));
if (visualKeys.size !== 200) throw new Error("Scene visual keys are not unique");

mkdirSync(join(root, "src/data"), { recursive: true });
writeFileSync(join(root, "src/data/titles.json"), JSON.stringify(titles, null, 2));
writeFileSync(join(root, "src/data/scenes.json"), JSON.stringify(scenes, null, 2));
console.log(`Wrote ${titles.length} titles and ${scenes.length} scenes`);
