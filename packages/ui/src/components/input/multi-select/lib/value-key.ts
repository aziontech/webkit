const objectIds = new WeakMap<object, number>()
let lastId = 0

export function valueKey(value: unknown): string {
  if (value !== null && (typeof value === 'object' || typeof value === 'function')) {
    let id = objectIds.get(value)
    if (id === undefined) {
      lastId += 1
      id = lastId
      objectIds.set(value, id)
    }
    return `object:${id}`
  }
  return `${typeof value}:${String(value)}`
}
