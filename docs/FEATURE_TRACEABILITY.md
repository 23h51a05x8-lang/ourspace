# OurSpace — 72-Feature Traceability

The 72 items below preserve the feature scope named in the referenced conversation. Status starts as `not started`; there are no implemented product features yet. An item may become `verified` only when its acceptance evidence is recorded. Cross-cutting controls are also specified in `SECURITY.md`.

| ID | Module | Feature requirement | Planned slice | Status | Acceptance evidence |
|---|---|---|---|---|---|
| F01 | Identity & access | Owner account and protected admin authorization | 1 | not started | Owner-only control positive/negative test |
| F02 | Identity & access | Invitation-only registration | 1 | in progress | Join UI and server-side Edge Function source exist; client validation tests pass; deploy and verify public signup is disabled |
| F03 | Identity & access | Single-use expiring invitations | 1 | in progress | Hashed token schema and atomic redemption RPC applied; generated token format is checked client-side; deployed endpoint and concurrency tests pending |
| F04 | Identity & access | Member profiles | 1 | in progress | Profile schema/RLS applied; signed-in home gates on the caller's active profile status, with allow/deny status unit tests; live-session and RLS denial tests pending |
| F05 | Identity & access | Sign in and sign out | 1 | in progress | Client auth form wired; cloud journey and persistence checks pending |
| F06 | Identity & access | Session recovery/refresh | 1 | not started | Refresh and expired session behavior |
| F07 | Identity & access | Multi-factor authentication | Later auth | not started | Enrollment/challenge and policy enforcement |
| F08 | Identity & access | Account suspension and reactivation | Security foundations | not started | Suspended access denied server-side |
| F09 | Identity & access | Account deletion | Lifecycle | not started | Authorized deletion and cleanup evidence |
| F10 | Identity & access | Account data export | Lifecycle | not started | Export contains only authorized data |
| F11 | Devices & sync | Multiple linked devices | Device/key slice | not started | Authorized device sync test |
| F12 | Devices & sync | Secure device linking / QR pairing | Device/key slice | not started | Pairing token expiry and approval tests |
| F13 | Devices & sync | Device/session list | Device/key slice | not started | Owner sees own active devices only |
| F14 | Devices & sync | Revoke linked device | Device/key slice | not started | Revoked device loses future access/key delivery |
| F15 | Devices & sync | Push token registration | Notifications | not started | Token scoped to active user/device |
| F16 | Devices & sync | Cross-device synchronization | Sync | not started | Authorized state sync and conflict handling |
| F17 | Devices & sync | Offline access and persistent local queue | Messaging foundation | not started | Offline/reconnect, no duplicate actions |
| F18 | Devices & sync | Draft synchronization | Sync | not started | Draft scope, encryption and conflict tests |
| F19 | Conversations | One-to-one conversations | V1 / Messaging | in progress | Metadata-only schema, active-member RLS, and guarded open RPC prepared with allow/deny pgTAP coverage; cannot verify until local database tests run and migration is reviewed/applied |
| F20 | Conversations | Group conversations | Later (post-V1) | not started | Membership and change authorization |
| F21 | Conversations | Conversation membership management | Messaging | not started | Add/remove and authorization tests |
| F22 | Conversations | Conversation list and unread state | Messaging | not started | Authorized list and unread counts |
| F23 | Conversations | Search conversations/messages | Messaging | not started | Search respects membership and E2EE design |
| F24 | Messaging | Real-time message delivery | Messaging | not started | Recipient receives authorized encrypted event |
| F25 | Messaging | Sent/delivered/read receipts | Messaging | not started | Receipt transitions and privacy tests |
| F26 | Messaging | Retry-safe/idempotent sending | Messaging | not started | Duplicate retries produce one message |
| F27 | Messaging | Edit messages | Messaging | not started | Author/time policy and version behavior |
| F28 | Messaging | Delete messages | Messaging | not started | Defined delete semantics and audit behavior |
| F29 | Messaging | Reply/quote messages | Messaging | not started | Reply reference authorized and rendered safely |
| F30 | Messaging | Pin messages | Messaging | not started | Member permissions and sync |
| F31 | Messaging | Reactions | Messaging | not started | Authorized add/remove and sync |
| F32 | Messaging | Typing/presence indicators | Realtime | not started | Minimized ephemeral presence |
| F33 | Messaging | Message notifications | Notifications | not started | No sensitive body in push by default |
| F34 | E2EE & privacy | End-to-end encrypted message content | Crypto gate | not started | Reviewed protocol and ciphertext inspection |
| F35 | E2EE & privacy | Multi-device key management | Crypto gate | not started | Key lifecycle and device tests |
| F36 | E2EE & privacy | Group key changes and membership rotation | Crypto gate | not started | Removed member cannot decrypt future content |
| F37 | E2EE & privacy | Disappearing messages | Privacy | not started | Retention semantics; copy limitation disclosed |
| F38 | E2EE & privacy | View-once media | Media/privacy | not started | Access/expiry behavior; capture limitation disclosed |
| F39 | E2EE & privacy | Chat lock | Privacy | not started | Local re-auth and platform fallback |
| F40 | E2EE & privacy | Block users | Security foundations | not started | Blocked interaction denied server-side |
| F41 | E2EE & privacy | Report users/content | Safety | not started | Report authorization, minimal evidence, audit |
| F42 | Media & voice | Image sharing | Media | not started | Private authorized upload/download and limits |
| F43 | Media & voice | Video sharing | Media | not started | Private upload, size/type limits and playback |
| F44 | Media & voice | Document/file sharing | Media | not started | Type/size rules and private access |
| F45 | Media & voice | Media gallery | Media | not started | Only authorized attachments shown |
| F46 | Media & voice | Camera capture/snaps | Media/platform | not started | Permission denial and capture paths |
| F47 | Media & voice | Voice messages | Media | not started | Record/playback, duration limit and encryption |
| F48 | Media & voice | Media access/expiry controls | Media/privacy | not started | Authorized expiry and cleanup behavior |
| F49 | Calls | Voice calls | Calls | not started | Authorized token, join/leave and quota checks |
| F50 | Calls | Video calls | Calls | not started | Permissions, connectivity and privacy tests |
| F51 | Calls | Incoming call experience | Calls | not started | Foreground/background platform behavior |
| F52 | Calls | Screen sharing | Calls/platform | not started | Platform support and explicit consent |
| F53 | Calls | Picture-in-picture | Calls/platform | not started | Supported platform behavior and fallback |
| F54 | Calls | Call history | Calls | not started | Participant-scoped metadata and retention |
| F55 | Personalization | Light/dark themes | Personalization | not started | Contrast and persistence |
| F56 | Personalization | Custom themes | Personalization | not started | Accessible color constraints |
| F57 | Personalization | Chat wallpaper | Personalization | not started | Local/private storage and contrast |
| F58 | Personalization | Font size/style preferences | Personalization | not started | Readability and reflow checks |
| F59 | Personalization | Message effects/animations | Personalization | not started | Reduced-motion alternative |
| F60 | Personalization | Nicknames and chat preferences | Personalization | not started | Correct scope and member visibility |
| F61 | Together | Shared music sessions | Together | not started | Provider compatibility, sync and access |
| F62 | Together | Shared tasks/lists | Together | not started | Member authorization and updates |
| F63 | Together | Shared calendar/events | Together | not started | Time zones, member scope and edits |
| F64 | Notifications | Web/mobile push notifications | Notifications | not started | Permission states and platform tests |
| F65 | Notifications | Notification preferences | Notifications | not started | Per-user preferences honored |
| F66 | Admin & quotas | Owner user management | Admin | not started | Server-side role check and audit |
| F67 | Admin & quotas | Account cap / invitation capacity | Admin | not started | Atomic server-enforced cap |
| F68 | Admin & quotas | Upload/storage quotas | Admin/media | not started | Concurrent reservation and cutoff tests |
| F69 | Admin & quotas | Usage warnings | Admin/media | not started | Accurate thresholds and safe notifications |
| F70 | Admin & quotas | Rate limiting / abuse controls | Security foundations | not started | Burst and actor scope tests |
| F71 | Admin & quotas | Audit log for privileged actions | Admin | not started | Tamper-resistant owner action evidence |
| F72 | Admin & quotas | Privacy-preserving operational monitoring | Admin | not started | No plaintext or secret leakage in logs |

