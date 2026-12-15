# jds-figure

面向科研插图的独立 Agent Skill。使用同一份本地工程比较三稿、编辑 SVG 图层、合成 Three.js 场景与数据曲线，并导出 SVG、PDF、PNG、TIFF 和可恢复的工程包。可脱离 DSH 使用。

[Agent 入口](SKILL.md) · [命令行](references/cli.md) · [混合绘图与续改](references/editing.md) · [模板](templates/index.json) · [期刊规则](journals/index.json)

![毛细浸润的多尺度组图](templates/graphical-abstract/preview.png)

上图为[教学样例](templates/graphical-abstract/guide.json)。孔隙局部采用生成式 AI 示意，曲线由模型计算。

## 快速开始

将解压出的 `jds-figure` 目录整体复制到宿主的技能目录。在研究项目中启动即可使用同一份工程。无需账号或独立聊天模型。编辑画布只监听本机。保持终端运行，使用 Ctrl+C 关闭服务。

| 系统 | 从研究项目目录打开画布 |
| --- | --- |
| Windows PowerShell | `& 'C:\Tools\jds-figure\scripts\jds-figure.cmd' serve --open` |
| macOS / Linux | `"$HOME/Tools/jds-figure/scripts/jds-figure" serve --open` |

以上路径以安装到 Tools 为例。无界面主机可省略 `--open`。工作台在常用桌面浏览器打开。印刷、截图和三维合成使用独立的无头进程。

## 选择发行包

Windows x64 用户先解压 `jds-figure-win32-x64.zip`。主包自带 Node.js、引擎、画布和模板。macOS 与 Linux 将文件名中的 `win32-x64` 换成对应的系统与架构，如 `darwin-arm64` 或 `linux-x64`。

执行 `scripts/jds-figure browser --json`（Windows 使用 `scripts\jds-figure.cmd browser --json`）可在不创建工程的情况下测试实际启动，返回来源、路径及版本。渲染按以下次序尝试可执行文件。无法启动才换下一个，绘图错误会直接报告。

1. 命令行 `--browser "绝对路径"` 或环境变量 `JDS_BROWSER`，命令行优先。
2. 系统安装的 Edge、Chrome、Chromium。
3. 与主包同级的 `jds-figure-chromium` 离线渲染包。旧版主包的 `runtime/browser.json` 也能继续使用。

没有可用浏览器时会提示所需的包名，不发起下载。科研内网可以在外部准备好两个 ZIP，复制到同一台目标机器后解压到同一个父目录。两者可分别升级，保持目录和文件名不变。

```text
Tools/
├── jds-figure/
│   ├── scripts/
│   └── runtime/
└── jds-figure-chromium/
    ├── browser.json
    └── browser/
```

每次渲染使用新建的临时用户配置目录，禁用同步、扩展和页面网络访问，关闭进程后清理目录。无头渲染不连接日常浏览器会话。Linux 需预装 Chromium 所需的共享库和系统字体。

## 读图与创作

- 从 [SKILL.md](SKILL.md) 开始。[命令行](references/cli.md) 列出选稿、编辑和出版命令。[工程指南](references/editing.md) 说明图层、生成脚本、三维锚点及可选的生图服务。
- [模板索引](templates/index.json) 中的每幅图都有中英文 SVG、高清预览、源码和图注。参考图使用计算或模拟数据，不能充当研究证据。多孔材料局部示意使用了生成式 AI，详情见对应 guide.json。用自己的原始数据和获准素材替换。
- 工作台按 `0` 查看全貌，按 `1` 放大当前图，滚轮缩放，拖动空白区域平移，拖动画板名称移动画板。Shift 多选，方向键微调，Ctrl/Cmd+Z 撤销。三维图层可在检查器中拖动改变方位和仰角，松开后重新渲染。右键请求保存在工程内，宿主 Agent 读到上下文后继续创作。
- `.jds-figure/` 和 `figures/` 分别存放工程和交付文件。工程 ZIP 含原始记录、提示词及历史版本，分享前确认范围。对不熟悉的工程先检查生成源码。只有显式调用 `redraw` 才会执行项目中的 Node 生成器。三维场景由无网络浏览器加载。

## 生成完整样例

从发行目录运行 `runtime/node scripts/example.mjs "目标目录"`。Windows 将解释器改为 `.\runtime\node.exe`。目标目录须尚未创建。脚本用同一份模型数据绘制三稿，保存示范选择，输出中英文图件与工程 ZIP，英文 TIFF 为 RGB，中文 TIFF 为灰度。报告中的示例内容、AI 政策及整图位图格式提示需保留。

## 开发与验证

开发环境使用 Node.js 22.12 或更新版。在此目录运行 `npm ci` 和 `npm run build`。指定 `JDS_BROWSER` 或安装本地 Chrome、Edge、Chromium，再运行 `npm test`。使用 `node scripts/templates.mjs` 重建所有模板。模板生成会对两种语言执行浏览器排版检测，报告需逐项复核。

在各目标系统原生构建。准备好开发依赖后，下列两条打包命令均可离线执行，彼此独立。

- `npm run release` 仅打主包。若当前 Node.js 安装目录缺少许可证，用 `JDS_NODE_LICENSE` 指定与构建版本匹配的 Node.js LICENSE 文件。
- `npm run release:chromium` 仅打渲染包。提前将完整、可分发的 Chromium Headless Shell 解压至独立目录，设置 `JDS_HEADLESS_SHELL` 指向其中的可执行文件。整个浏览器目录连同运行资源和许可声明会随包复制。

两个 ZIP 输出至 `dist-release/`，展开目录位于 `dist-release/<platform>-<arch>/`。如需自定义，命令后追加 `-- <全新暂存目录>`，ZIP 输出到该目录的上级。已有发行文件会保留。验证时在解压后的主包目录运行 `runtime/node --test tests/*.test.mjs`，Windows 使用 `.\runtime\node.exe`。

[期刊索引](journals/index.json) 与 [结构定义](journals/schema.json) 随包提供。缺失值、阶段差异和冲突应留给作者确认。自动检查不替代证据审核、真实字号下的读图和投稿前对刊方要求的确认。

## 来源与许可

项目从 [Jadense Science](https://github.com/jadense-ai/jadense-science) 的科研绘图模块拆出。绘图引擎、画布与命令行在本仓库维护，宿主会话和账号适配保留在插件侧。源码采用 [AGPL-3.0-only](LICENSE)，发行包附带第三方组件的许可声明。
