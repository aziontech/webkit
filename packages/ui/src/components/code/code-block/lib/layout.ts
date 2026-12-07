export const layoutScale = (el: HTMLElement): number => {
  const { width } = el.getBoundingClientRect()
  return el.offsetWidth && width ? width / el.offsetWidth : 1
}

export function slideDirectionOf(currentIndex: number, nextIndex: number): 'left' | 'right' | null {
  if (currentIndex === -1 || nextIndex === -1 || currentIndex === nextIndex) return null
  return nextIndex > currentIndex ? 'right' : 'left'
}

export function tabTarget(
  key: string,
  tabs: readonly { value: string }[],
  index: number
): string | undefined | null {
  const count = tabs.length
  const at = index === -1 ? 0 : index
  if (key === 'ArrowRight') return tabs[(at + 1 + count) % count]?.value
  if (key === 'ArrowLeft') return tabs[(at - 1 + count) % count]?.value
  if (key === 'Home') return tabs[0]?.value
  if (key === 'End') return tabs[count - 1]?.value
  return null
}
