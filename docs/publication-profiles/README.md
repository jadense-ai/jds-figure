# 扩充期刊与会议绘图规范

截至 2026-12-18，正式库有 [120 个期刊配置](../../journals/index.json)和 [24 个计算机会议配置](../../conferences/index.json)，共 144 个投稿目标。原有 16 个期刊配置及 ID 保持不变。可从工作台的研究简报、画板或[命令行](../../references/cli.md)选择。

- [104 个新增期刊及初查来源](journals.md)覆盖九组，含 8 本中文期刊。120 个配置包含 119 个具体刊名和 1 个 `ieee-transactions` 系列通用项。
- [24 个会议及初查来源](conferences.md)面向主会论文，ICCV 使用 2025 届，其他 23 个会议使用 2026 届。年度、赛道、送审和终稿不重复计数。使用前核对目标届次。
- 配置用于科研图件排版、导出与检查。[可编辑教学模板](../../templates/index.json)和[论文配图样例](../../assets/gallery/README.md)独立维护。

## 使用范围与待核项

每份配置的 `sources` 列出官方来源，`rules[].sources` 从 0 开始引用。18 本新增期刊和 24 个会议提供 `stages` 字段，首项为默认阶段。`stageOverrides` 按字段替换对应阶段的配置。只有一个阶段可选时，不推算另一个阶段的要求。仅提供上限或区间的目标保留原宽度并提示核对，图注高度、稿件匿名和内容披露等仍需作者检查。

- [JACS](../../journals/jacs.json) 按栏宽区间和图种检查。[Nature Methods](../../journals/nature-methods.json) 的 180 mm 是分图上限。[SIGMOD](../../conferences/conf-sigmod-2026-main.json) 的终稿需按 PACMMOD 要求复核，未沿用送审栏宽。
- IEEE TPAMI 的栏宽引用 IEEE 通则。部分 BMJ 期刊引用出版商的制图要求，未将相互冲突的图表数量写成统一上限。具体期刊和当届会议的最新条款优先。
- 新增目标中，JMLR、TMLR、JAIR、Computational Linguistics、Psychological Science、AER、8 本中文期刊，以及 ICLR、AAAI、CVPR、ICCV、ECCV、NDSS 的 AI 图像政策标为 `unverified`。该状态不能视为授权。其余目标也需按图像用途和文章类型核对许可及披露条件。

## 采集批次

| 批次 | 新增期刊 | 新增会议 | 累计期刊 / 会议 | 交付重点 |
| --- | ---: | ---: | ---: | --- |
| 1 | 8 | 4 | 24 / 4 | 先让 12 个差异明显的目标通过完整流程，再批量采集 |
| 2 | 32 | 8 | 56 / 12 | 补齐 Nature Portfolio、ACS、RSC、Optica 和机器学习、视觉、语言等主会 |
| 3 | 32 | 6 | 88 / 18 | 生命科学、临床、地球科学及 Web、交互、软件、数据库、网络会议 |
| 4 | 32 | 6 | 120 / 24 | 物理、环境、计算机、社科、中文期刊及系统与安全会议，复核发布包 |

下表及两份初查清单保留了采集时的核对重点。生效字段、适用条件及来源以各配置文件为准。

## 首批 12 个试点的验收重点

