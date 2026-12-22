import type { PromptInputReference } from '../types'

const WORD_BEFORE = /[\p{Script=Latin}\p{Decimal_Number}./-]$/u
const WORD_AFTER = /^[-_./]*[\p{Script=Latin}\p{Decimal_Number}]/u

const referenceToken = (reference: PromptInputReference): string =>
  `${reference.trigger}${reference.label}`

const standsAt = (text: string, token: string, at: number): boolean =>
  text.startsWith(token, at) && !WORD_AFTER.test(text.slice(at + token.length))

export function findReference(
  text: string,
  reference: PromptInputReference,
  references: ReadonlyArray<PromptInputReference>
): number {
  const token = referenceToken(reference)
  const longer = references
    .map(referenceToken)
    .filter((other) => other.length > token.length && other.startsWith(token))
  for (let at = text.indexOf(token); at !== -1; at = text.indexOf(token, at + 1)) {
    if (
      !WORD_BEFORE.test(text.slice(0, at)) &&
      standsAt(text, token, at) &&
      !longer.some((other) => standsAt(text, other, at))
    )
      return at
  }
  return -1
}

export function withoutReference(
  text: string,
  reference: PromptInputReference,
  references: ReadonlyArray<PromptInputReference>
): string {
  const at = findReference(text, reference, references)
  if (at === -1) return text
  const end = at + referenceToken(reference).length
  return text.slice(0, at) + text.slice(text[end] === ' ' ? end + 1 : end)
}
