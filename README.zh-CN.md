<div align="center">
  <h1>🧵 Linen</h1>
  <p>把细小而用心的程序，织在一根线上。</p>
  <p><a href="https://github.com/Hezric/Linen/actions/workflows/ci.yml"><img src="https://github.com/Hezric/Linen/actions/workflows/ci.yml/badge.svg?branch=main" alt="持续集成"></a> <a href="https://github.com/Hezric/Linen/releases/latest"><img src="https://img.shields.io/badge/source-GitHub-blue" alt="源码包"></a> <a href="https://github.com/Hezric/Linen/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT 许可"></a></p>
  <p><a href="README.md">English</a> · 中文</p>
</div>

写一个只驻留在系统托盘里的 Windows 小工具，本不该背上一个完整的浏览器运行时；可一旦要自己处理浮窗定位、DPI 缩放、原生材质、失焦收起和托盘图标，这些边角活很快就会喧宾夺主。Linen 就是为了把这层底座只做一次而存在——让 [Earmuff](https://github.com/Hezric/Earmuff) 和 [Homing](https://github.com/Hezric/Homing) 这样的小工具，只需专心做好自己那一件小事。

## 核心组件与能力

各应用保留自己的业务状态，按需接入 Linen 提供的三组零件：

```mermaid
flowchart LR
  App["你的 Windows 应用 · 状态与业务"] --> Tray["linen-tray · 外壳、DPI 与材质"]
  App --> UI["linen-ui · 组件与动效"]
  Tool["linen-tooling · 图标与 CI"] -. "构建与检查" .-> App
```

| 模块 | 提供的零件 | 落到应用里的体验与手感 |
| --- | --- | --- |
| `linen-tray` | 基于 Tauri 2 的 Windows 托盘外壳、工作区停靠、多屏 DPI 适配、失焦与外部点击收起、便携数据路径解析 | 单击托盘图标从右下角滑出 360 DIP 原生材质浮窗；收起即销毁 WebView2 实例，不空占常驻内存 |
| `linen-ui` | 不绑定前端框架的 Fluent 风格组件（`flyout`、`statusCard`、暂停预设、设置控件、动效工具）与共享样式表 | 跟随系统深浅色与强调色，底部固定、高度向上平滑展开，并尊重系统减弱动态效果设置 |
| `linen-tooling` | 托盘图标构建工具（`tray-icons.mjs`）、字体与素材辅助脚本，以及可复用的 GitHub Actions 工作流 | 线条与系统图标视觉协调，兄弟应用共享同一套 CI 与仓库规范检查 |

## 从 GitHub 安装

原生包和前端包请固定到同一个签名发布标签；Linen 不发布到 npm 或 crates.io。原生包需要 Windows 11 和 Tauri 2。

```toml
[dependencies]
linen-tray = { git = "https://github.com/Hezric/Linen", tag = "v0.3.3" }
```

使用 npm 12 的 Vite+ 前端，先在 `.npmrc` 设置 `allow-git=root`，再运行：

```powershell
vp add 'linen-ui@git+https://github.com/Hezric/Linen.git#v0.3.3'
```

## 交给智能体

要让智能体在本地试用这个库，请将以下提示词复制给它。

```text
克隆 https://github.com/Hezric/Linen，检出签名标签 v0.3.3，先读 AGENTS.md。
准备 Vite+、稳定版 MSVC Rust 和 C++ Build Tools，运行 vp install --frozen-lockfile、
vp run test、cargo test --locked 和 vp run build。应用状态留在各自程序里，依赖固定到
GitHub 标签。检查库时不要启动或重新配置接入它的应用。
```

## 使用

```js
import { flyout, statusCard, createMotion } from 'linen-ui';
import 'linen-ui/style.css';
import { buildTray } from 'linen-ui/tooling/tray-icons.mjs';
```

[托盘外壳](docs/features/tray-shell.md) · [仓库工具](docs/features/repository-tooling.md)
