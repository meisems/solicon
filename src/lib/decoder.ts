import { LEXICON_ENTRIES, type LexiconEntry } from "../data/lexicon";
import { GLOSSES } from "../data/glosses";

export type TokenKind = "solana-address" | "evm-address" | "bitcoin-address" | "link" | "ticker";

export type DecoderSegment =
  | { type: "text"; value: string }
  | { type: "token"; value: string; kind: TokenKind }
  | { type: "match"; value: string; entry: LexiconEntry; ambiguous: boolean };

export interface DecodedResult {
  segments: DecoderSegment[];
  uniqueEntries: LexiconEntry[];
  /** Slugs only ever matched through an everyday English word. */
  ambiguousSlugs: Set<string>;
  totalMatches: number;
  tokens: { kind: TokenKind; value: string }[];
}

export interface SampleTweet {
  id: string;
  label: string;
  text: string;
}

export const SAMPLE_TWEETS: SampleTweet[] = [
  {
    id: "trench-launch",
    label: "Launch",
    text: "gm anons. Bumped my jito tip and priority fee because the public endpoint was a cooked RPC. Token hit 95% on the bonding curve, migrated cleanly with burn LP, paper hands got shaken out, and the CTO is about to send it. NFA / DYOR.",
  },
  {
    id: "security-alert",
    label: "Warning",
    text: "Careful ser — always check the CA before you ape. That chart looks like a runner, but 38% is bundled, freeze authority is still live (possible honeypot), and the KOL posting it is recruiting exit liquidity. Don't get rekt.",
  },
  {
    id: "defi-yield",
    label: "DeFi",
    text: "Parked half my SOL into an LST to skip epoch cooldowns and farmed yield in a concentrated LP. Forgot to tighten slippage on the rebalance swap and got sandwiched by MEV. Classic impermanent loss + fee lesson.",
  },
  {
    id: "ct-vibes",
    label: "Mood",
    text: "Pure PvP chop today, total goblin town vibes. Half the timeline is calling every move a psyop or pure LARP while bagholders cope and seethe. If you're down bad, close the charts and touch grass, fren. WAGMI.",
  },
  {
    id: "btc-eth-l2",
    label: "Bitcoin & Ethereum",
    text: "Bitcoin mempool cleared after the Runes and Ordinals hype, so I consolidated UTXOs and kept stacking sats in cold storage. On Ethereum, blobs cut rollup fees below a cent — just revoke any stale infinite approval before escaping the dark forest.",
  },
  {
    id: "perps-ct",
    label: "Perps",
    text: "Don't midcurve a god candle after open interest spikes with deeply negative funding rate — classic short squeeze fuel on perps. Stay delta-neutral, avoid roundtripping a 10x bag, and ignore FUD. Based and SAFU.",
  },
];

/** Verb and plural forms people actually type, beyond the listed aliases. */
const EXTRA_FORMS: Record<string, string[]> = {
  ape: ["apes", "aped in", "aping in"],
  airdrop: ["airdropping"],
  bagholder: ["bagholding"],
  bridge: ["bridges", "bridged"],
  bundled: ["bundles", "bundling"],
  cooked: ["so cooked"],
  cope: ["coping"],
  drainer: ["drainers"],
  fade: ["fades"],
  farm: ["farms", "farmed"],
  fomo: ["fomo'd", "fomo in"],
  hodl: ["hodled", "hodlers"],
  honeypot: ["honeypots", "honeypotted"],
  larp: ["larps"],
  "rug-pull": ["rugs", "rugging", "rug pulled", "rugpull"],
  roundtrip: ["roundtripping"],
  sandwich: ["sandwiches", "sandwiching"],
  shill: ["shills", "shilled"],
  sniper: ["sniped", "sniping"],
};

/**
 * Words that are also ordinary English. They only count as slang when the text
 * shows other evidence of being about crypto, and the UI marks them as possible.
 */
const EVERYDAY_WORDS = new Set(
  `alpha anon anons ape apes aping bag based bid bidding blink blinks blob blobs bridge bridged bridges
  bridging bundle bundled bundles bundling burner cabal caller chop choppy cliff coping cooked cope ct cto curve
  drained epoch epochs fade faded fades fading farm farmed farming farms faucet finalized funding gas graduated
  gem halving hedged inscribe inscription inscriptions leverage leveraged meta metas migrated migration
  moon narrative narratives normie oracle oracles ordinal pleb plebs points presale presales rent revoke rug
  rugged rugs rune runes runner runners sandwich sandwiched sandwiches seethe seething sending shill shilling
  shrimp slip slot slots snapshot snapshots snipe sniped sniper snipers sniping squeezed trenches underwater
  unlock vesting whale whales wick wicks wrecked yield mooning dox rekt's slashed whitelist whitelisted`.split(/\s+/),
);

/** Two-letter forms that are only safe in capitals ("il", "oi", "mm"). */
const CAPITALS_ONLY = new Set(["il", "oi", "mm", "ln", "da", "mc", "ca", "ct"]);

/** Headwords too common to match alone; their longer aliases still match. */
const NEVER_ALONE = new Set(["move", "flip", "tip", "4!", "lightning", "points", "meta", "gas price"]);

/** Plain words that show the text is about crypto even without slang. */
const CRYPTO_ANCHOR =
  /(?:^|[^\p{L}\p{N}])(?:crypto|tokens?|coins?|memecoins?|altcoins?|wallets?|sol|btc|eth|bnb|usdc|usdt|bitcoin|solana|ethereum|nfts?|on-?chain|charts?|liquidity|blockchain|defi|holders?|launchpad|swap(?:s|ped)?)(?![\p{L}\p{N}])/iu;

