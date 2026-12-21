// Explicit public documentation allowlist (R06).
// Private operator procedures, secrets, and infrastructure identifiers live
// strictly outside src/ (in docs/DEPLOY.md) and are never bundled here.

export interface PublicDocSection {
  id: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  codeBlock?: { label: string; content: string };
}

export const PUBLIC_DOCS: PublicDocSection[] = [
  {
    id: "overview",
    title: "What Solicon Is",
    summary:
      "Solicon ($LEX) is a public reference combining an interactive Solana & crypto slang dictionary, a live CT tweet decoder, and a structured Solana encyclopedia.",
    paragraphs: [
      "The core curated dictionary, encyclopedia articles, and slang decoder are embedded directly in the web app for fast offline-friendly reading with zero login required.",
      "Community upvotes and new entry suggestions are backed by an optional Cloudflare D1 database when configured by the site operator. If the database is unavailable or unconfigured in a local preview, the app stays readable in seed-only mode and reports that status honestly.",
    ],
  },
  {
    id: "dictionary-and-shortcuts",
    title: "Using the Dictionary",
    summary:
      "Filter by category, jump across the A–Z index rail, or press / anywhere to search instantly.",
    paragraphs: [
      "Each entry includes phonetic pronunciation, part of speech, signal classification (Solana Core, Neutral, or Caution), plain-English definition, Solana-specific context, usage example, etymology, and clickable related terms.",
      "Clicking a term opens its full reference modal, which also links directly to any Encyclopedia guides that reference the term.",
    ],
    bullets: [
      "Press / to focus the Dictionary search input immediately.",
      "Press Escape to close any open modal or detail drawer.",
      "Use the A–Z index rail to narrow terms by starting letter; click again to clear.",
      "Click any upvote button to record a community vote (deduplicated per network hash).",
    ],
  },
  {
    id: "encyclopedia",
    title: "Using the Encyclopedia",
    summary:
      "Structured, long-form Solana explainers cross-linked directly to Dictionary headwords.",
    paragraphs: [
      "Encyclopedia guides cover Solana architecture (Proof of History, slots, epochs, SPL tokens, ATAs, rent, validators, LSTs), execution and MEV, memecoin launch mechanics, security hygiene, DeFi pools, and Crypto Twitter linguistics.",
      "Every article includes section navigation, highlighted key takeaways, and clickable Referenced Lexicon Terms chips that jump straight into the corresponding Dictionary entry.",
    ],
  },
  {
    id: "decoder",
    title: "Slang Decoder",
    summary:
      "Paste any Solana tweet, chat snippet, or thread to highlight and translate recognized slang in real time.",
    paragraphs: [
      "The decoder runs 100% client-side inside your browser — pasted text is never sent to any backend server, stored, or logged.",
      "Matching uses a case-insensitive longest-match-first rule over all Dictionary terms and aliases with alphanumeric word boundaries, so multi-word phrases like 'exit liquidity' or 'cooked RPC' win over shorter contained words.",
    ],
    bullets: [
      "Click, tap, or keyboard-focus any highlighted phrase to inspect its inline gloss card.",
      "Use the built-in sample tweets to test the decoder in one click.",
      "Spot a missing slang word? Use the Submit Missing Slang action right below the breakdown.",
    ],
  },
  {
    id: "submissions-and-voting",
    title: "Community Submissions & Voting",
    summary:
      "How term/topic suggestions and upvotes are validated, moderated, and rate-limited.",
    paragraphs: [
      "Anyone can suggest a new Dictionary slang term or an Encyclopedia topic idea. Submissions enter a pending moderation queue (`status = pending`) and are never injected blindly into public pages without editorial review.",
      "To prevent spam and preserve free-tier limits, upvotes are deduplicated per hashed IP + term slug and write routes apply fixed-window rate limits (30 votes/hour and 5 submissions/hour per hashed network address).",
    ],
  },
  {
    id: "wallet-and-token",
    title: "Wallet & $LEX Token Status",
    summary:
      "Standard Solana wallet detection and truthful token launch boundaries.",
    paragraphs: [
      "Solicon detects Solana Wallet Standard browser extensions (such as Phantom, Solflare, and Backpack) directly in your browser. Connecting a wallet only shares your public address for display — Solicon never requests transaction signing or private keys in v1.",
      "The $LEX token status shown on the Token page reads live from `/api/config`. When no mint address is configured, the page truthfully displays a Pre-Launch (TBD) state with zero fabricated prices, charts, or market caps. Proposed utilities are explicitly labeled as planned roadmap items.",
    ],
  },
  {
    id: "privacy-and-caching",
    title: "Privacy, Storage & Caching Policy",
    summary:
      "What Solicon stores, how long it stays, and how responses are cached.",
    paragraphs: [
      "Solicon uses zero third-party analytics trackers, zero external font CDNs, and zero ad cookies. Theme preference (`solicon-theme`) is saved strictly in browser `localStorage`.",
      "When rate limiting runs on the backend, client IP addresses are combined with a server-side salt and hashed with SHA-256 before writing temporary rate-limit counters; raw IP addresses are never stored in D1. Expired rate-limit buckets are purged daily by a scheduled cleanup task.",
    ],
    bullets: [
      "Hashed JS/CSS/font assets under /assets/*: Cache-Control: public, max-age=31536000, immutable.",
      "HTML routes and /theme-init.js: Cache-Control: no-cache (revalidate on deploy).",
      "All /api/* JSON endpoints: Cache-Control: no-store (never cached by browsers or shared CDNs).",
    ],
  },
  {
    id: "public-api",
    title: "Public API Reference",
    summary:
      "Read and write endpoints exposed by the Solicon Worker.",
    paragraphs: [
      "All responses return `application/json` with `X-Content-Type-Options: nosniff` and `Cache-Control: no-store`. State-changing `POST` requests enforce same-origin checks when an `Origin` header is present.",
    ],
    codeBlock: {
      label: "Endpoints",
      content: `GET  /api/config             -> { siteName, tokenSymbol, tokenMint, tokenLaunched, hasDatabase }
GET  /api/terms              -> { votes, pendingCount, storageMode }
POST /api/terms/:slug/vote   -> { slug, votes, alreadyVoted }   (30 req / hr / hashed IP)
POST /api/submissions        -> 201 { id, status: "pending" }    (5 req / hr / hashed IP, <= 4096 B)`,
    },
  },
  {
    id: "troubleshooting",
    title: "Limitations & Troubleshooting",
    summary:
      "Known boundaries in v1 and quick steps for common issues.",
    paragraphs: [
      "If no Solana wallet is detected when clicking Connect Wallet, install a Wallet Standard compatible browser extension (or refresh after unlocking it). Mobile wallets without an in-app browser extension cannot connect through desktop browser extensions.",
      "If upvotes or submissions show a service-unavailable notice, either the local D1 database has not been migrated or the site is running in static preview mode. You can still browse the full Dictionary, read every Encyclopedia article, and run the Slang Decoder offline.",
    ],
  },
];
