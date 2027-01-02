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
  if (el instanceof globalThis.HTMLInputElement) return !NO_KEYBOARD_INPUTS.has(el.type)
  if (el instanceof globalThis.HTMLTextAreaElement) return true
  return el instanceof globalThis.HTMLElement && el.isContentEditable
}

export function raisesKeyboard(): boolean {
  return globalThis.matchMedia?.('(pointer: coarse)').matches ?? false
}
