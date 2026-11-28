# MING · Chinese Metaphysics Reading Prototype

MING is a bilingual (English/Chinese) prototype that turns selected Chinese metaphysical traditions into an approachable, reflective reading. It is an entertainment and self-reflection product, not a factual, scientific, medical, legal, or financial prediction service.

## Current product

- A guided birth profile flow collects date, time confidence, city, optional name, and optional gender.
- The server calculates BaZi chart facts and location/time-zone adjustments; the model is instructed to interpret those facts rather than invent or recalculate them.
- Readings are generated in phases and organized into an overview, looking back, looking ahead, character, career, relationships, and timing. Explanatory reasoning is kept secondary to plain-language conclusions.
- Zi Wei Dou Shu is calculated as a supporting lens and integrated into the overall interpretation when the necessary chart facts are available. It is not intended to be a separate, jargon-heavy customer report. Unknown birth time excludes time-dependent claims.
- A separate Six Yao / I Ching question flow is available at `/question`. It asks for one question and six coin casts, then uses the same server-side DeepSeek API key as the birth reading.
- Feedback is opt-in. Survey and prediction feedback are written to Cloudflare D1; the feedback API does not accept birth date, name, city, or chart data.
- The two fixed-result dates (`1000-01-01` and `1000-01-02`) remain reserved for testing but their fixture switch is disabled. They use the normal live interpretation path while `ENABLE_TEST_FIXTURES` is false.

## v3 modules (November 2026)

All modules share one profile list and one record store (browser for guests, D1 for accounts). Every AI reading has the same shape (headline, overview, sections with basis → rule → meaning reasoning, limits, memory summary) and every section, step or term can open a saved follow-up thread (20 per day).

| Route | Module | Calculation |
|---|---|---|
| `/bazi` | BaZi | `lib/bazi/full.ts` (lunar-javascript, true solar time) |
| `/ziwei` | Zi Wei Dou Shu | `lib/ziwei/full.ts` (iztro, server only) |
| `/zodiac` | Zodiac | `lib/zodiac.ts` (pure) + BaZi year pillar |
| `/love` | Love (solo or pair) | `lib/server/modules.ts` `loveChart` / `loveFacts` |
| `/liuyao` | Six Yao | `lib/iching.ts` + `lib/divination.ts` (month/day/void) |
| `/find` | Find (Xiao Liu Ren) | `lib/xiaoliuren.ts` + `lib/divination.ts` |
| `/synthesis` | Cross-system synthesis | BaZi + Zi Wei + zodiac facts + saved-record memory |

