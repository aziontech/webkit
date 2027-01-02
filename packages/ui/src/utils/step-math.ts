export function decimalsOf(value: number): number {
  const [mantissa = '', exponent = '0'] = String(value).split('e')
  return Math.max(0, (mantissa.split('.')[1] ?? '').length - Number(exponent))
}

export function roundToDecimals(value: number, ...references: number[]): number {
  const places = Math.min(20, Math.max(0, ...references.map(decimalsOf)))
  return Number(value.toFixed(places))
}
