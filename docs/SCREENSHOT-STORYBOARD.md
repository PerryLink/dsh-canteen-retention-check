# dsh-canteen-retention-check 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场详情页与多语言 README 展示图的统一取景与脱敏口径（1440x900，浅色主题，全部使用自带合成样例）。

## 镜头 1：工具卡片与规则概览
- **现有素材**：`docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png`
- **展示重点**：`canteen_retention_check` 工具卡片、R0 只读权限标识、9 条单表规则 + 1 条跨表菜单核对规则（`CF-001`…`CF-010`）。

## 镜头 2：自带样例首句试跑结果
- **现有素材**：`docs/assets/quickstart.png`
- **输入样例**：`samples/quickstart/input/CF-001-unsafe.yaml`
- **提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **展示重点**：清晰呈现 `1 error` 命中详情、`CF-010` 单表未传菜单时的 `skipped: 1` 透明说明及 Markdown 报告。

## 镜头 3：单表与跨表核查流程图
- **现有素材**：`docs/assets/dsh-canteen-retention-check-flow-v5-light.svg`
- **展示重点**：留样台账（及可选菜单台账）读取 → 四要素 / 125 克 / 48 小时窗口计算 → 可选 `CF-010` 跨表连接 → `issues` / `skipped` 与免责声明输出。
