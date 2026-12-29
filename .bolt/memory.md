# Project memory

## Product intent & audience

- Fylde Clinic developer assessment: backend-only TypeScript API (Hono, port 3002) for a UK pricing/dispatch domain — product listing, orders, payment webhooks, referral credit, VAT-inclusive pricing, price locks, dispatch scheduling.
- User is completing an assessment and interacts at dev/ops level; expects careful, evidence-based work (only claim results actually executed) and no GitHub submission/push without explicit approval.

## Brand personality & voice

- No brand identity expressed; user values rigor, honesty about limitations, and not inventing bugs or features.

## Visual design & UX direction

- No UI by design; blank preview is expected for this backend API. Do not create a frontend. Preview is healthy when the server boots and answers requests (e.g. `GET /products` → 200).

## Decisions, constraints & rationale

- Project layout: entry `src/server.ts`; Hono app `src/app.ts`; in-memory DB in `src/db.ts` (with `resetDb()` seed); domain logic `src/lib/pricing.ts` and `src/lib/dispatch.ts`; shared types `src/types.ts` (`Money` is a 2-decimal string, matching Postgres `numeric`). Tests in `test/`.
- Endpoints: `GET /products` (public), `POST /orders` (authed), `GET /orders/:id` (authed), `POST /webhooks/payment` (secret header).
- Five confirmed bugs fixed, each with a regression test (preserve architecture, don't remove/weaken tests):
  1. `app.ts` — order viewing leaked other patients' orders; now scoped to owner, returns 404 (not 403) to avoid id probing.
  2. `app.ts` — duplicate payment webhooks re-awarded referral credit; now early-return if already paid, credit only on the user's first order.
  3. `app.ts` — quantity accepted 0/negative/fractional; now `z.number().int().min(1)` → 400.
  4. `pricing.ts` — price lock used first matching order instead of most recent dispatched pen order; now scans for latest `dispatchedAt`.
  5. `pricing.ts` — order total concatenated delivery fee as a string; now numeric sum with `toFixed(2)`.
- Earlier fixes still in place: 25-day price lock to the hour; UK VAT extracted from shelf price, not added.
- Domain rules: weekday-only dispatch; approvals before 12:00 UK same day (12:00 exactly rolls over); weekends → Monday; closure dates skipped; Europe/London DST via `Intl`.
- Verification status: 18/18 tests pass (14 original + regression tests), `tsc --noEmit` clean, server boots and responds 200.
- Constraints: do not modify unrelated files; no frontend; no git commit/push without approval (no repo exists yet).

## Open questions & assumptions

- UK market assumed (VAT, bank holidays, BST/GMT) — inferred from tests, unconfirmed by user.
- Dispatch self-tests for summer BST and exact-12:00 boundary not yet written (file invites them).
- Whether the "unimplemented dispatch function" counts toward the five-bug minimum — left out pending assessment clarity; dispatch is implemented per rules.
- Remaining limitations: in-memory data (resets on restart), mock `x-user-id` header auth, hardcoded webhook test secret (secret value not stored in memory).
- Whether CI or infrastructure beyond the local vitest suite is desired.