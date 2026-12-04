import type { DropdownMenuItemData } from '../injection-key'

export interface DropdownMenuItemSection {
  key: string
  group: string
  items: DropdownMenuItemData[]
}

export function itemSections(items: readonly DropdownMenuItemData[]): DropdownMenuItemSection[] {
  const sections: DropdownMenuItemSection[] = []
  const groups = new Map<string, DropdownMenuItemSection>()
  for (const item of items) {
    const group = item.group ?? ''
    const known = group ? groups.get(group) : undefined
    if (known) {
      known.items.push(item)
      continue
    }
    const last = sections[sections.length - 1]
    if (!group && last && !last.group) {
      last.items.push(item)
      continue
    }
    const section = {
      key: group ? `group:${group}` : `items:${sections.length}`,
      group,
      items: [item]
    }
    sections.push(section)
    if (group) groups.set(group, section)
  }
  return sections
}
