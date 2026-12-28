import { TERM_SLUGS } from "./termSlugs";

export interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
  SITE_NAME?: string;
  TOKEN_SYMBOL?: string;
  SOLICON_MINT?: string;
  LEX_MINT?: string;
  APPROVAL_THRESHOLD?: string;
  HOLDER_VOTE_WEIGHT?: string;
  SOLANA_RPC_URL?: string;
  RATE_LIMIT_SALT?: string;
}

const ALLOWED_CATEGORIES = new Set([
  "Protocol",
  "Solana Native",
  "Memecoins",
  "DeFi",
  "CT Culture",
  "Trading",
  "Security & Risk",
]);

const ALLOWED_POS = new Set([
  "noun",
  "verb",
  "adjective",
  "interjection",
  "phrase",
  "acronym",
]);

const ALLOWED_ENTRY_TYPES = new Set(["term", "encyclopedia"]);

const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BASE58_ADDR_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const MAX_BODY_BYTES = 4096;
const VOTE_LIMIT_PER_HOUR = 30;
const APPROVAL_LIMIT_PER_HOUR = 30;
const SUBMISSION_LIMIT_PER_HOUR = 5;
const HOUR_SECONDS = 3600;
const TERMS_CACHE_MS = 30_000;
const DEFAULT_RPC_URL = "https://api.mainnet-beta.solana.com";

function approvalThreshold(env: Env): number {
  const parsed = Number.parseInt(env.APPROVAL_THRESHOLD || "15", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 15;
}

function holderVoteWeight(env: Env): number {
  const parsed = Number.parseInt(env.HOLDER_VOTE_WEIGHT || "3", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 3;
}

function tokenMintOf(env: Env): string {
  return (env.SOLICON_MINT || env.LEX_MINT || "").trim();
}

function slugify(term: string): string {
  return term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function decodeBase58(input: string): Uint8Array | null {
  if (!input) return null;
  let zeros = 0;
  while (zeros < input.length && input[zeros] === "1") zeros++;
  const bytes: number[] = [];
  for (let i = zeros; i < input.length; i++) {
    const val = BASE58_ALPHABET.indexOf(input[i]);
    if (val === -1) return null;
    let carry = val;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  const out = new Uint8Array(zeros + bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[zeros + i] = bytes[bytes.length - 1 - i];
  }
  return out;
}

function decodeBase64(input: string): Uint8Array | null {
  try {
    const bin = atob(input);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

async function verifySolanaSignature(
  walletBase58: string,
  message: string,
  sigBase64: string,
): Promise<boolean> {
  const pubkey = decodeBase58(walletBase58);
  if (!pubkey || pubkey.length !== 32) return false;
  const sigBytes = decodeBase64(sigBase64);
  if (!sigBytes || sigBytes.length !== 64) return false;
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      pubkey,
      { name: "Ed25519" },
      false,
      ["verify"],
    );
    return await crypto.subtle.verify(
      { name: "Ed25519" },
      key,
      sigBytes,
      new TextEncoder().encode(message),
    );
  } catch {
    return false;
  }
}

async function hasSoliconBalance(rpcUrl: string, wallet: string, mint: string): Promise<boolean> {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "getTokenAccountsByOwner",
      params: [wallet, { mint }, { encoding: "jsonParsed" }],
    }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`Solana RPC returned ${res.status}`);
  const data = (await res.json()) as {
    result?: {
      value?: Array<{
        account?: {
          data?: {
            parsed?: {
              info?: {
                tokenAmount?: { uiAmount?: number | null };
              };
            };
          };
        };
      }>;
    };
  };
  const accounts = data.result?.value ?? [];
  return accounts.some((a) => (a.account?.data?.parsed?.info?.tokenAmount?.uiAmount ?? 0) > 0);
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "DENY",
    },
  });
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    return originUrl.origin === reqUrl.origin;
  } catch {
    return false;
  }
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const bytes = new Uint8Array(digest);
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

async function hashClientIp(request: Request, salt: string): Promise<string> {
  const ip =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "local-unknown";
  return sha256Hex(`${salt}:${ip}`);
}

