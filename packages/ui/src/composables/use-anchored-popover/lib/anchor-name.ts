const PROPERTY = 'anchor-name'

function readNames(el: globalThis.HTMLElement): string[] {
  return el.style
    .getPropertyValue(PROPERTY)
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name.startsWith('--'))
}

export function toAnchorName(id: string): string {
  return `--anchored-popover-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`
}

export function addAnchorName(el: globalThis.HTMLElement, name: string): void {
  const names = readNames(el)
  if (names.includes(name)) return
  el.style.setProperty(PROPERTY, [...names, name].join(', '))
}

export function removeAnchorName(el: globalThis.HTMLElement, name: string): void {
  const names = readNames(el).filter((item) => item !== name)
  if (names.length) el.style.setProperty(PROPERTY, names.join(', '))
  else el.style.removeProperty(PROPERTY)
}

export interface AnchorNameHolder {
  hold: (trigger: globalThis.HTMLElement | null) => void
  release: () => void
}

export function createAnchorNameHolder(name: string): AnchorNameHolder {
  let held: globalThis.HTMLElement | null = null
  return {
    hold(trigger) {
      if (held && held !== trigger) removeAnchorName(held, name)
      held = trigger
      if (trigger) addAnchorName(trigger, name)
    },
    release() {
      if (held) removeAnchorName(held, name)
      held = null
    }
  }
}
