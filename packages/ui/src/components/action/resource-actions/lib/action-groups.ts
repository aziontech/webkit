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
  links: DropdownMenuItemData[]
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
  if (last) last.items.push(...links)
  else if (links.length) everyday.push({ key: 'links', label: '', items: links })

  const danger = lists.flat().filter(isDanger)
  return danger.length ? [...everyday, { key: 'danger', label: '', items: danger }] : everyday
}
