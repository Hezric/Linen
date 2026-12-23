<!-- hezric-kit: rev=4 -->
# Scope

Linen is a public library of shared Windows tray shell, UI and build tooling. Current delivered behavior lives in `docs/features/`.

## Authorities

Start with [README](README.md). Before native tooltip, material, motion or update-retention checks, read [tray verification](docs/verification.md). Before building or checking locally, read [build cache](CONTRIBUTING.md#build-cache). Before committing or releasing read [Git and checks](CONTRIBUTING.md#git-and-checks) and [Release](CONTRIBUTING.md#release). GitHub Issues is the tracker.

## Verification

Run `cargo test --locked`, `vp run test` and `vp run build`; run local Cargo and Tauri commands through `pwsh -NoProfile -File scripts/with-build-cache.ps1 <tool> <arguments>`. Run `python -B tools/test_product_policy.py` and `python -B tools/product_policy.py` offline. Run `truing validate .` locally and `truing run .` before landing. Keep `.config/truing/rubric.yaml` synchronized with the tracked packs.

## Capability contracts

Update the matching `docs/features/` contract and its boundary tests together. Keep application state and product behavior in consumers.

## Public collaboration

Public source, issues, PRs, commits, and documentation are English; `README.zh-CN.md` is the synchronized Chinese version of authoritative `README.md`, phrased natively rather than translated literally. The README and the GitHub About description keep a literary, humane voice; commands, options, and facts stay exact.

Before creating issues or planning delivery, read [Delivery and tracker](CONTRIBUTING.md#delivery-and-tracker). Before committing or integrating, read [Git and checks](CONTRIBUTING.md#git-and-checks). Before handing off, follow [Delivery closeout](CONTRIBUTING.md#delivery-closeout).
