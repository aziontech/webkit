import { nextTick } from 'vue'

interface FavoriteSpot {
  list: Element
  panel: Element | null
  index: number
  control: number
}

const rowsOf = (list: Element): Element[] =>
  Array.from(list.children).filter((item) => item.querySelector('button'))

function findSpot(active: Element | null): FavoriteSpot | null {
  const row = active?.closest('li')
  const list = row?.parentElement
  if (!row || !list) return null
  const index = rowsOf(list).indexOf(row)
  const control = Array.from(row.querySelectorAll('button')).findIndex(
    (button) => button === active
  )
  if (index < 0 || control < 0) return null
  return { list, panel: row.closest('[role="dialog"]'), index, control }
}

function targetOf(spot: FavoriteSpot, key: string): HTMLElement | null {
  const rows = spot.list.isConnected ? rowsOf(spot.list) : []
  const row = rows[Math.min(spot.index, rows.length - 1)]
  const find = (selector: string): HTMLElement | null =>
    spot.panel?.querySelector<HTMLElement>(selector) ?? null
  return (
    row?.querySelectorAll('button')[spot.control] ??
    find(`[data-favorite-key="${CSS.escape(key)}"]`) ??
    find('[role="searchbox"]')
  )
}

export async function keepFavoriteFocus(key: string, toggle: () => void): Promise<void> {
  const active = document.activeElement
  const spot = findSpot(active)
  toggle()
  if (!spot) return
  await nextTick()
  if (!active?.isConnected) targetOf(spot, key)?.focus()
}
