# AXIOM / HADES — draft upload evidence contract (proposal)

Status: PREPARATION ONLY. Upstream PR 0sumTX/draft-preview#2 is not a certified dependency until merged and checked. This document does not enable a deploy or assert formal certification.

## Evidence stages

1. BUILD: record source commit, locked toolchain identity, binary byte length and SHA-256 of the exact final payload (including padding). Two independent builds must agree before marking reproducibility established.
2. UPLOAD: record the expected SHA-256, HTTP response status and verified hash echo (if present). Distinguish server-verified, status-only and unchanged-status-only. Reject a present invalid echo or receipt mismatch; never claim server verification on a missing echo.
3. STATUS: require the final reported hash to equal the expected hash. This is still service-reported evidence, not an independent chain check.
4. CHAIN: independently obtain finalized read-only Solana account evidence from the intended cluster, verify program and ProgramData identity, loader owner and layout, and hash the exact uploaded executable length. Unknown loader, absent bytes, wrong program, unexpected authority or hash mismatch must prevent certification. Document padding and account capacity separately. Record RPC provenance and observation slot.
5. AXIOM: evaluate the pinned policy and evidence, with missing or unsupported inputs classified as UNKNOWN rather than PASS. Bind all evidence to the same source commit, executable digest, cluster and program identity.
6. HADES: independently reproduce the binary and chain readback, verify the AXIOM evidence and authenticate the reviewer decision. Never treat a service echo as HADES certification.

## Proposed receipt fields

- schema_version, source_repository, source_commit, toolchain_digest
- payload_sha256, payload_bytes, padding_policy, independent_build_evidence
- upstream_client_commit, upload_verification, verified_echo_sha256 (nullable), final_status_sha256
- cluster, program_id, programdata_id, loader_id, finalized_slot, chain_payload_sha256, authority_policy
- axiom_policy_digest, axiom_decision, hades_review_reference

No lease credentials, bearer tokens, raw private keys or signing material belong in this evidence. A missing stage remains UNKNOWN. Never create or sign a transaction as part of evidence verification. The actual service integration, schema validation, formal proof correspondence and authenticated reviewer approval are separate pending work.

## Release gates

- Upstream client PR accepted and CI green.
- Pin reviewed upstream commit; verify exact dependency and executable identity.
- Validate evidence schema and negative cases without network or deployment.
- Independently rehearse finalized devnet readback with authorized read-only access.
- AXIOM admission and HADES review completed before certification.
- No mainnet deployment, signing, broadcasting or fund movement without explicit approval.
