# Project memory

## Product intent & audience

- Fylde Clinic developer assessment: backend-only TypeScript API (Hono, port 3002) for a UK pricing/dispatch domain — product listing, orders, payment webhooks, referral credit, VAT-inclusive pricing, price locks, dispatch scheduling.
- User is completing an assessment; interacts at dev/ops level, expects careful, evidence-based work (only claim results actually executed) and no GitHub submission/push without explicit approval.

## Brand personality & voice

- No brand identity expressed; user values rigor, honesty about limitations, and not inventing bugs or features.

## Visual design & UX direction

- No UI by design; backend-only API. Do not create a frontend.
- Added a root status route (`GET /` → 200, friendly status JSON) so the preview is no longer a bare 404; preview is healthy when the server boots and answers requests.

## Decisions, constraints & rationale

- Layout: entry `src/server.ts`; Hono app `src/app.ts`; in-memory DB in `src/db.ts` (`resetDb()` seed); domain logic `src/lib/pricing.ts`, `src/lib/dispatch.ts`; types `src/types.ts` (`Money` is a 2-decimal string, matching Postgres `numeric`). Tests in `test/`.
- Endpoints: `GET /` (status), `GET /products` (public), `POST /orders` (authed), `GET /orders/:id` (authed), `POST /webhooks/payment` (secret header).
- Seven confirmed bugs fixed, each with a regression test (preserve architecture; don't remove/weaken tests):
  1. Order viewing leaked other patients' orders; scoped to owner, 404 (not 403) to avoid id probing.
  2. Duplicate payment webhooks re-awarded referral credit; early-return if already paid, credit only on first order.
  3. Quantity accepted 0/negative/fractional; now `z.number().int().min(1)` → 400.
  4. Price lock used first matching order instead of most recent dispatched pen order; scan for latest `dispatchedAt`.
  5. Order total concatenated delivery fee as string; numeric sum with `toFixed(2)`.
  6. Price-lock window lost up to a day early; exact 25×24h comparison.
  7. VAT added on top of VAT-inclusive prices; now extracted (`rate/(100+rate)` of gross).
- Dispatch rules: weekday-only; approvals before 12:00 UK same day (12:00 exactly rolls over); weekends → Monday; closure dates skipped; Europe/London DST via `Intl`. Covered by 10 tests including the two edge cases the assessment file invited (exact-12:00 rollover, BST summer time).
- Verification (complete): 23/23 tests pass, `tsc --noEmit` clean, server boots, real HTTP checked (`GET /` 200, `GET /products` 200, `POST /orders` 201 total `153.99`, cross-user access 404).
- Constraints: don't modify unrelated files; no frontend; no git commit/push without approval (no repo exists yet).

## Open questions & assumptions

- UK market assumed (VAT, bank holidays, BST/GMT) — inferred from tests, unconfirmed by user.
- Whether the "unimplemented dispatch function" counts toward the five-bug minimum — left out pending assessment clarity; dispatch is implemented per rules.
- Remaining limitations: in-memory data (resets on restart), mock `x-user-id` header auth, hardcoded webhook test secret (secret value not stored in memory).
- Whether CI or infrastructure beyond the local vitest suite is desired.
- Whether user wants a formal submission/push step next (requires explicit approval).