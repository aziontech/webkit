import { matchCommand } from '../command-match'
import type { CommandItemData } from '../injection-key'
import { COMMAND_HINT_LIMIT } from './command-order'
import { commandSections } from './command-sections'

export interface CommandDataRow {
  item: CommandItemData
  group: string | null
  setSize: number
  posInSet: number
}

export interface CommandDataSection {
  key: string
  group: string | null
  rows: CommandDataRow[]
}

interface ScoredEntry {
  item: CommandItemData
  group: string | null
  index: number
  hint: boolean
  order: number
}

function scoreEntries(items: readonly CommandItemData[], query: string, ranked: boolean) {
  const scored: ScoredEntry[] = []
  let index = 0
  for (const section of commandSections([...items])) {
    for (const item of section.items) {
      const value = String(item.value)
      const label = (item.label || value).trim() || value
      const match = matchCommand(query, label, [value, ...(item.keywords ?? [])])
      if (match.score > 0) {
        scored.push({
          item,
          group: section.group,
          index,
          hint: ranked && match.ranges.length === 0,
          order: ranked ? Math.round((1 - match.score) * 1000) : 0
        })
      }
      index += 1
    }
  }
  return scored
}

function withoutCappedHints(scored: ScoredEntry[]): ScoredEntry[] {
  if (!scored.some((entry) => !entry.hint)) return scored
  const kept = new Map<string | null, number>()
  const capped = new Set<ScoredEntry>()
  const hints = scored
    .filter((entry) => entry.hint)
    .sort((a, b) => a.order - b.order || a.index - b.index)
  for (const entry of hints) {
    const count = kept.get(entry.group) ?? 0
    if (count >= COMMAND_HINT_LIMIT) capped.add(entry)
    else kept.set(entry.group, count + 1)
  }
  return scored.filter((entry) => !capped.has(entry))
}

function rankEntries(visible: ScoredEntry[]): ScoredEntry[] {
  const groupOrder = new Map<string, number>()
  for (const entry of visible) {
    if (entry.group === null) continue
    groupOrder.set(entry.group, Math.min(groupOrder.get(entry.group) ?? Infinity, entry.order))
  }
  const top = (entry: ScoredEntry) =>
    entry.group === null ? entry.order : (groupOrder.get(entry.group) ?? entry.order)
  return [...visible].sort((a, b) => {
    const byTop = top(a) - top(b)
    if (byTop !== 0) return byTop
    if (a.group !== null && a.group === b.group && a.order !== b.order) return a.order - b.order
    return a.index - b.index
  })
}

export function rankCommandData(
  items: readonly CommandItemData[],
  query: string
): CommandDataRow[] {
  const ranked = query.trim().length > 0
  const scored = scoreEntries(items, query, ranked)
  const visible = ranked ? rankEntries(withoutCappedHints(scored)) : scored
  const sizes = new Map<string | null, number>()
  for (const entry of visible) sizes.set(entry.group, (sizes.get(entry.group) ?? 0) + 1)
  const positions = new Map<string | null, number>()
  return visible.map((entry) => {
    const posInSet = (positions.get(entry.group) ?? 0) + 1
    positions.set(entry.group, posInSet)
    return {
      item: entry.item,
      group: entry.group,
      setSize: sizes.get(entry.group) ?? 0,
      posInSet
    }
  })
}

export function commandDataSections(rows: readonly CommandDataRow[]): CommandDataSection[] {
  const sections: CommandDataSection[] = []
  let runs = 0
  for (const row of rows) {
    const last = sections.at(-1)
    if (last && last.group === row.group) {
      last.rows.push(row)
      continue
    }
    const key = row.group === null ? `item:${runs++}` : `group:${row.group}`
    sections.push({ key, group: row.group, rows: [row] })
  }
  return sections
}
