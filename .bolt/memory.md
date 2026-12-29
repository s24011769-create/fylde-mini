# Project memory

## Product intent & audience

- Backend TypeScript API (Node server), likely UK pricing/dispatch domain: product listing, VAT-inclusive pricing, delivery fees, price locks, dispatch-date scheduling.
- User interacts at the dev/ops level (server startup, preview health) rather than requesting features.

## Brand personality & voice

- No brand identity expressed yet.

## Visual design & UX direction

- No UI; server/API project. Preview simply needs the server to boot and answer requests.

## Decisions, constraints & rationale

- Correct project layout (established after files were found unpacked at root): app entry `src/server.ts`; domain logic in `src/lib/` (`pricing`, `dispatch`); tests in `test/` (14 tests, all passing).
- Domain rules implemented and test-locked:
  - Price locks last exactly 25 days to the hour.
  - UK shelf prices include VAT — VAT is extracted from price, not added on top.
  - Totals numerically add delivery fee (was previously string-concatenated).
  - Dispatch dates: weekdays only; afternoon approvals roll to next day; weekends roll to Monday; closure dates (e.g. bank holidays) skipped; handles UK summer/winter time (BST/GMT).
- Server verified booting and answering live product-list requests; typecheck clean.
- No `.bolt/prompt` instructions exist yet.

## Open questions & assumptions

- Assumed UK market (VAT, bank holidays, BST/GMT) — inferred from tests, unconfirmed by user.
- Whether a frontend/preview UI will ever be needed.
- Whether test/CI infrastructure beyond the local suite is desired.