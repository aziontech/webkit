import { caretAfterDigits, lastDigitBefore, stripToDigits } from '../../phone-input/lib/phone-mask'

export interface MaskedEdit {
  digits: string
  display: string
}

export function applyMaskedInput(
  event: Event,
  current: string,
  mask: (raw: string) => MaskedEdit
): string {
  const target = event.target
  if (!(target instanceof HTMLInputElement)) return current
  let raw = target.value
  let caret = target.selectionStart ?? raw.length
  const deleting = event instanceof InputEvent && event.inputType === 'deleteContentBackward'
  if (deleting && stripToDigits(raw) === current) {
    const at = lastDigitBefore(raw, caret)
    if (at >= 0) [raw, caret] = [raw.slice(0, at) + raw.slice(at + 1), at]
  }
  const atEnd = caret === raw.length
  const typed = stripToDigits(raw)
  const before = stripToDigits(raw.slice(0, caret)).length
  const { digits, display } = mask(raw)
  const padded = Math.max(0, digits.length - Math.min(typed.length, digits.length))
  if (target.value !== display) target.value = display
  if (target.ownerDocument.activeElement === target) {
    const position = atEnd
      ? display.length
      : caretAfterDigits(display, Math.min(before + padded, digits.length))
    target.setSelectionRange(position, position)
  }
  return digits
}
