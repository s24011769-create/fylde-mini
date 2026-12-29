# Project memory

## Product intent & audience

- Backend-oriented TypeScript project; exact product purpose not yet stated by user.
- User is hands-on with the dev environment and asks about preview/dependency status rather than features.

## Brand personality & voice

- No brand identity expressed yet.

## Visual design & UX direction

- No UI/design context established; project appears backend/server-focused.

## Decisions, constraints & rationale

- App entry point is `server.ts` (Node server); preview serves from it.
- Tests live at project root (`api.test.ts`, `dispatch.test.ts`, `pricing.test.ts`) rather than a dedicated test directory — noted as acceptable for now; may warrant reorganization later.
- Dependencies are installed and type/error checking reports clean as of latest check.

## Open questions & assumptions

- What is the product itself? Modules suggest API handling, dispatch logic, and pricing — likely a logistics/delivery or service-pricing backend (unconfirmed).
- Is a frontend/preview UI expected, or is the user only interested in the server running?
- Should tests be moved into a structured test folder / CI setup?
- No `.bolt/prompt` instructions exist yet.