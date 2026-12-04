/** How many decimal places `value` is written with (`0.1` is 1, `1e-7` is 7, `5` is 0). */
export function decimalsOf(value: number): number {
  const [mantissa = '', exponent = '0'] = String(value).split('e')
  return Math.max(0, (mantissa.split('.')[1] ?? '').length - Number(exponent))
}

/** `value` rounded to the most decimal places among `references`, so `0.2 + 0.1` reads `0.3`. */
export function roundToDecimals(value: number, ...references: number[]): number {
  const places = Math.min(20, Math.max(0, ...references.map(decimalsOf)))
  return Number(value.toFixed(places))
}
