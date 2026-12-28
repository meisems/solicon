// Solicon's launch posts for the Telegram channel (@bullpostek).
// Every claim is strictly true of the site today (publicDocs.ts, decoder.ts, dictionary, encyclopedia, token page).
// No financial promises; $SOLICON has not launched yet. Every post links https://solicon.site.
// Order: logo, banner, pinned intro, bullposts, stats, screen showcases, and the voiced video (sent first & pinned by telegram.mjs).
const SIGN = "https://solicon.site\nSolicon ($SOLICON) · crypto slang dictionary, decoder & encyclopedia · for learning, not financial advice.";
const end = (text) => `${text}\n\n${SIGN}`;

export const POSTS = [
  {
    id: "00-logo",
    kind: "logo",
    caption: end("Solicon. Crypto slang, in plain English."),
  },
  {
    id: "01-banner",
    kind: "banner",
    caption: end("The banner. Two page leaves folded into an S, with the turned page in Solana green."),
  },
  {
    id: "02-intro",
    kind: "type",
    shot: "home",
    pin: true,
    kicker: "Now open",
    head: "Crypto slang, *in plain English.*",
    sub: "A 216-term crypto dictionary, a browser-side slang decoder, and 12 sourced guides across nine ecosystems.",
    caption: `Solicon is live at solicon.site — a plain-English reference for crypto slang.

- 216 dictionary entries across Solana, Bitcoin, Ethereum & L2s, BNB Chain, Hyperliquid & Perps, Sui & Move, Cosmos & Modular, TON & Telegram, and multi-chain slang.
- A slang decoder that runs entirely in your browser: paste a post and read every term word by word. The text never leaves your device.
- 12 short encyclopedia guides explaining how slots, Jito bundles, liquidity pools, rollups, and perps actually work, each with its sources.
- Community suggestions are reviewed and approved by $SOLICON holders and listed automatically once they hit the vote threshold.
- No account, no wallet required to read, works offline once cached.

${SIGN}`,
  },

  // Statements & features
  {
    id: "10-decoder",
    kind: "type",
    shot: "decoder",
    kicker: "The decoder",
    head: "Paste a post. *Read it straight.*",
    sub: "Every slang term explained inline — runs entirely in your browser, never sent anywhere.",
    caption: end("Paste a post, chat message, or launch alert into the decoder. It runs locally in your browser: the text you paste is never sent, stored, or logged."),
  },
  {
    id: "11-glosses",
    kind: "type",
    shot: "decoder",
    kicker: "Reading mode",
    head: "Word by word, *or highlights.*",
    sub: "Switch between inline glosses and highlighted terms, then copy the glossed text in one click.",
    caption: end("Read a post word by word with inline plain-English glosses, or switch to Highlights mode. Click any term to inspect its full definition, or hit Copy with glosses."),
  },
  {
    id: "12-checks",
    kind: "steps",
    shot: "decoder-checks",
    kicker: "Worth checking",
    head: "Risk notes, *not verdicts.*",
    steps: [
      ["Addresses", "Flags Solana, EVM, and Bitcoin addresses to verify character by character"],
      ["Links", "Reminds you claim and mint links are the top wallet-drainer vector"],
      ["Tickers", "Notes that anyone can copy a ticker, plus any caution vocabulary"],
    ],
    caption: end("The decoder's Worth checking panel points out addresses, links, tickers, and risk vocabulary in pasted text. It doesn't look anything up — reading notes, not a safety verdict."),
  },
  {
    id: "13-possible",
    kind: "type",
    shot: "decoder-warning",
    kicker: "Context matters",
    head: "Everyday words, *marked possible.*",
    sub: "Terms like \"bag\" and \"fade\" get a dotted line so you check whether the slang meaning fits.",
    caption: end("Some crypto slang is also ordinary English. The decoder underlines ambiguous words with a dotted line and marks them \"possible\" so context stays in charge."),
  },
  {
    id: "14-longest",
    kind: "type",
    shot: "decoder-warning",
    kicker: "Phrase matching",
    head: "Reads the *whole phrase.*",
    sub: "Matches whole words and prefers the longest phrase, so \"exit liquidity\" is read as one term.",
    caption: end("Instead of chopping phrases apart, the decoder matches whole words and prefers the longest entry — \"exit liquidity\", \"bonding curve\", and \"priority fee\" stay intact."),
  },
  {
    id: "15-chains",
    kind: "type",
    shot: "dict-solana",
    kicker: "Filter by chain",
    head: "Nine ecosystems, *one index.*",
    sub: "Solana, Bitcoin, Ethereum & L2s, BNB Chain, Hyperliquid, Sui, Cosmos, TON, and multi-chain.",
    caption: end("Filter the dictionary by ecosystem or topic: Protocol, Solana Native, Memecoins, DeFi, CT Culture, Trading, or Security & Risk."),
  },
  {
    id: "16-dagger",
    kind: "type",
    shot: "term-caution",
    kicker: "Risk marker",
    head: "The dagger mark *flags risk.*",
    sub: "A † marks words describing scams, losses, or risky behaviour — describing the word, never a project.",
    caption: end("Entries for scams, losses, or risky mechanics carry a dagger (†) in the dictionary. It marks the vocabulary itself so new readers spot warning terms fast."),
  },
  {
    id: "17-entry",
    kind: "type",
    shot: "term",
    kicker: "Every entry",
    head: "Pronunciation, *context, origin.*",
    sub: "IPA phonetics, chain context, real usage examples, etymology, and linked related terms.",
    caption: end("Every term gets its own clean page with IPA pronunciation, part of speech, ecosystem, plain-English definition, chain context, example sentence, origin, and related words."),
  },
  {
    id: "18-search",
    kind: "type",
    shot: "dictionary",
    kicker: "Instant search",
    head: "Press slash. *Find it fast.*",
    sub: "Searches headwords, aliases, and definitions — with fuzzy \"Did you mean\" suggestions.",
    caption: end("Hit / from anywhere to jump to search. Solicon checks headwords, nicknames, and definitions, and suggests close spellings when nothing matches exactly."),
  },
  {
    id: "19-urls",
    kind: "type",
    shot: "term",
    kicker: "Shareable",
    head: "Every entry has *its own link.*",
    sub: "Bookmark a term, a guide, a filtered chain view, or a search query right in the URL.",
    caption: end("Every term, guide, doc page, search, and filter lives in the address bar. Built as one static HTML file per page so links load fast and share cleanly."),
  },
  {
    id: "20-guides",
    kind: "type",
    shot: "guide",
    kicker: "Encyclopedia",
    head: "How it *actually works.*",
    sub: "Short, sourced guides on slots, Jito bundles, memecoin launches, rent, rollups, and perps.",
    caption: end("Each of the 12 encyclopedia guides lists its primary sources, its last-checked date, reading time, related dictionary words, and next reads."),
  },
  {
    id: "21-offline",
    kind: "type",
    shot: "docs-decoder",
    kicker: "Offline PWA",
    head: "Works *without internet.*",
    sub: "Open once while online and the dictionary, guides, and decoder stay saved on your device.",
    caption: end("A versioned service worker saves the whole reference for offline reading. Updates show an \"Update now\" notice without wiping your experience."),
  },
  {
    id: "22-privacy",
    kind: "type",
    shot: "docs-privacy",
    kicker: "Privacy",
    head: "No accounts. *No trackers.*",
    sub: "No analytics, no advertising cookies, no third-party font CDNs. Self-hosted end to end.",
    caption: end("Solicon ships with zero analytics, zero ad cookies, and self-hosted Newsreader, Plus Jakarta Sans, and JetBrains Mono fonts. Raw IP addresses are never written to our database."),
  },
  {
    id: "23-wallet",
    kind: "type",
    shot: "token",
    kicker: "No wallet needed",
    head: "Read freely. *Sign nothing.*",
    sub: "Connecting a Solana wallet only shows your public address on device — never a signature.",
    caption: end("Nothing on Solicon is gated behind a wallet. If you connect one, it only displays your public address locally; Solicon never asks for a signature, transaction, or recovery phrase."),
  },
  {
    id: "24-community",
    kind: "type",
    shot: "submit",
    kicker: "Holder review",
    head: "Approved by holders. *Listed automatically.*",
    sub: "Submitted entries enter the $SOLICON review queue and go live automatically once they reach the vote threshold.",
    caption: end("Found a term helpful? Vote it up. Missing a word? Suggest an entry — $SOLICON holders review and approve it by signed message, and once it hits the required votes (default 5), it lists automatically."),
  },
  {
    id: "25-token",
    kind: "type",
    shot: "token",
    kicker: "$SOLICON status",
    head: "Not launched *yet.*",
    sub: "There is no mint address today. Holder approval voting activates once the official mint is live.",
    caption: end("$SOLICON is not live yet. The token page shows a mint address only when officially set — until then, anything trading under that name is unrelated, and holder approval voting stays paused. Reading stays free either way."),
  },
  {
    id: "26-api",
    kind: "type",
    shot: "docs-api",
    kicker: "Open endpoints",
    head: "Six small *JSON routes.*",
    sub: "/api/config, /api/terms, votes, submissions, and holder-signed auto-listing approval.",
    caption: end("The entire backend is six documented JSON endpoints backed by Cloudflare D1: config, term votes, submissions queue, and Ed25519 + on-chain $SOLICON balance verification for holder approvals."),
  },
  {
    id: "27-themes",
    kind: "type",
    shot: "home-light",
    kicker: "Two editions",
    head: "Paper by day, *obsidian by night.*",
    sub: "Archival Folio and Obsidian Terminal themes with a diagonal page-turn transition.",
    caption: end("Switch between Archival Folio (warm paper) and Obsidian Terminal (dark) with a diagonal page-turn wipe. Your choice stays in your browser."),
  },

  // Stats (exact verified counts from npm run check & src/data/lexicon.ts)
  {
    id: "40-terms",
    kind: "stat",
    shot: "dictionary",
    stat: "216",
    unit: "crypto slang terms defined",
    head: "Every word, *plainly told.*",
    caption: end("216 crypto slang terms across nine ecosystems — searchable, cross-linked, and offline-ready."),
  },
  {
    id: "41-guides",
    kind: "stat",
    shot: "encyclopedia",
    stat: "12",
    unit: "sourced encyclopedia guides",
    head: "Sources *cited & dated.*",
    caption: end("12 short encyclopedia guides covering Solana, Bitcoin, Ethereum rollups, DeFi pools, perps, bridges, and security."),
  },
  {
    id: "42-chains",
    kind: "stat",
    shot: "dict-solana",
    stat: "9",
    unit: "ecosystems covered",
    head: "Beyond *one chain.*",
    caption: end("Solana, Bitcoin, Ethereum & L2s, BNB Chain, Hyperliquid & Perps, Sui & Move, Cosmos & Modular, TON & Telegram, and multi-chain slang."),
  },

  // Site screens
  {
    id: "50-home",
    kind: "shot",
    shot: "home",
    head: "The workbench, *live.*",
    caption: end("The home dashboard: instant search, inline post decoder, browseable term shelves, word of the day, and quick guide links."),
  },
  {
    id: "51-decoder",
    kind: "shot",
    shot: "decoder-warning",
    head: "The decoder, *in action.*",
    caption: end("Live slang decoding with inline glosses, clickable definitions, Copy with glosses, and the Worth checking panel."),
  },
  {
    id: "52-dictionary",
    kind: "shot",
    shot: "dictionary",
    head: "Full A–Z *index.*",
    caption: end("The complete A–Z dictionary with chain and topic filters, jump-to-letter rail, and dagger risk markers."),
  },
  {
    id: "53-encyclopedia",
    kind: "shot",
    shot: "encyclopedia",
    head: "The *encyclopedia.*",
    caption: end("Twelve sourced guides grouped by topic, with reading times and instant search."),
  },
  {
    id: "54-day",
    kind: "shot",
    shot: "home-light",
    head: "Archival *folio.*",
    caption: end("The day theme: warm archival paper, ink typography, and crisp Solana green accents."),
  },
  {
    id: "55-phone",
    kind: "shot",
    shot: "phone",
    head: "In your *pocket.*",
    caption: end("Built for phones, tablets, and desktops — with slide-out navigation and offline reading."),
  },

  // Video (sent first & pinned by telegram.mjs)
  {
    id: "90-video",
    kind: "video",
    pin: true,
    caption: `Solicon: crypto slang, in plain English

A dictionary, in-browser slang decoder, and sourced encyclopedia across nine ecosystems.

1. Search. 216 terms across Solana, Bitcoin, Ethereum & L2s, BNB Chain, Hyperliquid, Sui, Cosmos, TON, and multi-chain slang.
2. Decode. Paste any post and read it word by word in your browser. Your text never leaves your device.
3. Check. Flags addresses, links, tickers, and risk vocabulary as reading notes.
4. Learn. 12 short guides with primary sources cited.
5. Holder review. $SOLICON holders review and approve submitted entries — once an entry hits the vote threshold, it lists automatically.
6. Offline-ready. No accounts, no trackers, no wallet needed to read.

$SOLICON has not launched yet — there is no mint address today.

${SIGN}`,
  },
];
