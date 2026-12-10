#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const CIRCUITS_LIB = path.join(ROOT, "circuits");
const CIRCUITS_TEST = path.join(ROOT, "test", "circuits");
const TEST_DIR = path.join(ROOT, "test");

const DOCS_ONLY_PREFIXES = ["docs/", "assets/banners/"];
const DOCS_ONLY_FILES = new Set(["ROADMAP.md", "CHANGELOG"]);
const DOCS_ONLY_SUFFIX = ".md";

function normalizeRepoPath(filePath) {
  return filePath.replace(/\\/g, "/").replace(/^\.\//, "");
}

function isDocsOnly(rel) {
  if (DOCS_ONLY_FILES.has(rel)) return true;
  if (rel.endsWith(DOCS_ONLY_SUFFIX) && !rel.startsWith("test/")) return true;
  for (const p of DOCS_ONLY_PREFIXES) {
    if (rel === p.slice(0, -1) || rel.startsWith(p)) return true;
  }
  return false;
}

function isInCircuitGraph(rel) {
  if (rel.startsWith("circuits/") && rel.endsWith(".circom")) return true;
  if (rel.startsWith("test/circuits/") && rel.endsWith(".circom")) return true;
  if (rel.startsWith("test/") && rel.endsWith("_test.js")) return true;
  return false;
}

function triggersFullSuite(rel) {
  if (rel === "package.json" || rel === "package-lock.json") return true;
  if (rel.startsWith(".github/")) return true;
  if (rel.startsWith("scripts/")) return true;
  if (rel.startsWith("test/fixtures/")) return true;
  if (rel.startsWith("test/") && rel.endsWith(".js") && !rel.endsWith("_test.js")) return true;
  if (rel === "index.js" || rel.startsWith("bin/")) return true;
  if (!isInCircuitGraph(rel) && !isDocsOnly(rel)) return true;
  return false;
}

function listCircomFiles(dir, prefix) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    const rel = normalizeRepoPath(path.join(prefix, ent.name));
    if (ent.isDirectory()) {
      out.push(...listCircomFiles(full, rel + "/"));
    } else if (ent.name.endsWith(".circom")) {
      out.push(rel);
    }
  }
  return out;
}

function parseIncludes(filePath, relPath) {
  let text;
  try {
    text = fs.readFileSync(filePath, "utf8");
  } catch {
    return [];
  }
  const includes = [];
  const re = /include\s+"([^"]+)"/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const inc = m[1];
    const resolved = normalizeRepoPath(
      path.relative(ROOT, path.resolve(path.dirname(filePath), inc))
    );
    includes.push(resolved);
  }
  return includes;
}

function buildIncludeGraph(allCircom) {
  const forward = new Map();
  const reverse = new Map();
  for (const rel of allCircom) {
    const abs = path.join(ROOT, rel);
    const inc = parseIncludes(abs, rel);
    forward.set(rel, inc);
    if (!reverse.has(rel)) reverse.set(rel, []);
    for (const dep of inc) {
      if (!reverse.has(dep)) reverse.set(dep, []);
      reverse.get(dep).push(rel);
    }
  }
  return { forward, reverse };
}

function affectedCircomFiles(changedCircom, reverse) {
  const affected = new Set();
  const queue = [...changedCircom];
  for (const f of changedCircom) affected.add(f);
  while (queue.length) {
    const cur = queue.shift();
    for (const user of reverse.get(cur) || []) {
      if (!affected.has(user)) {
        affected.add(user);
        queue.push(user);
      }
    }
  }
  return affected;
}

function scanTestCircuitRefs(testJsPath) {
  const text = fs.readFileSync(testJsPath, "utf8");
  const refs = new Set();
  const re = /["']([^"']+\.circom)["']/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const base = path.basename(m[1]);
    refs.add(normalizeRepoPath(path.join("test/circuits", base)));
  }
  if (text.includes("poseidon_public_test")) {
    refs.add("test/circuits/poseidon_public_test.circom");
  }
  return [...refs];
}

function listTestJsFiles() {
  return fs
    .readdirSync(TEST_DIR)
    .filter((f) => f.endsWith("_test.js"))
    .map((f) => normalizeRepoPath(path.join("test", f)));
}

function buildTestMap() {
  const map = new Map();
  for (const rel of listTestJsFiles()) {
    map.set(rel, scanTestCircuitRefs(path.join(ROOT, rel)));
  }
  return map;
}