const TOKEN_RE =
  /https?:\/\/[^\s<>"']+|0x[0-9a-fA-F]{40}(?![0-9a-zA-Z])|bc1[02-9ac-hj-np-z]{25,87}|[1-9A-HJ-NP-Za-km-z]{32,44}(?![0-9a-zA-Z])|\$[A-Za-z][A-Za-z0-9]{1,11}(?![A-Za-z0-9])|@[A-Za-z0-9_]{2,}/g;

function classifyToken(value: string): TokenKind | null {
  if (value.startsWith("http")) return "link";
  if (value.startsWith("@")) return null; // A handle is not slang and needs no note.
  if (value.startsWith("$")) return "ticker";
  if (value.startsWith("0x")) return "evm-address";
  if (value.startsWith("bc1")) return "bitcoin-address";
  // Real base58 keys mix cases and digits; a long plain word does not.
  return /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value) ? "solana-address" : null;
}

function keyOf(value: string): string {
  return value.toLowerCase().replace(/[’‘]/g, "'").replace(/[\s-]+/g, " ").trim();
}

let matcher: { regex: RegExp; lookup: Map<string, LexiconEntry> } | null = null;

function getMatcher() {
  if (matcher) return matcher;
  const lookup = new Map<string, LexiconEntry>();
  const add = (raw: string, entry: LexiconEntry) => {
    const key = keyOf(raw);
    if (key.length >= 2 && !NEVER_ALONE.has(key) && !lookup.has(key)) lookup.set(key, entry);
  };
  // Headwords first, so an alias can never hide another entry's own name.
  for (const entry of LEXICON_ENTRIES) add(entry.term, entry);
  for (const entry of LEXICON_ENTRIES) {
    entry.aliases.forEach((alias) => add(alias, entry));
    EXTRA_FORMS[entry.slug]?.forEach((form) => add(form, entry));
  }
  for (const entry of LEXICON_ENTRIES) {
    if (entry.partOfSpeech !== "noun" && entry.partOfSpeech !== "acronym") continue;
    const key = keyOf(entry.term);
    if (key.length >= 3 && !key.endsWith("s")) add(`${key}s`, entry);
  }

  // Longest first, so "exit liquidity" and "cooked RPC" beat their parts.
  const alternation = Array.from(lookup.keys())
    .sort((a, b) => b.length - a.length)
    .map((key) =>
      key
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replace(/ /g, "[\\s-]+")
        .replace(/'/g, "['’‘]"),
    )
    .join("|");
  // The left boundary is checked in code: older Safari cannot parse lookbehind.
  matcher = { regex: new RegExp(`(?:${alternation})(?![\\p{L}\\p{N}])`, "giu"), lookup };
  return matcher;
}

const WORD_CHAR = /[\p{L}\p{N}]/u;

function matchSlang(text: string): DecoderSegment[] {
  const { regex, lookup } = getMatcher();
  const out: DecoderSegment[] = [];
  let last = 0;
  regex.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    const raw = m[0];
    const key = keyOf(raw);
    const entry = lookup.get(key);
    const midWord = m.index > 0 && WORD_CHAR.test(text[m.index - 1]);
    if (!entry || midWord || (CAPITALS_ONLY.has(key) && raw !== raw.toUpperCase())) {
      regex.lastIndex = m.index + 1;
      continue;
    }
    if (m.index > last) out.push({ type: "text", value: text.slice(last, m.index) });
    out.push({ type: "match", value: raw, entry, ambiguous: EVERYDAY_WORDS.has(key) });
    last = m.index + raw.length;
  }
  if (last < text.length) out.push({ type: "text", value: text.slice(last) });
  return out;
}

export function decodeSlangText(input: string): DecodedResult {
  const segments: DecoderSegment[] = [];
  const tokens: DecodedResult["tokens"] = [];
  if (input.trim()) {
    let last = 0;
    for (const m of input.matchAll(TOKEN_RE)) {
      const kind = classifyToken(m[0]);
      if (!kind && !m[0].startsWith("@")) continue;
      if (m.index > last) segments.push(...matchSlang(input.slice(last, m.index)));
      if (kind) {
        segments.push({ type: "token", value: m[0], kind });
        tokens.push({ kind, value: m[0] });
      } else {
        segments.push({ type: "text", value: m[0] });
      }
      last = m.index + m[0].length;
    }
    if (last < input.length) segments.push(...matchSlang(input.slice(last)));
  }

  const isCrypto =
    tokens.some((t) => t.kind !== "link") ||
    segments.some((s) => s.type === "match" && !s.ambiguous) ||
    CRYPTO_ANCHOR.test(input);

  const uniqueEntries: LexiconEntry[] = [];
  const ambiguousSlugs = new Set<string>();
  const certain = new Set<string>();
  let totalMatches = 0;
  const kept = segments.map((seg): DecoderSegment => {
    if (seg.type !== "match") return seg;
    if (seg.ambiguous && !isCrypto) return { type: "text", value: seg.value };
    totalMatches += 1;
    if (!uniqueEntries.includes(seg.entry)) uniqueEntries.push(seg.entry);
    (seg.ambiguous ? ambiguousSlugs : certain).add(seg.entry.slug);
    return seg;
  });
  certain.forEach((slug) => ambiguousSlugs.delete(slug));

  return { segments: kept, uniqueEntries, ambiguousSlugs, totalMatches, tokens };
}

/** Text with a short gloss after the first use of each term, for copying. */
export function toGlossedText(result: DecodedResult): string {
  const seen = new Set<string>();
  return result.segments
    .map((seg) => {
      if (seg.type !== "match" || seen.has(seg.entry.slug)) return seg.value;
      seen.add(seg.entry.slug);
      return `${seg.value} [${GLOSSES[seg.entry.slug]}]`;
    })
    .join("");
}
