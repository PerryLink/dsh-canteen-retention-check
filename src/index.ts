import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { Config } from './config.ts'
import type { Config as ConfigShape } from './config.ts'
import { runCheck, parseMaterial, parseMenu } from './model.ts'
import { MaterialError } from './shared/table.ts'
import { buildView } from './view.ts'
import { loadRulesetFile } from './shared/memo.ts'
import { formatBasis } from './shared/rules.ts'
import { makeReport } from './shared/report.ts'
import { checkMenuCoverage, menuJoinTable, samplesJoinTable } from './cross.ts'

export const name = 'dsh-canteen-retention-check'
export const inject = ['tools']
export { Config }

/** Tool id exposed to the model, and the row id in `cordis.patch.yml`. */
export const TOOL_NAME = 'canteen_retention_check'

/**
 * Locate a package-owned file such as the rule pack.
 *
 * Resolution order: absolute path, then every ancestor of the module directory,
 * then the process working directory. A wrong silent fallback would build a
 * report from the wrong rule pack, so a miss throws with the paths tried.
 *
 * @param relative - configured path, relative to the plugin package root.
 * @returns the resolved absolute path.
 * @throws Error naming every location tried, when the file is absent.
 */
export function resolvePackageFile(relative: string): string {
  if (isAbsolute(relative)) {
    if (existsSync(relative)) return relative
    throw new Error(`规则库文件不存在：${relative}`)
  }
  const tried: string[] = []
  let current = import.meta.dirname ?? process.cwd()
  for (;;) {
    const candidate = resolve(current, relative)
    tried.push(candidate)
    if (existsSync(candidate)) return candidate
    const parent = dirname(current)
    if (parent === current) break
    current = parent
  }
  const fromCwd = resolve(process.cwd(), relative)
  if (!tried.includes(fromCwd)) {
    tried.push(fromCwd)
    if (existsSync(fromCwd)) return fromCwd
  }
  throw new Error(`规则库文件未找到：${relative}；已尝试 ${tried.length} 个位置，最近一处为 ${tried[0] ?? ''}`)
}

/** Read material from a file path or use the inline text as-is. */
async function readMaterial(file: string | undefined, material: string | undefined, signal: AbortSignal): Promise<{ text: string; target: string }> {
  if (file !== undefined && file.trim() !== '') {
    const path = resolve(file)
    signal.throwIfAborted()
    const text = await readFile(path, { encoding: 'utf8', signal })
    return { text, target: path }
  }
  if (material !== undefined && material.trim() !== '') return { text: material, target: '(内联材料)' }
  throw new MaterialError('必须提供 file 或 material 之一')
}

/**
 * Register the checker tool.
 *
 * Registration is an effect: `ctx.tools.register` returns the disposer that
 * removes the tool when this plugin unloads, which is what keeps the plugin
 * hot-reloadable.
 *
 * @param ctx - plugin context, with `tools` already available.
 * @param config - validated configuration.
 */
