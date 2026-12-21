# Linen

Public source, issues, PRs, commits, and documentation are English; `README.zh-CN.md` is the synchronized Chinese version of authoritative `README.md`, phrased natively rather than translated literally. The README and the GitHub About description keep a literary, humane voice; commands, options, and facts stay exact.

## Delivery and tracker

GitHub Issues in `Hezric/Linen` is the formal tracker. A specification is a parent issue; implementation tickets are native sub-issues. Use `gh issue create` and `gh api repos/Hezric/Linen/issues/<parent>/sub_issues -F sub_issue_id=<child-database-id>` to attach them. Dependencies are explicit issue links in the body. This declaration is complete: no separate tracker setup document is required, and formal delivery stays in Issues rather than `.scratch/`.

Labels map ticket state: `ready-for-agent` -> `in-progress` -> `done`; a blocked ticket uses `blocked` with the exact prerequisite. Accepting completion closes the ticket and records its commit/PR plus verification; close the parent when every sub-issue is accepted. Use Git and Issues for progress. Canonical domain language belongs in root `GLOSSARY.md` when needed, architectural rationale in `docs/adr/`, and delivered behavior in `docs/features/`. Create these lazily for real consumers.

## Git and checks

- Work on `<type>/<short-desc>` branches, for example `feat/add-parser`; the type matches the change. One PR per coherent stage.
- Every commit and PR title uses lowercase `type(scope): subject` (or `type(scope)!:` for breaking changes). Preserve meaningful technical casing and put technical tokens in backticks where useful. Allowed types and exact validation live in `cchk.toml`. Use a scoped `feat` for the initial product.
- Sign every commit and release tag with a GitHub-registered signing key. Configure an allowed-signers file locally to verify SSH signatures. Never turn off signing to work around an unavailable key.
- Run `cargo test --locked`, `vp run test` and `vp run build` before proposing completion. CI requires `test` and `policy`, bound to GitHub Actions. Preserve both names when adding platform jobs.
- Main is signed and linear, forbids force pushes and deletion, and requires strict up-to-date checks. Agent work defaults to a PR, squash-merged through GitHub after green checks. Squash title is the PR title; body is the PR body. GitHub signs the resulting commit; read back verification. Merged branches are automatically deleted.
- Update a stale PR by rebasing locally onto `origin/main`, re-signing rewritten commits, and pushing with `--force-with-lease` to its development branch. Re-run checks. Use GitHub squash merging; update branches locally.
- A direct push must fast-forward main to the exact signed SHA already green on another branch and based on current main. Bot automation follows the same requirement or opens a PR. Keep the main ruleset free of bypass actors.
- Dependabot branches keep their native `dependabot/` names; their branch check alone is exempt. Scoped messages, tests, signatures, and squash merge still apply. Group updates weekly by ecosystem and allow automatic squash merge after CI.

Before native tooltip, material, motion or update-retention checks, read [tray verification](docs/verification.md).

## Delivery closeout

Finish authorized integration, release, distribution, installation and readback before ending. Close completed issues with evidence, safely remove owned temporary branches and test resources by exact identity, and synchronize both READMEs with the delivered result. Confirm merged PRs or main reachability before branch deletion; preserve unmerged work and unrelated resources.

When whole-repository closeout is explicitly requested, inventory every open issue and PR in the named repositories and give each a real disposition. Close duplicate, obsolete or incompatible proposals with a reason; report unresolved items and their exact blockers. Keep CI, signature and review gates intact, and state actual integration, publication, installation and cleanup status.

## Release

Release only when the user explicitly asks. Mention the `Release due` issue when present. The reminder opens or updates one issue for a security fix (`fix(security):`), breaking change, five unreleased feat/fix/perf changes, or at least one such change after 30 days. It never releases automatically.

Ship an immediate change with its version bump and changelog in the same PR under a descriptive scoped Conventional Commit title. A release without an accompanying change uses a separate `chore(release): prepare the release` PR containing only version bumps, changelog updates and lockfile version fields. Preserve merged history and never move an existing tag.

Use git-cliff with `cliff.toml` to determine the next SemVer and update `CHANGELOG.md`; bump `package.json` and `packages/linen-tray/Cargo.toml` consistently, including their lockfile version fields. After its tested squash merge, verify the commit, create and verify a signed annotated `vX.Y.Z` tag on that commit, then push the tag. The release workflow tests, builds artifacts and SHA256, and publishes notes from that version's changelog section. Verify the Release and downloaded checksums. Protected `v*` tags are immutable; fix a bad release with a new version.

## Local build cache

Run local Cargo and Tauri build/check/test commands through `pwsh -NoProfile -File scripts/with-build-cache.ps1 <tool> <arguments>`. See [build cache](docs/features/build-cache.md); final binaries keep their usual paths.

## Product checks

Run `python tools/product_policy.py` before delivery. Keep headers within 72 characters and aim for 50. Use lowercase prose, preserve brand casing and reserve backticks for technical tokens. Explain one change in a sentence or list multiple changes with `- ` bullets. Keep both README languages synchronized.
