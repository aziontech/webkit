import { nextTick } from 'vue'

const CONTROLS =
  'button:not([disabled], [tabindex="-1"]), [role="combobox"]:not([tabindex="-1"]), input:not([disabled])'

const isShown = (el: HTMLElement): boolean => el.getClientRects().length > 0

const opensKeyboard = (): boolean => window.matchMedia('(pointer: coarse)').matches

export async function focusFilters(band: { $el: unknown } | null): Promise<void> {
  await nextTick()
  const root = band?.$el
  if (!(root instanceof HTMLElement)) return
  const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector))
  const field = opensKeyboard()
    ? undefined
    : all('[role="search"] input:not([disabled])').find(isShown)
  const target =
    field ??
    all('[role="search"]')
      .flatMap((bar) => Array.from(bar.querySelectorAll<HTMLElement>(CONTROLS)))
      .find(isShown) ??
    all('a[href]').find(isShown)
  target?.focus()
}
