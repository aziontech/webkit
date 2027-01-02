export function focusLeft(root: HTMLElement): boolean {
  const active = document.activeElement
  if (!active || active === document.body || !root.contains(active)) return true
  return (
    (active instanceof HTMLButtonElement || active instanceof HTMLInputElement) && active.disabled
  )
}
