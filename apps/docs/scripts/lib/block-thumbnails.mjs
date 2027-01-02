export const PIXEL_TOLERANCE = 12

export function thumbnailArgs(argv, ids) {
  let only = null
  let force = false
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--') continue
    if (arg === '--force') {
      force = true
      continue
    }
    const value = arg.startsWith('--only=')
      ? arg.slice('--only='.length)
      : arg === '--only'
        ? argv[++index]
        : null
    if (value === null) throw new Error(`unknown argument: ${arg}`)
    if (!value) throw new Error('--only needs one or more block ids, comma-separated')
    only ??= []
    for (const id of value
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean))
      only.push(id)
  }
  if (only) {
    const unknown = only.filter((id) => !ids.includes(id))
    if (unknown.length) throw new Error(`not a block id in catalog.json: ${unknown.join(', ')}`)
  }
  return { ids: only ? ids.filter((id) => only.includes(id)) : ids, force }
}

export function samePixels(before, after, tolerance = PIXEL_TOLERANCE) {
  if (!before || !after || before.length !== after.length) return false
  for (let index = 0; index < before.length; index += 1) {
    if (Math.abs(before[index] - after[index]) > tolerance) return false
  }
  return true
}
