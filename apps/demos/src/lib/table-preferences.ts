import type { CollectionPreferencesValue, PreferencesStorage } from '@aziontech/ui/use-collection'

const APPEARANCE_KEYS = [
  'wrapLines',
  'striped',
  'columnLines',
  'density',
  'resizableColumns',
  'movableColumns'
] as const

type AppearanceKey = (typeof APPEARANCE_KEYS)[number]
type Entries = Record<string, unknown>

const TABLE_KEY = 'azion-ui-demos:table:'
const APPEARANCE_KEY = 'azion-ui-demos:table-appearance'

const lastSeen = new Map<string, Entries>()

function local(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function parse(raw: string | null): Entries {
  if (!raw) return {}
  try {
    const value: unknown = JSON.parse(raw)
    return value && typeof value === 'object' ? (value as Entries) : {}
  } catch {
    return {}
  }
}

const isAppearance = (key: string): key is AppearanceKey =>
  (APPEARANCE_KEYS as readonly string[]).includes(key)

function split(value: Entries): { own: Entries; appearance: Entries } {
  const own: Entries = {}
  const appearance: Entries = {}
  for (const [key, entry] of Object.entries(value)) {
    if (isAppearance(key)) appearance[key] = entry
    else own[key] = entry
  }
  return { own, appearance }
}

function save(store: Storage, key: string, value: Entries) {
  try {
    store.setItem(key, JSON.stringify(value))
  } catch {
    return
  }
}

export const tableStorage: PreferencesStorage = {
  getItem(key) {
    const store = local()
    if (!store) return null
    const { own } = split(parse(store.getItem(TABLE_KEY + key)))
    const appearance = parse(store.getItem(APPEARANCE_KEY))
    lastSeen.set(key, appearance)
    const merged = { ...own, ...appearance }
    return Object.keys(merged).length > 0 ? JSON.stringify(merged) : null
  },
  setItem(key, raw) {
    const store = local()
    if (!store) return
    const { own, appearance } = split(parse(raw))
    const seen = lastSeen.get(key) ?? {}
    const changed = Object.fromEntries(
      Object.entries(appearance).filter(([name, entry]) => seen[name] !== entry)
    )
    const shared = { ...parse(store.getItem(APPEARANCE_KEY)), ...changed }
    lastSeen.set(key, shared)
    save(store, TABLE_KEY + key, own)
    save(store, APPEARANCE_KEY, shared)
  }
}

export function tablePreferences(storageKey: string, defaults: CollectionPreferencesValue = {}) {
  return { storageKey, defaults, storage: tableStorage }
}
