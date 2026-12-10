#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = path.join(__dirname, "..");

function main() {
  if (process.env.CI) return;
  const gitDir = path.join(ROOT, ".git");
  if (!fs.existsSync(gitDir)) return;
  try {
    execSync("git config core.hooksPath .githooks", { cwd: ROOT, stdio: "inherit" });
  } catch {
    /* non-fatal for npm consumers with read-only git */
  }
}

main();