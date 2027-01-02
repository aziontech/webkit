import { returnFocus } from './panel-focus'

const TABLE_FILTER = '[data-slot="table-filter"] :is(button, input):not(:disabled)'

export interface RemovedChip {
  button: HTMLElement
  group: HTMLElement | null
  table: HTMLElement | null
}

export const heldRemoveButton = (event: Event): RemovedChip | null => {
  const button = event.currentTarget
  if (!(button instanceof HTMLElement) || button !== button.ownerDocument.activeElement) return null
  return {
    button,
    group: button.closest<HTMLElement>('[data-slot="filter-menu-chip-group"]'),
    table: button.closest<HTMLElement>('[data-slot="data-table"]')
  }
}

export const focusAfterRemove = (
  { button, group, table }: RemovedChip,
  nextTestId: string | null,
  trigger: HTMLElement | null
): void => {
  const active = button.ownerDocument.activeElement
  if (active && active !== button.ownerDocument.body && active !== button) return
  const next = nextTestId
    ? group?.querySelector<HTMLElement>(`[data-testid="${CSS.escape(nextTestId)}"]`)
    : null
  if (next) next.focus()
  else returnFocus(null, trigger ?? table?.querySelector<HTMLElement>(TABLE_FILTER) ?? null)
}
