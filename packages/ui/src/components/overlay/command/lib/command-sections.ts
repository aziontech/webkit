import type { CommandItemData } from '../injection-key'

export interface CommandSection {
  key: string
  group: string | null
  items: CommandItemData[]
}

export function commandSections(items: CommandItemData[]): CommandSection[] {
  const sections: CommandSection[] = []
  const groups = new Map<string, CommandSection>()
  for (const item of items) {
    if (item.group === undefined || item.group === '') {
      const last = sections.at(-1)
      if (last && last.group === null) last.items.push(item)
      else sections.push({ key: `item:${sections.length}`, group: null, items: [item] })
      continue
    }
    const existing = groups.get(item.group)
    if (existing) {
      existing.items.push(item)
      continue
    }
    const section = { key: `group:${item.group}`, group: item.group, items: [item] }
    groups.set(item.group, section)
    sections.push(section)
  }
  return sections
}
