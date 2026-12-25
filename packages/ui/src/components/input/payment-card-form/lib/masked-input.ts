import {
  caretAfterDigits,
  deletePastLiteral,
  isPastedText,
  stripToDigits
} from '../../phone-input/lib/phone-mask'

export interface MaskedEdit {
  digits: string
  display: string
}

export function applyMaskedInput(
  event: Event,
  current: string,
  mask: (raw: string, appending: boolean) => MaskedEdit
): string {
  const target = event.target
  if (!(target instanceof HTMLInputElement)) return current
  const text = target.value
  const deleting = event instanceof InputEvent && event.inputType.startsWith('delete')
  const [raw, caret] = deletePastLiteral(event, text, target.selectionStart ?? text.length, current)
  const atEnd = caret === raw.length
  const typed = stripToDigits(raw)
  const before = stripToDigits(raw.slice(0, caret)).length
  const { digits, display } = mask(raw, isPastedText(event) || (atEnd && !deleting))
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
