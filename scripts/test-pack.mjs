import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const repo = fileURLToPath(new URL("../", import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), "draft-pack-"));
const env = {...process.env, npm_config_cache:join(tmp,"cache"), npm_config_audit:"false", npm_config_fund:"false"};
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
function run(cmd,args,cwd=tmp,expected=0) {
  const r=spawnSync(cmd,args,{cwd,env,encoding:"utf8",timeout:120000});
  assert.equal(r.status,expected,JSON.stringify({cmd,args,status:r.status,error:r.error?.message,stdout:r.stdout,stderr:r.stderr}));
  return r.stdout;
}
try {
  const pack = (cwd) => {
    const [meta]=JSON.parse(run(npm,["pack","--json","--pack-destination",tmp,"--ignore-scripts"],cwd));
    return {tar:join(tmp,meta.filename), files:meta.files.map(x=>x.path)};
  };
  const root=pack(repo);
  for (const f of ["package.json","README.md","LICENSE","LICENSE-BOUNDARY.md","cli.mjs","lib.mjs"]) assert(root.files.includes(f),f);
  assert(root.files.every(f=>!f.startsWith("clawd-proof/")&&!f.includes(".draft-lease")&&!f.startsWith(".env")));
  const project=join(tmp,"project"); mkdirSync(project);
  writeFileSync(join(project,"package.json"),'{"name":"offline-pack-test","version":"1.0.0","private":true}\n');
  run(npm,["install","--offline","--ignore-scripts","--no-audit","--no-fund",root.tar],project);
  for (const bin of ["draft-preview","0tx-draft"]) {
    assert.match(run(npm,["exec","--offline","--",bin,"--help"],project),/0tx draft CLI/);
  }
  const one=join(tmp,"oneshot"); mkdirSync(one);
  assert.match(run(npm,["exec","--offline","--yes","--package="+root.tar,"--","draft-preview","--help"],one),/0tx draft CLI/);
  const ext=pack(resolve(repo,"clawd-proof"));
  assert(ext.files.includes("LICENSE")&&ext.files.includes("cli.mjs"));
  const sample=join(tmp,"fixture.bin"); writeFileSync(sample,"synthetic offline fixture");
  const hash=createHash("sha256").update("synthetic offline fixture").digest("hex");
  const cliArgs=["exec","--offline","--yes","--package="+ext.tar,"--","clawd-draft-proof","verify",sample];
  const receipt=JSON.parse(run(npm,[...cliArgs,hash],one));
  assert.equal(receipt.matches,true); assert.equal(receipt.chainVerified,false);
  assert.equal(JSON.parse(run(npm,[...cliArgs,"0".repeat(64)],one,1)).matches,false);
  console.log("PASS: packed CLI aliases, offline one-shot, license separation and local receipt match/mismatch");
} finally { rmSync(tmp,{recursive:true,force:true}); }
