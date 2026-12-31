import type { DropdownMenuItemData } from '../../../navigation/dropdown-menu/injection-key'
import { itemSections } from '../../../navigation/dropdown-menu/lib/item-sections'

export interface ActionGroup {
  key: string
  label: string
  items: DropdownMenuItemData[]
}

const isGrouped = (
  items: DropdownMenuItemData[] | DropdownMenuItemData[][]
): items is DropdownMenuItemData[][] => Array.isArray(items[0])

const isDanger = (item: DropdownMenuItemData) => item.severity === 'danger'

export function actionGroups(
  items: DropdownMenuItemData[] | DropdownMenuItemData[][],
  events?: DropdownMenuItemData
): ActionGroup[] {
  const lists = isGrouped(items) ? items : [items]
  const everyday = lists.flatMap((list, index) =>
    itemSections(list.filter((item) => !isDanger(item))).map((section) => ({
      key: `${index}:${section.key}`,
      label: section.group,
      items: section.items
    }))
  )
  const last = everyday.at(-1)
  if (events && last) last.items.push(events)
  else if (events) everyday.push({ key: 'events', label: '', items: [events] })

  const danger = lists.flat().filter(isDanger)
  return danger.length ? [...everyday, { key: 'danger', label: '', items: danger }] : everyday
}
