<!-- hezric-kit: rev=9 -->
# Scope

GitHub hosts the canonical public library repository at Hezric/Linen.

Linen shares Windows tray UI, shell and build tooling. Start with [README](README.md) and the relevant [capability contract](docs/features/).

## Authorities

Before native tooltip, material, motion or update-retention checks, read [tray verification](docs/verification.md). Before local builds or checks, read [build cache](CONTRIBUTING.md#build-cache).

## Public collaboration

Obtain a one-time PIN before opening a public issue, pull request or discussion. Sign commits and release tags with SSH. Direct updates to linear main require verified signatures and green checks for the exact commit.

Use English in public discussions. Write natural Chinese for the [Chinese guide](README.zh-CN.md). Keep the README and GitHub About description warm and precise.

Read [Delivery and tracker](CONTRIBUTING.md#delivery-and-tracker) before planning, [Git and checks](CONTRIBUTING.md#git-and-checks) before committing or integrating, [Release](CONTRIBUTING.md#release) before releasing and [Delivery closeout](CONTRIBUTING.md#delivery-closeout) before handoff.

## Verification

With dependencies cached, run `vp run test`, `uv run --offline --no-project tools/product_policy.py --library` and `truing validate .`. Run `truing bench .` and `truing run .` before integration.