function getChangedFilesFromBase(baseRef) {
  try {
    execSync(`git rev-parse --verify "${baseRef}"`, { cwd: ROOT, stdio: "ignore" });
  } catch {
    throw new Error(`Unknown base ref: ${baseRef}`);
  }
  const out = execSync(`git diff --name-only "${baseRef}...HEAD"`, {
    cwd: ROOT,
    encoding: "utf8",
  });
  return parseChangedList(out);
}

function getChangedFilesFromRange(beforeSha, afterSha) {
  const zero = "0000000000000000000000000000000000000000";
  if (!beforeSha || beforeSha === zero) {
    return null;
  }
  try {
    execSync(`git rev-parse --verify "${beforeSha}^{commit}"`, { cwd: ROOT, stdio: "ignore" });
    execSync(`git rev-parse --verify "${afterSha}^{commit}"`, { cwd: ROOT, stdio: "ignore" });
  } catch {
    return null;
  }
  const out = execSync(`git diff --name-only "${beforeSha}..${afterSha}"`, {
    cwd: ROOT,
    encoding: "utf8",
  });
  return parseChangedList(out);
}

function parseChangedList(out) {
  return out
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map(normalizeRepoPath);
}

function selectTests(changedFiles) {
  if (changedFiles.length === 0) {
    return { mode: "skip", tests: [], circuits: [] };
  }

  if (changedFiles.every(isDocsOnly)) {
    return { mode: "skip", tests: [], circuits: [] };
  }

  for (const f of changedFiles) {
    if (triggersFullSuite(f)) {
      return { mode: "full", tests: [], circuits: [] };
    }
  }

  const allCircom = [...listCircomFiles(CIRCUITS_LIB, "circuits"), ...listCircomFiles(CIRCUITS_TEST, "test/circuits/")];
  const { reverse } = buildIncludeGraph(allCircom);
  const testMap = buildTestMap();

  const changedCircom = changedFiles.filter(
    (f) => f.endsWith(".circom") && (f.startsWith("circuits/") || f.startsWith("test/circuits/"))
  );
  const changedTests = changedFiles.filter((f) => f.endsWith("_test.js") && f.startsWith("test/"));

  const affectedCircom = affectedCircomFiles(changedCircom, reverse);
  const selected = new Set();

  for (const t of changedTests) {
    if (fs.existsSync(path.join(ROOT, t))) selected.add(t);
  }

  for (const [testRel, wrappers] of testMap.entries()) {
    for (const w of wrappers) {
      if (affectedCircom.has(w)) {
        selected.add(testRel);
        break;
      }
    }
  }

  for (const f of changedCircom) {
    if (f.startsWith("test/circuits/")) {
      for (const [testRel, wrappers] of testMap.entries()) {
        if (wrappers.includes(f)) selected.add(testRel);
      }
    }
  }

  const tests = [...selected].sort();
  const circuitBasenames = new Set();
  for (const t of tests) {
    for (const w of testMap.get(t) || []) {
      circuitBasenames.add(path.basename(w, ".circom"));
    }
  }
  if (tests.includes("test/zk_real_test.js")) {
    circuitBasenames.add("poseidon_public_test");
  }

  return {
    mode: tests.length ? "affected" : "full",
    tests,
    circuits: [...circuitBasenames].sort(),
  };
}

function parseArgs(argv) {
  const opts = { base: null, files: null, json: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--base" && argv[i + 1]) {
      opts.base = argv[++i];
    } else if (argv[i] === "--files" && argv[i + 1]) {
      opts.files = argv[++i].split(",").map(normalizeRepoPath).filter(Boolean);
    } else if (argv[i] === "--json") {
      opts.json = true;
    }
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv);
  let changed;
  if (opts.files) {
    changed = opts.files;
  } else if (opts.base) {
    changed = getChangedFilesFromBase(opts.base);
  } else {
    console.error("Usage: node scripts/select_tests.js --base <ref> [--json]");
    console.error("       node scripts/select_tests.js --files a,b,c [--json]");
    process.exit(2);
  }

  const result = selectTests(changed);
  if (opts.json) {
    console.log(JSON.stringify(result));
    return;
  }
  console.log(`MODE=${result.mode}`);
  for (const t of result.tests) console.log(t);
  for (const c of result.circuits) console.log(`CIRCUIT=${c}`);
}

if (require.main === module) {
  main();
}

module.exports = {
  selectTests,
  getChangedFilesFromBase,
  getChangedFilesFromRange,
  normalizeRepoPath,
  isDocsOnly,
};