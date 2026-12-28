# Solicon ($SOLICON) — Operator Deployment Guide (Cloudflare Dashboard)

This file is strictly for operators and is **not** bundled into the public web app (`src/`).

## Architecture Summary

One Cloudflare Worker (`solicon`) serves:
- **Static assets (`./dist`)** via Workers Static Assets (`ASSETS` binding): one HTML file per page (home, every term, guide and doc), the React bundle, fonts, CSS, and `public/_headers`. Unknown addresses return a real 404 (`not_found_handling: "404-page"`).
- **Dynamic API (`/api/*`)** routed Worker-first (`run_worker_first: ["/api/*"]`) with `Cache-Control: no-store`.
- **Relational database (`DB`)** via Cloudflare D1 for `term_votes`, `vote_receipts`, `submissions` (pending moderation queue), and `rate_limits`.
- **Scheduled Cron Trigger** (`17 3 * * *`) cleaning expired `rate_limits` rows once daily.

## 1. Create the D1 Database

In the Cloudflare Dashboard:
1. Open **Storage & Databases → D1 SQL Database → Create**.
2. Name it `solicon` and pick a nearby region.
3. Copy the **Database ID** into `database_id` in `wrangler.jsonc`. The repository already names a database; replace the ID only if you create a new one.

## 2. Connect Git Repository (Workers Builds)

1. Open **Workers & Pages → Create → Import a repository**.
2. Select the GitHub repository containing `solicon`.
3. Configure build settings:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Root directory:** `/` (or `solicon` if inside a monorepo)
4. Optional: add the build variable `SITE_URL` (for example `https://example.com`, your real public address). With it, the build adds canonical links, a share image and `sitemap.xml`. Without it those are left out, because they need an absolute address.
5. Click **Save and Deploy**.

### Before each deploy

- `npm run check` validates the dictionary and guides (links between entries, glosses, aliases, sources).
- `npm run typecheck`
- After adding, renaming or removing a term, run `npm run check -- --write`. It regenerates `worker/termSlugs.ts`, the list of entries that accept votes.

### Service worker

Each build stamps `dist/sw.js` with a hash of its own contents, so any change reaches returning visitors as an "Update now" notice. Do not cache `/sw.js`; `_headers` already sets `no-cache`.

## 3. Bindings, Variables & Secrets

In **Workers & Pages → solicon → Settings**:

### Bindings
- **D1 Database binding:** Name `DB` → select database `solicon`.

### Environment Variables (Plaintext)
- `SITE_NAME`: `Solicon`
- `TOKEN_SYMBOL`: `$SOLICON`
- `SOLICON_MINT`: leave empty (`""`) until the real SPL token mint is deployed; the Token page stays in Pre-Launch state while empty.
- `APPROVAL_THRESHOLD`: `15` (total approval votes required for a suggestion to list automatically).
- `HOLDER_VOTE_WEIGHT`: `3` (`$SOLICON` holder votes count as 3×; non-holder community votes count as 1×).
- `SOLANA_RPC_URL`: `https://api.mainnet-beta.solana.com` (or a dedicated mainnet RPC endpoint).

### Secrets (Encrypted)
- `RATE_LIMIT_SALT`: generate a strong random string (at least 32 chars) and save it as a Secret so hashed IP rate-limit keys cannot be guessed. If it is missing, the Worker falls back to a public default and logs a warning. Changing it later lets everyone vote once more, because old receipts no longer match.

## 4. Apply D1 Migrations

Run once per environment (and whenever new SQL files are added under `migrations/`):

- **Local dev:** `npm run db:migrate:local`
- **Production:** `npm run db:migrate` (or paste `migrations/0001_init.sql` into the D1 **Console** tab in the dashboard).

## 5. Preview Deployments & Custom Domains

- Pull requests/non-production branches generate preview URLs automatically under Workers Builds. Use a separate staging D1 database if testing writes so preview submissions do not pollute production.
- Add a custom domain under **Workers & Pages → solicon → Settings → Domains & Routes**. After confirming HTTPS works on all routes, enable HSTS carefully (check subdomains before enabling `includeSubDomains` or `preload`).

## 6. Free-Tier Boundaries (Verify Current Limits in Cloudflare Docs)

Each Cloudflare service has a distinct, justified role:
- **Workers:** handles `/api/*` JSON routes and daily cron cleanup.
- **Workers Static Assets:** delivers built JS, CSS, self-hosted fonts, and HTML with zero origin compute charge for cached static asset requests.
- **D1:** stores relational votes, deduplication receipts, pending submissions, and rate-limit buckets.

> **Important:** Do **not** assume unlimited free usage. Check Cloudflare's current pricing/limits docs for Workers daily request limits, CPU time limits per invocation, D1 daily rows read/written, and D1 total storage limits before heavy traffic events or token launches. Because `rate_limits` and `term_votes` stay compact and the daily cron prunes expired rate-limit rows, steady-state storage remains bounded.

## 7. Usage Monitoring, Moderation & Rollback

- **Monitoring:** Check **Workers & Pages → solicon → Metrics** and **D1 → solicon → Metrics** for error rates, latency, and daily rows read/written.
- **Moderation:** Suggestions enter the `$SOLICON` holder review queue (`status = 'pending'`). Once a suggestion reaches `APPROVAL_THRESHOLD` unique holder approvals verified by Ed25519 signature and on-chain SPL balance, it is automatically set to `status = 'approved'` and listed on the site. Operators can inspect the queue in D1 (`SELECT * FROM submissions ORDER BY created_at DESC LIMIT 50;`).
- **Rollback:** Under **Workers & Pages → solicon → Deployments**, pick the previous healthy deployment and click **Rollback**. Static assets and Worker code roll back together; keep D1 migrations backward-compatible.
- **Backups:** Periodically export D1 via dashboard or `wrangler d1 export solicon --remote --output=backup.sql` before destructive schema edits.
