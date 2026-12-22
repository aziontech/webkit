const RADIO = '[role="radio"]:not(:disabled):not([aria-disabled="true"])'
const NATIVE_RADIO = 'input[type="radio"]:not(:disabled)'
const STEP: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }

export const isModified = (event: KeyboardEvent): boolean =>
  event.altKey || event.ctrlKey || event.metaKey

export function radioListTabIndex(
  value: string,
  chosen: string,
  values: readonly string[]
): 0 | -1 {
  const current = values.includes(chosen) ? chosen : values[0]
  return value === current ? 0 : -1
}

function moveInGroup(
  event: KeyboardEvent,
  group: HTMLElement,
  radios: HTMLElement[],
  index: number
) {
  const step = STEP[event.key]
  if (!step || index < 0 || radios.length < 2) return
  const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
  const flip = horizontal && getComputedStyle(group).direction === 'rtl' ? -1 : 1
  const next = radios[(index + step * flip + radios.length) % radios.length]!
  event.preventDefault()
  next.focus()
  next.click()
}

export function onRadioListKeydown(event: KeyboardEvent): void {
  const host = event.currentTarget
  if (!STEP[event.key] || isModified(event) || !(host instanceof HTMLElement)) return
  const group = host.closest<HTMLElement>('[role="radiogroup"]')
  if (!group) return
  const radios = Array.from(group.querySelectorAll<HTMLElement>(RADIO))
  moveInGroup(
    event,
    group,
    radios,
    radios.findIndex((radio) => radio.contains(document.activeElement))
  )
}

export function onNativeRadioKeydown(event: KeyboardEvent): void {
  const current = event.target
  if (!(current instanceof HTMLInputElement) || isModified(event)) return
  const group = current.closest<HTMLElement>('[role="radiogroup"]')
  if (!group) return
  const radios = Array.from(
    group.querySelectorAll<HTMLElement>(`${NATIVE_RADIO}[name="${CSS.escape(current.name)}"]`)
  )
  moveInGroup(event, group, radios, radios.indexOf(current))
}
