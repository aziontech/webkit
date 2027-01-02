import { stripToDigits } from '../../phone-input/lib/phone-mask'
import { type CardBrandRule, MAX_CODE_LENGTH, passesLuhn } from './card-brand'

export type CardField = 'number' | 'expiry' | 'code' | 'holder' | 'country'

export interface CardValue {
  number: string
  expiry: string
  code: string
  holder: string
  country: string
}

export type CardProblem =
  | ''
  | 'required'
  | 'numberInvalid'
  | 'expiryInvalid'
  | 'expiryPast'
  | 'codeInvalid'

export const blankCard = (): CardValue => ({
  number: '',
  expiry: '',
  code: '',
  holder: '',
  country: ''
})

export function expiryDigits(raw: string): string {
  const digits = stripToDigits(raw).slice(0, 4)
  return /^[2-9]/.test(digits) ? `0${digits}`.slice(0, 4) : digits
}

const shortYear = (year: string) => year.replace(/^20(?=\d)/, '').slice(0, 2)

export function insertedExpiryDigits(raw: string): string {
  const split = /^\D*(\d{1,2})[\s/.-]+(\d*)\D*$/.exec(raw)
  if (split && split[1] !== '0') return split[1].padStart(2, '0') + shortYear(split[2])
  const joined = /^\s*(0[1-9]|1[0-2])(20\d{2})\s*$/.exec(raw)
  return joined ? joined[1] + shortYear(joined[2]) : expiryDigits(raw)
}

export function expiryModel(digits: string): string {
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function expiryDisplay(digits: string): string {
  return digits.length >= 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits
}

export function codeLengthFor(rule: CardBrandRule | undefined): number {
  return rule?.codeLength ?? MAX_CODE_LENGTH
}

export function expectedCodeLength(rule: CardBrandRule | undefined): number {
  return rule?.codeLength ?? 3
}

export interface CardMonth {
  year: number
  month: number
}

export function thisMonth(): CardMonth {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

function numberProblem(number: string, rule: CardBrandRule | undefined): CardProblem {
  if (!number) return 'required'
  const lengthOk = rule ? rule.lengths.includes(number.length) : number.length >= 12
  return lengthOk && passesLuhn(number) ? '' : 'numberInvalid'
}

function codeProblem(code: string, rule: CardBrandRule | undefined): CardProblem {
  if (!code) return 'required'
  const lengthOk = rule ? code.length === rule.codeLength : code.length >= 3
  return lengthOk ? '' : 'codeInvalid'
}

function expiryProblem(expiry: string, today: CardMonth): CardProblem {
  const digits = stripToDigits(expiry)
  if (!digits) return 'required'
  const month = Number(digits.slice(0, 2))
  if (digits.length !== 4 || month < 1 || month > 12) return 'expiryInvalid'
  const year = 2000 + Number(digits.slice(2))
  const past = year < today.year || (year === today.year && month < today.month)
  return past ? 'expiryPast' : ''
}

export function cardProblem(
  field: CardField,
  card: CardValue,
  rule: CardBrandRule | undefined,
  today: CardMonth
): CardProblem {
  if (field === 'number') return numberProblem(card.number, rule)
  if (field === 'code') return codeProblem(card.code, rule)
  if (field === 'expiry') return expiryProblem(card.expiry, today)
  if (field === 'holder') return card.holder.trim() ? '' : 'required'
  return ''
}
