# dsh-canteen-retention-check 配置与规则参考

## 插件配置项（Schemastery `Config`）

在 `cordis.patch.yml` 或宿主配置中覆盖以下字段（定义于 `src/config.ts`）：

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/canteen-retention.yaml` | 规则库文件路径（相对插件根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用项会显式列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注文本 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 工具参数（`canteen_retention_check`）

| 参数 | 类型 | 说明 |
|---|---|---|
| `file` | `string` | 留样台账文件绝对路径（JSON 或 YAML，与 `material` 二选一） |
| `material` | `string` | 内联留样台账文本（JSON 或 YAML，与 `file` 二选一） |
| `menuFile` | `string` | 可选：供餐菜单台账文件路径，提供后启用 `CF-010` 跨表核对 |
| `menuMaterial` | `string` | 可选：内联供餐菜单台账文本，提供后启用 `CF-010` 跨表核对 |
| `rulesFile` | `string` | 可选：单次调用覆盖规则库路径 |
| `only` | `string[]` | 可选：仅执行指定规则 ID |

## 规则一览（CF-001…CF-010）

| 规则 | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `CF-001` | 留样食品名称已记录 | `error` | `direct` |
| `CF-002` | 留样量 ≥ 125 克 | `error` | `direct` |
| `CF-003` | 留样时间已记录 | `error` | `direct` |
| `CF-004` | 留样人员已记录 | `error` | `direct` |
| `CF-005` | 留样时间记录到时分 | `warn` | `derived-from-principle` |
| `CF-006` | 出柜时间距留样时间满 48 小时 | `error` | `direct` |
| `CF-007` | 餐次已记录 | `info` | `derived-from-principle` |
| `CF-008` | 留样食品名称无 `XXX`、`待填` 等模板占位符 | `warn` | `derived-from-principle` |
| `CF-009` | 留样时间不在未来 | `warn` | `derived-from-principle` |
| `CF-010` | 菜单每餐每种菜品均有对应留样记录（需传入 `menuFile` 或 `menuMaterial`，单表运行时记入 `skipped`） | `error` | `direct` |
