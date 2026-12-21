export type EncyclopediaCategory =
  | "Solana Architecture"
  | "Execution & MEV"
  | "Memecoin Mechanics"
  | "Security"
  | "DeFi"
  | "Culture & History";

export interface EncyclopediaSection {
  id: string;
  heading: string;
  body: string[];
  keyTakeaway?: string;
}

export interface EncyclopediaArticle {
  slug: string;
  title: string;
  subtitle: string;
  category: EncyclopediaCategory;
  readingMinutes: number;
  summary: string;
  sections: EncyclopediaSection[];
  relatedTerms: string[];
  relatedArticles: string[];
}

export const ENCYCLOPEDIA_CATEGORIES: EncyclopediaCategory[] = [
  "Solana Architecture",
  "Execution & MEV",
  "Memecoin Mechanics",
  "Security",
  "DeFi",
  "Culture & History",
];

export const ENCYCLOPEDIA_ARTICLES: EncyclopediaArticle[] = [
  {
    slug: "poh-slots-epochs",
    title: "Proof of History, Slots & Epochs — How Solana Orders Time",
    subtitle:
      "Why Solana feels nearly instant, what a 400ms slot actually guarantees, and why native staking follows epoch clocks.",
    category: "Solana Architecture",
    readingMinutes: 5,
    summary:
      "Most blockchains ask validators to agree on time by passing messages back and forth. Solana builds a verifiable cryptographic clock directly into block production so leaders can stream transactions in predictable ~400ms slots grouped into multi-day epochs.",
    sections: [
      {
        id: "verifiable-clock",
        heading: "A Verifiable Clock Before Consensus",
        body: [
          "Proof of History (PoH) is not a standalone consensus mechanism — it is a high-frequency sequential SHA-256 hash chain that acts as a cryptographic metronome. Because each hash depends strictly on the previous output, anyone can prove that a measurable amount of time elapsed between two events without trusting an external clock.",
          "With a shared sense of order baked in, validators do not stall waiting for everyone to negotiate timestamps before starting a block. They stream shreds continuously as the scheduled leader processes transactions.",
        ],
        keyTakeaway:
          "Proof of History gives Solana a synchronized clock; Tower BFT (its Proof-of-Stake consensus layer) provides finality and voting.",
      },
      {
        id: "slots-and-skipped-slots",
        heading: "Slots, Leaders, and Skipped Slots",
        body: [
          "Solana divides time into slots targeting roughly 400 milliseconds each. Ahead of every epoch, the network publishes a deterministic leader schedule assigning specific validators to produce blocks during each slot.",
          "If a scheduled leader is offline or overwhelmed during its turn, that slot is simply skipped and the next validator picks up from the last valid block. Meanwhile, every user transaction references a recent blockhash that expires after about 150 slots — roughly a minute — preventing stale transactions from lingering forever.",
        ],
      },
      {
        id: "epochs-and-staking",
        heading: "Epochs and Staking Cycles",
        body: [
          "Every 432,000 slots form one epoch (typically two to three calendar days depending on average slot duration). Epoch boundaries govern validator leader schedules, staking reward payouts, and stake activation or deactivation.",
          "When you delegate native SOL to a validator, your stake warms up at the next epoch boundary. When you unstake, it cools down until the epoch ends — which is why DeFi users frequently swap into Liquid Staking Tokens (LSTs) when they want instant exit liquidity.",
        ],
        keyTakeaway:
          "Slots measure block-production rhythm (~400ms); epochs measure staking economics (~2–3 days).",
      },
    ],
    relatedTerms: ["slot", "epoch", "validator", "lst", "tx-landed"],
    relatedArticles: ["validators-and-lsts", "mev-jito-priority-fees"],
  },
  {
    slug: "mev-jito-priority-fees",
    title: "MEV, Jito Bundles & Priority Fees on Solana",
    subtitle:
      "How transactions actually win block space during high-congestion launches — and how to avoid getting sandwiched.",
    category: "Execution & MEV",
    readingMinutes: 6,
    summary:
      "Low base fees do not mean every Solana transaction lands equally fast when thousands of traders rush the same liquidity pool. Understanding localized fee markets, priority fees, Jito tips, and sandwich attacks separates calm execution from dropped swaps.",
    sections: [
      {
        id: "no-public-mempool",
        heading: "Localized Fee Markets & Streaming Transactions",
        body: [
          "Unlike Ethereum's classic global gas auction, Solana requires every transaction to declare in advance which accounts it reads and writes. When one memecoin pool gets swarmed, fee pressure stays focused on that hot account rather than spiking costs for unrelated transfers or NFT mints.",
          "Because Solana forwards transactions directly toward upcoming leaders rather than holding a single shared public mempool, congested swaps either land quickly with competitive fees or quietly expire as dropped transactions.",
        ],
      },
      {
        id: "priority-vs-jito",
        heading: "Priority Fees vs. Jito Tips",
        body: [
          "A priority fee adds an optional micro-lamport price per compute unit directly inside the Solana protocol via the Compute Budget program. It tells the leader's scheduler your transaction is worth prioritizing over lower-paying transactions competing for the same account lock.",
          "A Jito tip works slightly differently: it sends a direct SOL transfer to a tip account managed by Jito-Solana validators, usually wrapped inside an atomic bundle (up to five transactions that either all succeed in exact order or all revert). Traders use bundles for arbitrage, launches, and sniper protection.",
        ],
        keyTakeaway:
          "Priority fees pay the native scheduler per compute unit; Jito tips bid for atomic bundle ordering through participating validators.",
      },
      {
        id: "protecting-from-sandwiches",
        heading: "Slippage Discipline & Sandwich Defense",
        body: [
          "Predatory MEV bots profit from overly generous slippage tolerances. If you submit a market swap allowing 15% slippage, a sandwich bot can buy immediately ahead of you, let your order execute at a much worse price, and sell right behind you.",
          "Practical defense starts with tighter slippage settings (often 0.5%–2% for liquid pairs), splitting oversized swaps into smaller clips, and routing through MEV-aware swap aggregators whenever possible.",
        ],
      },
    ],
    relatedTerms: ["priority-fee", "jito-tip", "mev", "sandwich", "slippage", "tx-landed"],
    relatedArticles: ["poh-slots-epochs", "lp-slippage-il"],
  },
  {
    slug: "anatomy-of-memecoin-launch",
    title: "Anatomy of a Memecoin Launch — Bonding Curves, Migration & LP Burns",
    subtitle:
      "A step-by-step lifecycle from slot-zero deployment and snipers through DEX migration and community takeovers.",
    category: "Memecoin Mechanics",
    readingMinutes: 6,
    summary:
      "Most modern Solana memecoins follow a remarkably consistent life cycle: fair-launch bonding curve, rapid sniper & bundle battles, graduation into a permanent DEX pool, and then either sustainable community momentum or a sharp fade.",
    sections: [
      {
        id: "bonding-curve-phase",
        heading: "Phase 1: The Bonding Curve",
        body: [
          "On launchpad platforms, a new token does not begin with a manually seeded DEX pool. Instead, a smart contract holds the full supply and quotes prices mathematically along a bonding curve: each buy shifts price up smoothly, and each sell slides it back down.",
          "This design prevents a classic 'remove the LP' hard rug during early discovery — but it still leaves room for bundled supply, where a creator secretly buys a large chunk across dozens of fresh wallets inside the launch slot.",
        ],
      },
      {
        id: "migration-inflection",
        heading: "Phase 2: Graduation & Migration",
        body: [
          "Once cumulative purchases reach the launchpad's target threshold, trading briefly pauses and the contract automatically migrates the accumulated SOL and remaining token supply into a decentralized exchange liquidity pool. On standard fair-launch pads, those LP tokens are burned immediately so liquidity cannot be pulled.",
          "Migration is often the most volatile moment on a chart: early bonding-curve buyers decide whether to lock profits while DEX-only traders and bots finally see the token appear on their primary feeds.",
        ],
        keyTakeaway:
          "Burned LP stops the deployer from pulling the pool — it never prevents insiders holding distributed wallets from selling.",
      },
      {
        id: "cto-and-pvp",
        heading: "Phase 3: Dev Exits, CTOs & PvP Clones",
        body: [
          "If the original creator dumps their bag early, scanners broadcast 'dev sold' alerts immediately. Most launches fade to zero within minutes, especially when multiple clone tickers split attention into zero-sum PvP trading.",
          "Occasionally, if the meme itself stays sticky across Crypto Twitter, remaining holders organize a Community Takeover (CTO) — funding new artwork, social channels, and sustained narratives without relying on the original deployer.",
        ],
      },
    ],
    relatedTerms: ["bonding-curve", "migrated", "bundled", "sniper", "dev-sold", "cto", "burn-lp", "pvp"],
    relatedArticles: ["solana-security-playbook", "ct-linguistics"],
  },
  {
    slug: "spl-atas-and-rent",
    title: "SPL Tokens, Associated Token Accounts (ATAs) & Rent",
    subtitle:
      "Why Solana wallets don't hold tokens directly inside your main address — and how to safely reclaim locked SOL deposits.",
    category: "Solana Architecture",
    readingMinutes: 4,
    summary:
      "Newcomers switching from Ethereum are often surprised by a small extra ~0.002 SOL deduction the first time they buy a token. That isn't a hidden network tax — it is a refundable rent-exemption deposit funding your Associated Token Account (ATA).",
    sections: [
      {
        id: "spl-standard",
        heading: "What Is the SPL Token Standard?",
        body: [
          "Solana Program Library (SPL) defines the shared blueprint for fungible tokens and NFTs on Solana. Rather than every token deploying its own isolated smart contract code, most tokens are lightweight data accounts controlled by the audited SPL Token program.",
          "Its newer sibling, Token-2022 (Token Extensions), adds opt-in capabilities directly at the protocol level — including native transfer fees, metadata pointers, and non-transferable badges. Always inspect extensions carefully before interacting with unfamiliar tokens.",
        ],
      },
      {
        id: "how-atas-work",
        heading: "Why Associated Token Accounts Exist",
        body: [
          "Your main wallet holds native SOL and signs transactions, while each distinct SPL token you own lives in its own deterministic sub-account called an Associated Token Account (ATA), derived from your wallet address plus that token's mint address.",
          "Separating balances into individual ATAs allows Solana's runtime to run transactions affecting different tokens in parallel instead of bottling up a single global ledger table.",
        ],
      },
      {
        id: "reclaiming-rent",
        heading: "Rent-Exemption and Cleaning Empty Accounts",
        body: [
          "To keep state storage sustainable, Solana requires accounts to maintain a small minimum SOL balance (about 0.002039 SOL for a standard token ATA) known as rent-exemption. While the account exists, that SOL stays locked inside it.",
          "Once an ATA's balance hits zero — after selling or burning a dusty token — closing the account returns the entire rent deposit straight back to your wallet balance.",
        ],
        keyTakeaway:
          "Active meme traders who swap hundreds of coins can quietly lock up real SOL in empty ATAs — closing them safely recovers 100% of that deposit.",
      },
    ],
    relatedTerms: ["spl", "ata", "rent", "cnft", "ca"],
    relatedArticles: ["solana-security-playbook", "poh-slots-epochs"],
  },
  {
    slug: "solana-security-playbook",
    title: "Solana Security Playbook — Mint Authority, Freeze Authority, Honeypots & Drainers",
    subtitle:
      "A practical pre-swap and pre-sign checklist for spotting rug mechanics and phishing traps before clicking confirm.",
    category: "Security",
    readingMinutes: 6,
    summary:
      "Speed is Solana's superpower — and a scammer's favorite distraction. Running a five-second mental check across token authorities, liquidity locks, wallet simulation previews, and URL hygiene eliminates the vast majority of preventable losses.",
    sections: [
      {
        id: "token-authorities",
        heading: "Check Mint & Freeze Authorities First",
        body: [
          "Every standard SPL token exposes two critical permission fields on-chain: mint authority (can print unlimited new tokens) and freeze authority (can lock specific wallets so holders cannot transfer or sell).",
          "Regulated stablecoins legitimately retain those authorities for issuance and compliance. For an anonymous community token or memecoin, leaving either authority active introduces immediate rug-pull or honeypot risk.",
        ],
        keyTakeaway:
          "Before buying any unknown SPL token, confirm Mint Authority = Revoked, Freeze Authority = Revoked, and LP = Burned or verifiably locked.",
      },
      {
        id: "distribution-and-bundles",
        heading: "Distribution & Contract Address Hygiene",
        body: [
          "Never search exclusively by ticker name — anyone can deploy dozens of identical names and logos on Solana. Always match the exact base58 mint address (CA) from an authoritative source.",
          "Beyond technical authorities, check top-holder concentration and whether wallets were funded from a common source or bundled inside slot zero. Clean token code cannot save you from a cabal controlling 60% of the float.",
        ],
      },
      {
        id: "wallet-drainers-and-seeds",
        heading: "Defending Against Drainers & Seed Phishing",
        body: [
          "Wallet drainers rarely rely on complex hacks; they rely on urgency — fake 'bonus airdrop' links, hijacked reply accounts, or urgent verification prompts. Read your wallet's simulation screen every single time before signing.",
          "Never enter your 12- or 24-word seed phrase into a browser form, support chat, or bot. Hardware wallets and burner wallets for experimental mints isolate blast radius dramatically.",
        ],
      },
    ],
    relatedTerms: ["mint-authority", "freeze-authority", "honeypot", "rug-pull", "drainer", "seed-phrase", "ca", "burn-lp"],
    relatedArticles: ["anatomy-of-memecoin-launch", "spl-atas-and-rent"],
  },
  {
    slug: "lp-slippage-il",
    title: "Liquidity Pools, Slippage & Impermanent Loss in Solana DeFi",
    subtitle:
      "How AMMs price tokens without order books, why paper market caps deceive, and what LPs actually earn versus risk.",
    category: "DeFi",
    readingMinutes: 5,
    summary:
      "Behind every one-click DEX swap sits a liquidity pool pairing two assets. Knowing how pool depth governs price impact, slippage, and impermanent loss keeps both traders and liquidity providers grounded in real numbers.",
    sections: [
      {
        id: "amm-basics",
        heading: "Liquidity Depth vs. Headline Market Cap",
        body: [
          "Market cap is simply the last marginal swap price multiplied by circulating supply. If a token has a $1M market cap sitting on top of only $20k of pooled SOL, there is nowhere near $1M of cash available for holders to exit.",
          "Checking LP depth relative to market cap immediately tells you how violently a chart will move on ordinary buy or sell size.",
        ],
      },
      {
        id: "concentrated-liquidity",
        heading: "Standard Pools vs. Concentrated Liquidity",
        body: [
          "Classic constant-product AMMs spread liquidity evenly from zero to infinity. Modern Solana concentrated-liquidity pools (CLMMs) let providers focus capital inside tight price ranges — multiplying fee efficiency while prices stay inside that band.",
          "The trade-off is faster inventory shift: if the market trends sharply past your boundary, your position converts entirely into the underperforming asset and stops collecting swap fees until rebalanced.",
        ],
      },
      {
        id: "impermanent-loss-reality",
        heading: "Understanding Impermanent Loss",
        body: [
          "Impermanent loss measures the gap between providing liquidity to a pair versus simply holding those same two tokens idle in your wallet. Whenever the two prices diverge sharply in either direction, arbitrageurs rebalance the pool by buying the strengthening side and leaving you with more of the weaker side.",
          "Providing liquidity only outperforms holding when cumulative swap fees (plus sustainable incentives) exceed that divergence cost.",
        ],
        keyTakeaway:
          "High displayed APR never guarantees net profit — compare earned swap fees against impermanent loss and token emissions.",
      },
    ],
    relatedTerms: ["lp", "slippage", "impermanent-loss", "tvl", "yield", "farm", "mc", "fdv"],
    relatedArticles: ["mev-jito-priority-fees", "validators-and-lsts"],
  },
  {
    slug: "ct-linguistics",
    title: "Crypto Twitter (CT) Linguistics — From Early Bitcoin Memes to Solana Trenches",
    subtitle:
      "Why on-chain slang compresses complex market psychology into two-letter acronyms and deadpan jokes.",
    category: "Culture & History",
    readingMinutes: 5,
    summary:
      "Crypto slang evolves at chart speed. Some terms survive from 2013 Bitcoin forums, others grew out of 2021 NFT Discords, and a fresh wave comes straight from Solana's 24/7 memecoin trenches.",
    sections: [
      {
        id: "compressed-signals",
        heading: "Language Built for Speed",
        body: [
          "In a market that never closes and updates every 400 milliseconds, long paragraphs lose to sharp shorthand. Words like 'jeet', 'cooked', 'faded', and 'bundled' pack an entire risk assessment or emotional state into a single syllable.",
          "Acronyms like DYOR, NFA, LP, and FDV sit right beside playful misspellings ('gm', 'ser', 'wen', 'fren'), creating an unmistakable mix of finance jargon and internet folklore.",
        ],
      },
      {
        id: "evolution-across-cycles",
        heading: "Three Waves of On-Chain Vocabulary",
        body: [
          "Early Bitcoin and altcoin forums gifted us timeless staples like 'rekt', 'whale', 'FUD', and 'goblin town'. DeFi Summer and the 2021 NFT boom popularized 'TVL', 'yield farming', 'airdrop', 'rug pull', 'gm', 'WAGMI', and 'diamond hands'.",
          "Solana's ultra-fast retail resurgence added execution-native terms to daily conversation: 'jito tip', 'priority fee', 'bonding curve', 'migrated', 'CTO', 'trenches', 'blinks', and 'cooked RPC'.",
        ],
      },
      {
        id: "irony-and-signal",
        heading: "Reading Past the Irony",
        body: [
          "Half the challenge for newcomers is distinguishing literal warnings from self-deprecating humor. 'Down bad' might describe a joke or a catastrophe; 'alpha' might be brilliant research or paid promotion.",
          "Treating slang as a lens — while always cross-checking on-chain data directly — lets you enjoy the culture without losing objectivity.",
        ],
        keyTakeaway:
          "CT slang rewards fluency, not blind belief: decode the vibe, then verify the wallet and contract data yourself.",
      },
    ],
    relatedTerms: ["gm", "wagmi", "ngmi", "ser", "fren", "anon", "alpha", "cope", "trenches", "jeet", "dyor"],
    relatedArticles: ["anatomy-of-memecoin-launch"],
  },
  {
    slug: "validators-and-lsts",
    title: "Validators, Liquid Staking Tokens (LSTs) & Network Consensus",
    subtitle:
      "How staked SOL secures the chain, what makes a validator healthy, and why LSTs power Solana DeFi.",
    category: "Solana Architecture",
    readingMinutes: 5,
    summary:
      "Validators run the specialized hardware that executes transactions and votes on Solana blocks. Delegating SOL strengthens network security and earns epoch-based staking rewards — directly or flexibly through liquid staking tokens.",
    sections: [
      {
        id: "evaluating-validators",
        heading: "What Makes a Healthy Validator",
        body: [
          "Anyone comparing validators should look past advertised APY alone. Key operational signals include vote uptime (skip rate), commission fees (both staking commission and any MEV tip commission), software client diversity, and whether delegating improves decentralization rather than piling onto the very largest nodes.",
          "Native staking is non-custodial: delegated SOL stays tied to your wallet authority and is never transferred into a validator's personal spending account.",
        ],
      },
      {
        id: "how-lsts-work",
        heading: "How Liquid Staking Tokens (LSTs) Unlock Capital",
        body: [
          "Because native stake takes until an epoch boundary to deactivate, holders who want immediate access or DeFi composability use LSTs. When you deposit SOL into a stake pool, you receive a transferable SPL receipt token whose exchange rate against SOL grows over time as epoch rewards accrue.",
          "Holders can swap out on DEXs instantly instead of waiting for cooldowns, or supply their LST into lending markets — understanding that smart-contract risk and temporary market de-pegs exist alongside staking yield.",
        ],
        keyTakeaway:
          "LSTs trade native-staking cooldown rigidity for instant liquidity and DeFi composability — always weigh protocol risk against convenience.",
      },
    ],
    relatedTerms: ["validator", "lst", "epoch", "yield", "spl", "jito-tip"],
    relatedArticles: ["poh-slots-epochs", "lp-slippage-il"],
  },
];

export function getArticleBySlug(slug: string): EncyclopediaArticle | undefined {
  return ENCYCLOPEDIA_ARTICLES.find((article) => article.slug === slug);
}

export function getArticlesReferencingTerm(termSlug: string): EncyclopediaArticle[] {
  return ENCYCLOPEDIA_ARTICLES.filter((article) =>
    article.relatedTerms.includes(termSlug),
  );
}
