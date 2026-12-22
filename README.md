<div align="center">
  <h1>🧵 Linen</h1>
  <p>A common thread for small, considered programs.</p>
  <p><a href="https://github.com/Hezric/Linen/actions/workflows/ci.yml"><img src="https://github.com/Hezric/Linen/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a> <a href="https://github.com/Hezric/Linen/releases/latest"><img src="https://img.shields.io/badge/source-GitHub-blue" alt="Source ZIP"></a> <a href="https://github.com/Hezric/Linen/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a></p>
  <p>English · <a href="README.zh-CN.md">中文</a></p>
</div>

Small Windows tray utilities rarely deserve a bundled browser runtime, yet rebuilding native flyout placement, DPI scaling, backdrop material, focus dismissal, and tray icons in every app quickly turns into the hardest part of the project. Linen exists to carry that quiet plumbing once—so tools like [Earmuff](https://github.com/Hezric/Earmuff) and [Homing](https://github.com/Hezric/Homing) can stay focused on doing one small job well.

## Core modules

Each app keeps its own domain state and picks the pieces it needs from Linen:

```mermaid
flowchart LR
  App["Your Windows app · state & logic"] --> Tray["linen-tray · shell, DPI & backdrop"]
  App --> UI["linen-ui · components & motion"]
  Tool["linen-tooling · icons & CI"] -. "build & checks" .-> App
```

| Module | What it provides | What it feels like in your app |
| --- | --- | --- |
| `linen-tray` | Tauri 2 Windows tray shell, work-area anchoring, multi-monitor DPI handling, focus/outside-click dismissal, and portable-data path resolution | Clicking the tray icon slides a 360-DIP native backdrop panel out of the bottom-right corner; closing it releases the WebView2 instance |
| `linen-ui` | Framework-free Fluent-inspired components (`flyout`, `statusCard`, pause presets, settings controls, motion helpers) and shared stylesheet | Light and dark themes, system accent color, smooth height transitions around a stationary footer, and live reduced-motion support |
| `linen-tooling` | Tray icon builder (`tray-icons.mjs`), font/asset helpers, and reusable GitHub Actions workflows (`change-scope`, `windows-checks`, `project-policy`) | Crisp taskbar icons calibrated next to Windows system glyphs, plus shared CI and policy checks across sibling apps |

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
