<div align="center">
  <h1>🧵 Linen</h1>
  <p>A common thread for small, considered programs.</p>
  <p><a href="https://github.com/Hezric/Linen/actions/workflows/ci.yml"><img src="https://github.com/Hezric/Linen/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a> <a href="https://github.com/Hezric/Linen/releases/latest"><img src="https://img.shields.io/badge/source-GitHub-blue" alt="Source ZIP"></a> <a href="https://github.com/Hezric/Linen/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a></p>
  <p>English · <a href="README.zh-CN.md">中文</a></p>
</div>

Small Windows tray utilities rarely deserve a bundled browser runtime, yet rebuilding native flyout placement, DPI scaling, backdrop material, focus dismissal, and tray icons in every app quickly turns into the hardest part of the project. Linen exists to carry that quiet plumbing once—so tools like [Earmuff](https://github.com/Hezric/Earmuff) and [Homing](https://github.com/Hezric/Homing) can stay focused on doing one small job well.

`linen-tray` provides the Tauri 2 Windows tray shell, `linen-ui` provides framework-free Fluent-inspired components, and `linen-tooling` supplies tray icon assets and reusable workflows. Application state stays inside each app.

| Capability | Linen | Electron / heavy web frameworks | Hand-rolled WinUI / tray shell |
| --- | :---: | :---: | :---: |
| Uses system WebView2 instead of bundling a browser | ✓ | ✗ | ✓ |
| Ready-made tray anchor, DPI, and backdrop plumbing | ✓ | ✗ | ✗ |
| Framework-free UI components shared across apps | ✓ | ✗ | ✗ |
| Releases the flyout webview when dismissed | ✓ | ✗ | ✓ |
| Reusable tray icon generation and CI workflows | ✓ | ✗ | ✗ |

## Install from GitHub

Pin the native and frontend packages to the same signed release tag; Linen is not published to npm or crates.io. The native crate requires Windows 11 and Tauri 2.

```toml
[dependencies]
linen-tray = { git = "https://github.com/Hezric/Linen", tag = "v0.3.3" }
```

For a Vite+ frontend using npm 12, set `allow-git=root` in `.npmrc`, then run:

```powershell
vp add 'linen-ui@git+https://github.com/Hezric/Linen.git#v0.3.3'
```

## Use with an agent

Give your agent this prompt.

```text
Clone https://github.com/Hezric/Linen and check out signed tag v0.3.3.
Read AGENTS.md. Prepare Vite+, stable MSVC Rust and C++ Build Tools.
Run vp install --frozen-lockfile, vp run test, cargo test --locked and vp run build.
Keep application state in consumers and pin dependencies to the GitHub tag.
Do not launch or reconfigure a consumer while checking the library.
```

## Use

```js
import { flyout, statusCard, createMotion } from 'linen-ui';
import 'linen-ui/style.css';
import { buildTray } from 'linen-ui/tooling/tray-icons.mjs';
```

[Tray shell](docs/features/tray-shell.md) · [Repository tooling](docs/features/repository-tooling.md)
