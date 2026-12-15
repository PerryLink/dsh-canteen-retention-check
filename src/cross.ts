/**
 * The cross-table rule for this pack: every dish served must have a retained sample.
 *
 * This is the rule that could not be expressed before. A single-table check can say
 * "this row's weight is under 125 g"; only a join can say "this dish was on the menu
 * and has no sample row at all", which is the failure the regulation is actually
 * about — 对每餐次加工制作的每**种**食品成品进行留样.
 *
 * The reverse direction is reported separately and means something different: a
 * sample for a dish that was never served is a ledger problem, not a kitchen one.
 */

import { joinTables, type JoinResult, type JoinSpec } from './shared/join.ts'
import { parseWallClock } from './shared/datetime.ts'
import { issueId, type Issue, type Locator } from './shared/report.ts'
import type { Severity } from './shared/report.ts'
import type { TableInput } from './shared/rows.ts'

/** The join this pack declares, in one place so the rule and the test agree. */
export const MENU_TO_SAMPLES: JoinSpec = {
  id: 'menu-samples',
  from: { table: 'menu', fields: ['date', 'meal', 'dish'] },
  to: { table: 'samples', fields: ['sampleDate', 'meal', 'dish'] },
  match: { mode: 'loose' },
}

/** Canonicalise a few unambiguous Chinese meal-name variants; unknown values pass through. */
function normaliseMeal(raw: string): string {
  const text = raw.trim().normalize('NFKC').replace(/\s+/gu, '')
  const aliases: Record<string, string> = {
    早餐: '早餐',
    早饭: '早餐',
    早点: '早餐',
    午餐: '午餐',
    中餐: '午餐',
    午饭: '午餐',
    中饭: '午餐',
    晚餐: '晚餐',
    晚饭: '晚餐',
    晚点: '晚餐',
  }
  return aliases[text] ?? text
}

/** Trim only trailing sentence punctuation from dish names before the loose join. */
function normaliseDish(raw: string): string {
  return raw.trim().replace(/[。，,.;；、]+$/u, '').trim()
}

/** Project a parsed menu onto the join's three canonical key columns. */
export function menuJoinTable(menu: TableInput): TableInput {
  return {
    ...menu,
    columns: ['date', 'meal', 'dish'],
    rows: menu.rows.map((row) => ({
      row: row.row,
      fields: {
        date: parseWallClock(row.fields.date ?? '')?.date ?? (row.fields.date ?? '').trim(),
        meal: normaliseMeal(row.fields.meal ?? ''),
        dish: normaliseDish(row.fields.dish ?? ''),
      },
    })),
  }
}

/** Project a retained-sample ledger onto the join's key columns. */
export function samplesJoinTable(samples: TableInput): TableInput {
  return {
    ...samples,
    columns: ['sampleDate', 'meal', 'dish'],
    rows: samples.rows.map((row) => ({
      row: row.row,
      fields: {
        sampleDate: parseWallClock(row.fields.sampledAt ?? '')?.date ?? (row.fields.sampledAt ?? '').trim(),
        meal: normaliseMeal(row.fields.meal ?? ''),
        dish: normaliseDish(row.fields.foodName ?? ''),
      },
    })),
  }
}

/**
 * Turn a join result into issues.
 *
 * @param result - from {@link joinTables}.
 * @param ruleId - the rule this check answers to.
 * @param basis - the citation line, already rendered.
 * @param labels - human labels for the two tables.
 * @returns issues in the canonical shape.
 */
export function issuesOf(
  result: JoinResult,
  ruleId: string,
  basis: string,
  labels: { from: string; to: string },
  options: { severity?: Severity; plugin?: string } = {},
): Issue[] {
  const issues: Issue[] = []
  const severity = options.severity ?? 'error'
  const plugin = options.plugin ?? 'dsh-canteen-retention-check'
  const add = (locator: Locator, found: string, expected: string, fix: string): void => {
    issues.push({
      id: issueId(plugin, ruleId, locator),
      ruleId,
      severity,
      locator,
      found,
      expected,
      basis,
      fix,
    })
  }

  for (const entry of result.missingInTo) {
    add(
      { table: labels.from, row: entry.from.row },
      `${labels.from}有这一行，${labels.to}里没有对应记录（${entry.from.fields['dish'] ?? entry.key}）`,
      `每道供餐菜品都应有留样记录`,
      '补留样或说明未留样原因；本条只核对两份台账能否对上，不判断现场是否确实留过',
    )
  }
  for (const entry of result.missingInFrom) {
    add(
      { table: labels.to, row: entry.to.row },
      `${labels.to}有留样，${labels.from}里找不到这道菜（${entry.to.fields['dish'] ?? entry.key}）`,
      `留样记录应对应实际供餐的菜品`,
      '核对菜单或留样记录，确认哪一侧写错了',
    )
  }
  for (const entry of result.emptyKeys) {
    add(
      { table: entry.side === 'from' ? labels.from : labels.to, row: entry.row.row },
      `${entry.side === 'from' ? labels.from : labels.to}这一行的日期/餐次/菜品不完整，无法与另一份台账对上`,
      '三个键都要有值才能比对',
      '补齐日期、餐次、菜品名称',
    )
  }
  return issues
}

/**
 * Run the cross-table check.
 *
 * @param menu - the served-dishes table.
 * @param samples - the retained-samples table.
 * @param ruleId - the rule this answers to.
 * @param basis - the citation line.
 * @param labels - human labels for the two tables.
 * @returns issues, plus the raw join result for the report.
 */
export function checkMenuCoverage(
  menu: TableInput,
  samples: TableInput,
  ruleId: string,
  basis: string,
  labels: { from: string; to: string },
  options: { severity?: Severity; plugin?: string } = {},
): { issues: Issue[]; join: JoinResult } {
  const join = joinTables(menu, samples, MENU_TO_SAMPLES)
  return { issues: issuesOf(join, ruleId, basis, labels, options), join }
}
