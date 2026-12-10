#!/usr/bin/env node
"use strict";

const { execSync } = require("child_process");
const path = require("path");
const {
  selectTests,
  getChangedFilesFromBase,
  getChangedFilesFromRange,
} = require("./select_tests");

const ROOT = path.join(__dirname, "..");

function parseArgs(argv) {
  const opts = { base: null, range: null, hook: false, full: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--base" && argv[i + 1]) opts.base = argv[++i];
    else if (argv[i] === "--range" && argv[i + 2]) {
      opts.range = [argv[++i], argv[++i]];
    } else if (argv[i] === "--hook") opts.hook = true;
    else if (argv[i] === "--full") opts.full = true;
  }
  if (!opts.base && !opts.range && !opts.full) opts.base = "origin/main";
  return opts;
}

function run(cmd, env) {
  execSync(cmd, { cwd: ROOT, stdio: "inherit", env: { ...process.env, ...env } });
}

function runSelection(changed, opts) {
  const result = selectTests(changed);
  if (result.mode === "skip") {
    if (opts.hook) {
      console.log("pre-push: docs-only or no changes; skipping tests.");
    } else {
      console.log("No tests to run (docs-only or empty diff).");
    }
    return;
  }
  if (result.mode === "full") {
    console.log("Affected selection: full suite.");
    run("npm test");
    return;
  }

  console.log(`Affected tests (${result.tests.length}): ${result.tests.join(", ")}`);
  run(
    `bash scripts/compile_test_circuits.sh ${result.circuits.map((c) => JSON.stringify(c)).join(" ")}`
  );
  if (result.tests.includes("test/zk_real_test.js")) {
    run("npm run setup:zk");
  }
  run(`npx mocha ${result.tests.map((t) => `"${t}"`).join(" ")}`);
}

function main() {
  const opts = parseArgs(process.argv);

  if (opts.full) {
    run("npm test");
    return;
  }

  let changed;
  try {
    execSync(`git rev-parse --git-dir`, { cwd: ROOT, stdio: "ignore" });
    if (opts.range) {
      changed = getChangedFilesFromRange(opts.range[0], opts.range[1]);
      if (changed === null) {
        console.log("Push range unavailable; running full suite.");
        run("npm test");
        return;
      }
    } else {
      if (!opts.hook) {
        try {
          execSync(`git fetch origin main`, { cwd: ROOT, stdio: "ignore" });
        } catch {
          /* offline */
        }
      } else {
        try {
          execSync(`git fetch origin main`, { cwd: ROOT, stdio: "ignore" });
        } catch {
          /* offline */
        }
      }
      changed = getChangedFilesFromBase(opts.base);
    }
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }

  runSelection(changed, opts);
}

main();