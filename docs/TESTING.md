# OurSpace Testing and Verification Plan

## Required verification loop
For each vertical slice: typecheck → lint → focused unit/component tests → integration tests → database/RLS tests → platform build/smoke checks → fix failures → record evidence and tracker status. Do not record unexecuted checks as passed.

## Test layers
- TypeScript: strict typecheck for shared and platform-specific modules.
- Static checks: ESLint and formatting checks.
- Unit: invitation validation, state transitions, limits, idempotency, encryption envelope handling (after protocol selection).
- Components: React Native Testing Library for input, errors, accessibility and reduced motion.
- Database: pgTAP for constraints, grants and RLS. Include positive and negative roles.
- Run local database tests with `npx supabase test db`; do not use `--remote` for routine verification.
- Integration: Supabase Auth, invitation redemption, session refresh, Postgres and Realtime.
- Web E2E: Playwright for welcome/login/invite/error paths and responsive layout.
- Android E2E: Maestro when native build/emulator available.
- Manual: iOS Safari installed PWA, Android device, desktop keyboard/screen-reader, offline/reconnect, camera/calls/push where supported.
- Supply chain: dependency audit and secret scan; assess advisories, do not blindly apply breaking upgrades.

## Phase 0 acceptance
- Install is reproducible from lockfile.
- Expo web build succeeds without cloud credentials.
- Typecheck/lint/test scripts run.
- Missing Supabase config renders a safe setup state; no secret is required or emitted.
- Responsive welcome shell is keyboard accessible and respects reduced motion.

## Phase 1 authentication matrix
| Actor / condition | Expected result |
|---|---|
| Anonymous, no invite | signup denied; private data inaccessible |
| Anonymous, invalid/expired/revoked invite | redemption denied |
| Reuse redeemed invite | denied atomically |
| Valid invite, intended email | account activated once |
| Valid invite, different email (if bound) | denied |
| Member attempts owner action | denied by backend |
| Member edits role/status | denied |
| Suspended/revoked account | protected operations denied |
| Owner manages invitation | allowed and audited |
| Unrelated user reads profile/invitation | denied |

## V1 release boundary
- Exercise only owner/member invite journeys and one-to-one conversation flows in the primary release.
- Confirm no group text or group call controls/routes are exposed in V1.
- Retain group conversations and call features in the full 72-feature backlog for later releases.
- Do not run content messaging tests until E2EE is selected; initial conversation tests cover metadata authorization only.

## Phase 2 messaging matrix (after E2EE gate)
Test valid send, empty/oversize rejection, offline queue, reconnect, idempotent retry, receipt updates, unrelated member denial, blocked member behavior, ciphertext inspection, restart recovery, key rotation and device revocation. Never use a plaintext test as proof of production E2EE.

## Environment safety
- Database tests/reset use only local Supabase. Docker absence is a blocker for local database tests, not a reason to run destructive production SQL.
- Cloud smoke checks are read-only unless a reviewed, explicitly authorized migration is applied.
- Keep test accounts and fixture content synthetic.

## Evidence record
For every phase record date, commit/revision, command or device path, exit/status, passed/failed counts, environment, and known gaps in the pull request or release notes.
