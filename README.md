# OurSpace

Private, owner-centric communication app for the owner and about ten invited people.

## Primary release target

V1 is scoped to invite-only access and **one-to-one text conversations only**. Group texts and group calls are deferred. All 72 product requirements remain in the wider backlog. Message bodies must not be stored or transmitted until the E2EE gate is satisfied; see the [E2EE evaluation](docs/E2EE_EVALUATION.md).

## Current implementation status

The app is at the foundation and early access-control stage, not a production messenger.

- Expo, React Native, TypeScript, Expo Router and React Native Web project foundation.
- Responsive home, sign-in and invitation join screens.
- The join flow validates invitation details, handles network errors and explains how to sign in if account creation succeeds without an automatic session.
- Signed-in home checks the caller's own profile status and only renders the member home for active profiles.
- Supabase profile and invitation tables with RLS, plus invite function source. The invite functions are not deployed.
- A reviewed migration that revokes direct API execution of the Supabase RLS helper was applied to the live project; the event trigger remains enabled.
- One-to-one conversation metadata schema, guarded RPC and pgTAP tests are prepared in the repository, but the migration is not applied because the local database test environment is unavailable.

### Verified checks

- TypeScript typecheck: passed.
- ESLint: passed.
- Unit tests: 10 passed.
- Expo web export: passed.
- Expo Doctor: 18/18 checks passed on the foundation setup.

Checks cover the current foundation; they do not certify all 72 requirements, the pending SQL migration, native platform builds, or live invitation/chat journeys.

### Remaining before real V1 messaging

- Start a local Supabase database and run the pending conversation RLS tests; review the migration before applying it to the cloud project.
- Configure owner bootstrap and Edge Function secrets, deploy invite functions, and verify cloud public signup is disabled.
- Complete an Expo Android + web PWA E2EE prototype, key-storage/recovery review and licensing review before sending message content.
- Build the one-to-one conversation list and chat interface after backend schema and encryption decisions are verified.
- Test sign-in, invite redemption, profile access and conversation authorization end to end.
- Build and smoke-test the Android APK and installed iOS PWA before release.

## Stack

- Expo, React Native, TypeScript, Expo Router, React Native Web
- Supabase Auth, Postgres, Realtime, private Storage and Edge Functions
- Android APK and responsive web/PWA; iOS PWA initially
- Free tiers wherever possible; no paid services or billing commitments added

## Local development

1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add only the Supabase project URL and publishable key.
4. Run `npm run web` or `npm start`.

Useful checks: `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build:web`. Local database tests use `npx supabase test db` and require a running local Supabase stack.

## Project documents

- [Product requirements](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Security specification](docs/SECURITY.md)
- [E2EE evaluation](docs/E2EE_EVALUATION.md)
- [Testing plan](docs/TESTING.md)
- [72-feature traceability](docs/FEATURE_TRACEABILITY.md)
- [Agent instructions](AGENTS.md)

## Security notes

- Open registration is disabled in local config; verify the cloud Auth setting before enabling access.
- Invitation Edge Functions are source-only and are not deployed; configure owner bootstrap and server secrets before use.
- Service-role keys, database credentials and private encryption keys must never be committed or included in client builds.
- No group texts or group calls are in V1.
- Review and test migrations locally before applying future changes to the cloud project.
