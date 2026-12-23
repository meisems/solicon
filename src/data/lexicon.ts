import { EVERYDAY_ENTRIES } from "./lexicon-everyday";
import { MULTICHAIN_ENTRIES } from "./lexicon-multichain";

export type ChainScope =
  | "Multi-Chain"
  | "Solana"
  | "Bitcoin"
  | "Ethereum & L2s"
  | "BNB Chain"
  | "Hyperliquid & Perps"
  | "Sui & Move"
  | "Cosmos & Modular"
  | "TON & Telegram";

export const LEXICON_CHAINS: ChainScope[] = [
  "Multi-Chain",
  "Solana",
  "Bitcoin",
  "Ethereum & L2s",
  "BNB Chain",
  "Hyperliquid & Perps",
  "Sui & Move",
  "Cosmos & Modular",
  "TON & Telegram",
];

export type LexiconCategory =
  | "Protocol"
  | "Solana Native"
  | "Memecoins"
  | "DeFi"
  | "CT Culture"
  | "Trading"
  | "Security & Risk";

export type LexiconSignal = "neutral" | "caution" | "core" | "solana-core";

export interface LexiconEntry {
  slug: string;
  term: string;
  aliases: string[];
  phonetic: string;
  partOfSpeech: "noun" | "verb" | "adjective" | "interjection" | "phrase" | "acronym";
  category: LexiconCategory;
  chain: ChainScope;
  signal: LexiconSignal;
  definition: string;
  chainContext: string;
  example: string;
  etymology: string;
  related: string[];
}

export const LEXICON_CATEGORIES: LexiconCategory[] = [
  "Protocol",
  "Solana Native",
  "Memecoins",
  "DeFi",
  "CT Culture",
  "Trading",
  "Security & Risk",
];