async function checkRateLimit(
  db: D1Database,
  bucketKey: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Math.floor(Date.now() / 1000);
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (bucket_key, count, reset_at) VALUES (?1, 1, ?2)
       ON CONFLICT(bucket_key) DO UPDATE SET
         count = CASE WHEN reset_at <= ?3 THEN 1 ELSE count + 1 END,
         reset_at = CASE WHEN reset_at <= ?3 THEN excluded.reset_at ELSE reset_at END
       RETURNING count, reset_at`,
    )
    .bind(bucketKey, now + windowSeconds, now)
    .first<{ count: number; reset_at: number }>();
  if (!row) throw new Error("Rate limit row missing");
  return {
    allowed: row.count <= maxRequests,
    retryAfterSeconds: Math.max(1, row.reset_at - now),
  };
}

function rateLimited(error: string, retryAfterSeconds: number): Response {
  const res = jsonResponse({ error, retryAfterSeconds }, 429);
  res.headers.set("Retry-After", String(retryAfterSeconds));
  return res;
}

interface TermsState {
  votes: Record<string, number>;
  pendingCount: number;
}

let termsCache: { at: number; state: TermsState } | null = null;

async function readTerms(db: D1Database): Promise<TermsState> {
  if (termsCache && Date.now() - termsCache.at < TERMS_CACHE_MS) return termsCache.state;
  const [voteRows, pendingRows] = await db.batch<Record<string, unknown>>([
    db.prepare("SELECT slug, votes FROM term_votes"),
    db.prepare("SELECT COUNT(*) AS total FROM submissions WHERE status = 'pending'"),
  ]);
  const votes: Record<string, number> = {};
  for (const row of voteRows.results) {
    const slug = String(row.slug);
    if (TERM_SLUGS.has(slug)) votes[slug] = Number(row.votes) || 0;
  }
  const state = { votes, pendingCount: Number(pendingRows.results[0]?.total) || 0 };
  termsCache = { at: Date.now(), state };
  return state;
}

function mapSubmissionRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    entryType: String(row.entry_type || "term") as "term" | "encyclopedia",
    term: String(row.term),
    phonetic: row.phonetic ? String(row.phonetic) : null,
    partOfSpeech: String(row.part_of_speech || "noun"),
    category: String(row.category),
    definition: String(row.definition),
    example: String(row.example),
    aliases: row.aliases ? String(row.aliases) : null,
    submittedBy: row.submitted_by ? String(row.submitted_by) : null,
    status: String(row.status) as "pending" | "approved",
    approvals: Number(row.approvals) || 0,
    slug: row.slug ? String(row.slug) : null,
    listedAt: row.listed_at ? String(row.listed_at) : null,
    createdAt: String(row.created_at),
  };
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLen + 1);
}

async function readJsonLimited(request: Request): Promise<Record<string, unknown> | null> {
  const contentLength = request.headers.get("Content-Length");
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return null;
  }
  const buffer = await request.arrayBuffer();
  if (buffer.byteLength > MAX_BODY_BYTES) {
    return null;
  }
  const text = new TextDecoder().decode(buffer);
  const parsed: unknown = JSON.parse(text);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }
  return parsed as Record<string, unknown>;
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname;
  const method = request.method.toUpperCase();
  const salt = env.RATE_LIMIT_SALT || "solicon-default-salt";
  const threshold = approvalThreshold(env);
  const weightForHolder = holderVoteWeight(env);
  const tokenMint = tokenMintOf(env);
  const tokenLaunched = tokenMint.length > 0 && BASE58_ADDR_RE.test(tokenMint);
  const tokenSymbol = env.TOKEN_SYMBOL || "$SOLICON";

  if (method === "POST" && !env.RATE_LIMIT_SALT) {
    console.warn("RATE_LIMIT_SALT is not set: stored address hashes use a public default salt.");
  }

  if (method === "POST" && !isSameOrigin(request)) {
    return jsonResponse({ error: "Cross-origin POST requests are not allowed." }, 403);
  }

  // GET /api/config
  if (method === "GET" && path === "/api/config") {
    return jsonResponse({
      siteName: env.SITE_NAME || "Solicon",
      tokenSymbol,
      tokenMint,
      tokenLaunched,
      approvalThreshold: threshold,
      holderVoteWeight: weightForHolder,
      hasDatabase: Boolean(env.DB),
    });
  }

  // GET /api/terms
  if (method === "GET" && path === "/api/terms") {
    if (!env.DB) {
      return jsonResponse({
        votes: {},
        pendingCount: 0,
        storageMode: "seed-only",
      });
    }
    try {
      return jsonResponse({ ...(await readTerms(env.DB)), storageMode: "d1" });
    } catch {
      return jsonResponse({
        votes: {},
        pendingCount: 0,
        storageMode: "seed-only",
      });
    }
  }

  // POST /api/terms/:slug/vote
  const voteMatch = path.match(/^\/api\/terms\/([^/]+)\/vote$/);
  if (method === "POST" && voteMatch) {
    const slug = voteMatch[1].toLowerCase();
    if (!TERM_SLUGS.has(slug)) {
      return jsonResponse({ error: "There is no dictionary entry with that slug." }, 404);
    }
    if (!env.DB) {
      return jsonResponse(
        { error: "Voting database is not configured in this environment." },
        503,
      );
    }

    try {
      const ipHash = await hashClientIp(request, salt);
      const limit = await checkRateLimit(
        env.DB,
        `vote:${ipHash}`,
        VOTE_LIMIT_PER_HOUR,
        HOUR_SECONDS,
      );
      if (!limit.allowed) {
        return rateLimited("Vote rate limit reached. Try again later.", limit.retryAfterSeconds);
      }

      const receiptKey = await sha256Hex(`${ipHash}:${slug}`);
      const nowIso = new Date().toISOString();
      const inserted = await env.DB.prepare(
        "INSERT OR IGNORE INTO vote_receipts (receipt_key, slug, created_at) VALUES (?, ?, ?)",
      )
        .bind(receiptKey, slug, nowIso)
        .run();

      const alreadyVoted = (inserted.meta?.changes ?? 0) === 0;
      if (!alreadyVoted) {
        await env.DB.prepare(
          "INSERT INTO term_votes (slug, votes, updated_at) VALUES (?, 1, ?) ON CONFLICT(slug) DO UPDATE SET votes = votes + 1, updated_at = excluded.updated_at",
        )
          .bind(slug, nowIso)
          .run();
        termsCache = null;
      }

      const current = await env.DB.prepare(
        "SELECT votes FROM term_votes WHERE slug = ?",
      )
        .bind(slug)
        .first<{ votes: number }>();

      return jsonResponse({
        slug,
        votes: Number(current?.votes) || 0,
        alreadyVoted,
      });
    } catch {
      return jsonResponse({ error: "Unable to record vote right now." }, 500);
    }
  }

  // GET /api/submissions
  if (method === "GET" && path === "/api/submissions") {
    if (!env.DB) {
      return jsonResponse({
        pending: [],
        approved: [],
        threshold,
        holderVoteWeight: weightForHolder,
        storageMode: "seed-only",
      });
    }
    try {
      const [pendingRows, approvedRows] = await env.DB.batch<Record<string, unknown>>([
        env.DB.prepare(
          "SELECT id, entry_type, term, phonetic, part_of_speech, category, definition, example, aliases, submitted_by, status, approvals, slug, listed_at, created_at FROM submissions WHERE status = 'pending' ORDER BY approvals DESC, created_at DESC LIMIT 50",
        ),
        env.DB.prepare(
          "SELECT id, entry_type, term, phonetic, part_of_speech, category, definition, example, aliases, submitted_by, status, approvals, slug, listed_at, created_at FROM submissions WHERE status = 'approved' ORDER BY listed_at DESC LIMIT 100",
        ),
      ]);
      return jsonResponse({
        pending: pendingRows.results.map(mapSubmissionRow),
        approved: approvedRows.results.map(mapSubmissionRow),
        threshold,
        holderVoteWeight: weightForHolder,
        storageMode: "d1",
      });
    } catch {
      return jsonResponse({
        pending: [],
        approved: [],
        threshold,
        holderVoteWeight: weightForHolder,
        storageMode: "seed-only",
      });
    }
  }

  // POST /api/submissions
  if (method === "POST" && path === "/api/submissions") {
    if (!env.DB) {
      return jsonResponse(
        { error: "Submissions database is not configured in this environment." },
        503,
      );
    }

    let body: Record<string, unknown> | null = null;
    try {
      body = await readJsonLimited(request);
    } catch {
      return jsonResponse({ error: "Invalid JSON payload." }, 400);
    }

    if (!body) {
      return jsonResponse(
        { error: "Request body must be a JSON object under 4096 bytes." },
        400,
      );
    }

    const entryTypeRaw = cleanText(body.entryType || "term", 20).toLowerCase();
    const entryType = ALLOWED_ENTRY_TYPES.has(entryTypeRaw) ? entryTypeRaw : "term";
    const term = cleanText(body.term, 60);
    const phonetic = cleanText(body.phonetic || "", 40);
    const partOfSpeech = cleanText(body.partOfSpeech || "noun", 20).toLowerCase();
    const category = cleanText(body.category || "", 32);
    const definition = cleanText(body.definition, 400);
    const example = cleanText(body.example, 280);
    const aliases = cleanText(body.aliases || "", 120);
    const submittedBy = cleanText(body.submittedBy || "", 64);

    if (term.length < 2 || term.length > 60) {
      return jsonResponse({ error: "Term/topic must be between 2 and 60 characters." }, 400);
    }
    if (!ALLOWED_POS.has(partOfSpeech)) {
      return jsonResponse({ error: "Invalid part of speech." }, 400);
    }
    if (!ALLOWED_CATEGORIES.has(category)) {
      return jsonResponse({ error: "Invalid category." }, 400);
    }
    if (definition.length < 12 || definition.length > 400) {
      return jsonResponse(
        { error: "Definition/summary must be between 12 and 400 characters." },
        400,
      );
    }
    if (example.length < 6 || example.length > 280) {
      return jsonResponse(
        { error: "Usage example or notes must be between 6 and 280 characters." },
        400,
      );
    }
    if (phonetic.length > 40) {
      return jsonResponse({ error: "Phonetic spelling must be 40 characters or fewer." }, 400);
    }
    if (aliases.length > 120) {
      return jsonResponse({ error: "Aliases must be 120 characters or fewer." }, 400);
    }
    if (submittedBy && !BASE58_ADDR_RE.test(submittedBy)) {
      return jsonResponse({ error: "Submitted wallet address is not valid base58." }, 400);
    }

    try {
      const ipHash = await hashClientIp(request, salt);
      const limit = await checkRateLimit(
        env.DB,
        `sub:${ipHash}`,
        SUBMISSION_LIMIT_PER_HOUR,
        HOUR_SECONDS,
      );
      if (!limit.allowed) {
        return rateLimited("Submission rate limit reached. Try again later.", limit.retryAfterSeconds);
      }

      const id = crypto.randomUUID();
      const nowIso = new Date().toISOString();

      await env.DB.prepare(
        `INSERT INTO submissions
          (id, entry_type, term, phonetic, part_of_speech, category, definition, example, aliases, submitted_by, status, approvals, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0, ?)`,
      )
        .bind(
          id,
          entryType,
          term,
          phonetic || null,
          partOfSpeech,
          category,
          definition,
          example,
          aliases || null,
          submittedBy || null,
          nowIso,
        )
        .run();

      termsCache = null;
      return jsonResponse({ id, entryType, status: "pending", approvals: 0, threshold }, 201);
    } catch {
      return jsonResponse({ error: "Unable to save submission right now." }, 500);
    }
  }

  // POST /api/submissions/:id/approve
  // Non-holder (community) votes count as +1 (deduped by hashed IP).
  // Verified $SOLICON holder votes (signed message + on-chain balance) count as +HOLDER_VOTE_WEIGHT (default 3).
  const approveMatch = path.match(/^\/api\/submissions\/([^/]+)\/approve$/);
  if (method === "POST" && approveMatch) {
    const id = approveMatch[1];
    if (!env.DB) {
      return jsonResponse(
        { error: "Submissions database is not configured in this environment." },
        503,
      );
    }

    let body: Record<string, unknown> = {};
    const contentLength = Number(request.headers.get("Content-Length") || "0");
    if (contentLength > 0 || request.headers.get("Content-Type")?.includes("application/json")) {
      try {
        const parsed = await readJsonLimited(request);
        if (parsed) body = parsed;
      } catch {
        return jsonResponse({ error: "Invalid JSON payload." }, 400);
      }
    }

    const wallet = cleanText(body.wallet || "", 64);
    const signature = cleanText(body.signature || "", 200);
    const message = typeof body.message === "string" ? body.message : "";
    const wantsHolderCheck = Boolean(wallet && signature && message && tokenLaunched);

    try {
      const ipHash = await hashClientIp(request, salt);
      const limit = await checkRateLimit(
        env.DB,
        `approve:${ipHash}`,
        APPROVAL_LIMIT_PER_HOUR,
        HOUR_SECONDS,
      );
      if (!limit.allowed) {
        return rateLimited("Approval rate limit reached. Try again later.", limit.retryAfterSeconds);
      }

      let voterKey = `ip:${ipHash}`;
      let weight = 1;
      let voterType: "holder" | "community" = "community";

      if (wantsHolderCheck) {
        const expectedMessage = `Solicon: approve submission ${id}`;
        if (!BASE58_ADDR_RE.test(wallet)) {
          return jsonResponse({ error: "Invalid Solana wallet address." }, 400);
        }
        if (message !== expectedMessage) {
          return jsonResponse({ error: "Approval message does not match this submission." }, 401);
        }
        const validSig = await verifySolanaSignature(wallet, message, signature);
        if (!validSig) {
          return jsonResponse({ error: "Invalid wallet signature." }, 401);
        }
        const rpcUrl = (env.SOLANA_RPC_URL || DEFAULT_RPC_URL).trim();
        const isHolder = await hasSoliconBalance(rpcUrl, wallet, tokenMint);
        if (isHolder) {
          voterKey = `wallet:${wallet}`;
          weight = weightForHolder;
          voterType = "holder";
        }
      }

      const existing = await env.DB.prepare(
        "SELECT id, term, status, approvals FROM submissions WHERE id = ?",
      )
        .bind(id)
        .first<{ id: string; term: string; status: string; approvals: number }>();
      if (!existing) {
        return jsonResponse({ error: "Submission not found." }, 404);
      }
      if (existing.status === "approved") {
        return jsonResponse({
          id,
          status: "approved",
          approvals: Number(existing.approvals) || 0,
          threshold,
          weight,
          voterType,
          listed: true,
          alreadyApproved: false,
        });
      }

      const nowIso = new Date().toISOString();
      const inserted = await env.DB.prepare(
        "INSERT OR IGNORE INTO submission_approvals (submission_id, wallet, created_at) VALUES (?, ?, ?)",
      )
        .bind(id, voterKey, nowIso)
        .run();

      const alreadyApproved = (inserted.meta?.changes ?? 0) === 0;
      let approvals = Number(existing.approvals) || 0;
      let status = existing.status;

      if (!alreadyApproved) {
        const updated = await env.DB.prepare(
          "UPDATE submissions SET approvals = approvals + ? WHERE id = ? RETURNING approvals",
        )
          .bind(weight, id)
          .first<{ approvals: number }>();
        approvals = Number(updated?.approvals) || approvals + weight;

        if (approvals >= threshold) {
          await env.DB.prepare(
            "UPDATE submissions SET status = 'approved', listed_at = ?, slug = ? WHERE id = ?",
          )
            .bind(nowIso, slugify(existing.term), id)
            .run();
          status = "approved";
        }
        termsCache = null;
      }

      return jsonResponse({
        id,
        approvals,
        threshold,
        weight,
        voterType,
        status,
        listed: status === "approved",
        alreadyApproved,
      });
    } catch {
      return jsonResponse({ error: "Unable to record approval right now." }, 500);
    }
  }

  return jsonResponse({ error: "API route not found." }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url);
    }
    return env.ASSETS.fetch(request);
  },

  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    if (!env.DB) return;
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare("DELETE FROM rate_limits WHERE reset_at <= ?")
      .bind(now)
      .run();
  },
} satisfies ExportedHandler<Env>;
