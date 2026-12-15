import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { formatBasis } from '../src/shared/rules.ts'
import type { Context } from '@deepseek-ai/cordis'
import { parseMaterial, parseMenu } from '../src/model.ts'
import { checkMenuCoverage, menuJoinTable, samplesJoinTable } from '../src/cross.ts'
import { apply } from '../src/index.ts'
import { Config as ConfigSchema } from '../src/config.ts'

const pack = readFileSync(new URL('../rules/canteen-retention.yaml', import.meta.url), 'utf8')
const ruleset = loadRuleset(pack)
const rule = ruleset.crossRules?.find((entry) => entry.id === 'CF-010')

describe('CF-010 cross-table rule', () => {
  it('loads from crossRules and can be looked up with the rest of the pack', () => {
    expect(rule?.id).toBe('CF-010')
    expect(rule?.params.check).toMatchObject({ kind: 'crossTable' })
  })

  it('reports a served dish with no retained sample', () => {
    const menu = parseMenu(
      JSON.stringify({ rows: [
        { 日期: '2026-03-04', 餐次: '午餐', 菜品: '红烧肉' },
        { 日期: '2026-03-04', 餐次: '午餐', 菜品: '青菜' },
      ] }),
      'menu',
    )
    const samples = parseMaterial(
      JSON.stringify({ rows: [{ 留样时间: '2026-03-04 11:40', 餐次: '午餐', 留样食品名称: '红烧肉' }] }),
      'samples',
    )
    expect(rule).toBeDefined()
    const result = checkMenuCoverage(
      menuJoinTable(menu),
      samplesJoinTable(samples),
      rule!.id,
      formatBasis(rule!.basis, rule!.alsoBasis ?? []),
      { from: '菜单', to: '留样台账' },
      { severity: rule!.severity, plugin: 'dsh-canteen-retention-check' },
    )
    expect(result.issues).toHaveLength(1)
    expect(result.issues[0]?.locator).toMatchObject({ table: '菜单', row: 2 })
    expect(result.issues[0]?.id.startsWith('dsh-canteen-retention-check.CF-010.')).toBe(true)
    expect(result.issues[0]?.severity).toBe('error')
  })

  it('matches date formats, common meal synonyms and trailing dish punctuation', () => {
    const menu = parseMenu(
      JSON.stringify({ rows: [{ 日期: '2026/3/4', 餐次: '中餐', 菜品: '红烧肉。' }] }),
      'menu',
    )
    const samples = parseMaterial(
      JSON.stringify({ rows: [{ 留样时间: '2026-03-04 11:40', 餐次: '午饭', 留样食品名称: '红烧肉' }] }),
      'samples',
    )
    expect(rule).toBeDefined()
    const result = checkMenuCoverage(
      menuJoinTable(menu),
      samplesJoinTable(samples),
      rule!.id,
      formatBasis(rule!.basis, rule!.alsoBasis ?? []),
      { from: '菜单', to: '留样台账' },
    )
    expect(result.issues).toHaveLength(0)
  })

  it('reports dish-name variants with parentheticals as unmatched instead of guessing', () => {
    const menu = parseMenu(JSON.stringify({ rows: [{ 日期: '2026-03-04', 餐次: '午餐', 菜品: '红烧肉（大）' }] }), 'menu')
    const samples = parseMaterial(
      JSON.stringify({ rows: [{ 留样时间: '2026-03-04 11:40', 餐次: '午餐', 留样食品名称: '红烧肉' }] }),
      'samples',
    )
    const result = checkMenuCoverage(
      menuJoinTable(menu),
      samplesJoinTable(samples),
      rule!.id,
      formatBasis(rule!.basis, rule!.alsoBasis ?? []),
      { from: '菜单', to: '留样台账' },
    )
    expect(result.issues).toHaveLength(2)
  })

  it('runs CF-010 from the tool when menuMaterial is supplied and lists it as skipped otherwise', async () => {
    const registered: unknown[] = []
    const ctx = {
      tools: {
        register: (tool: unknown) => {
          registered.push(tool)
          return () => {}
        },
      },
    } as unknown as Context
    apply(ctx, ConfigSchema(null))
    const tool = registered[0] as { execute: (args: unknown, exec: { signal: AbortSignal }) => Promise<{ reportJson: string }> }
    const samples = JSON.stringify({
      rows: [
        { 餐次: '午餐', 留样食品名称: '红烧肉', 留样量: '125', 留样时间: '2026-03-04 11:40', 留样人员: '张三' },
      ],
    })
    const menu = JSON.stringify({
      rows: [
        { 日期: '2026-03-04', 餐次: '午餐', 菜品: '红烧肉' },
        { 日期: '2026-03-04', 餐次: '午餐', 菜品: '青菜' },
      ],
    })
    const exec = { signal: new AbortController().signal }
    const withoutMenu = JSON.parse((await tool.execute({ material: samples }, exec)).reportJson) as {
      skipped: { rule: string }[]
      issues: { ruleId: string }[]
    }
    expect(withoutMenu.skipped.some((entry) => entry.rule === 'CF-010')).toBe(true)
    expect(withoutMenu.issues.some((issue) => issue.ruleId === 'CF-010')).toBe(false)
    const withMenu = JSON.parse((await tool.execute({ material: samples, menuMaterial: menu }, exec)).reportJson) as {
      skipped: { rule: string }[]
      issues: { ruleId: string }[]
    }
    expect(withMenu.skipped.some((entry) => entry.rule === 'CF-010')).toBe(false)
    expect(withMenu.issues.filter((issue) => issue.ruleId === 'CF-010')).toHaveLength(1)
  })
})
