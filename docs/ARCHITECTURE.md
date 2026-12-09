# OurSpace Architecture

## System shape
```mermaid
flowchart LR
  W[Expo Web / PWA] -->|HTTPS + public key + user JWT| S[Supabase Auth, Postgres, Realtime, private Storage]
  A[Expo Android] -->|HTTPS + public key + user JWT| S
  I[iOS installed PWA] -->|HTTPS + public key + user JWT| S
  S --> E[Edge Functions for privileged workflows]
  E --> L[LiveKit only after compatibility and quota review]
```
Clients use the publishable Supabase key and the signed-in user's JWT. RLS is the database authorization boundary. Edge Functions are reserved for operations that need server authority (invite issuance/redemption, token minting, quota reservation, exports/deletion). No standalone server is planned.

## Client
- Expo + React Native + TypeScript; Expo Router; React Native Web/PWA; Android APK; iOS PWA first.
- Feature modules under `src/features`, shared Supabase client in `src/lib`, reusable tokens/components in `src/ui`.
- Zustand for transient UI/session state. Persist only what is justified; use SecureStore on native and an explicitly reviewed web storage policy.
- Reanimated for interaction motion; honor OS reduced-motion preference. Platform adapters for push, camera, biometrics, sharing, call controls, and offline stores.
- Never persist plaintext sensitive content until E2EE protocol and local key-storage design are approved.

## Backend and data boundaries
- Supabase Auth for identity; Postgres as source of truth; RLS on every API-exposed table; private Storage buckets.
- Profile role/status values are server-controlled. The initial owner is bootstrapped explicitly in a controlled migration/deployment step, never by trusting client metadata.
- Invite secrets are stored hashed; redemption is atomic, single-use, expiry-checked, bound to intended email when configured, and rate limited.
- RLS policies require active membership and account status. Service-role use is confined to Edge Functions and never returned to clients.
- Realtime payloads are minimized and authorized; clients fetch authorized canonical rows after notifications where useful.
- Storage uses private buckets, scoped object paths, short-lived access, size/type limits and quota reservations.

## Initial data model sequence
1. `profiles`: `id` references `auth.users`; display fields and server-maintained role/status; RLS self-read/update with protected columns.
2. `invitations`: hashed token, creator, intended email (optional), expiry, redemption and revocation timestamps; owner-only issue/list/revoke; safe redemption function.
3. `devices` and keys only after device trust/key model is selected.
4. One-to-one conversation metadata and access controls; encrypted message envelopes and receipts only after E2EE review. V1 has no group conversations or group calls.
5. Feature tables follow dependency order in the traceability matrix.

## Deployment and environments
- Local: Supabase CLI + Docker when available; migrations and pgTAP run locally. Cloud project is not a substitute for local destructive testing.
- Staging: separate Supabase project/branch if available without cost; never mix dev users and production users.
- Production: Supabase cloud; Cloudflare Pages is a candidate for web and free Android distribution uses APK. iOS is PWA initially. Confirm current quotas before launch.
- Secrets: local `.env` ignored; CI secrets in host secret storage. Only `EXPO_PUBLIC_*` values can enter the client bundle, and only publishable public values belong there.

## Encryption decision gate
Before V1 messaging: compare maintained audited E2EE protocols for Expo web/Android/iOS PWA, one-to-one identity and device handling, key rotation/revocation, recovery, offline delivery, push metadata, auditability and licensing. Group protocol support can be recorded for later releases, but group texts/calls are not part of V1. Prototype interoperability and threat-model it. Do not store plaintext drafts remotely or claim E2EE until a reviewed implementation passes cross-platform tests. E2EE does not prevent screenshots, compromised devices, or recipient copies.

## Rejected defaults
- No public registration, custom cryptography, unrestricted admin message browsing, service-role client access, public media buckets, custom backend fleet, or automatic message/photo deletion without explicit retention requirements.
