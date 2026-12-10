# opencircom

![opencircom logo](logo.png)

![OpenCircom v0.12.1 release banner](assets/banners/v0.12.1.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Circom](https://img.shields.io/badge/Circom-ZK%20Circuits-8B5CF6)](https://docs.circom.io/)
[![Tests](https://img.shields.io/badge/tests-223%2B%20passing-success)](./test)
[![Node](https://img.shields.io/badge/node-%3E%3D18.18-brightgreen)](https://nodejs.org/)
[![No circomlib](https://img.shields.io/badge/deps-no%20circomlib-informational)](./circuits)

Reusable Circom ZK circuit templates: hashing (Poseidon, MiMC, SHA-256), comparators, Merkle trees, nullifiers, voting, and utilities. No dependency on circomlib. Internal security audit applied in 0.5.0.

## Use in your project

Add the `circuits` folder to your include path and include templates:

```circom
include "opencircom/circuits/hashing/poseidon.circom";
include "opencircom/circuits/comparators.circom";
include "opencircom/circuits/merkle/merkle_inclusion.circom";

template MyCircuit(levels) {
    signal input secret;
    signal input pathElements[levels];
    signal input pathIndices[levels];
    signal output root;

    component hasher = Poseidon(1);
    hasher.inputs[0] <== secret;

    component tree = MerkleInclusionProof(levels);
    tree.leaf <== hasher.out;
    for (var i = 0; i < levels; i++) {
        tree.pathElements[i] <== pathElements[i];
        tree.pathIndices[i] <== pathIndices[i];
    }
    root <== tree.root;
}
```

If you clone or link this repo as `opencircom` in your project root, compile with:

```bash
circom your.circom --r1cs --wasm -o build -l opencircom/circuits
```

## Include in Hardhat or Foundry

### Install

From npm:

```bash
npm install opencircom
```

Or add to your `package.json`: `"opencircom": "^0.12.1"`.

### Hardhat

1. Add `opencircom` as a dependency (see Install).
2. In your Circom build step (e.g. Hardhat plugin or script), pass the package circuits as the include path:

   ```bash
   circom circuits/YourCircuit.circom --r1cs --wasm -o build -l node_modules/opencircom/circuits
   ```

3. Use snarkjs (or your flow) to generate the verifier contract; deploy or import it in your Hardhat tests.

### Foundry

1. Add `opencircom` via npm (`npm install opencircom`) or as a Git submodule:
   ```bash
   git submodule add https://github.com/jose-compu/opencircom.git lib/opencircom
   ```
2. In a script, run `circom` with the opencircom circuits on the include path:
   - npm: `-l node_modules/opencircom/circuits`
   - submodule: `-l lib/opencircom/circuits`
3. Use snarkjs (or circom) to generate the Solidity verifier; put the generated `.sol` in `src/`.
4. Run `forge build` and `forge test`; your Solidity code calls the verifier contract as usual.

### Boilerplates

Starter repos that wire opencircom with a build pipeline and verifier contracts:

- **opencircom-hardhat-boilerplate** — Circom + snarkjs + Hardhat; compile circuits, generate verifier, test from JS.
- **opencircom-foundry-boilerplate** — Circom + snarkjs + Foundry; verifier in `src/`, `forge test` for Solidity tests.

Use them to jump-start a project without configuring the toolchain from scratch.

## Documentation

- **Roadmap:** [ROADMAP.md](./ROADMAP.md). Versioned plan through v0.12.1, plus remaining 0.12.x, 0.13.x, and later items, each linked to an issue.
- **Documentation site:** [docs/index.html](./docs/index.html) (promo) and [docs/documentation.html](./docs/documentation.html) (full reference with searchable template catalog).
- **API markdown:** generated from circuit comments (not committed). To build:

```bash
npm run docs
```

Output markdown is written to **docs/api/**; the HTML documentation page at **docs/documentation.html** is regenerated at the same time.

Constraint counts for each test wrapper circuit are recorded in **docs/benchmarks/constraints.json** (`npm run bench:constraints`) and rendered in **docs/documentation.html#benchmarks**.

### Constraint benchmarks (sample)

| Test wrapper | Non-linear constraints | Notes |
| --- | ---: | --- |
| `sha256_test.circom` | 59,313 | Full SHA-256 block wrapper used in tests. |
| `sha256_256_test.circom` | 29,412 | 256-bit SHA-256 input. |
| `maci_message_roundtrip_test.circom` | 3,696 | MACI encrypt/decrypt roundtrip. |
| `allowlist_membership_test.circom` | 924 | Poseidon leaf + Merkle allowlist path. |
| `merkle_test.circom` | 708 | `MerkleInclusionProof(2)`. |
| `poseidon_test.circom` | 264 | `Poseidon(1)` smoke test. |
| `safe_wrappers_test.circom` | 44 | SafeAND / SafeOR / SafeMux smoke test. |

Full table: [documentation — constraint benchmarks](./docs/documentation.html#benchmarks).

## Circuits

| Category   | Template                 | Description |
|-----------|--------------------------|-------------|
| Hashing   | `Poseidon(nInputs)`      | Hades Poseidon (configurable width). |
| Hashing   | `PoseidonEncrypt()`      | Symmetric encryption: ciphertext = plaintext + Poseidon(key); decryption off-chain. |
| Hashing   | `MiMC7(nrounds)`, `MultiMiMC7(nInputs, nRounds)` | MiMC-7. |
| Hashing   | `Sha256(nBits)`  | SHA-256 (FIPS 180-4). Input length in bits; padding is applied. |
| Comparators | `LessThan(n)`, `GreaterThan(n)`, `IsEqual()`, `IsZero()`, `AssertNotEqual()` | Range, equality, aliasing-safe (force a ≠ b). |
| Comparators | `StrictNum2Bits(n)` | Num2Bits with in ∈ [0, 2^n−1] enforced. |
| Comparators | `RangeProof(n)` | Prove a ≤ x ≤ b (inputs x, a, b; n-bit range). |
| Comparators | `AgeThresholdProof(n)` | `valid=1` iff `currentYear - birthYear >= minAge` (years range-checked; currentYear ≥ birthYear). |
| Bitify    | `Num2Bits(n)`, `Bits2Num(n)`, `SafeBits2Num(n)` | Bit decomposition; `SafeBits2Num` binary-constrains each bit (prefer for untrusted inputs). |
| Gates     | `AND`, `OR`, `NOT`, `XOR`, `NAND`, `NOR`, `SafeAND`, `SafeOR`, `SafeNOT`, `SafeXOR`, `SafeNAND`, `SafeNOR`, `MultiAND(n)` | Boolean gates; Safe* variants binary-constrain inputs. |
| Utils     | `Mux1`, `Mux2`, `MultiMux1`, `MultiMux2`, `SafeMux1`, `SafeMux2`, `SafeMultiMux1`, `SafeMultiMux2`, `MuxN` / `SelectByIndex(N, nBits)`, `Switcher` | Multiplexers; Safe* templates constrain selectors to {0,1}. |
| Arithmetic | `Sum(n)`, `InnerProduct(n)`, `DivRem(n)`, `ExpByBits(n)`, `FixedPointAdd(n, scale)`, `FixedPointMul(n, scale)`, `FixedPointCompare(n, scale)`, `FixedPointDiv(n, scale)` | Sum, dot product; safe div/rem; field exponentiation; same-scale fixed-point add/mul/compare; div (floor). |
| Utils      | `PadBits(n, target)`, `OneOfN(n)`, `IndexOf(N, nBits)` | Zero-pad bits; 1 if value in array; prove index where arr[i]==value. |
| Utils      | `Min2(n)`, `Max2(n)` | Minimum / maximum of two n-bit values. |
| Utils      | `MinN(n, N)`, `MaxN(n, N)` | Minimum / maximum of an array of N n-bit values. |
| Utils      | `AllEqual(n)`, `CountMatches(N)` | 1 if all array elements equal; count of arr[i]==value. |
| Utils      | `Tally(numChoices, numVotes)` | Vote counts per choice (votes in [0, numChoices−1]); for anonymous tally. |
| Utils      | `PadBits10Star(n, totalBits)` | Pad bits with 1 then zeros (hash-style padding). |
| Utils      | `PadPKCS7(blockBytes)` | PKCS#7-style padding: bytes from numUsed to end equal (blockBytes − numUsed); for hashing/symmetric crypto. |
| Utils      | `ConditionalSelect()` | Private if-then-else: out = condition ? a : b (condition 0/1). |
| Utils      | `BalanceProof(n)` | Prove balance ≥ amount and newBalance = balance − amount; for transfer proofs. |
| Utils      | `VoteInAllowlist(n)` | 1 if vote in allowedChoices (allowlist voting). |
| Utils      | `SortedCheck(n, nBits)`, `IsPermutation(n, nBits)` | Prove an array is non-decreasing; prove `b` is a reordering of `a` via a private index permutation. |
| Merkle    | `MerkleInclusionProof(levels)` | Binary Merkle inclusion. |
| Merkle    | `AllowlistMembership(levels)` | Prove identity in allowlist (Poseidon(1)(identity) + Merkle path); use with nullifier on-chain. |
| Merkle    | `SparseMerkleInclusion(levels)`, `SparseMerkleExclusion(levels)` | Sparse Merkle: prove leaf at key equals value, or is empty. |
| Merkle    | `IncrementalMerkleInclusion(levels)` | Append-only tree: prove leaf at numeric index. |
| Merkle    | `MerkleUpdateProof(levels)` | Prove old root → new root by changing one leaf on the same path. |
| Set membership | `AccumulatorMembership(n)` | Field-based accumulator: prove witness^member = accumulator (uses PoEVerify). Build A = g^(∏ elements); witness for e is g^(∏/e). |
| Identity  | `IdentityCommitment()`, `SemaphoreMembership(levels)` | Semaphore-style commitment = Poseidon(identity, secret); prove (identity, secret) in allowlist tree. Use with Nullifier. |
| Identity  | `Nullifier(domainSize)`  | Nullifier hash for double-spend prevention. |
| Voting    | `VoteCommit(numChoices)`, `VoteCommitAllowlist(n)`, `VoteReveal()` | Commit-reveal; allowlist variant constrains choice to allowedChoices[n]; double-vote prevention (nullifier-based). |
| MACI      | `MACICommandPack()`, `MACICommandUnpack()`, `MACICommandHash()`, `MACISharedKeyHash()` | MACI v1 command packing and hashes ([spec](https://maci.pse.dev/docs/v1.2/spec)). |
| MACI      | `MACIMessageEncrypt()`, `MACIMessageDecrypt()`, `MACIMessageHash()` | Additive Poseidon keystream message encryption (composable; full DuplexSponge is coordinator-side in MACI). |
| MACI      | `MACIVoteCommit()`, `MACIVoteDecryptVerify(n)` | Encrypt command+signature plaintext; coordinator verifies decrypted vote in allowlist with nonce/poll checks. |
| String & data | `Utf8Validation(n)`, `FixedStringMatch(n)`, `BytesAllInRange(n, lo, hi)`, `ByteInRange(lo, hi)` | UTF-8 byte-sequence validation; fixed string equality; bytes in [lo, hi] (e.g. digits). |

## Implemented (roadmap coverage)

Shipped through v0.12.1. The versioned history is in [ROADMAP.md](./ROADMAP.md).

- **Arithmetic**: `Sum`, `InnerProduct`, `DivRem`, `ExpByBits`, `FixedPointAdd` / `FixedPointMul` / `FixedPointCompare` ([#10](https://github.com/jose-compu/opencircom/issues/10)), `AssertNotEqual`, `PoEVerify`.
- **Set membership**: Merkle allowlist, sparse inclusion/exclusion, incremental and update proofs, `AccumulatorMembership`.
- **Payments**: `BalanceProof` (balance >= amount, newBalance = balance - amount).
- **Padding**: `PadBits`, `PadBits10Star`, `PadPKCS7`.
- **Symmetric encryption**: `PoseidonEncrypt`.
- **Identity**: `IdentityCommitment`, `SemaphoreMembership`, `Nullifier`, `AgeThresholdProof`.
- **Voting and MACI**: commit/reveal, allowlist and tally, MACI v1 command and message helpers (EdDSA/ECDH remain off-circuit).
- **String and data**: `Utf8Validation`, `FixedStringMatch`, `BytesAllInRange`.
- **Utils**: `SortedCheck`, `IsPermutation`, Safe* gates and muxes ([#15](https://github.com/jose-compu/opencircom/issues/15), [#38](https://github.com/jose-compu/opencircom/issues/38)).
- **Trust / tooling**: constraint-count benchmarks ([#13](https://github.com/jose-compu/opencircom/issues/13)), Poseidon vs circomlib tests ([#19](https://github.com/jose-compu/opencircom/issues/19)), CLI ([#14](https://github.com/jose-compu/opencircom/issues/14)).

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for the full list. Summary:

**0.12.x.** Fixed-point division ([#54](https://github.com/jose-compu/opencircom/issues/54)), signed fixed-point ([#55](https://github.com/jose-compu/opencircom/issues/55)), rescale between scales ([#56](https://github.com/jose-compu/opencircom/issues/56)), a fixed-point usage example ([#61](https://github.com/jose-compu/opencircom/issues/61)), the remaining Actions test badge ([#17](https://github.com/jose-compu/opencircom/issues/17)), and docs issues [#33](https://github.com/jose-compu/opencircom/issues/33), [#34](https://github.com/jose-compu/opencircom/issues/34), and [#35](https://github.com/jose-compu/opencircom/issues/35).

**0.13.x.** `FixedPointSqrt` ([#57](https://github.com/jose-compu/opencircom/issues/57)), Baby JubJub point arithmetic ([#58](https://github.com/jose-compu/opencircom/issues/58)), the Poseidon2 permutation ([#59](https://github.com/jose-compu/opencircom/issues/59); distinct from Hades `Poseidon(2)`), length-prefix and Base64 helpers ([#60](https://github.com/jose-compu/opencircom/issues/60)), limited JSON field extraction ([#18](https://github.com/jose-compu/opencircom/issues/18)), and a selective-disclosure composite ([#12](https://github.com/jose-compu/opencircom/issues/12)).

**Later, including 1.0.** Formal audit ([#16](https://github.com/jose-compu/opencircom/issues/16)). EdDSA ([#4](https://github.com/jose-compu/opencircom/issues/4)), ECDSA ([#6](https://github.com/jose-compu/opencircom/issues/6)), Keccak-256 ([#5](https://github.com/jose-compu/opencircom/issues/5)), Pedersen ([#7](https://github.com/jose-compu/opencircom/issues/7)), and ElGamal ([#20](https://github.com/jose-compu/opencircom/issues/20)) stay deferred on constraint cost until the Baby JubJub layer exists. Ethereum MPT ([#8](https://github.com/jose-compu/opencircom/issues/8)) and RLP ([#21](https://github.com/jose-compu/opencircom/issues/21)), a mixer template ([#3](https://github.com/jose-compu/opencircom/issues/3)), and the audit CLI ([#2](https://github.com/jose-compu/opencircom/issues/2)) are also later.

Contributions welcome. Comment on an existing issue or open a new one for work that is not listed.

## Security

- **Range checks**: Use `StrictNum2Bits(n)` or `RangeProof(n)` for untrusted inputs; `LessThan(n)` assumes inputs &lt; 2^n.
- **Binary selectors / bits**: Prefer `SafeAND`, `SafeOR`, `SafeXOR`, `SafeNOT`, `SafeNAND`, `SafeNOR`, `SafeMux1`, `SafeMux2`, `SafeMultiMux1`, `SafeMultiMux2`, `SafeBits2Num(n)` when inputs may be untrusted. Raw `AND`/`OR`/`XOR`/`NOT`/`NAND`/`NOR`/`Mux1`/`Mux2`/`MultiMux1`/`MultiMux2`/`Bits2Num` are building blocks and do not binary-constrain inputs.
- **Age proofs**: `AgeThresholdProof` only checks year arithmetic; `currentYear` / `minAge` must come from a trusted source (public input or oracle).
- **Merkle**: `pathIndices[i]` are constrained binary in-circuit; `Switcher` constrains `sel` to {0,1}.
- **Nullifier**: Use a unique `externalNullifier` per action to avoid cross-action replay.
- **Hashing**: Poseidon uses standard Hades parameters (same as circomlib); constants in `circuits/hashing/poseidon_constants.circom`. `test/poseidon_compat_test.js` compares witness outputs to circomlib’s JS Poseidon (`circomlibjs`, dev-only; pinned `circomlib` 2.0.5).
- **Audit**: An internal security audit (0.5.0) fixed binary constraints and range checks in Switcher, ForceEqualIfEnabled, IncrementalMerkleInclusion, DivRem, and PadPKCS7. Safe* wrappers added in 0.8.0. VoteCommit choice and MACI nonce range checks hardened in 0.8.1. See [CHANGELOG](CHANGELOG) and the pre-deployment checklist in [SECURITY.md](SECURITY.md).

See [SECURITY.md](SECURITY.md) for more.

## CLI

Requires **circom 2.x** on `PATH` (peer dependency; not bundled).

```bash
npm install opencircom

# Include path for -l flag
npx opencircom path

# Compile your circuit (adds opencircom/circuits to -l automatically)
npx opencircom compile circuits/MyCircuit.circom -o build

# Compile all library test wrappers (used by npm test)
npx opencircom compile --all-test -o build

# List exported templates with descriptions
npx opencircom list

# Scaffold a minimal Poseidon commitment circuit + mocha test
npx opencircom init my_circuit
```

From this repo, `npm run compile:test` compiles every file in `test/circuits/` before tests run.

## Tests

Tests use **real** ZK where applicable: circuits are compiled with Circom, then a small Powers of Tau and zkey are generated, and a Groth16 proof is created and verified with snarkjs (no mocks).

**Coverage** (223+ tests): Poseidon (incl. circomlib compatibility), PoseidonEncrypt, SHA-256, Comparators (incl. AgeThresholdProof), IdentityCommitment, SemaphoreMembership, AccumulatorMembership, Gates (incl. SafeAND/SafeOR/SafeXOR/SafeNOT/SafeNAND/SafeNOR), Bitify (incl. SafeBits2Num), Merkle (inclusion, AllowlistMembership, sparse, incremental, update), MiMC, Mux1/Mux2/SafeMux1/SafeMux2/SafeMultiMux1/SafeMultiMux2, MuxN, Arithmetic (incl. PoEVerify, FixedPoint add/mul/compare/div), Utils (PadBits, PadBits10Star, PadPKCS7, OneOfN, IndexOf, Min2, Max2, MinN, MaxN, AllEqual, CountMatches, Tally, ConditionalSelect, BalanceProof, VoteInAllowlist, SortedCheck, IsPermutation), String (Utf8Validation, FixedStringMatch, BytesAllInRange), Switcher, VoteCommitAllowlist, Nullifier, Voting, MACI, and one full Groth16 prove/verify.

```bash
npm install
npm test
```

`npm test` runs `compile:test` (all test circuits), then `setup:zk` (ptau + zkey). First run can take about a minute.

## Releases

Pushing a semver tag `vX.Y.Z` or merging a `package.json` version bump to `main` triggers [`.github/workflows/publish.yml`](.github/workflows/publish.yml), which runs the same Circom-backed test suite as CI and publishes `opencircom` to npm with [Trusted Publishing](https://docs.npmjs.com/trusted-publishers) (OIDC trusted publishing; no registry token in the workflow). Publish is skipped when that version is already on npm. Optional **workflow_dispatch** with **ref** (e.g. `v0.8.1`) checks out an older tag while the workflow definition stays on `main`.

## CI

GitHub Actions runs on pull requests, the merge queue, pushes to `main`, a daily schedule, and manual **workflow_dispatch**. Pull requests that touch only docs (`docs/`, `*.md`, `assets/banners/`, `ROADMAP.md`, `CHANGELOG`) skip the circuit test job. Other pull requests and pushes to `main` (plus merge-queue runs) use **`scripts/select_tests.js`** on the changed file set—transitive includes from changed `circuits/*.circom`; changes under `scripts/`, `.github/`, `package.json`, or `package-lock.json` force the full suite; on `main` pushes the range is `github.event.before..github.sha` (full suite if `before` is missing or all zeros). The **daily** schedule and **workflow_dispatch** run the full suite on `main`; the schedule skips when there are no new commits since the last successful daily full run. Locally, `npm run test:affected` (and the optional **`.githooks/pre-push`** hook via `npm run hooks:install` or `prepare` outside CI) runs the same selector against `origin/main`. The **`ci-ok`** job aggregates required jobs and should be the required status check in branch protection (the **`test`** job name is unchanged for existing rules).

## License

MIT