export function apply(ctx: Context, config: ConfigShape): () => void {
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  const fiberSignal = fiber?.signal
  if (fiber?.isDisposed || fiberSignal?.aborted) return () => {}
  return ctx.tools.register(
    defineTool({
      name: TOOL_NAME,
      description:
        '核对食堂留样台账：四要素是否齐全、留样量是否达 125 克、是否冷藏满 48 小时、是否残留模板占位符。' +
        '可选再给一份供餐菜单台账，执行 CF-010 跨表核对（每餐次每种菜品是否有留样记录）。本工具只列出材料与所引条款之间的字面差异，供人工复核，不作出任何定性结论。' +
        '材料为 JSON 或 YAML；无法执行的检查会列在 skipped 中。',
      parameters: {
        file: { type: 'string', description: '留样台账文件绝对路径（JSON 或 YAML）。与 material 二选一。' },
        material: { type: 'string', description: '内联留样台账文本（JSON 或 YAML）。与 file 二选一。' },
        menuFile: { type: 'string', description: '可选：供餐菜单台账文件绝对路径（JSON 或 YAML）。提供后执行 CF-010 跨表核对。' },
        menuMaterial: { type: 'string', description: '可选：内联供餐菜单台账文本（JSON 或 YAML）。提供后执行 CF-010 跨表核对。' },
        rulesFile: { type: 'string', description: '覆盖配置中的规则库路径（相对插件包根或绝对路径）。' },
        only: {
          type: 'array',
          items: { type: 'string' },
          description: '只执行这些规则 id；留空表示执行全部规则。',
        },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            plugin: { type: 'string' },
            target: { type: 'string' },
            checkedAt: { type: 'string' },
            rulesetVersion: { type: 'string' },
            summary: {
              type: 'object',
              additionalProperties: false,
              properties: {
                error: { type: 'integer' },
                warn: { type: 'integer' },
                info: { type: 'integer' },
              },
            },
            issueCount: { type: 'integer' },
            skippedCount: { type: 'integer' },
            markdown: { type: 'string' },
            reportJson: { type: 'string' },
          },
        },
        render: (_args, value) => [{ type: 'text', text: (value as { markdown: string }).markdown }],
      },
      timeoutMs: config.timeoutMs,
      isConcurrencySafe: () => true,
      async execute(args, exec) {
        const scoped = fiberSignal ? new AbortController() : undefined
        const onFiberAbort = scoped ? () => scoped.abort(fiberSignal?.reason) : undefined
        const onExecAbort = scoped ? () => scoped.abort(exec.signal.reason) : undefined
        if (scoped && fiberSignal && onFiberAbort && onExecAbort) {
          if (fiberSignal.aborted) scoped.abort(fiberSignal.reason)
          else if (exec.signal.aborted) scoped.abort(exec.signal.reason)
          else {
            fiberSignal.addEventListener('abort', onFiberAbort, { once: true })
            exec.signal.addEventListener('abort', onExecAbort, { once: true })
          }
        }
        const signal = scoped ? scoped.signal : exec.signal
        try {
          const relative = args.rulesFile !== undefined && args.rulesFile.trim() !== '' ? args.rulesFile : config.rulesFile
          const [material, ruleset] = await Promise.all([
            readMaterial(args.file, args.material, signal),
            loadRulesetFile(resolvePackageFile(relative)),
          ])
          signal.throwIfAborted()
          const input = parseMaterial(material.text, material.target)
          const only = (args.only ?? []).length > 0 ? (args.only as string[]) : config.onlyRules
          const onlySet = new Set(only)
          const disabled = new Set([...ruleset.disabled, ...config.disabledRules])
          const checkedAt = new Date().toISOString()
          const crossRule = ruleset.crossRules?.find((rule) => rule.id === 'CF-010')
          const activeCross =
            crossRule !== undefined && !disabled.has(crossRule.id) && (onlySet.size === 0 || onlySet.has(crossRule.id))
          let menuInput: ReturnType<typeof parseMenu> | undefined
          const hasMenu = (args.menuFile?.trim() ?? '') !== '' || (args.menuMaterial?.trim() ?? '') !== ''
          if (activeCross && hasMenu) {
            const menu = await readMaterial(args.menuFile, args.menuMaterial, signal)
            signal.throwIfAborted()
            menuInput = parseMenu(menu.text, menu.target)
          }
          const report = runCheck(input, ruleset, {
            plugin: name,
            checkedAt,
            disabledRules: config.disabledRules,
            onlyRules: only,
            skipNotes: config.skipNotes === '' ? undefined : config.skipNotes,
          })
          const withNote = (reason: string): string =>
            config.skipNotes === '' ? reason : `${reason}；${config.skipNotes}`
          const issues = [...report.issues]
          const skipped = [...report.skipped]
          // CF-010 spans two ledgers. Without the menu it cannot execute, and
          // silently omitting it would read as "everything ran" — so it is listed.
          if (crossRule !== undefined) {
            if (disabled.has(crossRule.id)) {
              skipped.push({ rule: crossRule.id, reason: withNote('该规则在当前配置中被禁用') })
            } else if (onlySet.size > 0 && !onlySet.has(crossRule.id)) {
              skipped.push({
                rule: crossRule.id,
                reason: withNote(`本次调用通过 only 参数把执行范围限制为 ${only.join(', ')}，本条未执行`),
              })
            } else if (menuInput === undefined) {
              skipped.push({ rule: crossRule.id, reason: withNote('需要菜单与留样两份台账；本次只给了一份，本条未执行') })
            } else {
              const result = checkMenuCoverage(
                menuJoinTable(menuInput),
                samplesJoinTable(input),
                crossRule.id,
                formatBasis(crossRule.basis, crossRule.alsoBasis ?? []),
                { from: '菜单', to: '留样台账' },
                { severity: crossRule.severity, plugin: name },
              )
              issues.push(...result.issues)
            }
          }
          const withCross = makeReport({
            plugin: name,
            target: input.target,
            checkedAt,
            rulesetVersion: ruleset.version,
            issues,
            skipped,
          })
          return buildView(withCross)
        } finally {
          if (onFiberAbort) fiberSignal?.removeEventListener('abort', onFiberAbort)
          if (onExecAbort) exec.signal.removeEventListener('abort', onExecAbort)
        }
      },
    }),
  )
}
