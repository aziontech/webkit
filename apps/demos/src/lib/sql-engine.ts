import type { QueryEditorResult, QueryEditorResultRow } from '../blocks/view-query-editor.types'
import {
  addColumn,
  createTable,
  deleteRows,
  dropTable,
  findSqlTable,
  insertRow,
  type SqlTable,
  type SqlValue,
  type SqlValues,
  typedValue
} from './sql-database'

const SUPPORTED =
  'This demo database runs SELECT, INSERT, UPDATE, DELETE, CREATE TABLE, CREATE INDEX, ALTER TABLE ADD COLUMN and DROP TABLE.'

const unquote = (name: string) => name.replace(/^["`[]|["`\]]$/g, '')

const tableOf = (name: string): SqlTable => {
  const table = findSqlTable(unquote(name))
  if (!table) throw new Error(`No such table: ${unquote(name)}`)
  return table
}

function splitOutside(text: string, separator: string): string[] {
  const parts: string[] = []
  let depth = 0
  let quote = ''
  let current = ''
  for (const character of text) {
    if (quote) quote = character === quote ? '' : quote
    else if (character === "'" || character === '"') quote = character
    else if (character === '(') depth += 1
    else if (character === ')') depth -= 1
    if (character === separator && !quote && depth === 0) {
      parts.push(current)
      current = ''
    } else current += character
  }
  return [...parts, current]
}

function literal(text: string): SqlValue | undefined {
  const value = text.trim()
  if (/^null$/i.test(value)) return null
  if (/^'[\s\S]*'$/.test(value)) return value.slice(1, -1).replaceAll("''", "'")
  return /^-?\d+(?:\.\d+)?$/.test(value) ? Number(value) : undefined
}

const literalOf = (text: string): SqlValue => {
  const value = literal(text)
  if (value === undefined)
    throw new Error(`This demo reads only text, numbers and NULL, not ${text.trim()}`)
  return value
}

function read(row: SqlValues, name: string): SqlValue {
  const key = name.trim().split('.').map(unquote).join('.')
  const found = Object.keys(row).find((item) => item.toLowerCase() === key.toLowerCase())
  if (found === undefined) throw new Error(`No such column: ${key}`)
  return row[found] ?? null
}

function compare(a: SqlValue, b: SqlValue): number {
  if (a === null || b === null) return a === b ? 0 : a === null ? -1 : 1
  const numbers = [Number(a), Number(b)]
  if (numbers.every(Number.isFinite)) return (numbers[0] ?? 0) - (numbers[1] ?? 0)
  return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0
}

const COMPARISONS: Record<string, (order: number) => boolean> = {
  '=': (order) => order === 0,
  '!=': (order) => order !== 0,
  '<>': (order) => order !== 0,
  '<': (order) => order < 0,
  '<=': (order) => order <= 0,
  '>': (order) => order > 0,
  '>=': (order) => order >= 0
}

function matchesLike(value: string, pattern: string): boolean {
  const text = value.toLowerCase()
  const like = pattern.toLowerCase()
  let at = 0
  let next = 0
  let wildcard = -1
  let resume = 0
  while (at < text.length) {
    if (like[next] === '%') {
      wildcard = next++
      resume = at
    } else if (next < like.length && (like[next] === '_' || like[next] === text[at])) {
      next++
      at++
    } else if (wildcard >= 0) {
      next = wildcard + 1
      at = ++resume
    } else return false
  }
  return /^%*$/.test(like.slice(next))
}

function conditionOf(text: string): (row: SqlValues) => boolean {
  if (/\bor\b/i.test(text.replace(/'[^']*'/g, '')))
    throw new Error('This demo joins conditions with AND only')
  const tests = text.split(/\s+and\s+(?=(?:[^']*'[^']*')*[^']*$)/i).map((part) => {
    const empty = /^\s*([\w."`]+)\s+is\s+(not\s+)?null\s*$/i.exec(part)
    if (empty) return (row: SqlValues) => (read(row, empty[1] ?? '') === null) !== Boolean(empty[2])
    const match = /^\s*([\w."`]+)\s*(<=|>=|<>|!=|=|<|>|\blike\b)\s*([\s\S]+)$/i.exec(part)
    if (!match) throw new Error(`Cannot read the condition near "${part.trim()}"`)
    const [, column = '', operator = '', operand = ''] = match
    const right = (row: SqlValues) =>
      literal(operand) ?? (/^\s*null\s*$/i.test(operand) ? null : read(row, operand))
    if (/^like$/i.test(operator))
      return (row: SqlValues) => matchesLike(String(read(row, column) ?? ''), String(right(row)))
    return (row: SqlValues) => {
      const [a, b] = [read(row, column), right(row)]
      return a !== null && b !== null && Boolean(COMPARISONS[operator]?.(compare(a, b)))
    }
  })
  return (row) => tests.every((test) => test(row))
}

