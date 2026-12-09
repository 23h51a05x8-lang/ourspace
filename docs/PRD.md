# OurSpace Product Requirements Document

**Status:** v1 foundation; implementation is incremental.  
**Audience:** project owner, contributors, future maintainers.  
**Canonical scope:** [feature traceability](FEATURE_TRACEABILITY.md).

## Primary release scope (V1)
- Private invite-only accounts, owner-controlled invitations, member profile/access status, and sign-out/session handling.
- One-to-one text conversations only, with dependable send/receive, retry-safe delivery, and basic delivery state after the E2EE decision is implemented and verified.
- Responsive web/PWA and Android as the primary release targets; iOS PWA remains a supported target subject to device testing.
- **No group texts and no group calls in V1.** Group conversations and all call features remain later-release backlog items.
- No message body or attachment content is stored or sent before the E2EE compatibility gate is satisfied.
- The compatibility review is recorded in [E2EE evaluation](E2EE_EVALUATION.md); no implementation is approved yet.

This narrows the first release, not the full product backlog. Keep all 72 requirements in the traceability matrix and mark deferred requirements clearly.

## Product vision
OurSpace is a private, owner-centric communication space for the owner and approximately ten invited, trusted people. It should feel calm, immediate, polished, and familiar across web, Android, and an iOS home-screen web app. Privacy and dependable core messaging take priority over breadth of unfinished screens.

## Users and access
- One owner manages access and project settings.
- Up to 10 expected trusted users; configurable hard cap initially 12 including owner.
- Account creation is invitation-only; public signup is disabled.
- Members can use their authorized account on supported devices. Device linking/revocation is in the complete scope.

## Platforms and product constraints
- Shared Expo React Native + TypeScript client; Expo Router.
- Web/PWA, Android APK, iOS PWA initially. Native-only capabilities are documented and adapted rather than silently omitted.
- Supabase cloud backend. Free-tier deployments are the target; limits and availability are not guaranteed, and no paid service may be enabled without owner approval.
- About ten users, so a modular monolith and managed Postgres are preferred over custom server fleets.
- E2EE is a prerequisite for sensitive messaging; protocol/library/platform compatibility remains a release gate.

## Experience principles
- iOS-inspired clarity and restraint, with expressive but quick transitions, spring-like feedback where appropriate, and native-feeling swipe/tap gestures.
- Responsive layouts designed for thumb reach on mobile and efficient two-pane use on desktop.
- Comfortable typography, clear hierarchy, safe-area awareness, accessible contrast, semantic controls, keyboard/focus support, screen-reader labels, and reduced-motion behavior.
- Every async screen has loading, empty, error, and offline/retry states. Motion never blocks the task.
- Do not invent product claims about privacy, encryption, delivery, or deletion.

## Core journeys
1. Owner signs in, creates a time-limited invite, and shares it privately.
2. Invitee redeems the invite and completes account setup; uninvited signups are denied.
3. Member opens an authorized conversation and sends a message only after the E2EE gate is satisfied.
4. Members discover delivery/read state and recover from offline/retry without duplicates.
5. Owner manages users, devices, and quotas without unrestricted access to private content.
6. Members manage privacy, appearance, media, calls, and shared activities as those features are delivered.

## Release slices and acceptance gates
### Phase 0 — Foundation (current)
- Expo/TypeScript project, responsive design tokens and shell, Supabase client using public config only, docs, lint/typecheck/test/build scaffolding, no secrets committed.
- Local environment starts without requiring a cloud project secret; missing configuration yields a helpful state.

### Phase 1 — Invitation auth and access control
- Secure owner bootstrap, invitations with expiry/single use, sign-in/sign-out/session handling, profile row, RLS, rate limits/abuse controls, admin/member denial tests.
- Acceptance: public signup denied; invalid/expired/reused invite denied; invitee cannot elevate privileges; member cannot access owner controls; session recovery works.

### Phase 2 — Encryption decision and one-to-one messaging core
- Written E2EE compatibility evaluation and decision before sensitive content handling.
- One-to-one conversation metadata and access controls first; then idempotent encrypted message envelopes, realtime, offline queue, receipts and data minimization.
- No group text or group call functionality in V1.
- Acceptance includes cross-user denial and database inspection confirming ciphertext only.

### Later vertical slices
Deliver the remaining traceability items in dependency order, with server rules, client UX, accessible/responsive behavior, tests, and tracker evidence together. See [architecture](ARCHITECTURE.md) and [testing](TESTING.md).

## Success measures
- All 72 items retained and have a status/evidence trail.
- Uninvited access and cross-conversation reads are denied by backend policy tests.
- Core journeys pass automated checks and manual web/Android/iOS-PWA review as feasible.
- No secrets in repo/client artifacts; no unapproved paid services.
- No claim of E2EE until reviewed protocol integration and tests pass.

## Out of scope for initial foundation
Production messaging/content, production invites, public launch, paid distribution/service activation, native iOS store distribution, and feature claims without implementation evidence.
