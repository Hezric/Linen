<div align="center">
  <h1>🧵 Linen</h1>
  <p>把细小而用心的程序，织在一根线上。</p>
  <p><a href="https://github.com/Hezric/Linen/actions/workflows/ci.yml"><img src="https://github.com/Hezric/Linen/actions/workflows/ci.yml/badge.svg?branch=main" alt="持续集成"></a> <a href="https://github.com/Hezric/Linen/releases/latest"><img src="https://img.shields.io/badge/source-GitHub-blue" alt="源码包"></a> <a href="https://github.com/Hezric/Linen/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT 许可"></a></p>
  <p><a href="README.md">English</a> · 中文</p>
</div>

写一个只驻留在系统托盘里的 Windows 小工具，本不该背上一个完整的浏览器运行时；可一旦要自己处理浮窗定位、DPI 缩放、原生材质、失焦收起和托盘图标，这些边角活很快就会喧宾夺主。Linen 就是为了把这层底座只做一次而存在——让 [Earmuff](https://github.com/Hezric/Earmuff) 和 [Homing](https://github.com/Hezric/Homing) 这样的小工具，只需专心做好自己那一件小事。

`linen-tray` 提供基于 Tauri 2 的 Windows 托盘外壳，`linen-ui` 提供不依赖前端框架的 Fluent 风格组件，`linen-tooling` 提供托盘图标素材与可复用工作流。应用自身的业务状态，仍留在各自的程序里。

| 能力 | Linen | Electron / 重型前端框架 | WinUI / 手工重复写托盘 |
| --- | :---: | :---: | :---: |
| 复用系统 WebView2，不额外打包浏览器 | ✓ | ✗ | ✓ |
| 开箱即用的托盘定位、DPI 适配与原生材质 | ✓ | ✗ | ✗ |
| 不绑定前端框架，多款小工具共享 UI 组件 | ✓ | ✗ | ✗ |
| 浮窗收起即销毁 webview，释放常驻内存 | ✓ | ✗ | ✓ |
| 现成的托盘图标生成与复用工作流 | ✓ | ✗ | ✗ |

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

把下面这段话交给智能体。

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