const scopeOf = (table: SqlTable, row: SqlValues): SqlValues =>
  Object.fromEntries(
    table.columns.flatMap((column) => [
      [column.name, row[column.name] ?? null],
      [`${table.name}.${column.name}`, row[column.name] ?? null]
    ])
  )

function aggregate(expression: string, rows: SqlValues[]): SqlValue | undefined {
  const match = /^(count|sum|avg|min|max)\s*\(\s*(\*|[\w."`]+)\s*\)$/i.exec(expression)
  if (!match) return undefined
  const [, name = '', column = ''] = match
  if (column === '*') return rows.length
  const values = rows.map((row) => read(row, column)).filter((value) => value !== null)
  const total = values.reduce<number>((sum, value) => sum + Number(value), 0)
  const sorted = [...values].sort(compare)
  const results: Record<string, SqlValue> = {
    count: values.length,
    sum: values.length ? Math.round(total * 100) / 100 : null,
    avg: values.length ? Math.round((total / values.length) * 100) / 100 : null,
    min: sorted[0] ?? null,
    max: sorted.at(-1) ?? null
  }
  return results[name.toLowerCase()]
}

const SELECT =
  /^select\s+([\s\S]+?)(?:\s+from\s+([\w"`]+)((?:\s+(?:inner\s+)?join\s+[\w"`]+\s+on\s+[\w."`]+\s*=\s*[\w."`]+)*))?(?:\s+where\s+([\s\S]+?))?(?:\s+group\s+by\s+([\w.,\s"`]+?))?(?:\s+order\s+by\s+([\w.,\s"`]+?))?(?:\s+limit\s+(\d+))?$/i

function joined(from: string, joins: string): { tables: SqlTable[]; rows: SqlValues[] } {
  const first = tableOf(from)
  const tables = [first]
  let rows = first.rows.map((row) => scopeOf(first, row))
  for (const [, name = '', left = '', right = ''] of joins.matchAll(
    /join\s+([\w"`]+)\s+on\s+([\w."`]+)\s*=\s*([\w."`]+)/gi
  )) {
    const table = tableOf(name)
    tables.push(table)
    rows = rows.flatMap((row) =>
      table.rows
        .map((item) => ({ ...scopeOf(table, item), ...row }))
        .filter(
          (item) => read(item, left) !== null && compare(read(item, left), read(item, right)) === 0
        )
    )
  }
  return { tables, rows }
}

interface SelectedItem {
  expression: string
  name: string
  aliased?: boolean
}

const QUALIFIED = /^[\w"`]+\.[\w"`]+$/

function selectedItems(list: string, tables: SqlTable[]): SelectedItem[] {
  return splitOutside(list, ',').flatMap((part) => {
    const text = part.trim()
    if (text === '*')
      return tables.flatMap((table) =>
        table.columns.map((column) => ({
          expression: `${table.name}.${column.name}`,
          name: column.name
        }))
      )
    const [, expression = text, alias = ''] = /^([\s\S]+?)\s+as\s+([\w"`]+)$/i.exec(text) ?? []
    return [
      {
        expression,
        name:
          unquote(alias) ||
          (QUALIFIED.test(expression) && expression.split('.').map(unquote).at(-1)) ||
          unquote(expression),
        aliased: alias !== ''
      }
    ]
  })
}

function withUniqueNames(items: SelectedItem[]): SelectedItem[] {
  const total = (name: string) => items.filter((item) => item.name === name).length
  const used = new Set(items.filter(({ name }) => total(name) === 1).map(({ name }) => name))
  return items.map((item) => {
    if (total(item.name) === 1) return item
    const base =
      !item.aliased && QUALIFIED.test(item.expression)
        ? item.expression.split('.').map(unquote).join('.')
        : item.name
    let name = base
    for (let copy = 2; used.has(name); copy += 1) name = `${base}_${copy}`
    used.add(name)
    return { ...item, name }
  })
}

function valueOf(expression: string, group: SqlValues[], scope: SqlValues): SqlValue {
  const total = aggregate(expression, group)
  if (total !== undefined) return total
  const fixed = literal(expression)
  return fixed === undefined ? read(scope, expression) : fixed
}

