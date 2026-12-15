#!/usr/bin/env node
// New fork-only CLAWD material. See LICENSE.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";

async function main() {
  const args = process.argv.slice(2);
  if (!args.length || (args.length === 1 && ["help", "--help", "-h"].includes(args[0]))) {
    console.log("clawd-draft-proof verify <local-file> <expected-sha256>");
    return;
  }
  if (args.length !== 3 || args[0] !== "verify" || !/^[a-fA-F0-9]{64}$/.test(args[2])) {
    throw new Error("Usage: clawd-draft-proof verify <local-file> <expected-sha256>");
  }
  const digest = createHash("sha256");
  let bytes = 0;
  for await (const chunk of createReadStream(args[1])) {
    digest.update(chunk);
    bytes += chunk.length;
  }
  const actual = digest.digest("hex");
  const matches = actual === args[2].toLowerCase();
  console.log(JSON.stringify({schema:"clawd/local-digest-receipt/v1", bytes, sha256:actual, expectedSha256:args[2].toLowerCase(), matches, scope:"local-file-only", chainVerified:false, formallyVerified:false}));
  if (!matches) process.exitCode = 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
