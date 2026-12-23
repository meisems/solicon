export type EncyclopediaCategory =
  | "Solana Architecture"
  | "Bitcoin"
  | "Ethereum & L2s"
  | "Execution & MEV"
  | "Memecoin Mechanics"
  | "Security"
  | "DeFi"
  | "Culture & History";

export interface EncyclopediaSection {
  id: string;
  heading: string;
  body: string[];
  bullets?: string[];
  keyTakeaway?: string;
}

export interface EncyclopediaArticle {
  slug: string;
  title: string;
  subtitle: string;
  category: EncyclopediaCategory;
  summary: string;
  /** Date the facts were last checked, YYYY-MM-DD. */
  reviewed: string;
  sections: EncyclopediaSection[];
  sources: { label: string; url: string }[];
  relatedTerms: string[];
  relatedArticles: string[];
}

export const ENCYCLOPEDIA_CATEGORIES: EncyclopediaCategory[] = [
  "Solana Architecture",
  "Bitcoin",
  "Ethereum & L2s",
  "Execution & MEV",
  "Memecoin Mechanics",
  "Security",
  "DeFi",
  "Culture & History",
];

const REVIEWED = "2026-12-23";

export const ENCYCLOPEDIA_ARTICLES: EncyclopediaArticle[] = [
  {
    slug: "poh-slots-epochs",
    title: "Slots, Epochs & Alpenglow: How Solana Keeps Time",
    subtitle:
      "What a slot is, why an epoch now lasts about a day, and what changed when Proof of History was retired.",
    category: "Solana Architecture",
    reviewed: REVIEWED,
    summary:
      "Solana produces blocks in short turns called slots and does its bookkeeping in longer cycles called epochs. Both got much faster in 2026, and the consensus system behind them was replaced. Many explainers still describe the old version.",
    sections: [
      {
        id: "slots",
        heading: "Slots and leaders",
        body: [
          "A slot is one validator's turn to produce a block. The schedule of who leads which slot is worked out ahead of each epoch and weighted by stake, so every node already knows where to send transactions next.",
          "For years a slot was quoted as 400 milliseconds. The target was lowered in stages through 2026, and measured slots now average a little over 200 milliseconds. If a leader is offline or late, its slot is skipped and the next leader carries on from the last valid block.",
        ],
        keyTakeaway:
          "If a guide tells you a Solana slot is 400 ms, it was written before the 2026 changes.",
      },
      {
        id: "blockhash-expiry",
        heading: "Why transactions expire",
        body: [
          "Every ordinary transaction names a recent blockhash, and validators only accept hashes from roughly the last 150 blocks. This stops an old signed transaction from being replayed later.",
          "Because the limit is counted in blocks rather than seconds, faster slots shortened it. The window used to be 60 to 90 seconds and is now around 30. A wallet prompt left open too long is a common reason for a 'blockhash not found' error; signing a fresh transaction fixes it.",
        ],
      },
      {
        id: "alpenglow",
        heading: "From Proof of History to Alpenglow",
        body: [
          "Solana launched with two cooperating parts. Proof of History was a hash chain that acted as a shared clock, letting nodes agree on the order of events. Tower BFT was the voting system that used that clock to agree on blocks. Proof of History was often described as Solana's consensus mechanism, but it never was.",
          "On 21 October 2026 the Alpenglow upgrade switched on at the start of epoch 1064. Its voting component, Votor, replaced Tower BFT. Validators now exchange votes directly instead of publishing them as transactions, and finality dropped from 32 slots to about one.",
          "Alpenglow is only partly live. Its second component, Rotor, is meant to replace the way block data is spread between validators. As of December 2026 it had no activation date, and the often-quoted 150 millisecond finality figure is a target for the full design.",
        ],
        keyTakeaway:
          "Solana no longer relies on Proof of History or Tower BFT for consensus. Finality now trails the newest block by about one slot.",
      },
      {
        id: "epochs",
        heading: "Epochs and staking",
        body: [
          "An epoch is 432,000 slots. That number did not change, so faster slots made epochs shorter: roughly 26 hours at late-2026 speeds, down from two to three days.",
          "Staking runs on this clock. New stake becomes active at an epoch boundary, unstaking completes at one, and rewards are paid at the start of the next. Shorter epochs mean a shorter wait, while the yearly reward rate is set separately.",
        ],
      },
    ],
    sources: [
      { label: "Solana Foundation: Alpenglow", url: "https://solana.com/upgrades/alpenglow" },
      { label: "stakefish: Solana after Alpenglow, measured data", url: "https://blog.stake.fish/solana-after-alpenglow-data/" },
      { label: "Solana docs: transaction confirmation and expiration", url: "https://solana.com/docs/core/transactions/confirmation" },
    ],
    relatedTerms: ["slot", "epoch", "alpenglow", "proof-of-history", "finality", "validator", "tx-landed"],
    relatedArticles: ["validators-and-lsts", "mev-jito-priority-fees"],
  },
  {
    slug: "mev-jito-priority-fees",
    title: "MEV, Jito Bundles & Priority Fees on Solana",
    subtitle: "How transactions compete for block space, and how to avoid being sandwiched.",
    category: "Execution & MEV",
    reviewed: REVIEWED,
    summary:
      "Low fees do not mean every transaction lands. When thousands of traders want the same pool in the same second, priority fees and Jito tips decide the order, and loose slippage settings decide who pays for it.",
    sections: [
      {
        id: "local-fee-markets",
        heading: "Congestion is local",
        body: [
          "A Solana transaction lists every account it will read or write before it runs. Transactions that touch different accounts can run side by side; transactions that write to the same account must take turns.",
          "So demand piles up around one busy account, such as the pool of a token that just launched, while an ordinary transfer elsewhere stays cheap. Ethereum's base fee, by contrast, is a single price for everyone in the block.",
        ],
      },
      {
        id: "no-mempool",
        heading: "No public waiting room",
        body: [
          "Bitcoin and Ethereum nodes keep a mempool, a public pool of pending transactions. Solana forwards transactions to the current and upcoming leaders instead. A transaction either lands soon or expires.",
          "That removes the simplest way to spy on pending trades, but not every way. A transaction still passes through an RPC provider and one or more validators, and some of them may see it before it executes.",
        ],
      },
      {
        id: "priority-vs-jito",
        heading: "Priority fees and Jito tips are different things",
        body: [
          "The base fee is 5,000 lamports per signature. A priority fee is added on top through the Compute Budget program, as a price per unit of compute, and tells the leader's scheduler that you will pay to go sooner.",
          "A Jito tip is a separate SOL transfer to one of Jito's tip accounts. It is a bid in an off-protocol auction run by Jito's block engine, and it is only useful when the leader runs compatible software. Tips are normally attached to a bundle: up to five transactions that execute in order, or not at all.",
        ],
        keyTakeaway:
          "Priority fee: pay the protocol's scheduler for speed. Jito tip: bid for an ordered, all-or-nothing bundle.",
      },
      {
        id: "sandwiches",
        heading: "Anatomy of a sandwich",
        body: [
          "Suppose you swap 10 SOL for a token and allow 15% slippage. A bot that sees the order can buy first and push the price up, let your swap fill close to your worst acceptable price, then sell straight into the higher price. You receive fewer tokens and the bot keeps the difference.",
          "Your slippage setting is the most the bot can take, which makes it the main thing you control.",
        ],
        bullets: [
          "Use the lowest slippage that still fills. For deep pairs that is often well under 1%.",
          "Split a large order, or avoid the pool, if your trade alone moves the price noticeably.",
          "Prefer wallets and aggregators that offer protected routing, and read what 'protected' means there.",
        ],
        keyTakeaway: "Slippage tolerance is a spending limit you hand to strangers. Set it on purpose.",
      },
    ],
    sources: [
      { label: "Solana docs: fees", url: "https://solana.com/docs/core/fees" },
      { label: "Jito docs: low-latency transaction sending", url: "https://docs.jito.wtf/lowlatencytxnsend/" },
      { label: "Daian et al., Flash Boys 2.0 (2019)", url: "https://arxiv.org/abs/1904.05234" },
    ],
    relatedTerms: ["priority-fee", "jito-tip", "mev", "sandwich", "slippage", "mempool", "tx-landed"],
    relatedArticles: ["lp-slippage-il", "poh-slots-epochs"],
  },
  {
    slug: "anatomy-of-memecoin-launch",
    title: "Anatomy of a Memecoin Launch",
    subtitle: "From bonding curve to migration to silence: what happens, and who is on the other side of each trade.",
    category: "Memecoin Mechanics",
    reviewed: REVIEWED,
    summary:
      "Most Solana memecoins follow the same path: a bonding curve, a rush of snipers, a migration to an exchange pool, and then usually a fade. Knowing the stages makes the slang, and the risks, much easier to read.",
    sections: [
      {
        id: "bonding-curve-phase",
        heading: "Stage 1: the bonding curve",
        body: [
          "On a launchpad, a new token starts without a normal trading pool. A program holds the supply and sells it along a formula: each purchase raises the price for the next buyer, and each sale lowers it.",
          "The creator cannot pull liquidity from a curve the way they could from a pool they funded, so one classic scam is off the table. What remains is distribution. Whoever buys in the first seconds gets the lowest price, and that is often a bot.",
        ],
      },
      {
        id: "snipers-and-bundles",
        heading: "Snipers, bundles and fresh wallets",
        body: [
          "A sniper is a bot that buys as soon as a token exists. A bundled launch goes further: the creator buys through many wallets in the same moment the token is created, so the holder list looks spread out while one person controls it.",
          "Scanners look for wallets funded from the same source, created minutes earlier, or buying in the same slot. These are clues and not proof, and careful insiders know how to avoid them.",
        ],
        keyTakeaway: "A long holder list means little. Ask how many independent people are behind it.",
      },
      {
        id: "migration-inflection",
        heading: "Stage 2: migration",
        body: [
          "When the curve sells out, the launchpad moves the raised SOL and the remaining tokens into a regular exchange pool. Traders call this migrating or graduating. Launchpads commonly burn or lock the pool tokens at this point, so nobody can withdraw the liquidity.",
          "It is a volatile moment. Early buyers can take profit against a new audience, and traders who only watch exchange pools see the token for the first time. Most tokens never get this far.",
        ],
        keyTakeaway:
          "Burned LP stops the pool from being pulled. It does nothing to stop insiders from selling into it.",
      },
      {
        id: "cto-and-pvp",
        heading: "Stage 3: fade, fight or takeover",
        body: [
          "'Dev sold' alerts appear when the creator's known wallet sells. Sometimes that ends the token. Sometimes it clears the way for a community takeover (CTO), where remaining holders run new accounts and artwork themselves. A CTO is also a convenient story for insiders who still hold a lot, so the same checks apply.",
          "If a joke is popular, copies follow within minutes. When no new money is arriving and traders are only taking from each other, people call it PvP.",
        ],
      },
    ],
    sources: [
      { label: "Solana docs: tokens", url: "https://solana.com/docs/tokens" },
      { label: "Jito docs: bundles", url: "https://docs.jito.wtf/lowlatencytxnsend/" },
    ],
    relatedTerms: ["bonding-curve", "sniper", "bundled", "fresh-wallet", "migrated", "burn-lp", "dev-sold", "cto", "pvp"],
    relatedArticles: ["solana-security-playbook", "ct-linguistics"],
  },
  {
    slug: "spl-atas-and-rent",
    title: "SPL Tokens, Token Accounts & Rent",
    subtitle: "Why buying a token locks a little extra SOL, how much it is now, and how to get it back.",
    category: "Solana Architecture",
    reviewed: REVIEWED,
    summary:
      "On Solana your wallet does not hold tokens directly. Each token sits in its own small account, and each account needs a refundable deposit called rent. That deposit fell sharply in late 2026.",
    sections: [
      {
        id: "spl-standard",
        heading: "One program, many tokens",
        body: [
          "On Ethereum, each token is its own contract with its own code. On Solana, nearly all tokens share one of two audited programs: the original SPL Token program or the newer Token-2022, also called Token Extensions. Creating a token means creating a mint account that one of those programs manages.",
          "Token-2022 lets a creator switch on extra behaviour, including transfer fees, transfer hooks and a permanent delegate that can move or burn anyone's balance. These have legitimate uses, and they are also how some tokens trap buyers. Check which extensions are active before you buy.",
        ],
      },
      {
        id: "how-atas-work",
        heading: "What an associated token account is",
        body: [
          "For every token you hold there is a separate account recording your balance. Its standard address, the associated token account or ATA, is calculated from your wallet address and the token's mint. Anyone can work out where to send you a token without asking.",
          "Separate accounts also let Solana process transfers of different tokens in parallel, because they do not touch the same data.",
        ],
      },
      {
        id: "rent",
        heading: "The deposit, and why old numbers are wrong",
        body: [
          "Storing data on every validator costs something, so each account must hold a minimum SOL balance for as long as it exists. Despite the name, rent is not charged over time. It is a deposit.",
          "For years a standard token account needed 0.00203928 SOL. A staged reduction began in September 2026, and on 23 December 2026 the network quoted 0.000754475 SOL for the same account. Further cuts are planned, so treat any fixed number, including this one, as a snapshot.",
        ],
      },
      {
        id: "reclaiming-rent",
        heading: "Getting it back",
        body: [
          "Selling all of a token leaves an empty account behind with the deposit still inside. Closing that account returns its SOL to your wallet. Accounts opened before the cuts may hold the older, larger deposit.",
          "Several wallets have a built-in option to close empty accounts. Standalone 'claim your SOL' sites ask you to sign transactions that touch many accounts at once, and that is exactly what a drainer wants to look like. Prefer your wallet's own tool.",
        ],
        keyTakeaway:
          "Rent is a refundable deposit per token account. Close empty accounts from your own wallet, not from a link someone sent you.",
      },
    ],
    sources: [
      { label: "Solana Foundation: reduced rent", url: "https://solana.com/upgrades/reduced-rent" },
      { label: "Solana docs: accounts", url: "https://solana.com/docs/core/accounts" },
      { label: "Solana docs: token extensions", url: "https://solana.com/docs/tokens/extensions" },
    ],
    relatedTerms: ["spl", "ata", "rent", "lamport", "cnft", "ca", "drainer"],
    relatedArticles: ["solana-security-playbook", "poh-slots-epochs"],
  },
  {
    slug: "solana-security-playbook",
    title: "Solana Security Playbook",
    subtitle: "What to check before you buy, before you sign, and after something goes wrong.",
    category: "Security",
    reviewed: REVIEWED,
    summary:
      "Most losses come from a handful of repeated tricks: tokens whose creators kept special powers, supply controlled by insiders, and transactions people signed without reading. Each has a check that takes under a minute.",
    sections: [
      {
        id: "token-authorities",
        heading: "Before buying: who still has power over the token?",
        body: [
          "A mint account can name a mint authority, which can create more tokens, and a freeze authority, which can lock any holder's account. Creators can give both up permanently. Regulated stablecoins keep them on purpose. An anonymous memecoin has no good reason to.",
          "For Token-2022 tokens, look at the extensions too. A permanent delegate can take tokens out of your account, a transfer hook can block sales, and a transfer fee can be raised later if its authority is still active.",
        ],
        bullets: [
          "Mint authority: revoked.",
          "Freeze authority: revoked.",
          "Extensions: none you cannot explain.",
          "Pool tokens: burned, or locked somewhere you can verify.",
        ],
      },
      {
        id: "address-hygiene",
        heading: "Check the address, not the name",
        body: [
          "Names, logos and tickers can be copied in seconds. The mint address cannot. Take it from the project's own site or account, and compare the whole string.",
          "Be careful with your own transaction history as well. In address poisoning, a scammer sends you a tiny transfer from an address whose first and last characters match one you use, hoping you will copy it next time.",
        ],
        keyTakeaway: "Matching the first and last four characters is not a check. Attackers generate those on purpose.",
      },
      {
        id: "drainers",
        heading: "Before signing: read the simulation",
        body: [
          "A drainer is a site that gets you to approve a transaction that moves your assets out. The lure is usually urgency: a claim that ends soon, a mint going live, a 'verify your wallet' notice from a hijacked account.",
          "Wallets simulate a transaction and show the expected balance changes. If you expected to receive something and the preview shows assets leaving, or it cannot be simulated at all, reject it. Treat message-signing requests you do not understand the same way.",
        ],
      },
      {
        id: "seed-phrases",
        heading: "Keys and separation",
        body: [
          "Your seed phrase is the wallet. Anyone who has it can take everything on every chain it covers, and no support agent, airdrop or update ever needs it. Keep it offline and never type it into a website.",
          "Use separate wallets: a burner with small balances for new sites, and a hardware wallet that never connects to them.",
        ],
      },
      {
        id: "after",
        heading: "If you think you were drained",
        body: [
          "Act in this order. Move whatever is left to a wallet created from a new seed phrase, since the old one may be compromised. Then revoke token delegations on the old wallet, and write down the transaction signatures and addresses involved for an exchange or police report.",
          "Ignore anyone who offers to recover the funds for a fee. Recovery scams target people who have just posted about a loss.",
        ],
        keyTakeaway: "New seed phrase first, investigation second. Nobody in your DMs can reverse a transaction.",
      },
    ],
    sources: [
      { label: "Solana docs: tokens and authorities", url: "https://solana.com/docs/tokens" },
      { label: "Solana docs: token extensions", url: "https://solana.com/docs/tokens/extensions" },
      { label: "BIP-39: mnemonic seed phrases", url: "https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki" },
    ],
    relatedTerms: ["mint-authority", "freeze-authority", "honeypot", "rug-pull", "drainer", "seed-phrase", "burner-wallet", "cold-storage", "ca"],
    relatedArticles: ["anatomy-of-memecoin-launch", "spl-atas-and-rent"],
  },
  {
    slug: "lp-slippage-il",
    title: "Liquidity Pools, Slippage & Impermanent Loss",
    subtitle: "How a pool sets a price, why market cap misleads, and what liquidity providers are really paid for.",
    category: "DeFi",
    reviewed: REVIEWED,
    summary:
      "Behind most token swaps is a pool of two assets and a formula. Working through one small example explains price impact, slippage, and why earning fees can still lose to simply holding.",
    sections: [
      {
        id: "amm-basics",
        heading: "A pool in one example",
        body: [
          "The classic automated market maker keeps the product of its two balances constant. Take a pool holding 100 SOL and 1,000,000 tokens. The product is 100,000,000, and the price is 0.0001 SOL per token.",
          "Buy with 10 SOL, ignoring fees. The pool now has 110 SOL, so it must hold about 909,091 tokens, and you receive 90,909. That averages 0.00011 SOL each, 10% above the quoted price. The new price is about 0.000121, up 21%. Your own trade did that; nobody else was involved.",
        ],
        keyTakeaway: "Price impact depends on trade size relative to pool size, not on the token's market cap.",
      },
      {
        id: "slippage",
        heading: "Price impact and slippage",
        body: [
          "Price impact is the part your own order causes, as in the example. Slippage is the difference between the price you were quoted and the price you got, which includes other trades landing first. The tolerance you set is the point at which the swap cancels instead of filling.",
        ],
      },
      {
        id: "market-cap",
        heading: "Why market cap misleads",
        body: [
          "Market cap is the last price multiplied by circulating supply. It does not say how much money is available. A token can show a $1 million market cap above a pool containing $20,000 of SOL, and no combination of sellers can take out more than is in the pool.",
          "Fully diluted value applies the same price to tokens that have not been released yet. A large gap between the two means future unlocks.",
        ],
      },
      {
        id: "impermanent-loss",
        heading: "Impermanent loss, with numbers",
        body: [
          "When the price moves, traders rebalance the pool, and it ends up with more of the asset that fell. In a constant-product pool, if one asset doubles against the other, a provider has about 5.7% less than if they had just held both. At four times the price it is 20%. The direction does not matter.",
          "It is called impermanent because it disappears if the price ratio returns to where you started. If you withdraw before then, it is simply a loss.",
          "Concentrated pools let providers choose a price range. That earns more fees per dollar inside the range and deepens the effect above. Outside the range the position holds only one asset and earns nothing.",
        ],
        keyTakeaway: "Providing liquidity beats holding only when fees earned exceed the divergence cost.",
      },
    ],
    sources: [
      { label: "Uniswap docs", url: "https://developers.uniswap.org/" },
      { label: "Uniswap docs: concentrated liquidity", url: "https://docs.uniswap.org/concepts/protocol/concentrated-liquidity" },
    ],
    relatedTerms: ["lp", "slippage", "impermanent-loss", "tvl", "yield", "mc", "fdv", "aggregator"],
    relatedArticles: ["mev-jito-priority-fees", "perps-funding-liquidations"],
  },
  {
    slug: "validators-and-lsts",
    title: "Validators, Staking & Liquid Staking Tokens",
    subtitle: "What a validator does, how to compare them, and what you give up for liquidity.",
    category: "Solana Architecture",
    reviewed: REVIEWED,
    summary:
      "Validators produce and vote on Solana's blocks. Anyone holding SOL can delegate to one without handing over their coins, or use a liquid staking token to stay flexible. The two carry different risks.",
    sections: [
      {
        id: "what-validators-do",
        heading: "What a validator does",
        body: [
          "A validator checks transactions, votes on blocks and produces blocks when its turn comes. The more stake it has, the more turns it gets. Its income is a commission on staking rewards, plus transaction fees and any MEV tips.",
          "Costs changed with Alpenglow in October 2026. Votes used to be paid transactions. Now each admitted validator pays 0.8 SOL per epoch, which is burned, regardless of size. That is trivial for a large operator and significant for a small one.",
        ],
      },
      {
        id: "choosing",
        heading: "Comparing validators",
        body: [
          "Advertised yield is mostly the network's inflation rate, so differences between honest validators are small. Look at these instead.",
        ],
        bullets: [
          "Commission on staking rewards and on MEV, and whether it has been raised suddenly before.",
          "How often it misses votes or skips its slots.",
          "Its share of total stake. Delegating to the biggest names makes the network more concentrated.",
          "Which client software and data centre it runs on.",
        ],
      },
      {
        id: "native-staking",
        heading: "Native staking",
        body: [
          "When you stake natively, your SOL moves into a stake account that you control and that names a validator. The validator cannot withdraw it. Starting and stopping take effect at an epoch boundary, about a day at most at current speeds.",
          "Solana does not currently take delegators' principal automatically when a validator misbehaves, unlike Ethereum and Cosmos, where slashing is built in. The usual cost of a bad validator is missed rewards.",
        ],
      },
      {
        id: "how-lsts-work",
        heading: "Liquid staking tokens",
        body: [
          "With a stake pool, you deposit SOL and receive a token representing your share. The number of tokens stays the same while each one becomes redeemable for more SOL as rewards accrue. You can sell it at any time or use it as collateral.",
          "In return you take on the pool's program risk, its choice of validators, and market risk: the token can trade below its redemption value when many holders sell at once. Borrowing against it to buy more, known as looping, multiplies that last risk.",
        ],
        keyTakeaway:
          "Native staking risks missed rewards and a short wait. An LST removes the wait and adds program and price risk.",
      },
    ],
    sources: [
      { label: "Solana docs: staking", url: "https://solana.com/staking" },
      { label: "Solana Foundation: Alpenglow", url: "https://solana.com/upgrades/alpenglow" },
      { label: "stakefish: validator costs after Alpenglow", url: "https://blog.stake.fish/solana-after-alpenglow-data/" },
    ],
    relatedTerms: ["validator", "lst", "epoch", "yield", "slashing", "depeg", "alpenglow"],
    relatedArticles: ["poh-slots-epochs", "lp-slippage-il"],
  },
  {
    slug: "bitcoin-utxos-and-fees",
    title: "Bitcoin UTXOs, the Mempool & Fees",
    subtitle: "Why a small payment can cost more to send than a large one, and what to do when one gets stuck.",
    category: "Bitcoin",
    reviewed: REVIEWED,
    summary:
      "Bitcoin does not keep account balances. It tracks individual chunks of coin, and you pay by the byte for the ones you spend. That single idea explains fees, consolidation, stuck payments and why Ordinals made blocks expensive.",
    sections: [
      {
        id: "utxos",
        heading: "Coins, not balances",
        body: [
          "A UTXO, or unspent transaction output, is a chunk of bitcoin that someone can spend. Your wallet's balance is the sum of the ones you hold the keys to. Like banknotes, they are spent whole, and the difference comes back to you as change in a new UTXO.",
          "Receive 100 small payments and you have 100 separate chunks. Spending them together means listing all 100 as inputs.",
        ],
      },
      {
        id: "fees",
        heading: "You pay for size, not value",
        body: [
          "Fees are quoted in satoshis per virtual byte. A simple modern payment with one input and two outputs is around 140 vB, so at 10 sat/vB it costs about 1,400 sats whether it moves $5 or $5 million.",
          "Each additional input adds roughly 68 vB for a native SegWit address. Those 100 small chunks would cost around 68,000 sats to spend at the same rate. Wallets therefore suggest consolidating when fees are low: many small UTXOs are combined into one while it is cheap. The trade-off is privacy, since consolidating shows that they share an owner.",
        ],
        keyTakeaway: "Bitcoin fees depend on how many chunks you spend and how busy the network is.",
      },
      {
        id: "mempool",
        heading: "The mempool and stuck payments",
        body: [
          "Unconfirmed transactions wait in each node's mempool. A block arrives about every ten minutes on average, and miners generally fill it with the highest-paying transactions first.",
          "If you underpaid, you have options. Replace-by-fee (RBF) rebroadcasts the same payment with a higher fee. If you are the recipient, child-pays-for-parent (CPFP) spends the incoming output with a fee large enough to make both worth mining. Otherwise you can wait: nodes drop old transactions eventually, and the coins never left the sender.",
        ],
      },
      {
        id: "ordinals-and-runes",
        heading: "Ordinals, inscriptions and Runes",
        body: [
          "Taproot, activated in 2021, relaxed the limits on certain transaction data. In early 2023 the Ordinals project used that to store images and text on-chain, linked to individually numbered satoshis. BRC-20 tokens followed as a hack on top, and Runes, a cleaner token design, launched at the April 2024 halving.",
          "Each wave filled blocks and raised fees. Some Bitcoiners see spam and others see paying customers. That matters more over time, because each halving cuts new coin issuance and leaves miners more dependent on fees.",
          "One practical warning: if you own inscriptions or rare sats, an ordinary wallet may spend them as plain coins. Keep them at a separate address.",
        ],
      },
    ],
    sources: [
      { label: "Bitcoin whitepaper", url: "https://bitcoin.org/bitcoin.pdf" },
      { label: "Bitcoin developer guide: transactions", url: "https://developer.bitcoin.org/devguide/transactions.html" },
      { label: "Ordinals handbook", url: "https://docs.ordinals.com/" },
    ],
    relatedTerms: ["utxo", "sats", "mempool", "rbf", "taproot", "ordinals", "inscriptions", "runes", "halving"],
    relatedArticles: ["ethereum-rollups-and-blobs", "ct-linguistics"],
  },
  {
    slug: "ethereum-rollups-and-blobs",
    title: "Ethereum Gas, Rollups & Blobs",
    subtitle: "Where your fee goes, what a Layer 2 inherits from Ethereum, and what it does not.",
    category: "Ethereum & L2s",
    reviewed: REVIEWED,
    summary:
      "Ethereum's plan for scaling is to let other chains do the work and prove or post it back. Fees fell dramatically as a result, but a rollup's safety depends on details that marketing pages leave out.",
    sections: [
      {
        id: "gas",
        heading: "Gas in one minute",
        body: [
          "Gas measures work: a plain ETH transfer uses 21,000 units and a swap uses several times more. You pay units used multiplied by a price in gwei, a billionth of an ETH. At 1 gwei a transfer costs 0.000021 ETH.",
          "Since the EIP-1559 upgrade in 2021, the price has two parts. The base fee is set by the protocol, moves by up to 12.5% per block with demand, and is burned. The priority fee is a tip to the validator.",
        ],
      },
      {
        id: "rollups",
        heading: "What a rollup does",
        body: [
          "A rollup runs transactions on its own chain, then posts compressed data and a summary of the result to Ethereum. Thousands of users share the cost of one posting. Because the data is on Ethereum, anyone can rebuild the rollup's state and check it.",
          "The two families differ in how they prove the result is honest. An optimistic rollup assumes it is, and gives challengers about a week to submit a fraud proof, which is why native withdrawals take that long. A ZK rollup submits a mathematical proof with each batch, so it does not need the waiting period.",
        ],
        keyTakeaway: "Optimistic: trusted unless challenged. ZK: proven up front.",
      },
      {
        id: "blobs",
        heading: "Why fees fell: blobs",
        body: [
          "Rollups used to post their data as permanent, expensive transaction data. The Dencun upgrade in March 2024 (EIP-4844) added blobs: large, cheap packets that nodes keep for about 18 days, long enough for anyone to check them. Later upgrades raised the number of blobs allowed.",
          "Rollup fees dropped to cents or less. The side effect was less activity, and less fee burn, on Ethereum itself. That is why the 'ultrasound money' meme went quiet.",
        ],
      },
      {
        id: "trust",
        heading: "What a rollup does not inherit",
        body: [
          "Most rollups still run a single sequencer, the server that orders transactions. If it stops, the chain appears frozen, and it could delay particular users. Many also have an upgrade key held by a small group that could change the contracts.",
          "L2BEAT tracks these conditions for each rollup, including whether its proofs are live and whether users can exit without permission. Check it before leaving serious money on a new one.",
          "Third-party 'fast' bridges skip the week-long withdrawal by paying you from their own funds for a fee. You are then relying on the bridge as well as the rollup.",
        ],
        keyTakeaway: "'Secured by Ethereum' describes a spectrum. Look up where a specific rollup sits on it.",
      },
    ],
    sources: [
      { label: "ethereum.org: gas and fees", url: "https://ethereum.org/en/developers/docs/gas/" },
      { label: "ethereum.org: scaling", url: "https://ethereum.org/en/developers/docs/scaling/" },
      { label: "ethereum.org: danksharding and blobs", url: "https://ethereum.org/en/roadmap/danksharding/" },
      { label: "L2BEAT: rollup risk summary", url: "https://l2beat.com/scaling/summary" },
    ],
    relatedTerms: ["gas", "gwei", "eip-1559", "rollup", "optimistic-rollup", "zk-rollup", "blob", "sequencer", "bridge"],
    relatedArticles: ["stablecoins-and-bridges", "bitcoin-utxos-and-fees"],
  },
  {
    slug: "perps-funding-liquidations",
    title: "Perps, Funding & Liquidations",
    subtitle: "How a futures contract with no expiry works, and the arithmetic that ends most leveraged trades.",
    category: "DeFi",
    reviewed: REVIEWED,
    summary:
      "Perpetual futures are among the most traded instruments in crypto. They let you bet on a price in either direction with borrowed size. A few lines of arithmetic show why small moves close big positions.",
    sections: [
      {
        id: "what-perps-are",
        heading: "A future that never expires",
        body: [
          "A normal futures contract settles on a fixed date, which pulls its price towards the real one. A perpetual has no date. You post collateral, choose a direction and size, and hold for as long as the collateral covers your losses.",
          "Going long profits if the price rises; going short profits if it falls. Either way you own a contract and not the coin itself.",
        ],
      },
      {
        id: "funding",
        heading: "Funding: the cost of a crowded side",
        body: [
          "With no expiry, something else has to keep the contract near the spot price. That is funding, a payment made directly between traders at set intervals, hourly on some venues and every eight hours on others. When the contract trades above spot, longs pay shorts. Below spot, shorts pay longs.",
          "It is charged on the full position rather than on your collateral. A rate of 0.01% every eight hours is about 11% a year. At 10x leverage, that is about 110% a year of what you put in.",
        ],
        keyTakeaway: "Funding tells you which side is crowded, and it charges that side by position size.",
      },
      {
        id: "liquidation",
        heading: "The liquidation arithmetic",
        body: [
          "With 10x leverage, a move of about 10% against you equals your entire margin. At 20x it is 5%; at 50x it is 2%. Exchanges close the position earlier than that, at a maintenance margin, so the real distance is shorter.",
          "Venues trigger liquidations from a mark price, built from several sources, so one odd trade should not close you out. In thin markets that protection weakens.",
        ],
        bullets: [
          "Isolated margin: only the collateral assigned to that trade is at risk.",
          "Cross margin: the whole account backs every position, so one bad trade can drain the rest.",
        ],
      },
      {
        id: "cascades",
        heading: "Squeezes and cascades",
        body: [
          "A liquidated long is a forced sale. If many longs have similar liquidation prices, the first few push the price into the next ones. That chain reaction is a liquidation cascade. The mirror image, with short sellers forced to buy, is a short squeeze.",
          "High open interest together with one-sided funding shows that the fuel is there. It does not tell you when, or whether, it will ignite.",
        ],
      },
    ],
    sources: [
      { label: "Hyperliquid docs: funding", url: "https://hyperliquid.gitbook.io/hyperliquid-docs/trading/funding" },
      { label: "Hyperliquid docs: liquidations", url: "https://hyperliquid.gitbook.io/hyperliquid-docs/trading/liquidations" },
    ],
    relatedTerms: ["perps", "leverage", "funding-rate", "open-interest", "liquidation-cascade", "short-squeeze", "basis-trade", "clob"],
    relatedArticles: ["lp-slippage-il", "stablecoins-and-bridges"],
  },
  {
    slug: "stablecoins-and-bridges",
    title: "Stablecoins, Wrapped Tokens & Bridges",
    subtitle: "Three ways a token can be a promise, and how each promise breaks.",
    category: "DeFi",
    reviewed: REVIEWED,
    summary:
      "A stablecoin promises a dollar. A wrapped token promises a coin on another chain. A bridge keeps the promise in transit. In each case the question is the same: who has the real asset, and can you get it back?",
    sections: [
      {
        id: "stablecoin-types",
        heading: "What holds the peg",
        body: [
          "There are three broad designs. Fiat-backed coins such as USDC and USDT hold cash and short-term debt with an issuer, who redeems tokens for dollars. Crypto-backed coins such as DAI lock up more collateral than they issue and sell it if its value falls. Synthetic dollars hold crypto and an offsetting short position, and earn or pay funding.",
          "A fourth design, the purely algorithmic coin, relied on a sister token to absorb losses. TerraUSD, the largest, collapsed in May 2022 and took tens of billions of dollars in value with it.",
        ],
      },
      {
        id: "depegs",
        heading: "How pegs slip",
        body: [
          "A peg holds because someone will swap the token for a dollar's worth of assets. When people doubt that, they sell to whoever will buy. In March 2023 USDC fell below 90 cents over a weekend after its issuer disclosed that part of its reserves were at the failed Silicon Valley Bank. It recovered once the deposits were guaranteed.",
          "Issuers of fiat-backed coins can also freeze addresses, and do so for law enforcement. That is a feature of the design and a risk to know about.",
        ],
      },
      {
        id: "wrapped",
        heading: "Wrapped tokens",
        body: [
          "Wrapped SOL and wrapped ETH are simple: the native coin sits in a program on the same chain and comes out one for one. Wrapped bitcoin on Ethereum is different. A custodian or a bridge holds the BTC, and the token is only as good as that holder.",
          "The same name can cover several issuers. Two tokens both labelled USDC on one chain may be the issuer's native version and a bridged copy, with different backing.",
        ],
        keyTakeaway: "Ask who can redeem it. If the answer is a bridge, you hold bridge risk.",
      },
      {
        id: "bridges",
        heading: "Bridges",
        body: [
          "A lock-and-mint bridge holds the original and issues a copy elsewhere, which leaves one large pool of assets to attack. That is why bridges account for some of the largest thefts in crypto, including Ronin and Wormhole in 2022.",
          "Burn-and-mint systems, such as Circle's CCTP for USDC, destroy the token on one chain and issue it natively on another, so there is no pool to rob. Liquidity networks have someone pay you on the far side and settle later.",
        ],
        bullets: [
          "Start from the chain's or the token issuer's own bridge page.",
          "Send a small test amount first.",
          "Have some of the destination chain's native coin ready for fees.",
        ],
      },
    ],
    sources: [
      { label: "ethereum.org: stablecoins", url: "https://ethereum.org/en/stablecoins/" },
      { label: "ethereum.org: bridges", url: "https://ethereum.org/en/bridges/" },
      { label: "Circle: Cross-Chain Transfer Protocol", url: "https://www.circle.com/cross-chain-transfer-protocol" },
    ],
    relatedTerms: ["stablecoin", "depeg", "wrapped-token", "bridge", "delta-neutral", "oracle"],
    relatedArticles: ["ethereum-rollups-and-blobs", "perps-funding-liquidations"],
  },
  {
    slug: "ct-linguistics",
    title: "How Crypto Twitter Talks",
    subtitle: "Where the slang came from, how it is built, and how to read what a post is really doing.",
    category: "Culture & History",
    reviewed: REVIEWED,
    summary:
      "Crypto slang is borrowed from poker, gaming, finance and image boards, then worn down by speed. Its patterns are regular enough to learn, and knowing them helps you tell a joke from a warning from an advert.",
    sections: [
      {
        id: "how-words-form",
        heading: "How the words are made",
        body: ["Most terms come from one of four habits."],
        bullets: [
          "Deliberate misspelling: ser, fren, wen, rekt. The typo signals membership.",
          "Compression: gm, DYOR, NFA, CT, LP. Short enough to type during a trade.",
          "Borrowing: degen from gambling, sniper and PvP from games, whale from casinos, bid and basis from finance.",
          "Blending: hopium, copium, Frankendancer. Two words, one joke.",
        ],
      },
      {
        id: "waves",
        heading: "Each cycle leaves a layer",
        body: [
          "Bitcoin forums came first. 'HODL' began as a typo in a December 2013 Bitcointalk post by someone explaining, after some whisky, why they were bad at trading. 'Hold On for Dear Life' was added later.",
          "The 2020–2021 boom brought yield farming, rug pulls, aping, WAGMI and gm. Solana's memecoin years added a vocabulary about execution: trenches, bundled, migrated, Jito tip. Older layers stay in use, so one post can hold ten years of slang.",
        ],
      },
      {
        id: "same-word-two-meanings",
        heading: "The same word, two meanings",
        body: [
          "Context decides. CTO is a job title at a company and a community takeover on a token chart. 'Cooked' is ruined, though 'he cooked' is praise. 'Based' has nothing to do with Base, the Ethereum rollup, until someone makes the pun.",
          "Solicon's decoder marks words like these as possible matches, because software cannot always tell. Neither can newcomers, and asking is normal.",
        ],
      },
      {
        id: "loaded-words",
        heading: "Words that carry baggage",
        body: [
          "Not everything that spreads is harmless. 'Jeet', used for someone who sells early, overlaps with an ethnic slur against Indians. In 2024 a number of Indian traders publicly asked people to stop using it. Some users insist on an unrelated acronym. 'Paper hands' does the same job without the problem.",
        ],
      },
      {
        id: "reading-posts",
        heading: "Reading what a post is doing",
        body: [
          "Slang can make an advert sound like a friend talking. Useful questions: does this person hold the token, have they said so, and what would they gain if I bought? 'NFA' at the end answers none of them.",
          "Treat urgency ('last chance', 'about to send') as information about the poster. Then go to the chain and check the claims yourself.",
        ],
        keyTakeaway: "Decode the words first, then ask who benefits if you believe them.",
      },
    ],
    sources: [
      { label: "'I AM HODLING', Bitcointalk, December 2013", url: "https://bitcointalk.org/index.php?topic=375643.0" },
      { label: "Know Your Meme: 'jeet' in crypto", url: "https://knowyourmeme.com/memes/jeet-crypto" },
    ],
    relatedTerms: ["gm", "wagmi", "hodl", "ser", "fren", "degen", "based", "cooked", "jeet", "alpha", "shill"],
    relatedArticles: ["anatomy-of-memecoin-launch", "solana-security-playbook"],
  },
];

const WORDS_PER_MINUTE = 200;

/** Reading time measured from the text itself. */
export function readingMinutes(article: EncyclopediaArticle): number {
  const words = article.sections
    .flatMap((s) => [s.heading, ...s.body, ...(s.bullets ?? []), s.keyTakeaway ?? ""])
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function getArticleBySlug(slug: string): EncyclopediaArticle | undefined {
  return ENCYCLOPEDIA_ARTICLES.find((article) => article.slug === slug);
}

export function getArticlesReferencingTerm(termSlug: string): EncyclopediaArticle[] {
  return ENCYCLOPEDIA_ARTICLES.filter((article) => article.relatedTerms.includes(termSlug));
}