APIs: `/api/module-chart` (deterministic charts), `/api/reading` (AI readings), `/api/ask` (follow-ups; `context.module` makes the server recompute that module's facts). Glossary: `lib/content/glossary.ts` + `glossary-more.ts`, looked up with a per-page scope so terms like 七杀 resolve to the right system. After adding Chinese copy, run `node scripts/build-fonts.mjs` to refresh the font subset.

## v2 product (redesign/v2, November 2026)

The site is now a profile-centred product rather than a single reading:

| Route | What it does |
| --- | --- |
| `/` | Landing page with instant Day Master card (no sign-up) |
| `/me` | Own chart: shareable card, four pillars, element balance, entry to the Life Reading |
| `/reading` | The original phased Life Reading (prefilled via `?profile=<id>&fresh=1`) |
| `/today` | Daily brief: day pillar vs Day Master (ten-god), almanac, solar term, week ahead |
| `/ask` | AI chart guide for one or two saved people; links to Six Yao at `/question` |
| `/match`, `/match/<code>` | Compatibility between saved charts, or via an invite link the other person completes |
| `/people` | Saved charts for family, partners, friends |
| `/login`, `/account` | Email magic-link sign-in, sync, sign-out, delete account |
| `/day-masters`, `/day-masters/<slug>`, `/2027-fire-goat`, `/what-is-bazi` | SEO content |
| `/privacy`, `/terms` | Legal pages |

Charts are calculated deterministically on the server (`/api/chart`, `/api/today`, `lib/match.ts`). DeepSeek is used only for the Life Reading, Ask, Match narratives and Six Yao, through the official `deepseek-flash` alias (currently DeepSeek-V4.1-Flash-1017). Retired `deepseek-v4-flash*` names are normalised to it.

Without sign-in, profiles live in `localStorage` only. With sign-in they sync to D1 (`users`, `sessions`, `login_tokens`, `profiles`, `invites`, migration `0002`).

### Production setup for v2

Sign-in is optional. Until `RESEND_API_KEY` is set, `/api/me` reports `authEnabled: false` and every login entry point is hidden; all other features work with charts stored on the device.

Automatic deploys (Cloudflare Workers Builds, connected to this GitHub repo): production branch `main`, build command `npm run build`, deploy command `npm run deploy:ci` (applies D1 migrations, then deploys with `--keep-vars`). Set the build variable `NODE_VERSION=22`.

1. Apply the new migration: `npm run build && npx wrangler d1 migrations apply FEEDBACK_DB --remote --config dist/server/wrangler.json`
2. Worker secrets / variables (Cloudflare dashboard → Workers → bazi-ai-prototype → Settings → Variables and Secrets):
   - `RESEND_API_KEY` (secret) — from resend.com, after verifying the `epdotstudio.com` domain there
   - `AUTH_EMAIL_FROM` — e.g. `MING <hello@epdotstudio.com>`
   - `PUBLIC_SITE_URL` — `https://ming.epdotstudio.com`
   - `DEEPSEEK_MODEL` — `deepseek-flash`, or delete it (the code defaults to it)
   - `RATE_LIMIT_ENABLED` — `true`
3. Deploy: `npx wrangler deploy --config dist/server/wrangler.json --keep-vars`. The config declares `ming.epdotstudio.com` as a Worker custom domain, so Cloudflare creates the DNS record and certificate automatically (the zone is in the same account). `workers.dev` stays enabled.

Local development: copy `.dev.vars` with `AUTH_DEV_LINKS=true` to show sign-in links on screen instead of emailing them, then apply migrations locally with `npx wrangler d1 migrations apply FEEDBACK_DB --local --config dist/server/wrangler.json --persist-to .wrangler/state`.

## Stack and key paths

- Next-style App Router application built with `vinext`, Vite, and the Cloudflare Vite plugin.
- Cloudflare Workers for the deployed app and API routes.
- DeepSeek Flash for AI interpretation (API key remains a Cloudflare secret / local environment secret; never commit it).
- Cloudflare D1 for consented feedback.

Useful files:

- `app/page.tsx` — main birth-flow and reading experience.
- `app/question/page.tsx` — Six Yao question flow.
- `app/api/interpret/route.ts` — interpretation API.
- `app/api/iching/route.ts` and `app/api/followup/route.ts` — question and report follow-up APIs.
- `app/api/feedback/route.ts` — consented feedback validation and D1 writes.
- `lib/bazi/` — deterministic BaZi chart calculation.
- `lib/ziwei/` — deterministic Zi Wei chart calculation.
- `lib/iching.ts` — Six Yao / hexagram calculation.
- `lib/deepseek.ts` — model request and interpretation prompt/schema handling.
- `migrations/` — D1 schema migrations.
- `vite.config.ts` and `.openai/hosting.json` — Cloudflare Worker and binding configuration.

## Run and verify locally

Requirements: Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Useful checks:

```sh
npm run build
npm run test:unit
npx tsc --noEmit
npm run lint
```

Local model secrets belong in an ignored `.env.local` / `.dev.vars` file according to the existing project setup. Start from `.env.example`; do not paste keys into source, docs, issues, or chat. The deployed Worker reads its secrets and variables from Cloudflare.

The server validates request payloads, caps request sizes, includes a request ID in API responses, and supports per-isolate rate limits controlled by `RATE_LIMIT_ENABLED`. The production value was last confirmed as `false` during the October 19 test; verify it again before wider promotion. These in-memory limits are not global abuse control. The live reading flows no longer require Turnstile, although its unused component, helper, test, and Cloudflare configuration remain for possible future use. Do not mistake those dormant files/settings for an active verification requirement.

## Cloudflare D1

The production database is `ming-feedback`, binding `FEEDBACK_DB`, in the Oceania (`OC`) region. Its database ID is `8f5be188-1330-490a-8055-efe07658f9c5`. The initial schema is `migrations/0001_create_feedback_submissions.sql` and has been applied remotely.

The feedback route only stores a submission after explicit consent. It stores the reading section, selected answers or prediction match choice, optional short comment, locale, request ID, and timestamp. It deliberately does not collect identifying birth/profile data. Avoid inviting users to put sensitive personal details in the free-text field.

Check migration state with:

```sh
npx wrangler d1 migrations list FEEDBACK_DB --remote --config dist/server/wrangler.json
```

For SQL inspection, use the local Wrangler version and the same generated config. Do not delete the production database or its data when troubleshooting.

## Deployment notes

Build first, then deploy the generated Worker config:

```sh
npm run build
npx wrangler deploy --config dist/server/wrangler.json --keep-vars
```

`--keep-vars` is important: production model variables are managed in Cloudflare and should not be cleared by a build. The Worker is served at `https://bazi-ai-prototype.wangxcep.workers.dev/`.

Keep GitHub in sync with direct Wrangler deployments so a later Git-connected build cannot restore older code. Use `--keep-vars` to preserve Cloudflare-managed runtime variables; secrets are not committed to Git.

## Current verification snapshot

Updated 2026-10-20. The current application-code baseline is `7c84514`; the corresponding Worker version `4c5d1260-49af-4d85-9bb4-cc87d1aac197` was deployed with `--keep-vars`. Build, TypeScript check, and all 23 unit tests passed. After removing the human-verification gate, production POSTs without any Turnstile token returned HTTP 200 for Six Yao, birth-reading first phase, and report follow-up. The repository-wide lint command still reports pre-existing findings in unrelated UI primitives and chart code.

For the current work state and the safe boundaries for local UI/UX experiments, see [HANDOVER.md](HANDOVER.md).