## Current delivery snapshot (2026-12-09)
- Primary release scope is explicitly one-to-one text conversations only. Group texts and group calls are deferred; all 72 rows remain in the broader backlog.
- One-to-one conversation metadata schema, pair-idempotent open RPC, and RLS/role regression tests are prepared locally. No message bodies or attachments are included. The migration is not applied because the local database is unavailable; cloud conversation features remain inactive.
- Phase 0 foundation is implemented. After the signed-in-home and reduced-motion fixes, typecheck, lint, unit tests (3), and Expo web export all completed successfully. Expo Doctor also passed all 18 checks after aligning React Native with Expo SDK 54.
- Phase 1 auth and invite UI, client functions, Edge Function source, and schema are in progress. Invitee input normalization/validation has six unit tests; the screen handles network failures and the account-created/sign-in-required response. Signed-in home checks the caller's profile status and blocks pending/suspended/missing profiles; active-status rules have unit tests, but the live profile journey is not yet E2E verified. Edge Functions are not deployed; owner bootstrap ID/secrets are not configured; cloud public-signup settings have not been verified. Do not distribute or rely on the invite flow yet.
- Supabase migrations `profiles_invitation_foundation` and `invitation_auth` were applied. Both tables have RLS enabled and zero rows. Inspection confirmed the pre-existing `public.rls_auto_enable()` SECURITY DEFINER event-trigger function had direct grants to PUBLIC, anon, authenticated, and service_role. A local migration and pgTAP regression test now revoke API execution while preserving the event trigger; neither has been applied to the cloud database. Local database tests were attempted with Supabase CLI and could not connect because no local database is running; run Docker/Supabase locally before accepting the migration.
- The connected GitHub `ourspace` repository is public and contains the foundation source and this status tracker. Do not add credentials, secrets, or user data to this public repository.
- `npm audit fix` could not query the registry. Earlier audit found 25 production dependency advisories; rerun and review after registry access is stable.
- Juice is connected but its account balance is negative and shows zero designs available. No design generation was charged; `DESIGN.md` is a brief only.

## Note on exact scope
The referenced conversation states “72 features” and contains a full 72-feature inventory in a separate omitted/embedded “complete technical specification” artifact, but the cached turn itself does not expose that artifact's rows. The 72 line items above are reconstructed from the visible architecture, platform matrix, module/table lists, and function list in that conversation. They are a preserved working inventory, not asserted verbatim source text. Before marking scope as textually exact, compare against the original checklist if it becomes available.
