// Explicit public documentation allowlist (R06).
// Operator procedures, secrets and infrastructure identifiers live in
// docs/DEPLOY.md and are never bundled here.

export interface PublicDocSection {
  id: string;
  group: "Start Here" | "Guides" | "Platform";
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  codeBlock?: { label: string; content: string };
}

export const PUBLIC_DOCS: PublicDocSection[] = [
  {
    id: "overview",
    group: "Start Here",
    title: "What Solicon is",
    summary: "A dictionary of crypto slang, a decoder that reads posts for you, and an encyclopedia of short guides.",
    paragraphs: [
      "Everything you read here ships with the site itself. There is no account, and nothing is behind a wallet.",
      "Votes and suggestions are the only parts that need a server. When it cannot be reached, those buttons switch off and the rest keeps working.",
      "The two paper-textured backgrounds were made with an AI image generator.",
    ],
  },
  {
    id: "troubleshooting",
    group: "Start Here",
    title: "Help and known limits",
    summary: "What to try when something does not work.",
    paragraphs: ["Definitions are written by people and slang moves quickly. If one is wrong or out of date, use Suggest an entry."],
    bullets: [
      "No wallet found: the wallet list only shows wallets that announce themselves to this browser. On a phone, open the site inside your wallet app's own browser.",
      "Votes show a dash: the vote service cannot be reached. Reading is not affected.",
      "Offline reading does not work: open the site once while online and wait for “Saved for offline reading” in the menu. Private windows often block this.",
      "The decoder missed a word: it only knows terms and spellings in the dictionary.",
    ],
  },
  {
    id: "dictionary",
    group: "Guides",
    title: "Using the dictionary",
    summary: "Search, filter, and link to any entry.",
    paragraphs: [
      "Search looks at headwords, other spellings and definitions, with the closest match first. If nothing matches, it suggests words with a similar spelling.",
      "Each entry has its own address, so you can bookmark it or send it to someone. Searches and filters are kept in the address too.",
      "A dagger (†) marks words for scams, losses or risky behaviour. It describes the word, not any particular project.",
    ],
    bullets: [
      "Press `/` to jump to search.",
      "Press Enter in the search box to open the top result.",
      "Press Escape to close a menu or window.",
    ],
  },
  {
    id: "encyclopedia",
    group: "Guides",
    title: "Using the encyclopedia",
    summary: "Longer explanations of how things work, with sources.",
    paragraphs: [
      "Each guide lists the sources it relies on and the date it was last checked. Networks change their rules and fees, so check the source before you rely on a number.",
      "Reading times assume about 200 words a minute.",
    ],
  },
  {
    id: "decoder",
    group: "Guides",
    title: "Using the decoder",
    summary: "Paste a post and read it with every slang term explained.",
    paragraphs: [
      "The decoder runs entirely in your browser. The text you paste is not sent, stored or logged.",
      "It matches whole words and prefers the longest phrase, so “exit liquidity” is read as one term.",
      "Some slang is also ordinary English, such as “bag” or “fade”. Those words get a dotted line and are marked “possible”, because only the context can tell you which meaning applies.",
      "It also points out addresses, links and tickers. It does not look any of them up, so it cannot tell you whether one is safe.",
    ],
  },
  {
    id: "submissions",
    group: "Platform",
    title: "Votes and suggestions",
    summary: "What happens when you vote or suggest an entry.",
    paragraphs: [
      "A vote means “I found this useful”. Each network address can vote once per entry and up to 30 times an hour. People who share a connection may share that limit.",
      "Suggestions enter the review queue. Non-holders can vote (+1, deduped by hashed network address), and verified $SOLICON holders vote with 3× weight (+3, deduped by wallet). Once an entry reaches 15 votes (or 5 holder votes), it is listed automatically. The submission limit is 5 an hour. Please do not include personal information.",
    ],
  },
  {
    id: "wallet-token",
    group: "Platform",
    title: "Wallets and $SOLICON",
    summary: "What connecting a wallet does, and where the token stands.",
    paragraphs: [
      "Connecting a wallet shows your public address on this device. Reading never needs a signature, transaction, or recovery phrase. Solicon only asks for a free off-chain message signature if you choose to approve a community submission as a $SOLICON holder.",
      "The $SOLICON page shows a mint address only when one has been officially set. Until then it says the token has not launched and holder approval voting remains paused.",
    ],
  },
  {
    id: "privacy-caching",
    group: "Platform",
    title: "Privacy and storage",
    summary: "What is stored, where, and for how long.",
    paragraphs: ["Solicon has no analytics, advertising cookies or third-party fonts."],
    bullets: [
      "In your browser: your theme (`solicon-theme`), the entries you voted for (`solicon-voted`), and a copy of the site for offline reading. Clearing site data removes all three.",
      "When you vote: we store a one-way hash made from your network address, a secret and the entry name. It prevents double votes and is kept for as long as the vote counts.",
      "When you vote or send a suggestion: a separate hashed counter enforces the hourly limit. Expired counters are deleted daily.",
      "When you send a suggestion: we store what you typed, plus your wallet address if you chose to attach it.",
      "Your raw network address is never written to our database. Cloudflare, which hosts the site, processes it to deliver pages.",
      "Pages check for a newer version on each visit. API responses are never cached.",
    ],
  },
  {
    id: "api",
    group: "Platform",
    title: "API",
    summary: "The six endpoints behind votes, submissions, and holder review.",
    paragraphs: [
      "Responses are JSON and are never cached. Requests that change something are refused when they come from another website.",
      "Errors have the form `{ \"error\": \"…\" }`. An unknown entry returns 404, an invalid signature returns 401, a non-holder or pre-launch approval returns 403, a reached limit returns 429, and 503 means the database is unavailable.",
    ],
    codeBlock: {
      label: "Endpoints",
      content: `GET /api/config
  siteName, tokenSymbol, tokenMint, tokenLaunched, approvalThreshold, holderVoteWeight, hasDatabase

GET /api/terms
  votes, pendingCount, storageMode

POST /api/terms/:slug/vote
  slug, votes, alreadyVoted
  30 an hour per network address

GET /api/submissions
  pending, approved, threshold, holderVoteWeight, storageMode

POST /api/submissions
  201: id, entryType, status "pending", approvals, threshold
  5 an hour per network address, 4096 bytes at most

POST /api/submissions/:id/approve
  Community vote (+1, hashed IP) or signed $SOLICON holder vote (+3, wallet + on-chain balance)
  Auto-lists entry at threshold (15 votes / 5 holder votes)`,
    },
  },
];

export function getDocById(id: string): PublicDocSection | undefined {
  return PUBLIC_DOCS.find((doc) => doc.id === id);
}
