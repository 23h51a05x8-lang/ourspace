# V1 End-to-End Encryption Compatibility Review

**Reviewed:** 2026-12-09  
**Scope:** one-to-one text messaging in Expo web/PWA, Android, and iOS PWA.  
**Decision:** no library/protocol is approved yet. The sensitive-message gate remains closed.

## Required fit

- Maintained, reviewed protocol implementation; no OurSpace-designed cryptography.
- Interoperable one-to-one sessions across browser/PWA and Expo Android.
- Key lifecycle, safety-number/device verification, recovery, revocation, offline delivery, and account deletion behavior.
- Web key storage constraints documented separately from Android secure storage.
- Licensing and build process compatible with this private project and free-tier service goals.
- Server persists ciphertext only; tests inspect stored data and deny access to non-participants.

## Candidates checked

### Signal `libsignal`

- The official repository is maintained by Signal and exposes Java/Kotlin- and Swift-oriented client bindings. Its published NPM package documents native builds for Windows, macOS, and Debian-flavored Linux; it does not document a supported browser/PWA WASM package or Expo adapter.
- The Swift binding is packaged for Signal's CocoaPod/iOS integration. Expo would require custom native modules/build work for Android and iOS, plus a separate supported browser implementation.
- The repository is licensed under AGPLv3. The project owner needs a licensing review before adopting or distributing it.
- References: [libsignal README and NPM target notes](https://github.com/signalapp/libsignal/blob/main/README.md), [Swift binding integration notes](https://github.com/signalapp/libsignal/blob/main/swift/README.md), [license](https://github.com/signalapp/libsignal/blob/main/LICENSE).

**Assessment:** strong protocol lineage, but no demonstrated supported Expo + PWA implementation across the target matrix. Do not embed or port cryptographic code as a shortcut.

### Matrix Rust SDK crypto

- `matrix-sdk-crypto-wasm` provides a maintained Rust crypto state machine with JavaScript/WASM bindings for web and recommends IndexedDB where available.
- The Rust SDK also provides Swift and Kotlin UniFFI bindings used by Matrix clients, but its SDK documentation describes those APIs as unstable and does not provide an Expo adapter. Native integration would require custom Expo native modules/builds; web and native storage paths would differ.
- A Matrix client uses a Matrix homeserver and the Matrix client-server APIs. This would add a separate backend/service architecture alongside the planned Supabase backend, rather than using Supabase Postgres and Realtime as the only messaging service.
- Expo SecureStore uses Android encrypted preferences and iOS Keychain; Expo documents no equivalent web storage. A PWA would need a separate browser key-storage/recovery threat model.
- References: [Matrix crypto WASM](https://github.com/matrix-org/matrix-sdk-crypto-wasm), [Matrix Rust SDK platform bindings and stability](https://matrixdocs.github.io/docs/sdks/matrix-rust-sdk), [Matrix homeserver/client model](https://matrix.org/docs/matrix-concepts/elements-of-matrix/), [Expo SecureStore platform scope](https://docs.expo.dev/guides/authentication/).

**Assessment:** the clearest maintained cross-platform starting point found, but it brings a Matrix homeserver and custom native Expo integration. It is not a drop-in Supabase-backed crypto package.

## Recommendation and release gate

1. Do not add plaintext message storage, send endpoints, remote plaintext drafts, or message bodies to notifications.
2. Keep the current one-to-one conversation metadata schema separate from content; participant identifiers and timestamps are metadata, not message content.
3. Run an isolated technical spike for Matrix Rust crypto if the owner is willing to assess a Matrix homeserver. The spike must prove Expo Android native integration, web PWA WASM + IndexedDB persistence, restart/recovery, and encrypted one-to-one interoperability.
4. In parallel, request a licensing review before considering `libsignal`, then determine whether a supported browser and Expo adapter can be maintained without forking or custom cryptography.
5. Select a protocol only after the spike, threat model, licensing decision, and ciphertext-only database tests pass. If neither route is acceptable, revise the V1 privacy promise or choose a different maintained messaging stack before sending sensitive messages.

This review is a compatibility assessment, not an independent cryptographic audit. It does not certify either candidate or claim OurSpace is end-to-end encrypted.
