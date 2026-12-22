import { nextTick } from 'vue'

export async function keepFavoriteFocus(key: string, toggle: () => void): Promise<void> {
  const active = document.activeElement
  const row = active?.closest('li')
  const list = row?.parentElement
  const panel = row?.closest('[role="dialog"]')
  const rowsOf = (): Element[] =>
    Array.from(list?.children ?? []).filter((item) => item.querySelector('button'))
  const index = row ? rowsOf().indexOf(row) : -1
  const control = Array.from(row?.querySelectorAll('button') ?? []).findIndex(
    (button) => button === active
  )
  toggle()
  if (index < 0 || control < 0) return
  await nextTick()
  if (active?.isConnected) return
  const rows = list?.isConnected ? rowsOf() : []
  const target =
    rows[Math.min(index, rows.length - 1)]?.querySelectorAll('button')[control] ??
    panel?.querySelector<HTMLElement>(`[data-favorite-key="${CSS.escape(key)}"]`) ??
    panel?.querySelector<HTMLElement>('[role="searchbox"]')
  target?.focus()
}
