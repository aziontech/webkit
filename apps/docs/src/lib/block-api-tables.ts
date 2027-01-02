import { messages as t } from './i18n'
import type { BlockDoc } from './types'

export function blockApiTables(api: BlockDoc['api'] | undefined) {
  if (!api) return []
  const text = { key: 'doc', label: t.description, html: true }
  const name = { key: 'name', label: t.name, code: true }
  const type = { key: 'type', label: t.type, code: true }
  const fallback = { key: 'default', label: t.default, code: true }
  return [
    { title: t.props, rows: api.props, columns: [name, type, fallback, text] },
    { title: t.models, rows: api.models, columns: [name, type, fallback, text] },
    { title: t.events, rows: api.events, columns: [name, { ...type, label: t.payload }, text] },
    { title: t.slots, rows: api.slots, columns: [name, { ...type, label: t.scope }, text] }
  ].filter((table) => table.rows.length)
}
