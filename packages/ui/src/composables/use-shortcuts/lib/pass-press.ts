export function copyPress(event: KeyboardEvent): KeyboardEvent {
  return new KeyboardEvent(event.type, {
    key: event.key,
    code: event.code,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    shiftKey: event.shiftKey,
    altKey: event.altKey,
    bubbles: true,
    cancelable: true,
    composed: true
  })
}

export function passPress(event: KeyboardEvent, from: Element | null | undefined): void {
  if (!from) return
  event.preventDefault()
  event.stopPropagation()
  from.dispatchEvent(copyPress(event))
}
