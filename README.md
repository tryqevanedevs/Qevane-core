![Qevane Lens](assets/banner.svg)

# Qevane Core

Canonical JSON, SHA-256 digests and block normalization for the Qevane wire format.

## Usage

Run `npm test` (Node 20+). Import `canonical`, `digest`, and `normalizeBlock` from `src/index.js`. These are pure local helpers, not chain authentication.

## Ecosystem

[Lens](https://github.com/tryqevanedevs/qevane-lens) · [core](https://github.com/tryqevanedevs/Qevane-core) · [protocol](https://github.com/tryqevanedevs/Qevane-protocol) · [verifier](https://github.com/tryqevanedevs/Qevane-verifier) · [indexer](https://github.com/tryqevanedevs/Qevane-indexer) · [sdk](https://github.com/tryqevanedevs/Qevane-sdk) · [archive](https://github.com/tryqevanedevs/Qevane-archive) · [contracts](https://github.com/tryqevanedevs/Qevane-contracts) · [docs](https://github.com/tryqevanedevs/Qevane-docs)

Development baseline; no deployed network, partnerships, or production verification is implied.

Official project domain: [qevane.com](https://qevane.com).

[Developer portal source](https://github.com/tryqevanedevs/Qevane-docs) · Intended hostname: `docs.qevane.com` (activation pending).

## Rust integrity engine

The `rust/` crate reproduces canonical JSON and SHA-256 for the safe-integer, valid-Unicode subset of the v1 format. Floating-point values and integers outside the interoperable range are rejected intentionally. Run `cd rust && cargo test`, or pipe a JSON payload to `cargo run --quiet`. The checked-in synthetic capsule is shared with the engineering hub. This is not a full Rust replacement for the JavaScript core or a proof engine. Direct crate versions are pinned; a Cargo lockfile has not yet been checked in.
