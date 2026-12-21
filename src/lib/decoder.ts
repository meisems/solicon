import { LEXICON_ENTRIES, type LexiconEntry } from "../data/lexicon";

export interface DecoderSegment {
  type: "text" | "match";
  value: string;
  entry?: LexiconEntry;
}

export interface DecodedResult {
  segments: DecoderSegment[];
  uniqueEntries: LexiconEntry[];
  totalMatches: number;
}

export interface SampleTweet {
  id: string;
  label: string;
  text: string;
}

export const SAMPLE_TWEETS: SampleTweet[] = [
  {
    id: "trench-launch",
    label: "Trench launch",
    text: "gm anons. Bumped my jito tip and priority fee because the public endpoint was a cooked RPC. Token hit 95% on the bonding curve, migrated cleanly with burn LP, early jeets got shaken out, and the CTO is about to send it. NFA / DYOR.",
  },
  {
    id: "security-alert",
    label: "Security warning",
    text: "Careful ser — always check the CA before you ape. That chart looks like a runner, but 38% is bundled, freeze authority is still live (possible honeypot), and the KOL posting it is recruiting exit liquidity. Don't get rekt.",
  },
  {
    id: "defi-yield",
    label: "DeFi & MEV",
    text: "Parked half my SOL into an LST to skip epoch cooldowns and farmed yield in a concentrated LP. Forgot to tighten slippage on the rebalance swap and got sandwiched by MEV. Classic impermanent loss + fee lesson.",
  },
  {
    id: "ct-vibes",
    label: "CT sentiment",
    text: "Pure PvP chop today, total goblin town vibes. Half the timeline is calling every move a psyop or pure LARP while bagholders cope and seethe. If you're down bad, close the charts and touch grass, fren. WAGMI.",
  },
  {
    id: "btc-eth-l2",
    label: "Bitcoin & ETH L2s",
    text: "Bitcoin mempool cleared after the Runes and Ordinals hype, so I consolidated UTXOs and kept stacking sats in cold storage. On Ethereum, blobs cut rollup fees below a cent — just revoke any stale infinite approval before escaping the dark forest.",
  },
  {
    id: "perps-ct",
    label: "Perps & CT culture",
    text: "Don't midcurve a god candle after open interest spikes with deeply negative funding rate — classic short squeeze fuel on perps. Stay delta-neutral, avoid roundtripping a 10x bag, and ignore FUD. Based and SAFU.",
  },
];

interface PatternToken {
  phrase: string;
  entry: LexiconEntry;
}

let cachedRegex: RegExp | null = null;
let cachedLookup: Map<string, LexiconEntry> | null = null;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getMatcher() {
  if (cachedRegex && cachedLookup) {
    return { regex: cachedRegex, lookup: cachedLookup };
  }

  const tokens: PatternToken[] = [];
  const lookup = new Map<string, LexiconEntry>();

  for (const entry of LEXICON_ENTRIES) {
    const variants = [entry.term, ...entry.aliases];
    for (const raw of variants) {
      const normalized = raw.trim().toLowerCase();
      if (!normalized || normalized.length < 2) continue;
      if (!lookup.has(normalized)) {
        lookup.set(normalized, entry);
        tokens.push({ phrase: normalized, entry });
      }
    }
  }

  // Longest-match-first so multi-word phrases ("exit liquidity", "cooked rpc")
  // win over shorter contained tokens ("lp", "rpc", "cooked").
  tokens.sort((a, b) => b.phrase.length - a.phrase.length);

  const alternation = tokens.map((t) => escapeRegex(t.phrase)).join("|");
  // Match only on non-alphanumeric boundaries so short terms like "ca" or "lp"
  // do not trigger inside ordinary words like "scam" or "help".
  cachedRegex = new RegExp(`(?<![A-Za-z0-9])(${alternation})(?![A-Za-z0-9])`, "gi");
  cachedLookup = lookup;

  return { regex: cachedRegex, lookup };
}

export function decodeSlangText(input: string): DecodedResult {
  const trimmed = input;
  if (!trimmed.trim()) {
    return { segments: [], uniqueEntries: [], totalMatches: 0 };
  }

  const { regex, lookup } = getMatcher();
  regex.lastIndex = 0;

  const segments: DecoderSegment[] = [];
  const seenSlugs = new Set<string>();
  const uniqueEntries: LexiconEntry[] = [];
  let lastIndex = 0;
  let totalMatches = 0;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(trimmed)) !== null) {
    const start = match.index;
    const rawText = match[0];
    const entry = lookup.get(rawText.toLowerCase());
    if (!entry) continue;

    if (start > lastIndex) {
      segments.push({
        type: "text",
        value: trimmed.slice(lastIndex, start),
      });
    }

    segments.push({
      type: "match",
      value: rawText,
      entry,
    });

    totalMatches += 1;
    if (!seenSlugs.has(entry.slug)) {
      seenSlugs.add(entry.slug);
      uniqueEntries.push(entry);
    }

    lastIndex = start + rawText.length;
  }

  if (lastIndex < trimmed.length) {
    segments.push({
      type: "text",
      value: trimmed.slice(lastIndex),
    });
  }

  return { segments, uniqueEntries, totalMatches };
}
