# CLAWD Draft Proof

Optional local-only SHA-256 comparison utility, independent of the MIT upstream client. New CLAWD material; no commercial or production use without prior written permission. See LICENSE. Package publication is disabled pending release and rights review.

From the fork checkout:

```sh
cd clawd-proof
npm pack
npm exec --yes --package=./x402solana-draft-proof-0.1.0.tgz -- clawd-draft-proof --help
```

Run verify with a local file and a trusted 64-character SHA-256 digest. A match establishes only that the supplied bytes match that digest, not provenance, chain identity or formal correctness. No wallets, network access or deployment are required.