const BASE_ENTRIES: LexiconEntry[] = [
  // ── Solana Native ──────────────────────────────────────────────────────
  {
    slug: "jito-tip",
    term: "jito tip",
    aliases: ["jito bundle", "jito", "tip"],
    phonetic: "/ˈdʒiː.toʊ tɪp/",
    partOfSpeech: "noun",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "An optional SOL transfer sent to a Jito validator tip account to prioritize a transaction or bundle during block production.",
    chainContext:
      "During high-congestion memecoin launches or DEX arbitrage, traders attach Jito tips (measured in lamports/SOL) so validators running Jito-Solana include their bundle atomically.",
    example: "Had to bump the jito tip to 0.01 SOL just to get the fill on launch.",
    etymology: "Named after Jito Labs, builders of the Jito-Solana validator client and block engine.",
    related: ["priority-fee", "mev", "tx-landed", "validator"],
  },
  {
    slug: "priority-fee",
    term: "priority fee",
    aliases: ["prio fee", "compute unit price", "cu price"],
    phonetic: "/praɪˈɒr.ɪ.ti fiː/",
    partOfSpeech: "noun",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "An extra fee added on top of Solana's base transaction fee, priced per compute unit, to improve transaction scheduling during congestion.",
    chainContext:
      "Unlike Ethereum's global gas market, Solana localizes fee pressure around hot writable accounts (like a trending token pool). Priority fees bid specifically for that compute queue.",
    example: "Base fee is basically zero, but set a priority fee or your swap will expire.",
    etymology: "Paid through Solana's Compute Budget program, which lets a transaction set a price per compute unit.",
    related: ["jito-tip", "cooked-rpc", "tx-landed", "slot"],
  },
  {
    slug: "rpc",
    term: "RPC",
    aliases: ["rpc node", "rpc endpoint"],
    phonetic: "/ˌɑːr.piːˈsiː/",
    partOfSpeech: "acronym",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Remote Procedure Call endpoint — the server gateway wallets, bots, and dApps use to read chain state and broadcast Solana transactions.",
    chainContext:
      "Public RPCs are rate-limited and frequently drop requests during volatility. Serious traders and builders use dedicated RPC providers with low-latency send paths.",
    example: "Public RPC is lagging two slots behind; switch to a private endpoint.",
    etymology: "Standard distributed-systems term adopted across blockchains via JSON-RPC APIs.",
    related: ["cooked-rpc", "tx-landed", "slot", "validator"],
  },
  {
    slug: "slot",
    term: "slot",
    aliases: ["slots"],
    phonetic: "/slɒt/",
    partOfSpeech: "noun",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition: "A brief time window during which one designated leader validator may produce a block. Solana slots now average a little over 200 milliseconds.",
    chainContext: "Slots were long quoted as ~400 ms; staged reductions through October 2026 roughly halved that. Not every slot yields a block (skipped slots happen), and a transaction's blockhash expires after about 150 blocks — around 30 seconds at today's pace.",
    example: "My swap landed in the very next slot after the bonding curve migrated.",
    etymology: "Derived from Solana's Proof of History time-slicing schedule.",
    related: ["epoch", "validator", "tx-landed", "priority-fee"],
  },
  {
    slug: "epoch",
    term: "epoch",
    aliases: ["epochs"],
    phonetic: "/ˈiː.pɒk/",
    partOfSpeech: "noun",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition: "A Solana network cycle of 432,000 slots, at the end of which staking rewards are paid and stake changes take effect. At current slot times that is a little over one day.",
    chainContext: "Older guides say 2–3 days, which was true when slots took ~400 ms. Staking or unstaking native SOL still only completes at an epoch boundary; liquid staking tokens (LSTs) avoid the wait by staying tradable.",
    example: "Unstaking native SOL takes until the epoch flips, so I swapped through an LST.",
    etymology: "Borrowed from consensus-protocol terminology meaning a fixed committee or reward period.",
    related: ["slot", "validator", "lst"],
  },
  {
    slug: "blinks",
    term: "blinks",
    aliases: ["blink", "solana actions"],
    phonetic: "/blɪŋks/",
    partOfSpeech: "noun",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Blockchain links — unfurlable URLs powered by Solana Actions that turn a plain link into an interactive on-chain transaction card inside compatible feeds and wallets.",
    chainContext:
      "Users can swap, tip, mint, or vote directly from a feed post without navigating to a separate web app, though users must still verify the signing domain.",
    example: "They dropped a blink on the timeline so you could claim straight from the post.",
    etymology: "Portmanteau of 'blockchain links', introduced in the Solana ecosystem in 2024.",
    related: ["spl", "drainer"],
  },
  {
    slug: "lst",
    term: "LST",
    aliases: ["liquid staking token", "lsts"],
    phonetic: "/ˌɛl.ɛsˈtiː/",
    partOfSpeech: "acronym",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Liquid Staking Token — a transferable SPL token representing staked SOL plus accrued validator rewards.",
    chainContext:
      "LSTs let holders earn staking yield while deploying the token as collateral or liquidity in DeFi, without waiting for an epoch cooldown to exit.",
    example: "Holding an LST instead of idle SOL so it earns while sitting in DeFi.",
    etymology: "Generic Proof-of-Stake term; on Solana, LSTs are issued by stake pools that spread deposits across many validators.",
    related: ["epoch", "validator", "yield", "spl"],
  },
  {
    slug: "cnft",
    term: "cNFT",
    aliases: ["compressed nft", "cnfts"],
    phonetic: "/ˌsiː.ɛn.ɛfˈtiː/",
    partOfSpeech: "acronym",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Compressed NFT — a digital collectible stored using concurrent Merkle trees so only the root hash lives on-chain while full metadata stays indexed off-chain.",
    chainContext:
      "State compression slashes minting costs by orders of magnitude, enabling massive airdrops, loyalty passes, and event tickets on Solana.",
    example: "They airdropped a million cNFTs for less than the cost of a single legacy collection.",
    etymology: "Coined with Solana's state compression primitives (Bubblegum / SPL Account Compression).",
    related: ["rent", "airdrop", "spl"],
  },
  {
    slug: "validator",
    term: "validator",
    aliases: ["validators", "slot leader"],
    phonetic: "/ˈvæl.ɪ.deɪ.tər/",
    partOfSpeech: "noun",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition: "A node that verifies transactions, votes on blocks, and takes scheduled turns as leader to produce blocks.",
    chainContext: "On Solana, validators earn inflation rewards on delegated stake plus transaction fees and optional MEV tips. Since the Alpenglow upgrade in October 2026 each also pays a fixed admission fee every epoch instead of paying for on-chain vote transactions.",
    example: "Check the validator's commission and uptime before delegating your stake.",
    etymology: "Standard Proof-of-Stake network participant role.",
    related: ["epoch", "slot", "lst", "jito-tip"],
  },
  {
    slug: "rent",
    term: "rent",
    aliases: ["rent exempt", "account rent", "reclaim rent"],
    phonetic: "/rɛnt/",
    partOfSpeech: "noun",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "The refundable SOL deposit locked in a Solana account to keep its data stored on-chain (commonly called rent-exemption).",
    chainContext: "Each new token you hold needs its own token account, and each account locks a deposit. That deposit was ~0.002 SOL for years; network rent cuts in late 2026 brought it to about 0.00075 SOL (checked December 2026). Closing an empty account returns whatever it holds.",
    example: "Burned my dusty meme bags and closed the empty ATAs to reclaim rent.",
    etymology: "Solana runtime terminology for state-storage economics.",
    related: ["ata", "spl"],
  },
  {
    slug: "tx-landed",
    term: "tx landed",
    aliases: ["dropped tx", "transaction landed"],
    phonetic: "/tiː.ɛks ˈlæn.dɪd/",
    partOfSpeech: "phrase",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Confirmation that a submitted Solana transaction was accepted by a leader, executed, and included inside a confirmed block.",
    chainContext:
      "Because Solana has no global mempool like Ethereum, transactions either reach the leader and land, or expire silently as dropped transactions.",
    example: "Two failed attempts, then the third tx landed right before the wick.",
    etymology: "Slang shortening of 'transaction' paired with landing inside a block/slot.",
    related: ["slot", "priority-fee", "jito-tip", "cooked-rpc"],
  },
  {
    slug: "cooked-rpc",
    term: "cooked RPC",
    aliases: ["rpc cooked", "rpc dead"],
    phonetic: "/kʊkt ˌɑːr.piːˈsiː/",
    partOfSpeech: "phrase",
    category: "Solana Native",
    chain: "Solana",
    signal: "caution",
    definition:
      "An overloaded, rate-limited, or desynced RPC node that cannot fetch fresh balances or land transactions reliably.",
    chainContext:
      "Often happens on shared free endpoints during massive token launches or airdrop claims.",
    example: "Wallet won't even simulate the swap — public endpoint is a cooked RPC.",
    etymology: "Combines 'cooked' (broken/exhausted) with RPC infrastructure.",
    related: ["rpc", "tx-landed", "cooked"],
  },
  {
    slug: "spl",
    term: "SPL",
    aliases: ["spl token", "token-2022"],
    phonetic: "/ˌɛs.piːˈɛl/",
    partOfSpeech: "acronym",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Solana Program Library — the official collection of on-chain program standards, most famously the SPL Token standard (analogous to ERC-20 on Ethereum).",
    chainContext:
      "Solana also offers Token-2022 (Token Extensions), adding native features like transfer fees, non-transferability, and confidential transfers.",
    example: "Make sure you verify the mint is a standard SPL token before swapping.",
    etymology: "Abbreviation of Solana Program Library.",
    related: ["ata", "rent", "mint-authority", "freeze-authority"],
  },
  {
    slug: "ata",
    term: "ATA",
    aliases: ["associated token account"],
    phonetic: "/ˌeɪ.tiːˈeɪ/",
    partOfSpeech: "acronym",
    category: "Solana Native",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Associated Token Account — the deterministic sub-account derived from your wallet address and a specific SPL token mint that actually holds your token balance.",
    chainContext: "Receiving a token for the first time creates an ATA, funded by a small refundable SOL rent deposit. Selling the whole balance leaves the empty account open; closing it is what returns the deposit.",
    example: "That extra 0.002 SOL fee on your first buy is just initializing the ATA.",
    etymology: "Solana Program Library naming convention for deterministic token accounts.",
    related: ["spl", "rent"],
  },

  // ── Memecoins ──────────────────────────────────────────────────────────
  {
    slug: "jeet",
    term: "jeet",
    aliases: ["jeets", "jeeted", "jeeting"],
    phonetic: "/dʒiːt/",
    partOfSpeech: "noun",
    category: "Memecoins",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "A short-term trader who panic-sells or takes tiny profits immediately at the slightest dip or early green candle.",
    chainContext: "You will see it constantly in launchpad chats for early bonding-curve sellers. Because of its overlap with an ethnic slur, many people avoid it: 'paper hands' says the same thing without the baggage.",
    example: "Early jeets dumped for a 1.2x right before it ripped to 10M.",
    etymology: "Disputed. It spread from 4chan's /biz/ board in the early 2020s; some traders back-form it as 'Just Early Exit Trader', but many link it to 'pajeet', an ethnic slur aimed at Indians.",
    related: ["paper-hands", "diamond-hands", "bonding-curve", "runner"],
  },
  {
    slug: "bonding-curve",
    term: "bonding curve",
    aliases: ["curve", "pump curve"],
    phonetic: "/ˈbɒn.dɪŋ kɜːrv/",
    partOfSpeech: "noun",
    category: "Memecoins",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "An automated pricing formula where a newly launched token's price rises along a mathematical curve as supply is bought and falls as it is sold.",
    chainContext:
      "On Solana memecoin launchpads, tokens trade on a bonding curve until reaching a market-cap/SOL threshold, then automatically graduate (migrate) into a DEX liquidity pool.",
    example: "It's at 88% on the bonding curve — one more decent buy and it migrates.",
    etymology: "Concept popularized by Simon de la Rouvière in 2017 and mainstreamed by fair-launch token pads.",
    related: ["migrated", "lp", "burn-lp", "sniper"],
  },
  {
    slug: "trenches",
    term: "trenches",
    aliases: ["in the trenches", "sol trenches"],
    phonetic: "/ˈtrɛn.tʃɪz/",
    partOfSpeech: "noun",
    category: "Memecoins",
    chain: "Solana",
    signal: "neutral",
    definition:
      "The hyper-competitive, high-volatility environment of brand-new micro-cap memecoins launching every minute on Solana.",
    chainContext:
      "Used both proudly and ironically to describe traders watching live token feeds, DEX screeners, and Telegram scanners for hours.",
    example: "Rough night in the trenches — every launch turned into pure PvP.",
    etymology: "Metaphor comparing chaotic micro-cap trading to trench warfare.",
    related: ["pvp", "bundled", "runner", "cooked"],
  },
  {
    slug: "cabal",
    term: "cabal",
    aliases: ["cabal coin"],
    phonetic: "/kəˈbɑːl/",
    partOfSpeech: "noun",
    category: "Memecoins",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "A tightly coordinated group of insiders, KOLs, or whale wallets accumulating supply early and promoting a token together.",
    chainContext:
      "Cabal tokens often show suspiciously smooth upward charts backed by clustered funding wallets, then distribute heavily onto retail liquidity later.",
    example: "Half the top holders were funded from the same wallet — textbook cabal play.",
    etymology: "Borrowed from political/historical usage describing a secretive clique.",
    related: ["bundled", "kol", "exit-liquidity", "rug-pull"],
  },
  {
    slug: "dev-sold",
    term: "dev sold",
    aliases: ["dev dumped", "dev out"],
    phonetic: "/dɛv soʊld/",
    partOfSpeech: "phrase",
    category: "Memecoins",
    chain: "Solana",
    signal: "caution",
    definition:
      "Alert indicating the token deployer's wallet has sold some or all of its token allocation.",
    chainContext:
      "Depending on context, 'dev sold' can trigger an instant panic dump — or set up a Community Takeover (CTO) if the narrative stays strong.",
    example: "Chart nuked 60% the second the tracker flashed dev sold.",
    etymology: "Shorthand alert popularized by Solana DEX scanners and Telegram call bots.",
    related: ["cto", "rug-pull", "jeet"],
  },
  {
    slug: "cto",
    term: "CTO",
    aliases: ["community takeover"],
    phonetic: "/ˌsiː.tiːˈoʊ/",
    partOfSpeech: "acronym",
    category: "Memecoins",
    chain: "Solana",
    signal: "neutral",
    definition:
      "Community Takeover — when holders organize new socials, art, marketing, and leadership after the original token deployer exits or abandons the project.",
    chainContext:
      "CTOs frequently happen on Solana launchpad coins after the dev sells a small bag early and the ticker remains funny or culturally sticky.",
    example: "Dev sold at 18k, whales picked up the floor, and now the CTO is running it.",
    etymology: "Acronym distinct from corporate 'Chief Technology Officer' inside CT trading.",
    related: ["dev-sold", "runner", "bonding-curve"],
  },
  {
    slug: "kol",
    term: "KOL",
    aliases: ["kols", "key opinion leader"],
    phonetic: "/ˌkeɪ.oʊˈɛl/",
    partOfSpeech: "acronym",
    category: "Memecoins",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "Key Opinion Leader — an influential crypto account, trader, or Telegram channel owner whose mentions can move low-liquidity token prices.",
    chainContext:
      "Watch wallet trackers and disclosure carefully: some KOLs buy ahead of posting or hold paid allocations.",
    example: "Three KOLs tweeted the CA within two minutes; expect volatility.",
    etymology: "Adopted from marketing/influencer industry terminology.",
    related: ["cabal", "exit-liquidity", "ca", "fud"],
  },
  {
    slug: "runner",
    term: "runner",
    aliases: ["runners"],
    phonetic: "/ˈrʌn.ər/",
    partOfSpeech: "noun",
    category: "Memecoins",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "A token that breaks out sharply with sustained volume, viral attention, and repeated new highs instead of immediately stalling out.",
    chainContext:
      "In a sea of thousands of daily launches, traders often hunt for the single 'runner of the day'.",
    example: "Out of fifty launches today, only one turned into a real runner.",
    etymology: "Derived from momentum trading slang for a stock or asset 'running' upward.",
    related: ["migrated", "send-it", "trenches"],
  },
  {
    slug: "migrated",
    term: "migrated",
    aliases: ["graduated", "migration"],
    phonetic: "/ˈmaɪ.ɡreɪ.tɪd/",
    partOfSpeech: "verb",
    category: "Memecoins",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Completed a launchpad bonding curve and moved automatically into a permanent decentralized exchange liquidity pool (often with LP burned/locked).",
    chainContext:
      "Migration marks a major volatility inflection point as snipers, bonding-curve buyers, and new DEX-only traders clash.",
    example: "Volume doubled the second it migrated off the curve.",
    etymology: "Refers to liquidity migrating from a launchpad contract to an AMM DEX.",
    related: ["bonding-curve", "lp", "burn-lp", "runner"],
  },
  {
    slug: "pvp",
    term: "PvP",
    aliases: ["player vs player"],
    phonetic: "/ˌpiː.viːˈpiː/",
    partOfSpeech: "acronym",
    category: "Memecoins",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "Player versus Player — a zero-sum trading environment where participants are mostly trying to dump on each other because fresh outside liquidity is scarce.",
    chainContext:
      "Common when ten copycat tickers launch around the same breaking meme within five minutes, splitting liquidity.",
    example: "Too many vampire forks of the same cat meme — total PvP market today.",
    etymology: "Borrowed from multiplayer gaming terminology.",
    related: ["trenches", "exit-liquidity", "vampire-attack"],
  },
  {
    slug: "bundled",
    term: "bundled",
    aliases: ["bundle", "bundled supply"],
    phonetic: "/ˈbʌn.dəld/",
    partOfSpeech: "adjective",
    category: "Memecoins",
    chain: "Solana",
    signal: "caution",
    definition:
      "Describes a token launch where the creator coordinates multiple fresh wallets inside the same launch block/bundle to secretly control a large share of supply.",
    chainContext:
      "On Solana, Jito bundles allow atomic launch-plus-buy execution. Scanners flag high 'bundle %' as a major distribution risk.",
    example: "Skip it — 42% of supply was bundled in slot zero.",
    etymology: "Derived from atomic validator bundles on Solana.",
    related: ["jito-tip", "cabal", "sniper", "rug-pull"],
  },
  {
    slug: "sniper",
    term: "sniper",
    aliases: ["snipers", "snipe"],
    phonetic: "/ˈsnaɪ.pər/",
    partOfSpeech: "noun",
    category: "Memecoins",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "An automated bot (or ultra-fast trader) programmed to buy a token in the very first slot it launches or adds liquidity.",
    chainContext:
      "Snipers capture extreme early discounts and often offload portions on retail once momentum picks up.",
    example: "Snipers grabbed the bottom curve and kept dumping every bounce.",
    etymology: "Borrowed from online auction and gaming 'sniping' slang.",
    related: ["bundled", "slot", "jito-tip", "mev"],
  },
  {
    slug: "ca",
    term: "CA",
    aliases: ["contract address", "mint address"],
    phonetic: "/ˌsiːˈeɪ/",
    partOfSpeech: "acronym",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "core",
    definition:
      "Contract Address — on Solana, the unique base58 token mint address used to verify you are trading the real token and not a spoofed ticker.",
    chainContext:
      "Tickers are not unique on Solana; dozens of fake tokens can share the same name and image. Always verify the exact CA before swapping.",
    example: "Drop the CA, don't just search by ticker name or you'll buy a clone.",
    etymology: "Carried over from EVM ecosystems where tokens are deployed as smart contracts.",
    related: ["spl", "honeypot", "rug-pull"],
  },
  {
    slug: "pfp",
    term: "PFP",
    aliases: ["profile picture", "pfps"],
    phonetic: "/ˌpiː.ɛfˈpiː/",
    partOfSpeech: "acronym",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Profile Picture — an NFT or meme image adopted as a user's online identity across X, Discord, and Telegram.",
    chainContext:
      "NFT collections and viral memecoins frequently build cultural cohesion through matching PFPs.",
    example: "Changed his PFP to the cult frog so you know he's not selling.",
    etymology: "General internet acronym adopted heavily during the 2021 NFT cycle.",
    related: ["cnft"],
  },

  // ── DeFi ───────────────────────────────────────────────────────────────
  {
    slug: "lp",
    term: "LP",
    aliases: ["liquidity pool", "liquidity provider"],
    phonetic: "/ˌɛlˈpiː/",
    partOfSpeech: "acronym",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "core",
    definition:
      "Liquidity Pool (or Liquidity Provider) — a pair of tokens locked in an AMM smart contract so traders can swap seamlessly without a centralized order book.",
    chainContext:
      "On Solana DEXs, LP depth dictates how much price impact your trade causes. Thin LP means small sells can wipe out huge market caps on paper.",
    example: "Market cap says 500k, but the LP only has $18k in SOL — be careful.",
    etymology: "Core acronym of Automated Market Maker (AMM) decentralized finance.",
    related: ["slippage", "impermanent-loss", "burn-lp", "tvl"],
  },
  {
    slug: "slippage",
    term: "slippage",
    aliases: ["slip"],
    phonetic: "/ˈslɪp.ɪdʒ/",
    partOfSpeech: "noun",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "The difference between a trade's expected quoted price and the actual price at execution, caused by volatility or thin liquidity.",
    chainContext:
      "Setting slippage tolerance too high (e.g., 20%+) makes swaps vulnerable to sandwich attacks where MEV bots worsen your fill intentionally.",
    example: "Transaction kept failing at 1% slippage during the spike, bumped to 3% carefully.",
    etymology: "Traditional finance execution term adopted directly by DEX interfaces.",
    related: ["mev", "sandwich", "lp"],
  },
  {
    slug: "mev",
    term: "MEV",
    aliases: ["maximal extractable value", "miner extractable value"],
    phonetic: "/ˌɛm.iːˈviː/",
    partOfSpeech: "acronym",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "core",
    definition:
      "Maximal Extractable Value — profit earned by reordering, inserting, or censoring transactions inside a block.",
    chainContext:
      "Includes benign arbitrage and liquidations as well as harmful sandwich attacks. On Solana, MEV flows primarily through Jito block-engine auctions.",
    example: "Bots fought an MEV war to arb the two-cent price gap across DEX pools.",
    etymology: "Originated as 'Miner Extractable Value' in 2019 research, broadened after Proof of Stake.",
    related: ["sandwich", "jito-tip", "slippage", "validator"],
  },
  {
    slug: "sandwich",
    term: "sandwich",
    aliases: ["sandwich attack", "sandwiched"],
    phonetic: "/ˈsænd.wɪtʃ/",
    partOfSpeech: "noun",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "A predatory MEV attack where a bot front-runs your buy to push the price up and immediately back-runs it to sell, pocketing your slippage.",
    chainContext:
      "Users lower sandwich risk by setting tight slippage, avoiding public mempool exposure, and routing via MEV-protected swap paths.",
    example: "Left auto-slippage on 15% and got sandwiched for $400 instantly.",
    etymology: "Visual metaphor: the victim's transaction is pressed between two bot transactions.",
    related: ["mev", "slippage", "jito-tip"],
  },
  {
    slug: "impermanent-loss",
    term: "impermanent loss",
    aliases: ["il"],
    phonetic: "/ɪmˈpɜːr.mə.nənt lɒs/",
    partOfSpeech: "phrase",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "The value gap between supplying a token pair to an LP versus simply holding both tokens separately after their relative prices diverge.",
    chainContext:
      "Concentrated liquidity pools (CLMMs) amplify fee APRs on Solana but also accelerate impermanent loss if the price leaves your chosen range.",
    example: "Earned 40% fee APR but still lost value to impermanent loss when SOL doubled.",
    etymology: "Coined in early AMM documentation; called 'impermanent' because it reverts if prices return to entry ratio.",
    related: ["lp", "yield", "tvl"],
  },
  {
    slug: "vampire-attack",
    term: "vampire attack",
    aliases: ["vamp", "vamped"],
    phonetic: "/ˈvæm.paɪər əˈtæk/",
    partOfSpeech: "phrase",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "A strategy where a new protocol or token mimics a rival's mechanics and offers extra incentives or hype to drain its users and liquidity.",
    chainContext:
      "Used both for competing DEX/lending protocols offering points programs and copycat memecoins trying to steal attention from an original ticker.",
    example: "They launched a clone ticker with paid promos to vamp the original's volume.",
    etymology: "Popularized during the 2020 SushiSwap vs. Uniswap liquidity migration battle.",
    related: ["pvp", "tvl", "airdrop"],
  },
  {
    slug: "tvl",
    term: "TVL",
    aliases: ["total value locked"],
    phonetic: "/ˌtiː.viːˈɛl/",
    partOfSpeech: "acronym",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "core",
    definition:
      "Total Value Locked — the aggregate USD value of assets currently deposited inside a DeFi protocol's smart contracts.",
    chainContext:
      "Useful for gauging liquidity depth, though TVL can be inflated by temporary points farming or token price appreciation.",
    example: "TVL spiked after the points campaign launched, let's see if it sticks.",
    etymology: "Core metric popularized by DeFi analytics dashboards during DeFi Summer 2020.",
    related: ["lp", "yield", "farm", "fdv"],
  },
  {
    slug: "fdv",
    term: "FDV",
    aliases: ["fully diluted valuation"],
    phonetic: "/ˌɛf.diːˈviː/",
    partOfSpeech: "acronym",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "core",
    definition:
      "Fully Diluted Valuation — a token's current price multiplied by its entire maximum/total supply, including locked or unvested tokens.",
    chainContext:
      "Low-float, high-FDV launches carry heavy future unlock pressure compared to fully circulating memecoins where MC equals FDV.",
    example: "Only 12% circulates, so check the FDV before calling it cheap.",
    etymology: "Equity-valuation analogy adapted to tokenomics.",
    related: ["mc", "tvl", "airdrop"],
  },
  {
    slug: "mc",
    term: "MC",
    aliases: ["market cap", "mcap"],
    phonetic: "/ˌɛmˈsiː/",
    partOfSpeech: "acronym",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Market Capitalization — a token's current price multiplied by its circulating supply.",
    chainContext:
      "For fully unlocked SPL memecoins, MC and FDV are identical. Remember that high MC on thin LP does not mean holders can cash out at that valuation.",
    example: "Flipped 10M mcap on pure community memes.",
    etymology: "Standard finance abbreviation.",
    related: ["fdv", "lp", "runner"],
  },
  {
    slug: "airdrop",
    term: "airdrop",
    aliases: ["airdrops", "airdropped"],
    phonetic: "/ˈɛər.drɒp/",
    partOfSpeech: "noun",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Free distribution of tokens or NFTs to wallets that met eligibility criteria such as early usage, staking, or community participation.",
    chainContext:
      "Major Solana protocols use retrospective airdrops to decentralize governance — which also creates intense spam links impersonating claim sites.",
    example: "Never click random X replies promising a bonus airdrop claim.",
    etymology: "Metaphor of supplies parachuted directly into user wallets.",
    related: ["sybil", "farm", "drainer", "cnft"],
  },
  {
    slug: "sybil",
    term: "sybil",
    aliases: ["sybil attack", "sybil filter"],
    phonetic: "/ˈsɪb.ɪl/",
    partOfSpeech: "noun",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "One operator controlling many seemingly independent wallets to game airdrops, votes, or rewards.",
    chainContext:
      "Protocols run graph-clustering 'sybil filters' to disqualify wallets funded from a single source executing identical scripted actions.",
    example: "Got flagged by the sybil filter for splitting SOL across forty wallets.",
    etymology: "From John R. Douceur's 2002 paper 'The Sybil Attack', named after the 1973 book *Sybil* about a woman described as having multiple personalities.",
    related: ["airdrop", "farm", "bundled"],
  },
  {
    slug: "farm",
    term: "farm",
    aliases: ["farming", "yield farm", "points farm"],
    phonetic: "/fɑːrm/",
    partOfSpeech: "verb",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Actively depositing capital or repeating protocol actions to earn token yields, rewards, or prospective airdrop points.",
    chainContext:
      "Often includes lending loops, LPing, or trading perpetuals to accumulate points ahead of a Token Generation Event (TGE).",
    example: "Farming points on two Solana perps DEXs while staying delta-neutral.",
    etymology: "Originating in DeFi Summer 2020 ('yield farming').",
    related: ["yield", "airdrop", "sybil", "tvl"],
  },
  {
    slug: "yield",
    term: "yield",
    aliases: ["apr", "apy"],
    phonetic: "/jiːld/",
    partOfSpeech: "noun",
    category: "DeFi",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "The return earned on deposited crypto assets over time, generated from validator rewards, swap fees, borrow interest, or token emissions.",
    chainContext:
      "Always distinguish real yield (protocol fees or staking inflation) from unsustainable emission yield paid in an inflationary token.",
    example: "If you can't explain where the yield comes from, you are the yield.",
    etymology: "Standard fixed-income terminology adopted by DeFi.",
    related: ["lst", "farm", "impermanent-loss", "tvl"],
  },

  // ── CT Culture ─────────────────────────────────────────────────────────
  {
    slug: "gm",
    term: "gm",
    aliases: ["good morning"],
    phonetic: "/ˌdʒiːˈɛm/",
    partOfSpeech: "interjection",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition: "'Good morning' — a friendly greeting used at any hour to signal presence and camaraderie across Crypto Twitter.",
    chainContext:
      "Because crypto trades 24/7 globally, it's always 'gm' in someone's timezone — often replied to in mass threads.",
    example: "gm to everyone surviving the charts on four hours of sleep.",
    etymology: "Rooted in early Discord and CT communities around 2021.",
    related: ["wagmi", "fren", "ser"],
  },
  {
    slug: "wagmi",
    term: "WAGMI",
    aliases: ["gmi"],
    phonetic: "/ˈwæɡ.mi/",
    partOfSpeech: "acronym",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "We're All Gonna Make It — rallying expression of collective optimism during bull runs or recovery bounces.",
    chainContext:
      "Used genuinely in builder communities and sarcastically after absurdly improbable wins.",
    example: "Shipped the app, survived the bear market — wagmi.",
    etymology: "Adapted from fitness-forum slang into crypto culture.",
    related: ["ngmi", "gm", "up-only"],
  },
  {
    slug: "ngmi",
    term: "NGMI",
    aliases: ["not gonna make it"],
    phonetic: "/ˌɛn.dʒiː.ɛmˈaɪ/",
    partOfSpeech: "acronym",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Not Gonna Make It — playful or blunt verdict on a bad trade, terrible security habit, or missing an obvious trend.",
    chainContext:
      "Often aimed at anyone storing their seed phrase in screenshots or panic-selling right before a reversal.",
    example: "Clicking random DM claim links in 2026? ngmi.",
    etymology: "Counterpart acronym to WAGMI.",
    related: ["wagmi", "rekt", "seed-phrase"],
  },
  {
    slug: "ser",
    term: "ser",
    aliases: ["sir"],
    phonetic: "/sɜːr/",
    partOfSpeech: "noun",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Humorous, deliberately polite misspelling of 'sir' used on Crypto Twitter when asking questions or delivering dry sarcasm.",
    chainContext:
      "Commonly paired with 'wen' or 'please' in community channels and X replies.",
    example: "ser, why is the liquidity pool empty?",
    etymology: "Intentional typo immortalized by early CT meme replies.",
    related: ["wen", "fren", "anon"],
  },
  {
    slug: "fren",
    term: "fren",
    aliases: ["frens"],
    phonetic: "/frɛn/",
    partOfSpeech: "noun",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Affectionate, meme-ified spelling of 'friend' used among members of the same online community.",
    chainContext:
      "Appears frequently in NFT/memecoin Discord greetings and collaborative X threads.",
    example: "Stay hydrated, frens — the charts aren't going anywhere.",
    etymology: "Internet/meme spelling adopted widely by crypto communities.",
    related: ["gm", "ser", "wagmi"],
  },
  {
    slug: "anon",
    term: "anon",
    aliases: ["anons"],
    phonetic: "/ˈæn.ɒn/",
    partOfSpeech: "noun",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "An anonymous or pseudonymous participant operating without linking a legal real-world identity.",
    chainContext:
      "Pseudonymous builders and traders are normal on Solana; reputation is earned through shipping history and on-chain track records rather than names.",
    example: "Don't trust the avatar blindly, anon — verify the wallet history.",
    etymology: "Shortening of 'anonymous', inherited from early internet forums and cypherpunk culture.",
    related: ["dyor", "fren", "larp"],
  },
  {
    slug: "alpha",
    term: "alpha",
    aliases: ["alpha leak"],
    phonetic: "/ˈæl.fə/",
    partOfSpeech: "noun",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Valuable, early, or non-obvious information that gives a trader or builder an edge before the broader market catches on.",
    chainContext:
      "Real alpha usually hides in GitHub commits, governance proposals, and on-chain flows — rarely in loud hype threads.",
    example: "Skipping the noise and reading the protocol docs is still the best alpha.",
    etymology: "From finance, where 'alpha' measures excess return relative to a benchmark.",
    related: ["dyor", "fud", "larp"],
  },
  {
    slug: "cope",
    term: "cope",
    aliases: ["copium"],
    phonetic: "/koʊp/",
    partOfSpeech: "verb",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Making comforting excuses to rationalize a missed trade, underwater position, or bad call.",
    chainContext:
      "Often paired with 'seethe' or the portmanteau 'copium' when holders insist a −85% dip is just 'healthy consolidation'.",
    example: "Calling a −90% chart a 'long-term tech play' is maximum cope.",
    etymology: "Meme slang derived from 'coping mechanism'.",
    related: ["seethe", "bagholder", "down-bad"],
  },
  {
    slug: "seethe",
    term: "seethe",
    aliases: ["seething"],
    phonetic: "/siːð/",
    partOfSpeech: "verb",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Boiling with frustrated envy, usually after fading a token that goes on to skyrocket or getting out-traded.",
    chainContext:
      "Classic CT phrase for someone loudly arguing against a coin they secretly wish they had bought.",
    example: "He faded at 200k and now he's seething in the quote-tweets at 20M.",
    etymology: "Standard English verb repurposed into deadpan meme vocabulary.",
    related: ["cope", "fade", "down-bad"],
  },
  {
    slug: "larp",
    term: "LARP",
    aliases: ["larping", "larper"],
    phonetic: "/lɑːrp/",
    partOfSpeech: "noun",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "Live Action Role Play — pretending to have real tech, partnerships, revenue, or wealth that doesn't exist.",
    chainContext:
      "Used to call out flashy AI/DeFi websites with zero working contracts, fake GitHub activity, or rented lifestyle photos.",
    example: "Nice roadmap PDF, zero on-chain commits — total LARP.",
    etymology: "Gaming acronym repurposed by CT skeptics to expose vaporware.",
    related: ["dyor", "rug-pull", "fud"],
  },
  {
    slug: "psyop",
    term: "psyop",
    aliases: ["psyops"],
    phonetic: "/ˈsaɪ.ɒp/",
    partOfSpeech: "noun",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Half-joking label for suspiciously well-timed narratives, viral memes, or coordinated CT outrage designed to steer market sentiment.",
    chainContext:
      "Whenever an absurd topic dominates the timeline right during a sideways market, someone inevitably calls it a psyop.",
    example: "This entire timeline debate feels like a psyop to distract us from the bid.",
    etymology: "Short for 'psychological operation', flattened into everyday internet irony.",
    related: ["fud", "cabal", "kol"],
  },
  {
    slug: "touch-grass",
    term: "touch grass",
    aliases: ["go touch grass"],
    phonetic: "/tʌtʃ ɡrɑːs/",
    partOfSpeech: "phrase",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Friendly (or teasing) advice to step away from screens, charts, and Twitter for a bit and return to the physical world.",
    chainContext:
      "Solana runs 24/7 with zero closing bell, making 'touch grass' essential risk management.",
    example: "You've watched 1-minute candles for nine hours straight — go touch grass.",
    etymology: "Widely adopted internet idiom.",
    related: ["down-bad", "chop", "trenches"],
  },
  {
    slug: "down-bad",
    term: "down bad",
    aliases: ["underwater"],
    phonetic: "/daʊn bæd/",
    partOfSpeech: "phrase",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Facing steep unrealized portfolio losses or a painful losing streak across multiple trades.",
    chainContext:
      "Often expressed self-deprecatingly alongside screenshots of tiny remaining SOL balances.",
    example: "Bought three tops in a row — officially down bad this week.",
    etymology: "General internet slang embraced by high-leverage crypto traders.",
    related: ["rekt", "bagholder", "cooked"],
  },
  {
    slug: "up-only",
    term: "up only",
    aliases: ["number go up"],
    phonetic: "/ʌp ˈoʊn.li/",
    partOfSpeech: "phrase",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Tongue-in-cheek bullish mantra describing a relentless upward chart — or ironically mocking sudden volatility.",
    chainContext:
      "Used during strong ecosystem expansions when dips get bought within minutes.",
    example: "Clean breakout, zero resistance, vibes are strictly up only.",
    etymology: "Popularized by CT traders and podcasts during the 2020–2021 cycle.",
    related: ["send-it", "wagmi", "goblin-town"],
  },
  {
    slug: "wen",
    term: "wen",
    aliases: ["wen token", "wen launch"],
    phonetic: "/wɛn/",
    partOfSpeech: "interjection",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Playful misspelling of 'when', persistently asked in project chats about token launches, airdrops, or major features.",
    chainContext:
      "So ubiquitous that teams jokingly add 'wen?' straight to their FAQ pages.",
    example: "Great roadmap ser, wen snapshot?",
    etymology: "Early crypto meme spelling paired with 'ser'.",
    related: ["ser", "airdrop", "gm"],
  },
  {
    slug: "dyor",
    term: "DYOR",
    aliases: ["do your own research"],
    phonetic: "/ˌdiː.waɪ.oʊˈɑːr/",
    partOfSpeech: "acronym",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "core",
    definition:
      "Do Your Own Research — reminder to verify tokenomics, authorities, liquidity, and code independently before risking capital.",
    chainContext:
      "On Solana, basic DYOR means inspecting mint/freeze authority, top-holder concentration, bundle share, and real on-chain volume.",
    example: "Interesting chart, not pitching anything — always DYOR.",
    etymology: "Long-standing internet investing disclaimer.",
    related: ["nfa", "ca", "mint-authority", "freeze-authority"],
  },
  {
    slug: "nfa",
    term: "NFA",
    aliases: ["not financial advice"],
    phonetic: "/ˌɛn.ɛfˈeɪ/",
    partOfSpeech: "acronym",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Not Financial Advice — disclaimer appended to market commentary clarifying the speaker is sharing personal opinions rather than regulated advice.",
    chainContext:
      "Frequently paired with DYOR at the end of CT threads and Telegram notes.",
    example: "Looks constructive above support, IMO. NFA / DYOR.",
    etymology: "Standard online finance disclaimer.",
    related: ["dyor", "alpha"],
  },

  // ── Trading ────────────────────────────────────────────────────────────
  {
    slug: "ape",
    term: "ape",
    aliases: ["aped", "aping", "ape in"],
    phonetic: "/eɪp/",
    partOfSpeech: "verb",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "To buy into a token rapidly and aggressively with minimal prior research, driven by FOMO or instant conviction.",
    chainContext:
      "High-speed Solana execution makes aping dangerously easy — one click swaps can happen before reading a single holder metric.",
    example: "Saw the timeline buzzing and aped blindly before checking the mint authority.",
    etymology: "Popularized across retail stock and crypto communities in 2021.",
    related: ["fade", "bid", "rekt", "dyor"],
  },
  {
    slug: "bid",
    term: "bid",
    aliases: ["bidding", "strong bid"],
    phonetic: "/bɪd/",
    partOfSpeech: "verb",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "To buy or actively support an asset at a given price level (noun: visible buying demand soaking up sells).",
    chainContext:
      "When dips get immediately absorbed by buyers, traders say the token has a 'relentless bid'.",
    example: "Every wick under 5M catches a massive bid.",
    etymology: "Standard order-book trading vocabulary.",
    related: ["fade", "ape", "wick"],
  },
  {
    slug: "fade",
    term: "fade",
    aliases: ["faded", "fading"],
    phonetic: "/feɪd/",
    partOfSpeech: "verb",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "To intentionally ignore, pass on, or bet against a token, narrative, or trader's call.",
    chainContext:
      "Fading something that pumps 20x produces instant timeline regret; fading a blatant LARP saves your stack.",
    example: "Faded the first dip because the site looked slapped together.",
    etymology: "Derived from sports betting and prop-trading slang.",
    related: ["bid", "seethe", "larp"],
  },
  {
    slug: "exit-liquidity",
    term: "exit liquidity",
    aliases: ["exit liq"],
    phonetic: "/ˈɛɡ.zɪt lɪˈkwɪd.ɪ.ti/",
    partOfSpeech: "phrase",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "Late retail buyers whose fresh capital allows insiders, whales, or early entrants to cash out their profits.",
    chainContext:
      "In thin AMM pools, large holders literally cannot sell without sufficient incoming buyers; aggressive hype posts often recruit exit liquidity.",
    example: "If everyone is screaming 'last chance to buy' on a vertical candle, you're exit liquidity.",
    etymology: "Blunt trading truth popularized on CT during multi-cycle tops.",
    related: ["cabal", "kol", "bagholder", "pvp"],
  },
  {
    slug: "bagholder",
    term: "bagholder",
    aliases: ["holding bags", "bag"],
    phonetic: "/ˈbæɡ.hoʊl.dər/",
    partOfSpeech: "noun",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Someone still holding a heavily depreciated token long after the peak hype and liquidity vanished.",
    chainContext:
      "Many Solana wallets contain a graveyard of forgotten tokens worth less than the rent locked in their ATAs.",
    example: "Refused to take profits at 5x and turned into a reluctant bagholder.",
    etymology: "Traditional stock-market slang ('left holding the bag').",
    related: ["cope", "down-bad", "exit-liquidity", "rent"],
  },
  {
    slug: "diamond-hands",
    term: "diamond hands",
    aliases: ["diamond hand", "diamond handed"],
    phonetic: "/ˈdaɪə.mənd hændz/",
    partOfSpeech: "phrase",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Holding an asset through sharp drawdowns and volatility without panic-selling, driven by high conviction.",
    chainContext:
      "Can be hugely rewarded on genuine community winners — or punished brutally on tokens going to zero.",
    example: "Only diamond hands survived that 70% shakeout before the next leg.",
    etymology: "Visual meme contrast against 'paper hands'.",
    related: ["paper-hands", "jeet", "bagholder"],
  },
  {
    slug: "paper-hands",
    term: "paper hands",
    aliases: ["paper hand", "paperhanded"],
    phonetic: "/ˈpeɪ.pər hændz/",
    partOfSpeech: "phrase",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Selling a position prematurely at the first hint of red or modest gain due to nerves.",
    chainContext:
      "Very close in meaning to 'jeet', though 'paper hands' emphasizes emotional fear rather than quick scalping.",
    example: "Paper hands sold the retest right before the breakout candle.",
    etymology: "Popularized across retail trading boards in 2020–2021.",
    related: ["diamond-hands", "jeet", "seethe"],
  },
  {
    slug: "rekt",
    term: "rekt",
    aliases: ["wrecked"],
    phonetic: "/rɛkt/",
    partOfSpeech: "adjective",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "Suffering a severe financial loss, liquidation, or exploit.",
    chainContext:
      "Happens quickly via high leverage on perp DEXs, sudden rugs, or signing malicious wallet transactions.",
    example: "Over-leveraged into a macro wick and got completely rekt.",
    etymology: "Intentional misspelling of 'wrecked' from online gaming.",
    related: ["wick", "drainer", "down-bad", "ngmi"],
  },
  {
    slug: "wick",
    term: "wick",
    aliases: ["scam wick", "wicks"],
    phonetic: "/wɪk/",
    partOfSpeech: "noun",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "The thin vertical line above or below a candlestick body showing an extreme, brief price spike or crash that quickly snapped back.",
    chainContext:
      "Thin liquidity pools and cascading perp liquidations frequently produce dramatic 'scam wicks' that stop-hunt traders.",
    example: "Nasty downward wick cleared all the late longs before closing flat.",
    etymology: "Standard Japanese candlestick charting terminology.",
    related: ["rekt", "chop", "bid", "slippage"],
  },
  {
    slug: "chop",
    term: "chop",
    aliases: ["choppy", "crab market"],
    phonetic: "/tʃɒp/",
    partOfSpeech: "noun",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Sideways, directionless price action full of false breakouts that repeatedly stops out impatient traders.",
    chainContext:
      "Traders often call this 'getting chopped up' when they repeatedly flip bias inside a tight range.",
    example: "Sitting on hands until price escapes this ugly chop.",
    etymology: "Legacy futures and equities slang.",
    related: ["wick", "touch-grass", "goblin-town"],
  },
  {
    slug: "goblin-town",
    term: "goblin town",
    aliases: ["goblinstown"],
    phonetic: "/ˈɡɒb.lɪn taʊn/",
    partOfSpeech: "phrase",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "A grim, deeply depressed market phase where charts seem to fall endlessly and sentiment hits rock bottom.",
    chainContext:
      "Humorous shorthand used when macro conditions drain liquidity out of altcoins and trenches alike.",
    example: "If this weekly support snaps, we're taking the express train to goblin town.",
    etymology: "Classic Bitcoin/CT bear-market idiom popularized around 2018.",
    related: ["up-only", "down-bad", "chop"],
  },
  {
    slug: "send-it",
    term: "send it",
    aliases: ["full send", "sending"],
    phonetic: "/sɛnd ɪt/",
    partOfSpeech: "phrase",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Commit boldly to a trade, breakout, or launch without hesitation.",
    chainContext:
      "Often chanted when a chart coils near resistance waiting for volume to rip higher.",
    example: "Liquidity is stacked and the narrative clicked — send it.",
    etymology: "Borrowed from climbing and extreme-sports slang.",
    related: ["up-only", "runner", "ape"],
  },
  {
    slug: "cooked",
    term: "cooked",
    aliases: ["we're cooked", "im cooked"],
    phonetic: "/kʊkt/",
    partOfSpeech: "adjective",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "Exhausted, busted, doomed, or past the point of recovery — applied to charts, wallets, RPCs, or traders.",
    chainContext:
      "One of the most versatile terms in modern Solana CT, describing everything from a rugged chart to sleep-deprived devs.",
    example: "LP dropped 90% and the Telegram is muted — yeah, that coin is cooked.",
    etymology: "General youth/internet slang that fused naturally with crypto markets.",
    related: ["cooked-rpc", "rekt", "down-bad"],
  },
  {
    slug: "whale",
    term: "whale",
    aliases: ["whales"],
    phonetic: "/weɪl/",
    partOfSpeech: "noun",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "An individual or entity holding enough capital or token supply to meaningfully move market prices with a single trade.",
    chainContext:
      "Because Solana state is public, bots track known whale wallets in real time to spot accumulation or distribution.",
    example: "A single whale market-sold 2% of supply and wiped three support levels.",
    etymology: "Adapted from casino high-roller terminology.",
    related: ["shrimp", "cabal", "slippage", "exit-liquidity"],
  },
  {
    slug: "shrimp",
    term: "shrimp",
    aliases: ["plankton"],
    phonetic: "/ʃrɪmp/",
    partOfSpeech: "noun",
    category: "Trading",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "A very small retail holder, positioned at the opposite end of the ocean food chain from whales.",
    chainContext:
      "Because Solana fees are fractions of a cent, shrimps can actively participate in DeFi and spot swaps without being priced out.",
    example: "Whales shake the tree, shrimps pick up cheaper entries when fees are sub-cent.",
    etymology: "Part of crypto's marine wallet-size taxonomy (shrimp, crab, fish, dolphin, whale).",
    related: ["whale", "trenches"],
  },

  // ── Security & Risk ────────────────────────────────────────────────────
  {
    slug: "rug-pull",
    term: "rug pull",
    aliases: ["rug", "rugged", "soft rug", "hard rug"],
    phonetic: "/rʌɡ pʊl/",
    partOfSpeech: "noun",
    category: "Security & Risk",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "A scam where creators abruptly withdraw liquidity ('hard rug') or slowly dump insider bags and abandon the project ('soft rug'), crashing price near zero.",
    chainContext:
      "Hard rugs happen if LP isn't burned/locked or if mint authority lets the dev inflate supply infinitely. Soft rugs happen via bundled wallets even on 'safe' launchpads.",
    example: "Always verify LP burn and holder clusters before trusting a chart — don't get rugged.",
    etymology: "From the idiom 'pull the rug out from under someone'.",
    related: ["burn-lp", "mint-authority", "bundled", "dev-sold"],
  },
  {
    slug: "honeypot",
    term: "honeypot",
    aliases: ["honeypot token"],
    phonetic: "/ˈhʌn.i.pɒt/",
    partOfSpeech: "noun",
    category: "Security & Risk",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "A malicious token engineered to let users buy freely while blocking, taxing, or freezing sells.",
    chainContext:
      "On Solana, an active freeze authority or malicious Token-2022 transfer-hook/fee extension can trap buyers inside a honeypot.",
    example: "Chart looked vertical only because no one could sell — classic honeypot.",
    etymology: "Security term for a deceptive trap that lures targets inward.",
    related: ["freeze-authority", "rug-pull", "spl", "ca"],
  },
  {
    slug: "drainer",
    term: "drainer",
    aliases: ["wallet drainer", "drained"],
    phonetic: "/ˈdreɪ.nər/",
    partOfSpeech: "noun",
    category: "Security & Risk",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "A phishing site or malicious script designed to trick users into signing transactions that sweep SOL, SPL tokens, or NFTs out of their wallet.",
    chainContext:
      "Read wallet simulation previews carefully. If a 'free claim' shows outgoing transfers or unknown authority changes, reject immediately.",
    example: "Fake airdrop link popped up a blind signature and turned out to be a drainer.",
    etymology: "Literal description of emptying a victim's wallet balances.",
    related: ["seed-phrase", "airdrop", "rekt", "blinks"],
  },
  {
    slug: "seed-phrase",
    term: "seed phrase",
    aliases: ["recovery phrase", "mnemonic"],
    phonetic: "/siːd freɪz/",
    partOfSpeech: "noun",
    category: "Security & Risk",
    chain: "Multi-Chain",
    signal: "caution",
    definition:
      "A human-readable list of 12 or 24 words that mathematically generates and controls every private key inside a crypto wallet.",
    chainContext:
      "No legitimate support agent, website, or airdrop claim ever needs your seed phrase. Store backups offline — never in cloud notes or screenshots.",
    example: "If someone asks for your seed phrase to 'verify your wallet', close the tab.",
    etymology: "The 12–24 word format was standardized for Bitcoin wallets by BIP-39 in 2013 and then adopted almost everywhere.",
    related: ["drainer", "ngmi"],
  },
  {
    slug: "fud",
    term: "FUD",
    aliases: ["fudding", "fudder"],
    phonetic: "/fʌd/",
    partOfSpeech: "acronym",
    category: "CT Culture",
    chain: "Multi-Chain",
    signal: "neutral",
    definition:
      "Fear, Uncertainty, and Doubt — negative rumors or criticism spread to shake confidence in a token or protocol (whether exaggerated or genuinely warranted).",
    chainContext:
      "Mature DYOR separates lazy FUD from verifiable on-chain facts like unlocked team wallets or outage postmortems.",
    example: "Don't dismiss every warning as FUD — check the explorer yourself.",
    etymology: "Borrowed from 20th-century tech/sales competitive rhetoric.",
    related: ["dyor", "psyop", "rug-pull"],
  },
  {
    slug: "burn-lp",
    term: "burn LP",
    aliases: ["lp burned", "lp burn"],
    phonetic: "/bɜːrn ˌɛlˈpiː/",
    partOfSpeech: "phrase",
    category: "Security & Risk",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "Permanently sending liquidity-pool tokens to an unrecoverable burn address so the creator can no longer withdraw the paired liquidity.",
    chainContext:
      "Burning LP removes the classic 'hard rug' vector, though creators can still soft-rug if they control large token supply across side wallets.",
    example: "LP burned is baseline hygiene — now check bundle % and top holders.",
    etymology: "Short for destroying the claim token that unlocks pool liquidity.",
    related: ["lp", "rug-pull", "mint-authority", "migrated"],
  },
  {
    slug: "mint-authority",
    term: "mint authority",
    aliases: ["mint auth", "revoked mint"],
    phonetic: "/mɪnt ɔːˈθɒr.ɪ.ti/",
    partOfSpeech: "phrase",
    category: "Security & Risk",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "The Solana account permission allowed to create brand-new units of an SPL token. Once revoked (set to null), supply is permanently capped.",
    chainContext:
      "For community tokens and memecoins, an active mint authority lets the issuer print infinite tokens and drain the pool at any moment.",
    example: "First check on any new Solana mint: is mint authority revoked?",
    etymology: "Native Solana SPL Token program permission field.",
    related: ["freeze-authority", "spl", "rug-pull", "dyor"],
  },
  {
    slug: "freeze-authority",
    term: "freeze authority",
    aliases: ["freeze auth", "revoked freeze"],
    phonetic: "/friːz ɔːˈθɒr.ɪ.ti/",
    partOfSpeech: "phrase",
    category: "Security & Risk",
    chain: "Solana",
    signal: "solana-core",
    definition:
      "The Solana permission that can freeze individual token accounts, preventing holders from transferring or selling that token.",
    chainContext:
      "Legitimate regulated stablecoins keep freeze authority for compliance; unknown memecoins keeping it can trap holders in a honeypot.",
    example: "Never buy an anonymous launch if freeze authority isn't revoked.",
    etymology: "Native Solana SPL Token program permission field.",
    related: ["mint-authority", "honeypot", "spl", "dyor"],
  },
];

