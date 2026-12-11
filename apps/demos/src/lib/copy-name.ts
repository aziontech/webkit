export function uniqueCopyName(name: string, taken: Iterable<string>): string {
  const names = new Set(taken)
  let copy = `${name}-copy`
  for (let n = 2; names.has(copy); n += 1) copy = `${name}-copy-${n}`
  return copy
}
