const objectIds = new WeakMap<object, number>()
let lastId = 0

/** A render key for a MultiSelect value: objects by identity, primitives by type and text, so `{}` and `{}`, or `1` and `'1'`, never share a key. */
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