export const LEXICON_ENTRIES: LexiconEntry[] = [
  ...BASE_ENTRIES,
  ...MULTICHAIN_ENTRIES,
  ...EVERYDAY_ENTRIES,
];

const BY_SLUG = new Map(LEXICON_ENTRIES.map((entry) => [entry.slug, entry]));

/** Dictionary order: case-insensitive A–Z. */
export const ALPHABETICAL_ENTRIES: LexiconEntry[] = [...LEXICON_ENTRIES].sort((a, b) =>
  a.term.localeCompare(b.term, "en", { sensitivity: "base" }),
);

export const SIGNAL_LABELS: Record<LexiconSignal, string> = {
  "solana-core": "Solana core",
  core: "Core concept",
  caution: "Caution",
  neutral: "Slang",
};

export function getEntryBySlug(slug: string): LexiconEntry | undefined {
  return BY_SLUG.get(slug);
}

/** The entries before and after this one in dictionary order. */
export function getNeighbours(slug: string) {
  const i = ALPHABETICAL_ENTRIES.findIndex((entry) => entry.slug === slug);
  return {
    prev: i > 0 ? ALPHABETICAL_ENTRIES[i - 1] : undefined,
    next: i >= 0 ? ALPHABETICAL_ENTRIES[i + 1] : undefined,
  };
}

/** Deterministic daily selection using the UTC YYYY-MM-DD date string. */
export function getWordOfTheDay(utcDateString: string): LexiconEntry {
  // Never put a contested term on the front page.
  const pool = LEXICON_ENTRIES.filter((entry) => entry.slug !== "jeet");
  let hash = 2166136261;
  for (let i = 0; i < utcDateString.length; i++) {
    hash ^= utcDateString.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return pool[(hash >>> 0) % pool.length];
}

export function firstLetter(entry: LexiconEntry): string {
  return entry.term[0].toUpperCase();
}

export function getAlphabetLetters(): string[] {
  return Array.from(new Set(ALPHABETICAL_ENTRIES.map(firstLetter)));
}
