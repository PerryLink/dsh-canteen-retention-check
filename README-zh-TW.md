# dsh-canteen-retention-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

核對食堂留樣台帳的四要素齊備性、125 克留樣下限、48 小時冷藏出櫃間隔、範本預留字元以及跨表菜單留樣覆蓋（CF-001…CF-010）。

![dsh-canteen-retention-check 工具卡片](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## 簡介

`dsh-canteen-retention-check` 是面向食堂管理員與食品安全員的 DeepSeek Harness（DSH）純本地台帳核查外掛。它唯讀解析 JSON/YAML 食堂留樣台帳，依據隨包規則包 `rules/canteen-retention.yaml`（9 條單表規則 + 1 條跨表菜單核對規則）檢查品名、留樣量、留樣時間、留樣人員、125 克下限、48 小時冷藏視窗與範本預留字元殘留，精準輸出行號與欄名差異，為食品安全自查提供可追溯記錄。

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### 2. 使用自帶範例試跑

在 DeepSeek Harness 對話中直接輸入：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

或在本倉庫執行自帶快速驗證腳本：

```bash
node samples/quickstart/run.mjs
```

外掛將讀取 `samples/quickstart/input/CF-001-unsafe.yaml`，回傳命中差異（1 條 `error`、`skipped: 1`）及完整 Markdown 報告。

![dsh-canteen-retention-check 快速上手範例](docs/assets/quickstart.png)

## 核心能力

- **9 條單表硬核查（CF-001…CF-009）**：逐行檢查留樣食品名稱、≥ 125 克留樣量、留樣時間（含時分且不晚於核對日）、留樣人員、出櫃距留樣滿 48 小時、餐次記錄與 `XXX`/`待填` 預留字元殘留。
- **跨表菜單覆蓋核對（CF-010）**：透過 `menuFile` 或 `menuMaterial` 傳入供餐菜單台帳後，按日期 + 餐次 + 菜品自動關聯檢查是否每餐每種均有留樣記錄；僅傳單表時 `CF-010` 明確記入 `skipped`，絕不假裝通過。
- **證據分級與引文嚴格**：直接法定條文支援 `error`（如 125 克與 48 小時），原則推導封頂 `warn`，每條規則附帶逐字引文與來源依據。
- **零改原件、零連網**：純 ESM 本地執行，支援 `file` 路徑或內聯 `material` 輸入，輸出包含 `markdown` 與結構化 `reportJson`。

## 工作原理

工具讀取留樣台帳（及可選的供餐菜單台帳）後，在本地執行單表四要素、重量與 48 小時時間窗計算，並在提供菜單時執行跨表連接校驗，最終彙總 `issues`、`skipped` 與免責聲明輸出。

![dsh-canteen-retention-check 工作流程圖](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## 命令、工具與介面

| 工具名 | 風險等級 | 作用 |
|---|---|---|
| `canteen_retention_check` | R0（唯讀） | 讀取留樣台帳（及可選菜單台帳），執行 CF-001…CF-010 並回傳 Markdown 與結構化 JSON 報告 |

6 個工具參數（`file`、`material`、`menuFile`、`menuMaterial`、`rulesFile`、`only`）及 10 條規則詳情見 [docs/configuration.md](docs/configuration.md)。

## 配置

預設開箱即用，載入 `rules/canteen-retention.yaml`。可在 `cordis.patch.yml` 中按需覆蓋 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 與 `timeoutMs`（預設 `120000`）。完整配置表見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本地唯讀**：不修改台帳原件、不寫入磁碟、不發起網路請求、無遙測、不呼叫模型。
- **核對台帳而非後廚現場**：空白格說明「台帳未記錄」，不直接等同於現場未留樣；報告只列檔案內可指認的差異，不作行政合規裁決或責任認定。
- **格式說明**：原生支援 JSON/YAML；Excel 留樣表可先在對話中轉換後再呼叫本工具。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純本地唯讀規則核查）

## 擴展與進階

- 傳入 `menuFile` 或 `menuMaterial` 即可開啟 `CF-010` 菜單與留樣台帳雙向核對，防止漏留菜品。
- 支援透過單次呼叫參數 `only` 僅複查指定規則（如僅核對 `CF-002` 與 `CF-006`）。

## FAQ

**Q：為什麼只傳留樣台帳時，`skippedCount` 會顯示 1？**
A：因為 `CF-010` 需要同時提供供餐菜單台帳（`menuFile` 或 `menuMaterial`）才能執行跨表比對；單表執行時會如實將其列為 `skipped`。

**Q：留樣時間只寫了日期沒寫時分，會報錯嗎？**
A：`CF-005` 會以 `warn` 級別提示未記錄到時分，避免無法精確核算出櫃是否滿 48 小時。

**Q：會修改或上傳我的食堂台帳嗎？**
A：不會，外掛全程離線唯讀執行。

## 生態與互操作

- 可與 PerryLink 安全合規與表格抽取類外掛（如 `dsh-table-ingest`）協同，先從 Excel 抽表再執行留樣自查。
- 瀏覽全部 PerryLink 外掛請見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

`pnpm run check` 將依序執行 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`。

本倉庫採用 [Apache-2.0](LICENSE) 授權條款開源。
