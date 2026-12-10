# OpenCircom roadmap

Status as of v0.12.1. Items link to GitHub issues. This file is the source of truth for planned work; the README keeps a short summary that should stay in sync.

Releases are versioned (minor or patch). A 1.0 release is gated on a formal third-party audit, not on implementing every deferred curve or Ethereum primitive.

## Next: 0.12.x

Remaining fixed-point follow-up and documentation that can ship as patch releases on the 0.12 line.

- [ ] Signed fixed-point add, multiply, and compare, with a canonical zero and a documented rounding mode ([#55](https://github.com/jose-compu/opencircom/issues/55))
- [ ] `FixedPointRescale(n, scaleIn, scaleOut)`: convert between decimal scales with overflow and remainder checks ([#56](https://github.com/jose-compu/opencircom/issues/56))
- [ ] Fixed-point usage example and a `fixed_point_test.circom` row in the README constraint sample table ([#61](https://github.com/jose-compu/opencircom/issues/61))
- [ ] Replace the static README tests badge with a GitHub Actions badge ([#17](https://github.com/jose-compu/opencircom/issues/17); CI itself already runs on push and pull requests)
- [ ] `circuits/README.md` template index with include paths ([#33](https://github.com/jose-compu/opencircom/issues/33))
- [ ] `CONTRIBUTING.md` for the circuit and JS test workflow ([#34](https://github.com/jose-compu/opencircom/issues/34))
- [ ] Glossary of ZK circuit terms used in templates ([#35](https://github.com/jose-compu/opencircom/issues/35))

## Next: 0.13.x

New primitives that do not require a full signature or Ethereum stack.

- [ ] `FixedPointSqrt(n, scale)`: floor square root in the same decimal scale ([#57](https://github.com/jose-compu/opencircom/issues/57))
- [ ] Baby JubJub on-curve check, add, double, and scalar mul, as a shared base for later signature and encryption templates ([#58](https://github.com/jose-compu/opencircom/issues/58))
- [ ] Poseidon2 permutation (Grassi et al.), distinct from existing Hades `Poseidon(nInputs)` and from the width-2 test in `poseidon2_test.circom` ([#59](https://github.com/jose-compu/opencircom/issues/59))
- [ ] Length-prefix and Base64 byte helpers ([#60](https://github.com/jose-compu/opencircom/issues/60))
- [ ] Limited JSON field extraction ([#18](https://github.com/jose-compu/opencircom/issues/18))
- [ ] Selective disclosure credentials composite, built from RangeProof, Merkle, and commitments already in the library ([#12](https://github.com/jose-compu/opencircom/issues/12))

## Later, including 1.0

High constraint cost or application-layer work. These stay open but are not scheduled for 0.12.x or 0.13.x. A 1.0 release should include a formal audit ([#16](https://github.com/jose-compu/opencircom/issues/16)); curve and Ethereum items below may still land after that, once the Baby JubJub layer in [#58](https://github.com/jose-compu/opencircom/issues/58) exists.

**Signatures, hashing, and encryption (curve or high constraint cost)**

- [ ] EdDSA verification on Baby JubJub ([#4](https://github.com/jose-compu/opencircom/issues/4))
- [ ] ECDSA verification on secp256k1 ([#6](https://github.com/jose-compu/opencircom/issues/6))
- [ ] Keccak-256 hashing ([#5](https://github.com/jose-compu/opencircom/issues/5))
- [ ] Pedersen commitments on Baby JubJub ([#7](https://github.com/jose-compu/opencircom/issues/7))
- [ ] ElGamal encryption on Baby JubJub ([#20](https://github.com/jose-compu/opencircom/issues/20))

**Ethereum interoperability**

- [ ] Merkle Patricia Trie proofs ([#8](https://github.com/jose-compu/opencircom/issues/8))
- [ ] RLP encode/decode helpers ([#21](https://github.com/jose-compu/opencircom/issues/21))

**Application templates and tooling**

- [ ] ZK mixer deposit and nullifier withdraw ([#3](https://github.com/jose-compu/opencircom/issues/3)). Prefer assembling Merkle, Nullifier, and BalanceProof in application repos if a generic mixer does not belong in the library.
- [ ] `opencircom audit` CLI for static analysis of unsafe circuit configuration ([#2](https://github.com/jose-compu/opencircom/issues/2))
- [ ] Formal third-party audit ([#16](https://github.com/jose-compu/opencircom/issues/16))
- [ ] Bug bounty program ([#1](https://github.com/jose-compu/opencircom/issues/1); still marked work in progress in the issue)

## Shipped through v0.12.0

### v0.12.0

- `FixedPointDiv(n, scale)`: same-scale division with floor rounding, nonzero divisor, remainder strictly less than the divisor ([#54](https://github.com/jose-compu/opencircom/issues/54))

### v0.11.0

- `FixedPointAdd(n, scale)`, `FixedPointMul(n, scale)`, and `FixedPointCompare(n, scale)` for same-scale base units. Mul uses floor division by `10^scale`. Operands are range-checked so overflow and an oversize transfer are rejected. ([#10](https://github.com/jose-compu/opencircom/issues/10))

### v0.10.x

- Constraint-count benchmarks per test wrapper (`npm run bench:constraints`, `docs/benchmarks/constraints.json`). ([#13](https://github.com/jose-compu/opencircom/issues/13))
- Poseidon witness outputs match circomlib JS for widths 1, 2, 3, 4, and 16 (`circomlib` is a dev-only test reference). ([#19](https://github.com/jose-compu/opencircom/issues/19))
- Remaining Safe* wrappers: `SafeXOR`, `SafeNOT`, `SafeNAND`, `SafeNOR`, `SafeMultiMux1`, `SafeMultiMux2`. ([#38](https://github.com/jose-compu/opencircom/issues/38))

### v0.9.0

- `AgeThresholdProof(n)`. ([#11](https://github.com/jose-compu/opencircom/issues/11))
- `SortedCheck(n, nBits)` and `IsPermutation(n, nBits)`. ([#9](https://github.com/jose-compu/opencircom/issues/9))
- Pre-deployment security checklist in SECURITY.md. ([#22](https://github.com/jose-compu/opencircom/issues/22))

### v0.8.0

- Safe wrappers for untrusted binary inputs: `SafeAND`, `SafeOR`, `SafeMux1`, `SafeMux2`, `SafeBits2Num`. ([#15](https://github.com/jose-compu/opencircom/issues/15))

### v0.7.0

- MACI v1 command pack/unpack, message encrypt/decrypt, vote commit and decrypt-verify. ([#23](https://github.com/jose-compu/opencircom/issues/23))
- CLI: `opencircom path`, `compile`, `list`, `init`. ([#14](https://github.com/jose-compu/opencircom/issues/14))

### v0.6.0 and earlier

- `PoEVerify`, `PoseidonEncrypt`, `IdentityCommitment`, `SemaphoreMembership`, `AccumulatorMembership`
- String and data: `Utf8Validation`, `FixedStringMatch`, `BytesAllInRange`
- Allowlist membership, sparse Merkle inclusion/exclusion, incremental and update proofs
- `BalanceProof`, padding (`PadBits`, `PadBits10Star`, `PadPKCS7`), voting commit/reveal and tally
- Arithmetic: `Sum`, `InnerProduct`, `DivRem`, `ExpByBits`
- Hashing: Hades Poseidon, MiMC, SHA-256
- Comparators, bitify, gates, mux, switcher, nullifiers

## Already in the library (do not reopen)

The following were sometimes listed as future work and are already implemented. Open a new issue only for a concrete gap, not for the category.

- Sparse Merkle inclusion and exclusion (`SparseMerkleInclusion`, `SparseMerkleExclusion`)
- Semaphore-style identity (`IdentityCommitment`, `SemaphoreMembership`, `Nullifier`)
- Sort and permutation checks (`SortedCheck`, `IsPermutation`)
- Same-scale unsigned fixed-point add, multiply, compare, and division (v0.11.0 add/mul/compare; v0.12.0 `FixedPointDiv`)
- Constraint-count benchmarks (v0.10.1)
- Poseidon vs circomlib compatibility tests (v0.10.2)
- Width-2 Hades Poseidon (`Poseidon(2)`); this is not Poseidon2 ([#59](https://github.com/jose-compu/opencircom/issues/59))

Contributions welcome. Comment on an existing issue to propose a change of priority, or open a new issue for work that is not listed here.