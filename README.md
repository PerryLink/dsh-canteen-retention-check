# dsh-canteen-retention-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

核对食堂留样台账的四要素齐备性、125 克留样下限、48 小时冷藏出柜间隔、模板占位符以及跨表菜单留样覆盖（CF-001…CF-010）。

![dsh-canteen-retention-check 工具卡片](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-canteen-retention-check` 是面向食堂管理员与食品安全员的 DeepSeek Harness（DSH）纯本地台账核查插件。它只读解析 JSON/YAML 食堂留样台账，依据随包规则包 `rules/canteen-retention.yaml`（9 条单表规则 + 1 条跨表菜单核对规则）检查品名、留样量、留样时间、留样人员、125 克下限、48 小时冷藏窗口与模板占位符残留，精准输出行号与栏名差异，为食品安全自查提供可追溯记录。

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. 使用自带样例试跑

在 DeepSeek Harness 对话中直接输入：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

或在本仓库运行自带快速验证脚本：

```bash
node samples/quickstart/run.mjs
```

插件将读取 `samples/quickstart/input/CF-001-unsafe.yaml`，返回命中差异（1 条 `error`、`skipped: 1`）及完整 Markdown 报告。

![dsh-canteen-retention-check 快速上手示例](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **9 条单表硬核查（CF-001…CF-009）**：逐行检查留样食品名称、≥ 125 克留样量、留样时间（含时分且不晚于核对日）、留样人员、出柜距留样满 48 小时、餐次记录与 `XXX`/`待填` 占位符残留。
- **跨表菜单覆盖核对（CF-010）**：通过 `menuFile` 或 `menuMaterial` 传入供餐菜单台账后，按日期 + 餐次 + 菜品自动关联检查是否每餐每种均有留样记录；仅传单表时 `CF-010` 明确记入 `skipped`，绝不假装通过。
- **证据分级与引文严格**：直接法定条文支持 `error`（如 125 克与 48 小时），原则推导封顶 `warn`，每条规则附带逐字引文与来源依据。
- **零改原件、零联网**：纯 ESM 本地运行，支持 `file` 路径或内联 `material` 输入，输出包含 `markdown` 与结构化 `reportJson`。

## 工作原理

工具读取留样台账（及可选的供餐菜单台账）后，在本地执行单表四要素、重量与 48 小时时间窗计算，并在提供菜单时执行跨表连接校验，最终汇总 `issues`、`skipped` 与免责声明输出。

![dsh-canteen-retention-check 工作流程图](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## 命令、工具与界面

| 工具名 | 风险等级 | 作用 |
|---|---|---|
| `canteen_retention_check` | R0（只读） | 读取留样台账（及可选菜单台账），运行 CF-001…CF-010 并返回 Markdown 与结构化 JSON 报告 |

6 个工具参数（`file`、`material`、`menuFile`、`menuMaterial`、`rulesFile`、`only`）及 10 条规则详情见 [docs/configuration.md](docs/configuration.md)。

## 配置

默认开箱即用，加载 `rules/canteen-retention.yaml`。可在 `cordis.patch.yml` 中按需覆盖 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 与 `timeoutMs`（默认 `120000`）。完整配置表见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地只读**：不修改台账原件、不写入磁盘、不发起网络请求、无遥测、不调用模型。
- **核对台账而非后厨现场**：空白格说明“台账未记录”，不直接等同于现场未留样；报告只列文件内可指认的差异，不作行政合规裁决或责任认定。
- **格式说明**：原生支持 JSON/YAML；Excel 留样表可先在对话中转换后再调用本工具。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node.js `^24.22.3 || >=26.13.1` · 纯本地只读规则核查
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**4,917**（2026-10-23 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-canteen-retention-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 扩展与进阶

- 传入 `menuFile` 或 `menuMaterial` 即可开启 `CF-010` 菜单与留样台账双向核对，防止漏留菜品。
- 支持通过单次调用参数 `only` 仅复查指定规则（如仅核对 `CF-002` 与 `CF-006`）。

## FAQ

**Q：为什么只传留样台账时，`skippedCount` 会显示 1？**
A：因为 `CF-010` 需要同时提供供餐菜单台账（`menuFile` 或 `menuMaterial`）才能执行跨表比对；单表运行时会如实将其列为 `skipped`。

**Q：留样时间只写了日期没写时分，会报错吗？**
A：`CF-005` 会以 `warn` 级别提示未记录到时分，避免无法精确核算出柜是否满 48 小时。

**Q：会修改或上传我的食堂台账吗？**
A：不会，插件全程离线只读运行。

## 生态与互操作

- 可与 PerryLink 安全合规与表格抽取类插件（如 [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest)）协同，先从 Excel 抽表再执行留样自查。
- 浏览全部 99 个 PerryLink 插件请见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

`pnpm run check` 将依次执行 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`。

本仓库采用 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