| 目标与依据 | 试点必须处理的情况 |
| --- | --- |
| [Nature Methods](https://www.nature.com/nmeth/submission-guidelines/aip-and-formatting) | 原则接收（AIP）阶段，分图保存宽度上限为 180 mm。不能据此填入固定双栏宽。 |
| [JACS](https://researcher-resources.acs.org/publish/author_guidelines?coden=jacsat) | 单栏有上限，双栏有区间，高度包含图注。按黑白线稿、灰度图、彩色图分别记录分辨率。 |
| [Chemical Science](https://www.rsc.org/publishing/publish-with-us/publish-a-journal-article/chemical-science) | 正文图按 83 和 171 mm 两种栏宽核对。目录图的尺寸限制单独处理。 |
| [PLOS Biology](https://journals.plos.org/plosbiology/s/figures) | 区分正式接收前要求、初投稿建议及凝胶原图的条件要求。 |
| [BMC Biology](https://link.springer.com/journal/12915/submission-guidelines#cms-Preparing-illustrations-and-figures) | PDF 半页和整页图宽为 85 和 170 mm。网页像素宽度及含图注的高度上限各自独立。 |
| [Physical Review Letters](https://journals.aps.org/prl/authors) 的 [APS 作图说明](https://journals.aps.org/authors/style-basics#tables) | 最小大写字母及数字高度按实物检查，不能用 2 mm 直接换算字体磅值。 |
| [JMLR](https://jmlr.org/format/format.html) | 单栏稿件，图内文字、标签和图注都有 9 pt 下限。双栏宽度留空。 |
| [自动化学报](https://www.aas.net.cn/news/lunwenmoban.htm) | 定稿说明给出常用 80 和 160 mm 图宽。区分中英文字体，像素线宽须保留原单位和条件。 |
| [NeurIPS 2026](https://neurips.cc/Conferences/2026/MainTrackHandbook) | 固定主赛道年度样式，记录官方模板文件版本，旧项目保留所选届次。 |
| [ICML 2026 第 2.6 节](https://media.icml.cc/Conferences/ICML2026/Styles/example_paper.pdf#page=3) | 线宽建议至少 0.5 pt。9 pt 规定针对图注，不能改写坐标轴字号。跨栏图须另核位置。 |
| [CVPR 2026](https://cvpr.thecvf.com/Conferences/2026/AuthorGuidelines) | 从当届主会样式核实单栏和跨栏可用宽度，审稿匿名限制与终稿分开。 |
| [CHI 2026](https://chi2026.acm.org/chi-publication-formats/) | 初审稿单栏，TAPS 出版物双栏。初审图也应尽量按出版时的目标尺寸制作，切换阶段时保留该尺寸。 |

## 采集、复核和入库

1. **划分采集任务。** 按候选表和出版社分组，交由 OpenCode Go 的 `opencode-go/deepseek-v4.1-flash` 子代理独立采集。每个任务只返回所分配的刊会证据，主代理合并去重并复核。候选表的链接是查证起点。
2. **逐条记录依据。** 每条记录包含目标 ID、届次及赛道（会议）、投稿阶段、图种、字段、原值与单位、约束类型、适用条件、官方 URL、章节或页码、实查日期。以该刊专门规定或当届主会文件为准。引用出版商通则时，给出该刊适用依据。来源冲突则保留双方和待核原因。
3. **先区分对象再录值。** 采集栏宽和最大高度、图内字体与字号、线宽、分图标签、分辨率、格式与可编辑性、AI 图像政策和披露要求。正文图、图形摘要、补充材料分别记录。未确认的数值留 `null`，政策缺失提示人工核查。文稿 PDF、图件文件、图注、正文与图内文字分别判断。
4. **复核数值与执行效果。** 逐项回查会改变画板的数值、禁止性规定和 AI 政策。记录推荐、强制、条件及例外。模板计算出的可用宽度要记录源文件、版本和算法，可用最小示例核对 `\columnwidth` 与 `\textwidth`。范围、含图注上限和需要人工判断的条件进入规则详情。没有充分证据时保留画板原值。
5. **按批提交。** 每个候选至少有一项可复核的配图或版式规则。只有刊名、投稿入口或未经核实的通则不能入库。逐条检查 `rules[].sources` 非空且指向支持该条规则的来源，`checkedAt` 用实际核对日。每批生成新增、待核、替补和遗留差异清单。

## 实现与维护

| 环节 | 实现与验收点 |
| --- | --- |
| 数据与索引 | [期刊结构](../../journals/schema.json)与[会议结构](../../conferences/schema.json)共用图件字段。[目标解析](../../engine/profiles.js)用 `conf-icml-2026-main` 这样的版本 ID 保存会议选择。索引以系列 ID 指向推荐届次。更换推荐届次时，在该行的 `history` 数组保留旧版 ID 和文件名，保留旧文件。 |
| 项目兼容 | [storage](../../engine/storage.js)、[planning](../../engine/planning.js) 和 [render](../../engine/render.js) 共用按索引解析目标的逻辑。旧工程继续识别 `journal`，会议增加可选版本和阶段，二者互斥。切换时保留手动宽度、锁定图层和自定义模式。 |
| 规则执行 | 当前 `layout` 和 `structural` 主要读取顶层字段。先按目标、阶段和图种选择有效规则，再供排版、质量检查和网站预览复用。补测缺单栏或双栏、推荐误报为强制、含图注高度及混合分辨率。未知值触发说明，不能冒用示例尺寸或默认 300 dpi 作为刊会硬性要求。 |
| 使用入口 | 保留 [CLI](../../scripts/jds-figure.mjs) 的 `journals` 与 `--journal`，增加会议查询、选择与阶段参数，同步 [服务接口](../../engine/server.js)。[规划页](../../studio/plan-editor.jsx)和[画板](../../studio/app.jsx)按期刊和会议分组，支持简称、全名和中文名搜索，会议可见年份、赛道、阶段和来源。 |
| 发布 | [官网构建](../github-pages/prototype/build.mjs)读取两类索引，示例尺寸继续单独标注。[发布脚本](../../scripts/release.mjs)带上会议数据。更新双语说明和[命令行文档](../../references/cli.md)，离线解包复测查询及排版。 |

## 验收与后续维护

- [配置测试](../../tests/profiles.test.mjs)核对 120 个期刊和 24 个会议的索引、文件、来源下标、日期和阶段。每个目标测试单栏、双栏及缺省宽度，覆盖 PDF、PNG、TIFF 结构检查。
- `npm test` 覆盖工作台搜索、保存计划、清除预设、恢复历史版本、手动宽度和阶段切换。
- `npm run build:site` 后运行 `node docs/github-pages/prototype/check.mjs --site`，核对[官网预览](../github-pages/prototype/check.mjs)与索引。打包后解压，使用包内运行时检查查询、排版和导出。
- 更新前复查易变的会议届次、模板和 AI 政策。新一届正式指南发布后建立新版本，旧项目继续引用原版。