function grouped(
  rows: SqlValues[],
  groupBy: string | undefined,
  aggregates: boolean
): SqlValues[][] {
  if (!groupBy) return aggregates ? [rows] : rows.map((row) => [row])
  const groups = new Map<string, SqlValues[]>()
  for (const row of rows) {
    const key = JSON.stringify(groupBy.split(',').map((column) => read(row, column)))
    groups.set(key, [...(groups.get(key) ?? []), row])
  }
  return [...groups.values()]
}

function select(statement: string): QueryEditorResult {
  const match = SELECT.exec(statement)
  if (!match) throw new Error('Cannot read this SELECT. Check the order of its clauses')
  const [, list = '', from, joins = '', where, groupBy, orderBy, limit] = match
  const { tables, rows } = from ? joined(from, joins) : { tables: [], rows: [{}] }
  const items = withUniqueNames(selectedItems(list, tables))
  const blankScope: SqlValues = Object.assign({}, ...tables.map((table) => scopeOf(table, {})))
  const matching = where ? rows.filter(conditionOf(where)) : rows
  const aggregates = items.some((item) => /^\w+\s*\(/.test(item.expression))
  const names = items.map((item) => item.name)

  const output = grouped(matching, groupBy, aggregates).map((group) => {
    const scope = group[0] ?? blankScope
    const values: SqlValues = {}
    for (const item of items) values[item.name] = valueOf(item.expression, group, scope)
    return { values, scope }
  })
  for (const part of orderBy ? orderBy.split(',').toReversed() : []) {
    const [, column = '', direction = ''] = /^\s*(\S+)(?:\s+(asc|desc))?\s*$/i.exec(part) ?? []
    const sign = /^desc$/i.test(direction) ? -1 : 1
    output.sort(
      (a, b) =>
        sign *
        compare(
          read({ ...a.scope, ...a.values }, column),
          read({ ...b.scope, ...b.values }, column)
        )
    )
  }
  const limited = output.slice(0, limit === undefined ? undefined : Number(limit))
  return {
    type: 'rows',
    columns: names,
    rows: limited.map(({ values }, index): QueryEditorResultRow => ({ ...values, __k: index + 1 }))
  }
}

const done = (text: string): QueryEditorResult => ({ type: 'message', text })
const counted = (count: number, verb: string) =>
  done(`${count} ${count === 1 ? 'row' : 'rows'} ${verb}.`)

const CONSTRAINT = /^(?:primary\s+key|foreign\s+key|unique|check|constraint)\b/i

function columnOf(text: string) {
  const [, name = '', type = ''] = /^\s*([\w"`]+)(?:\s+(\w+(?:\s*\([^)]*\))?))?/.exec(text) ?? []
  const primaryKey = /\bprimary\s+key\b/i.test(text)
  const [, defaultValue = ''] = /\bdefault\s+('(?:[^']|'')*'|[\w.-]+(?:\(\))?)/i.exec(text) ?? []
  return {
    name: unquote(name),
    type: type.toLowerCase() || 'text',
    primaryKey,
    notNull: primaryKey || /\bnot\s+null\b/i.test(text),
    defaultValue
  }
}

const STATEMENTS: [RegExp, (groups: string[]) => QueryEditorResult][] = [
  [
    /^create\s+table\s+(if\s+not\s+exists\s+)?([\w"`]+)\s*\(([\s\S]+)\)$/i,
    ([guard, name = '', body = '']) => {
      const table = unquote(name)
      if (findSqlTable(table)) {
        if (!guard) throw new Error(`Table ${table} already exists`)
        return done(`Table ${table} already exists. Nothing changed.`)
      }
      const parts = splitOutside(body, ',').map((part) => part.trim())
      createTable(table, parts.filter((part) => part && !CONSTRAINT.test(part)).map(columnOf))
      return done(`Table ${table} created.`)
    }
  ],
  [
    /^create\s+(?:unique\s+)?index\s+(?:if\s+not\s+exists\s+)?([\w"`]+)\s+on\s+([\w"`]+)\s*\(([\w\s,"`]+)\)$/i,
    ([name = '', table = '', columns = '']) => {
      const target = tableOf(table)
      const scope = Object.fromEntries(target.columns.map((column) => [column.name, null]))
      columns.split(',').forEach((column) => read(scope, column))
      return done(`Index ${unquote(name)} created on ${target.name}.`)
    }
  ],
  [
    /^insert\s+into\s+([\w"`]+)\s*(?:\(([\w\s,"`]+)\))?\s*values\s*([\s\S]+)$/i,
    ([name = '', list, tuples = '']) => {
      const table = tableOf(name)
      const names = list
        ? list.split(',').map((item) => unquote(item.trim()))
        : table.columns.map((column) => column.name)
      const unknown = names.find((item) => !table.columns.some((column) => column.name === item))
      if (unknown) throw new Error(`No such column: ${table.name}.${unknown}`)
      const rows = splitOutside(tuples, ',').map((tuple) => {
        const values = splitOutside(tuple.trim().replace(/^\(|\)$/g, ''), ',').map(literalOf)
        if (values.length !== names.length)
          throw new Error(`${values.length} values for ${names.length} columns`)
        return Object.fromEntries(names.map((item, index) => [item, values[index] ?? null]))
      })
      const before = table.rows
      try {
        rows.forEach((row) => insertRow(table, row))
      } catch (error) {
        table.rows = before
        throw error
      }
      return counted(rows.length, `inserted into ${table.name}`)
    }
  ],
  [
    /^update\s+([\w"`]+)\s+set\s+([\s\S]+?)(?:\s+where\s+([\s\S]+))?$/i,
    ([name = '', changes = '', where]) => {
      const table = tableOf(name)
      const matches = where ? conditionOf(where) : () => true
      const values = splitOutside(changes, ',').map((part) => {
        const [, key = '', value = ''] = /^\s*([\w"`]+)\s*=\s*([\s\S]+)$/.exec(part) ?? []
        const column = table.columns.find((item) => item.name === unquote(key))
        if (!column) throw new Error(`No such column: ${table.name}.${unquote(key)}`)
        const next = typedValue(column, literalOf(value))
        if (next === null && column.notNull)
          throw new Error(`NOT NULL constraint failed: ${table.name}.${column.name}`)
        return [column.name, next]
      })
      const updated = table.rows.filter((row) => matches(scopeOf(table, row)))
      table.rows = table.rows.map((row) =>
        updated.includes(row) ? { ...row, ...Object.fromEntries(values) } : row
      )
      return counted(updated.length, `updated in ${table.name}`)
    }
  ],
  [
    /^delete\s+from\s+([\w"`]+)(?:\s+where\s+([\s\S]+))?$/i,
    ([name = '', where]) => {
      const table = tableOf(name)
      const matches = where ? conditionOf(where) : () => true
      const removed = table.rows.filter((row) => matches(scopeOf(table, row)))
      deleteRows(table.name, new Set(removed.map((row) => row.__k)))
      return counted(removed.length, `deleted from ${table.name}`)
    }
  ],
  [
    /^alter\s+table\s+([\w"`]+)\s+add\s+(?:column\s+)?([\s\S]+)$/i,
    ([name = '', definition = '']) => {
      const table = tableOf(name)
      const column = columnOf(definition)
      if (table.columns.some((item) => item.name === column.name))
        throw new Error(`Column ${column.name} already exists in ${table.name}`)
      addColumn(table.name, column)
      return done(`Column ${column.name} added to ${table.name}.`)
    }
  ],
  [
    /^drop\s+table\s+(if\s+exists\s+)?([\w"`]+)$/i,
    ([guard, name = '']) => {
      if (guard && !findSqlTable(unquote(name)))
        return done(`Table ${unquote(name)} does not exist. Nothing changed.`)
      const table = tableOf(name)
      dropTable(table.name)
      return done(`Table ${table.name} dropped.`)
    }
  ]
]

function execute(statement: string): QueryEditorResult {
  if (/^select\b/i.test(statement)) return select(statement)
  for (const [pattern, run] of STATEMENTS) {
    const match = pattern.exec(statement)
    if (match) return run(match.slice(1))
  }
  throw new Error(`Cannot read "${statement.split(/\s+/, 2).join(' ')}". ${SUPPORTED}`)
}

const blank = (text: string) => text.replace(/[^\n]/g, ' ')

export function runSql(sql: string): QueryEditorResult {
  const source = sql.replace(/'(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\//g, (token) =>
    token.startsWith("'") ? token : blank(token)
  )
  let result: QueryEditorResult = done('There is no statement to run.')
  let line = 1
  for (const part of splitOutside(source, ';')) {
    const statement = part.trim()
    const start = line + (part.slice(0, part.search(/\S|$/)).split('\n').length - 1)
    line += part.split('\n').length - 1
    if (!statement) continue
    try {
      result = execute(statement)
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error)
      return { type: 'error', line: start, text: `${text}${/[.]$/.test(text) ? '' : '.'}` }
    }
  }
  return result
}
