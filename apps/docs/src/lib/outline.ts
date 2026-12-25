export type HeadingBox = { id: string; top: number; bottom: number }

export function sectionInView(headings: HeadingBox[], band: number, active: string): string {
  const passed = headings.filter((heading) => heading.top <= band)
  const inBand = passed.some((heading) => heading.bottom > 0)
  if (inBand && passed.some((heading) => heading.id === active)) return active
  return passed.at(-1)?.id ?? active
}
