import json
import os
import re
import subprocess
from pathlib import Path
from unittest import TestCase, main
from unittest.mock import patch

import product_policy as policy


class LibraryContracts(TestCase):
    def test_library_policy_preserves_application_default(self):
        workflow = Path(".github/workflows/project-policy.yml").read_text(encoding="utf8")
        self.assertRegex(workflow, r"library:\s+type: boolean\s+default: false")
        self.assertIn("inputs.library && '--library' || ''", workflow)
        caller = Path(".github/workflows/ci.yml").read_text(encoding="utf8")
        self.assertRegex(caller, r"project-policy\.yml\s+with:\s+library: true")

    def test_capability_changes_ship_contracts_and_tests(self):
        base = None
        if os.getenv("GITHUB_EVENT_NAME") == "push" and os.getenv("GITHUB_REF") == "refs/heads/main":
            base = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf8"))["before"]
        if not base or not base.strip("0"):
            base = subprocess.check_output(["git", "merge-base", "HEAD", "origin/main"], text=True).strip()
        changed = subprocess.check_output(["git", "diff", "--name-only", "--no-renames", base],
                                          text=True).splitlines()
        for contract, implementation, tests in (
            ("tray-shell", r"packages/(linen-ui/(index\.js|style\.css)|linen-tray/src/)",
             r"packages/(linen-ui/.*\.test\.js|linen-tray/tests/)|\.github/scripts/test-|tools/test_product_policy\.py"),
            ("build-cache", r"scripts/with-build-cache\.ps1", r"scripts/test-build-cache\.ps1"),
            ("repository-tooling", r"\.github/workflows/(project-policy|change-scope|windows-).*\.yml",
             r"tools/test_product_policy\.py|\.github/(scripts/test-|workflows/ci\.yml)"),
        ):
            if not any(re.match(implementation, path) for path in changed):
                continue
            self.assertIn(f"docs/features/{contract}.md", changed, f"Update the {contract} contract")
            covered = any(re.match(tests, path) for path in changed)
            if not covered and contract == "tray-shell":
                patch = subprocess.check_output(["git", "diff", "-U0", base, "--", "packages/linen-tray/src"],
                                                text=True)
                covered = bool(re.search(r"(?m)^\+\s*(#\[test\]|assert[\w]*!)", patch))
            self.assertTrue(covered, f"Update boundary tests for {contract}")

    def test_native_host_leaves_shape_and_height_to_the_renderer(self):
        shell = Path("packages/linen-tray/src/shell.rs").read_text(encoding="utf8")
        for setting in (".transparent(true)", ".decorations(false)", ".shadow(false)",
                        "let client_height = geometry.work[3] - geometry.work[1]",
                        "wanted.max(*region_height).min(client.height as i32)",
                        "outside_press([point.x, point.y], panel, tray"):
            self.assertTrue(setting in shell, f"Restore the native flyout boundary: {setting}")
        css = Path("packages/linen-ui/style.css").read_text(encoding="utf8")
        self.assertRegex(css, r"\.native #app\s*\{[^}]*bottom:\s*13px")
        self.assertRegex(css, r"(?m)^\.flyout\s*\{[^}]*border-radius:\s*8px[^}]*box-shadow:\s*var\(--shadow\)")
        self.assertRegex(css, r"--shadow:[^;]*0 0 0 1px")

    def test_consumer_state_stays_out_of_shared_components(self):
        for path in [Path("packages/linen-ui/index.js"), *Path("packages/linen-tray/src").glob("*.rs")]:
            source = path.read_text(encoding="utf8").split("#[cfg(test)]")[0]
            self.assertNotRegex(source, r"(?i)\b(earmuff|homing|localStorage|sessionStorage|indexedDB)\b|fs::write\(",
                                f"{path}: pass status and callbacks from the consumer")

    def test_public_examples_and_release_pins_match(self):
        def examples(name):
            text = Path(name).read_text(encoding="utf8")
            return (re.findall(r"```(?:toml|powershell|js)\n(.*?)```", text, re.S),
                    re.findall(r"\bv\d+\.\d+\.\d+\b", text))
        self.assertEqual(examples("README.md"), examples("README.zh-CN.md"),
                         "Synchronize install commands, examples and pins in both languages")
        for path in [Path("README.md"), Path("CONTRIBUTING.md"), *Path("docs").rglob("*.md")]:
            self.assertNotRegex(path.read_text(encoding="utf8"), r"[\u4e00-\u9fff]{3,}",
                                f"{path}: keep Chinese prose in README.zh-CN.md")

    def test_public_pack_matches_active_rule(self):
        pack = Path(".config/truing/packs/readme-public.yaml").read_text(encoding="utf8")
        active = Path(".config/truing/rubric.yaml").read_text(encoding="utf8")
        self.assertTrue(active.partition("rules:\n")[2].startswith(pack.partition("rules:\n")[2]),
                        "Synchronize the public rule with its tracked pack")
        ids = set()
        for path in (".config/truing/packs/readme-library.yaml", ".config/truing/rubric.yaml",
                     ".config/truing/delivery.yaml"):
            ids.update(re.findall(r"(?m)^  - id: (\S+)", Path(path).read_text(encoding="utf8")))
        cases = json.loads(Path("tests/integration/golden_cases.json").read_text(encoding="utf8"))
        self.assertEqual({(c["rule_id"], c["expected_violation"], c["boundary"]) for c in cases},
                         {(rule, verdict, edge) for rule in ids for verdict in (True, False)
                          for edge in (True, False)})
        for case in cases:
            self.assertEqual(set(case), {"rule_id", "state", "expected_violation", "boundary"})
            self.assertIs(type(case["expected_violation"]), bool)
            self.assertIs(type(case["boundary"]), bool)
            self.assertTrue(case["state"].strip())


