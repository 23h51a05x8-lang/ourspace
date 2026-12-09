# OurSpace

Private, owner-centric communication app for the owner and about ten invited people.

## Project status

**Current stage: Phase 0 foundation complete; Phase 1 authentication and invitations started.** This is an early development foundation, not a production-ready messenger. The repository documents the planned 72-feature scope, but most user-facing product features are not implemented yet.

### Implemented

- Expo, React Native, TypeScript and Expo Router app foundation, with React Native Web support.
- Initial responsive sign-in and invite redemption routes.
- Supabase client configuration that reads only the project URL and publishable key from environment variables.
- Supabase migrations for the initial profile and invitation schema, row-level security policies, and invitation authentication support. These migrations were applied to the connected Supabase project.
- Source for `create-invite` and `redeem-invite` Supabase Edge Functions.
- Product, architecture, security, testing, design and feature-traceability documentation.
- Unit test scaffolding and project scripts for typecheck, lint, tests and web export.

### Verified checks

The foundation was checked locally:

- TypeScript typecheck: passed.
- ESLint: passed.
- Unit tests: 3 passed.
- Expo web export: passed.
- Expo Doctor: 18/18 checks passed.

These checks apply to the current foundation only; they do not mean all planned features or platforms are complete.

### Not complete yet

- Supabase invitation Edge Functions have not been deployed. Owner bootstrap identity and required server-side secrets still need configuration.
- Cloud Auth settings for disabling open registration need to be confirmed.
- Sign-in and invite flows need live end-to-end verification against the configured Supabase project.
- No chat, group messaging, media sharing, calls, push notifications, moderation or other planned product feature should be considered complete unless its traceability status is updated with evidence.
- No end-to-end encryption protocol has been selected or verified across Expo web, Android and iOS PWA. Sensitive message content is therefore not stored or transmitted.
- Android APK and iOS PWA production packaging and deployment are not complete.
- Local database/RLS integration checks were unavailable because Docker was not installed.
- Dependency audit reported unresolved advisories; attempting to fetch updated package metadata was blocked by DNS/network failure.

### Security decisions

- This is an invite-only private app for a small trusted circle; public registration is not part of the product plan.
- All exposed tables must use RLS and access needs tests for both allowed and denied users.
- Service-role credentials and private encryption keys must never enter client code, logs, builds or Git.
- Message contents must not be sent in push notifications or analytics.
- Do not describe view-once or disappearing content as preventing recipient copies.
- No paid services or billing commitments have been added.

## Stack

- Expo, React Native, TypeScript, Expo Router, React Native Web
- Supabase Auth, Postgres, Realtime, private Storage and Edge Functions
- Android APK and responsive web/PWA; iOS PWA initially
- Free tiers wherever possible

## Local development

1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add only the Supabase project URL and publishable key.
4. Run `npm run web` or `npm start`.

Useful checks: `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build:web`.

## Project documents

- [Product requirements](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Security specification](docs/SECURITY.md)
- [Testing plan](docs/TESTING.md)
- [72-feature traceability](docs/FEATURE_TRACEABILITY.md)
- [Agent instructions](AGENTS.md)
