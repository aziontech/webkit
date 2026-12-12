import type { PaymentBrandId } from '../../../content/payment-brand/payment-brand.vue'

export interface CardBrandRule {
  id: Exclude<PaymentBrandId, 'unknown'>
  name: string
  pattern: RegExp
  lengths: number[]
  gaps: number[]
  codeLength: number
}

const FOUR = [4, 8, 12, 16]

export const CARD_BRANDS: CardBrandRule[] = [
  {
    id: 'elo',
    name: 'Elo',
    pattern:
      /^(40117[89]|431274|438935|451416|457393|45763[12]|504175|506699|5067[0-7]\d|509\d{3}|627780|636297|636368|650(0(3[1-35-9]|4\d|5[01])|4(0[5-9]|[3-9]\d)|5([0-2]\d|3[0-8])|9([2-6]\d|7[0-8]))|651652|655000|655021)/,
    lengths: [16],
    gaps: FOUR,
    codeLength: 3
  },
  {
    id: 'hipercard',
    name: 'Hipercard',
    pattern: /^(606282|3841[046]0)/,
    lengths: [16, 19],
    gaps: FOUR,
    codeLength: 3
  },
  {
    id: 'amex',
    name: 'American Express',
    pattern: /^3[47]/,
    lengths: [15],
    gaps: [4, 10],
    codeLength: 4
  },
  {
    id: 'diners',
    name: 'Diners Club',
    pattern: /^3(0[0-5]|[689])/,
    lengths: [14, 16, 17, 18, 19],
    gaps: [4, 10],
    codeLength: 3
  },
  {
    id: 'jcb',
    name: 'JCB',
    pattern: /^35(2[89]|[3-8])/,
    lengths: [16, 17, 18, 19],
    gaps: FOUR,
    codeLength: 3
  },
  {
    id: 'visa',
    name: 'Visa',
    pattern: /^4/,
    lengths: [13, 16, 19],
    gaps: FOUR,
    codeLength: 3
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    pattern: /^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/,
    lengths: [16],
    gaps: FOUR,
    codeLength: 3
  },
  {
    id: 'discover',
    name: 'Discover',
    pattern: /^(6011|64[4-9]|65)/,
    lengths: [16, 17, 18, 19],
    gaps: FOUR,
    codeLength: 3
  },
  {
    id: 'unionpay',
    name: 'UnionPay',
    pattern: /^62/,
    lengths: [16, 17, 18, 19],
    gaps: FOUR,
    codeLength: 3
  }
]

export const MAX_NUMBER_LENGTH = 19
export const MAX_CODE_LENGTH = 4

export function detectBrand(digits: string): CardBrandRule | undefined {
  return digits ? CARD_BRANDS.find((rule) => rule.pattern.test(digits)) : undefined
}

export function maxNumberLength(rule: CardBrandRule | undefined): number {
  return rule ? Math.max(...rule.lengths) : MAX_NUMBER_LENGTH
}

export function formatNumber(digits: string, rule: CardBrandRule | undefined): string {
  const gaps = rule && digits.length <= 15 ? rule.gaps : FOUR
  let result = ''
  for (let index = 0; index < digits.length; index += 1) {
    if (gaps.includes(index)) result += ' '
    result += digits[index]
  }
  return result
}

export function passesLuhn(digits: string): boolean {
  let sum = 0
  for (let index = 0; index < digits.length; index += 1) {
    let digit = Number(digits[digits.length - 1 - index])
    if (index % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return digits.length > 0 && sum % 10 === 0
}
