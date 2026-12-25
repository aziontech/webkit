import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { babelParse } from 'vue/compiler-sfc'

const COPY_FILE = /-copy\.ts$/
const COPY_REFERENCE = /\bcopy(?:\.value)?((?:\.[A-Za-z_$][\w$]*)+)(\([^()]*\))?/g

const parseModule = (file) =>
  babelParse(readFileSync(file, 'utf8'), { sourceType: 'module', plugins: ['typescript'] })

const unwrap = (node) =>
  node && ['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression'].includes(node.type)
    ? unwrap(node.expression)
    : node

const resolveModule = (from, specifier) => {
  if (!specifier.startsWith('.')) return null
  const base = resolve(dirname(from), specifier)
  return [base, `${base}.ts`, join(base, 'index.ts')].find(
    (path) => existsSync(path) && statSync(path).isFile()
  )
}

function textOf(node) {
  const value = unwrap(node)
  if (!value) return undefined
  if (value.type === 'StringLiteral') return value.value
  if (value.type === 'TemplateLiteral') return value.quasis.map((q) => q.value.cooked).join('…')
  if (value.type === 'ConditionalExpression') {
    const branches = [textOf(value.consequent), textOf(value.alternate)]
    return branches.includes(undefined) ? undefined : branches.join(' | ')
  }
  if (value.type === 'ArrowFunctionExpression' || value.type === 'FunctionExpression') {
    return value.body.type === 'BlockStatement' ? undefined : textOf(value.body)
  }
  return undefined
}

const propertyName = (property) =>
  property.key?.type === 'Identifier' ? property.key.name : property.key?.value

function flatten(node, prefix, entries, lookup) {
  for (const property of unwrap(node).properties) {
    if (property.type === 'SpreadElement') {
      const spread = unwrap(property.argument)
      if (spread.type === 'Identifier') {
        for (const [key, text] of lookup(spread.name)) entries.set(`${prefix}${key}`, text)
      }
      continue
    }
    const name = propertyName(property)
    if (name === undefined) continue
    const value = unwrap(property.type === 'ObjectMethod' ? null : property.value)
    if (value?.type === 'ObjectExpression') flatten(value, `${prefix}${name}.`, entries, lookup)
    else if (property.type !== 'ObjectMethod') {
      const text = textOf(value)
      if (text !== undefined) entries.set(`${prefix}${name}`, text)
    }
  }
}

function moduleImports(file, ast) {
  const imports = new Map()
  for (const statement of ast.program.body) {
    if (statement.type !== 'ImportDeclaration' || statement.importKind === 'type') continue
    const path = resolveModule(file, statement.source.value)
    if (!path) continue
    for (const specifier of statement.specifiers) {
      if (specifier.importKind === 'type') continue
      imports.set(specifier.local.name, { path, name: specifier.imported?.name })
    }
  }
  return imports
}

function catalogExports(file, seen = new Map()) {
  if (seen.has(file)) return seen.get(file)
  const exported = new Map()
  seen.set(file, exported)
  const ast = parseModule(file)
  const imports = moduleImports(file, ast)
  const lookup = (name) => {
    const local = exported.get(name)
    if (local) return local
    const source = imports.get(name)
    return source?.path.endsWith('.ts')
      ? (catalogExports(source.path, seen).get(source.name) ?? new Map())
      : new Map()
  }
  for (const statement of ast.program.body) {
    const declaration =
      statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement
    if (declaration?.type !== 'VariableDeclaration') continue
    for (const declarator of declaration.declarations) {
      if (unwrap(declarator.init)?.type !== 'ObjectExpression') continue
      const entries = new Map()
      flatten(declarator.init, '', entries, lookup)
      exported.set(declarator.id.name, entries)
    }
  }
  return exported
}

export function blockRoot(file) {
  let dir = statSync(file).isDirectory() ? file : dirname(file)
  while (!existsSync(join(dir, 'block.json'))) {
    const parent = dirname(dir)
    if (parent === dir) return null
    dir = parent
  }
  return dir
}

const copyFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'variants' ? [] : copyFiles(path)
    return COPY_FILE.test(entry.name) ? [path] : []
  })

function importedCopyFiles(file) {
  const source = readFileSync(file, 'utf8')
  const specifiers = [...source.matchAll(/from\s+'([^']+-copy)'/g)].map((match) => match[1])
  return specifiers.map((specifier) => resolveModule(file, specifier)).filter(Boolean)
}

export function copyCatalog(from) {
  const root = blockRoot(from)
  if (!root) return new Map()
  const preferred = statSync(from).isFile() ? importedCopyFiles(from) : []
  const catalog = new Map()
  const seen = new Map()
  for (const file of [...preferred, ...copyFiles(root).sort()]) {
    for (const entries of catalogExports(file, seen).values()) {
      for (const [key, text] of entries) if (!catalog.has(key)) catalog.set(key, text)
    }
  }
  return catalog
}

function lookupPath(path, catalog) {
  const parts = path.slice(1).split('.')
  for (let length = parts.length; length > 0; length -= 1) {
    const text = catalog.get(parts.slice(0, length).join('.'))
    if (text !== undefined) return text
  }
  return undefined
}

export function copyText(expression, catalog) {
  const match = expression.trim().match(/^copy(?:\.value)?((?:\.[A-Za-z_$][\w$]*)+)(\([^()]*\))?$/)
  return match ? lookupPath(match[1], catalog) : undefined
}

export const withCopy = (source, catalog) =>
  source.replace(COPY_REFERENCE, (reference, path) => {
    const text = lookupPath(path, catalog)
    return text === undefined ? reference : `'${text}'`
  })
