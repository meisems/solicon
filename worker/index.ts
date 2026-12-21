export interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
  SITE_NAME?: string;
  TOKEN_SYMBOL?: string;
  LEX_MINT?: string;
  RATE_LIMIT_SALT?: string;
}

const ALLOWED_CATEGORIES = new Set([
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

const SLUG_RE = /^[a-z0-9-]{1,64}$/;
const BASE58_ADDR_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const MAX_BODY_BYTES = 4096;
const VOTE_LIMIT_PER_HOUR = 30;
const SUBMISSION_LIMIT_PER_HOUR = 5;
const HOUR_SECONDS = 3600;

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
  const existing = await db
    .prepare("SELECT count, reset_at FROM rate_limits WHERE bucket_key = ?")
    .bind(bucketKey)
    .first<{ count: number; reset_at: number }>();

  if (!existing || existing.reset_at <= now) {
    const resetAt = now + windowSeconds;
    await db
      .prepare(
        "INSERT INTO rate_limits (bucket_key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(bucket_key) DO UPDATE SET count = 1, reset_at = excluded.reset_at",
      )
      .bind(bucketKey, resetAt)
      .run();
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, existing.reset_at - now),
    };
  }

  await db
    .prepare("UPDATE rate_limits SET count = count + 1 WHERE bucket_key = ?")
    .bind(bucketKey)
    .run();
  return { allowed: true, retryAfterSeconds: 0 };
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  // Strip ASCII control chars except normal spaces; output is rendered as escaped text in React.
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

  // Reject cross-origin state-changing requests.
  if (method === "POST" && !isSameOrigin(request)) {
    return jsonResponse({ error: "Cross-origin POST requests are not allowed." }, 403);
  }

  // GET /api/config
  if (method === "GET" && path === "/api/config") {
    const tokenMint = (env.LEX_MINT || "").trim();
    return jsonResponse({
      siteName: env.SITE_NAME || "Solicon",
      tokenSymbol: env.TOKEN_SYMBOL || "$LEX",
      tokenMint,
      tokenLaunched: tokenMint.length > 0 && BASE58_ADDR_RE.test(tokenMint),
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
      const voteRows = await env.DB.prepare(
        "SELECT slug, votes FROM term_votes LIMIT 500",
      ).all<{ slug: string; votes: number }>();

      const pendingRow = await env.DB.prepare(
        "SELECT COUNT(*) as total FROM submissions WHERE status = 'pending'",
      ).first<{ total: number }>();

      const votes: Record<string, number> = {};
      for (const row of voteRows.results || []) {
        votes[row.slug] = Number(row.votes) || 0;
      }

      return jsonResponse({
        votes,
        pendingCount: Number(pendingRow?.total) || 0,
        storageMode: "d1",
      });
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
    if (!SLUG_RE.test(slug)) {
      return jsonResponse({ error: "Invalid term slug." }, 400);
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
        return new Response(
          JSON.stringify({
            error: "Vote rate limit reached. Try again later.",
            retryAfterSeconds: limit.retryAfterSeconds,
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
              "Retry-After": String(limit.retryAfterSeconds),
              "X-Content-Type-Options": "nosniff",
            },
          },
        );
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
        return new Response(
          JSON.stringify({
            error: "Submission rate limit reached. Try again later.",
            retryAfterSeconds: limit.retryAfterSeconds,
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
              "Retry-After": String(limit.retryAfterSeconds),
              "X-Content-Type-Options": "nosniff",
            },
          },
        );
      }

      const id = crypto.randomUUID();
      const nowIso = new Date().toISOString();

      await env.DB.prepare(
        `INSERT INTO submissions
          (id, entry_type, term, phonetic, part_of_speech, category, definition, example, aliases, submitted_by, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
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

      return jsonResponse({ id, entryType, status: "pending" }, 201);
    } catch {
      return jsonResponse({ error: "Unable to save submission right now." }, 500);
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
