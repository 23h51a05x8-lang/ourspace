# OurSpace — Agent Instructions

## Objective and source of truth
- Build a private owner-centric messenger for the owner and about 10 trusted users.
- Preserve the scope and wording intent of all 72 requirements in `docs/FEATURE_TRACEABILITY.md`; do not silently drop or narrow one.
- Product and delivery decisions live in `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, and `docs/TESTING.md`.

## Stack
- Expo + React Native + TypeScript, Expo Router, React Native Web, installable PWA initially for iOS, Android APK.
- Supabase Auth, Postgres, Realtime, private Storage and Edge Functions.
- Zustand for client state, Reanimated for motion; platform adaptations must preserve shared behavior.
- LiveKit/WebRTC calls only after service and free-tier compatibility are verified. Cloudflare Pages is the proposed free web host.
- Keep services free-tier where possible. Do not enable paid resources or create billing commitments.

## Delivery rules
1. Inspect the existing project and relevant docs before changing code.
2. Work in small vertical slices: implement, run checks, inspect results, fix, update docs and tracker, then continue.
3. Use official current docs when integrating external services. Never invent API behavior.
4. Real functionality only; mark unfinished items honestly. A feature is not done because its screen exists.
5. Maintain responsive layouts, accessible labels/focus, reduced-motion support, touch-sized targets, loading/empty/error/offline states, and iOS-like tactile transitions.
6. Do not add paid services without explicit authorization.

## Security rules
- No public registration. Use owner-authorized, expiring, single-use invitations and server-side checks.
- Enable RLS for every exposed table. Minimize grants. Test both allowed and denied access with separate users.
- Never put service-role keys, database credentials, or private encryption keys in client code, git, logs, or builds.
- Do not expose message contents in push notifications or analytics.
- Do not build custom cryptography. Before storing message content, evaluate a maintained, audited E2EE protocol/library for Expo web, Android, and iOS PWA. Until then, no sensitive message content is stored or transmitted.
- Do not claim disappearing/view-once content prevents recipient copies.
- Never run destructive or production database operations without explicit authorization. Migrations must be reviewed and tested locally first.

## Verification
- Do not say a check passed unless it actually ran and exited successfully.
- Run relevant typecheck, lint, unit, integration, database/RLS, web build, and platform checks for the slice. Report unavailable infrastructure clearly.
- Do not add tests or run them unless the user asks to test or verify implementation; for this project the user explicitly requested actual tests/builds, so run them.
- Update feature status only with evidence. Use `not started`, `in progress`, `blocked`, or `verified`.

## Completion report
Summarize scope completed, files changed, checks and evidence, security decisions, blockers, and the next vertical slice. Do not overstate completeness.
