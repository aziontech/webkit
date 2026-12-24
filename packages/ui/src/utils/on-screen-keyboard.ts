const NO_KEYBOARD_INPUTS = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit'
])

export function takesTyping(el: Element | null | undefined): boolean {
  if (!el) return false
  const tag = el.tagName.toLowerCase()
  if (tag === 'input') return !NO_KEYBOARD_INPUTS.has((el as globalThis.HTMLInputElement).type)
  return tag === 'textarea' || (el as globalThis.HTMLElement).isContentEditable === true
}

export function raisesKeyboard(): boolean {
  return globalThis.matchMedia?.('(pointer: coarse)').matches ?? false
}
