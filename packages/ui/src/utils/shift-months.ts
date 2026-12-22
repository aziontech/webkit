export function shiftMonths(date: Date, months: number): Date {
  const next = new Date(date.getTime())
  const month = date.getMonth() + months
  const lastDay = new Date(Date.UTC(date.getFullYear(), month + 1, 0)).getUTCDate()
  next.setMonth(month, Math.min(date.getDate(), lastDay))
  return next
}