class BotPolicy(TestCase):
    def test_only_verified_bot_updates_can_use_long_titles(self):
        login = "dependabot[bot]"
        sha = "a" * 40
        title = "chore(deps): bump commit-check/commit-check-action from 2.18.2 to 2.18.3 in the actions group"
        commit = {
            "sha": sha,
            "author": {"login": login},
            "committer": {"login": "web-flow"},
            "commit": {"verification": {"verified": True}},
        }
        with patch.object(policy, "github", return_value=commit):
            policy.message(title, True, sha, login)
            policy.message("chore(deps): bump requests", True, sha, login)
            with self.assertRaises(SystemExit):
                policy.message("chore(deps): bump requests", True, sha, "human")
            pull = {"user": {"login": login}, "merged": True, "merge_commit_sha": sha}
            for actor in (login, "human"):
                pull["user"]["login"] = actor
                with patch.object(policy, "github", side_effect=[commit, pull]):
                    self.assertEqual(policy.verified_update(title + " (#42)", sha, False, None),
                                     actor == login)
            for actor in ("human", "github-actions[bot]"):
                with self.assertRaises(SystemExit):
                    policy.message(title, True, sha, actor)
            for key, value in (("sha", "b" * 40), ("author", None),
                               ("committer", {"login": "human"}),
                               ("commit", {"verification": {"verified": False}})):
                with patch.object(policy, "github", return_value={**commit, key: value}):
                    with self.assertRaises(SystemExit):
                        policy.message(title, True, sha, login)
            with self.assertRaises(SystemExit):
                policy.message("feat(app): " + "x" * 80, True, sha, login)
            with self.assertRaises(SystemExit):
                policy.message(title, True)

    def test_excavator_requires_the_matching_bot_and_template(self):
        sha = "b" * 40
        login = "github-actions[bot]"
        commit = {
            "sha": sha,
            "author": {"login": login},
            "committer": {"login": "web-flow"},
            "commit": {"verification": {"verified": True}},
        }
        title = "chore(bucket): update `cua-driver` to `0.83.0`"
        with patch.object(policy, "github", return_value=commit):
            policy.message(title, True, sha, login)
            with self.assertRaises(SystemExit):
                policy.message(title, True, sha, "human")
            with self.assertRaises(SystemExit):
                policy.message("chore(bucket): update tools", True, sha, login)


if __name__ == "__main__":
    main()
