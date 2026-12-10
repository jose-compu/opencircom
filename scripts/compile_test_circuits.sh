#!/bin/bash
# Compile every test wrapper circuit under test/circuits/ (skips missing files).
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
mkdir -p build

if ! command -v circom >/dev/null 2>&1; then
  echo "Error: circom not found on PATH. Install circom 2.x first."
  exit 1
fi

echo "Compiling test circuits (opencircom)..."
mkdir -p build
count=0

compile_one() {
  local f="$1"
  local name
  name="$(basename "$f")"
  echo "  $name"
  circom "$f" --r1cs --wasm -o build -l circuits
  count=$((count + 1))
}

if [ "$#" -gt 0 ]; then
  for base in "$@"; do
    base="${base%.circom}"
    f="$ROOT/test/circuits/${base}.circom"
    if [ ! -f "$f" ]; then
      echo "Error: missing test circuit $f"
      exit 1
    fi
    compile_one "$f"
  done
else
  for f in "$ROOT"/test/circuits/*.circom; do
    [ -f "$f" ] || continue
    compile_one "$f"
  done
fi
echo "Done. Compiled $count circuit(s)."
