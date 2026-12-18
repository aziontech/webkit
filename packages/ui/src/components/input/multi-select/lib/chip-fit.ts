export interface ChipFitInput {
  chipWidths: number[]
  gap: number
  available: number
  reserve: number
  moreWidth: number
  overflow: boolean
}

export function countFittingChips(input: ChipFitInput): number {
  let used = input.reserve
  let count = 0
  const last = input.chipWidths.length - 1
  for (const [index, natural] of input.chipWidths.entries()) {
    const width = natural + input.gap
    const rest = input.overflow || index < last ? input.moreWidth : 0
    if (count > 0 && used + width + rest > input.available) break
    used += width
    count += 1
  }
  return count
}

export function naturalChipWidth(chipEl: HTMLElement): number {
  const label = chipEl.querySelector<HTMLElement>('.truncate')
  return chipEl.offsetWidth + (label ? label.scrollWidth - label.clientWidth : 0)
}
