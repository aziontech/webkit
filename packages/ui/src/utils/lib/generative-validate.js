/**
 * @typedef {import('./generative-types').GenerativeCatalog} GenerativeCatalog
 * @typedef {import('./generative-types').GenerativeCatalogEntry} GenerativeCatalogEntry
 * @typedef {import('./generative-types').GenerativeIssue} GenerativeIssue
 * @typedef {import('./generative-types').GenerativeNode} GenerativeNode
 * @typedef {'valid' | 'pending' | 'invalid'} GenerativeNodeStateName
 * @typedef {{ state: GenerativeNodeStateName, issues: GenerativeIssue[] }} GenerativeNodeState
 * @typedef {{ partial?: boolean }} GenerativeValidateOptions
 */

export const GENERATIVE_LIMITS = Object.freeze({
  depth: 8,
  nodes: 400,
  keyLength: 100,
  actionNameLength: 100,
  actionArgsLength: 4000,
  textLength: 2000
})

export const GENERATIVE_TEXT = 'text'

const NODE_KEYS = new Set(['component', 'props', 'children', 'key', 'action'])

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key)

const typeOf = (value) => {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number'
  return typeof value
}

const matchesType = (value, type) => {
  const actual = typeOf(value)
  if (type === 'number') return actual === 'number' || actual === 'integer'
  return actual === type
}

const quote = (value) => JSON.stringify(value)

const describe = (values) => values.map(quote).join(', ')

const prop = (path, key) =>
  /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${quote(key)}]`

const isJson = (value, depth = 0) => {
  if (depth > 32) return false
  if (value === null || ['string', 'boolean'].includes(typeof value)) return true
  if (typeof value === 'number') return Number.isFinite(value)
  if (Array.isArray(value)) return value.every((item) => isJson(item, depth + 1))
  if (isObject(value)) return Object.values(value).every((item) => isJson(item, depth + 1))
  return false
}

const growsInto = (partial, value, option) =>
  partial && typeof value === 'string' && typeof option === 'string' && option.startsWith(value)

function checkLiteral(value, schema, path, partial, issues) {
  if ('const' in schema && value !== schema.const && !growsInto(partial, value, schema.const)) {
    issues.push({ path, message: `must be ${quote(schema.const)}` })
  }
  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) {
    if (!schema.enum.some((option) => growsInto(partial, value, option))) {
      issues.push({ path, message: `must be one of ${describe(schema.enum)}` })
    }
  }
}

function checkBounds(value, schema, path, partial, issues) {
  if (typeof value === 'number') {
    if (typeof schema.minimum === 'number' && value < schema.minimum) {
      issues.push({ path, message: `must be at least ${schema.minimum}` })
    }
    if (typeof schema.maximum === 'number' && value > schema.maximum) {
      issues.push({ path, message: `must be at most ${schema.maximum}` })
    }
  }
  if (typeof value === 'string' && typeof schema.maxLength === 'number') {
    if (value.length > schema.maxLength) {
      issues.push({ path, message: `must be at most ${schema.maxLength} characters` })
    }
  }
  if (!partial) checkPattern(value, schema, path, issues)
}

function checkPattern(value, schema, path, issues) {
  if (typeof value !== 'string' || typeof schema.pattern !== 'string') return
  if (!new RegExp(schema.pattern).test(value)) {
    issues.push({ path, message: `must match ${schema.pattern}` })
  }
}

/**
 * @param {unknown} value
 * @param {Record<string, unknown>} schema
 * @param {string} path
 * @param {boolean} partial
 * @param {GenerativeIssue[]} issues
 */
function checkValue(value, schema, path, partial, issues) {
  if (!isObject(schema)) return
  if (Array.isArray(schema.anyOf)) {
    const fits = schema.anyOf.filter(isObject).some((option) => {
      const found = []
      checkValue(value, option, path, partial, found)
      return found.length === 0
    })
    if (!fits) issues.push({ path, message: 'does not match any allowed shape' })
    return
  }
  if (schema.type !== undefined) {
    const types = [].concat(schema.type)
    if (!types.some((type) => matchesType(value, type))) {
      issues.push({ path, message: `must be ${types.join(' or ')}, got ${typeOf(value)}` })
      return
    }
  }
  checkLiteral(value, schema, path, partial, issues)
  checkBounds(value, schema, path, partial, issues)
  if (Array.isArray(value)) {
    if (typeof schema.maxItems === 'number' && value.length > schema.maxItems) {
      issues.push({ path, message: `must have at most ${schema.maxItems} items` })
      return
    }
    if (isObject(schema.items)) {
      value.forEach((item, index) =>
        checkValue(item, schema.items, `${path}[${index}]`, partial, issues)
      )
    }
  }
  if (isObject(value)) checkObject(value, schema, path, partial, issues)
}

function checkObject(value, schema, path, partial, issues) {
  const properties = isObject(schema.properties) ? schema.properties : {}
  if (!partial && Array.isArray(schema.required)) {
    for (const key of schema.required) {
      if (!own(value, key)) issues.push({ path: prop(path, key), message: 'is required' })
    }
  }
  for (const [key, item] of Object.entries(value)) {
    if (own(properties, key)) checkValue(item, properties[key], prop(path, key), partial, issues)
    else if (schema.additionalProperties === false) {
      issues.push({ path: prop(path, key), message: 'is not a prop of this component' })
    }
  }
}

/**
 * @param {unknown} value
 * @param {Record<string, unknown>} schema
 * @param {GenerativeValidateOptions & { path?: string }} [options]
 * @returns {GenerativeIssue[]}
 */
export function validateGenerativeValue(value, schema, options = {}) {
  const issues = []
  checkValue(value, schema, options.path ?? '', Boolean(options.partial), issues)
  return issues
}

/**
 * @param {GenerativeCatalog} catalog
 * @param {string} name
 * @returns {GenerativeCatalogEntry | null}
 */
function entryOf(catalog, name) {
  const components = catalog?.components
  if (!isObject(components) || !Object.prototype.hasOwnProperty.call(components, name)) return null
  return components[name]
}

/**
 * @param {GenerativeCatalogEntry} entry
 * @param {unknown} child
 */
function childAllowed(entry, child) {
  const kind = entry.children
  if (typeof child === 'string') {
    return kind === 'text' || (isObject(kind) && kind.components?.includes(GENERATIVE_TEXT))
  }
  if (!isObject(kind) || !Array.isArray(kind.components)) return false
  return isObject(child) && kind.components.includes(child.component)
}

function allowedChildren(entry) {
  const kind = entry.children
  if (kind === 'none' || kind === undefined) return 'no children'
  if (kind === 'text') return 'only text'
  return `only ${kind.components.join(', ')}`
}

function checkComponent(node, catalog, path, partial, issues) {
  if (!isObject(node)) {
    issues.push({ path, message: 'must be a node object with a component' })
    return null
  }
  for (const key of Object.keys(node)) {
    if (!NODE_KEYS.has(key)) issues.push({ path: prop(path, key), message: 'is not a node field' })
  }
  if (typeof node.component !== 'string' || !node.component) {
    issues.push({ path: `${path}.component`, message: 'must name a catalog component' })
    return null
  }
  const entry = entryOf(catalog, node.component)
  if (entry) return entry
  const growing =
    partial && Object.keys(catalog.components).some((name) => name.startsWith(node.component))
  if (!growing) {
    issues.push({
      path: `${path}.component`,
      message: `unknown component ${quote(node.component)}`
    })
  }
  return null
}

const boundedName = (value, limit) => typeof value === 'string' && value && value.length <= limit

function checkProps(node, entry, path, partial, issues) {
  if (node.props === undefined) {
    if (partial || !Array.isArray(entry.props?.required)) return
    for (const key of entry.props.required) {
      issues.push({ path: `${path}.props.${key}`, message: 'is required' })
    }
    return
  }
  if (!isObject(node.props)) issues.push({ path: `${path}.props`, message: 'must be an object' })
  else if (!isJson(node.props)) {
    issues.push({ path: `${path}.props`, message: 'must hold JSON values only' })
  } else checkValue(node.props, entry.props, `${path}.props`, partial, issues)
}

function checkChildren(node, entry, catalog, path, issues) {
  if (node.children === undefined) return
  if (!Array.isArray(node.children)) {
    issues.push({ path: `${path}.children`, message: 'must be an array' })
    return
  }
  const keys = new Set()
  node.children.forEach((child, index) => {
    const at = `${path}.children[${index}]`
    if (typeof child === 'string' && child.length > GENERATIVE_LIMITS.textLength) {
      issues.push({
        path: at,
        message: `must be at most ${GENERATIVE_LIMITS.textLength} characters`
      })
    }
    if (typeof child !== 'string' && !isObject(child)) {
      issues.push({ path: at, message: 'must be a node or text' })
      return
    }
    if (isObject(child) && typeof child.key === 'string') {
      if (keys.has(child.key))
        issues.push({ path: `${at}.key`, message: `repeats ${quote(child.key)}` })
      keys.add(child.key)
    }
    const known = typeof child === 'string' || entryOf(catalog, child.component)
    if (known && !childAllowed(entry, child)) {
      issues.push({ path: at, message: `${node.component} takes ${allowedChildren(entry)}` })
    }
  })
}

function checkOwn(node, catalog, path, partial, issues) {
  const entry = checkComponent(node, catalog, path, partial, issues)
  if (!entry) return null
  if (node.key !== undefined && !boundedName(node.key, GENERATIVE_LIMITS.keyLength)) {
    issues.push({
      path: `${path}.key`,
      message: `must be a non-empty string of at most ${GENERATIVE_LIMITS.keyLength} characters`
    })
  }
  checkProps(node, entry, path, partial, issues)
  if (node.action !== undefined) checkAction(node.action, entry, `${path}.action`, issues)
  checkChildren(node, entry, catalog, path, issues)
  return entry
}

function checkAction(action, entry, path, issues) {
  if (!entry.actionable) {
    issues.push({ path, message: 'only an actionable component takes an action' })
    return
  }
  if (!isObject(action)) {
    issues.push({ path, message: 'must be an object with a name' })
    return
  }
  for (const key of Object.keys(action)) {
    if (key !== 'name' && key !== 'args') {
      issues.push({ path: prop(path, key), message: 'is not an action field' })
    }
  }
  if (!boundedName(action.name, GENERATIVE_LIMITS.actionNameLength)) {
    issues.push({
      path: `${path}.name`,
      message: `must be a non-empty string of at most ${GENERATIVE_LIMITS.actionNameLength} characters`
    })
  }
  if (action.args === undefined) return
  if (!isObject(action.args) || !isJson(action.args)) {
    issues.push({ path: `${path}.args`, message: 'must be a JSON object' })
  } else if (JSON.stringify(action.args).length > GENERATIVE_LIMITS.actionArgsLength) {
    issues.push({
      path: `${path}.args`,
      message: `must be at most ${GENERATIVE_LIMITS.actionArgsLength} characters as JSON`
    })
  }
}

function walk(nodes, catalog, path, depth, partial, issues, count) {
  nodes.forEach((node, index) => {
    const at = `${path}[${index}]`
    if (typeof node === 'string') return
    count.nodes++
    if (count.nodes === GENERATIVE_LIMITS.nodes + 1) {
      issues.push({ path: at, message: `a tree holds at most ${GENERATIVE_LIMITS.nodes} nodes` })
    }
    if (count.nodes > GENERATIVE_LIMITS.nodes) return
    if (depth > GENERATIVE_LIMITS.depth) {
      issues.push({ path: at, message: `a tree nests at most ${GENERATIVE_LIMITS.depth} levels` })
      return
    }
    const entry = checkOwn(node, catalog, at, partial, issues)
    if (entry && Array.isArray(node.children)) {
      walk(node.children, catalog, `${at}.children`, depth + 1, partial, issues, count)
    }
  })
}

/**
 * @param {unknown} tree
 * @param {GenerativeCatalog} catalog
 * @param {GenerativeValidateOptions} [options]
 * @returns {GenerativeIssue[]}
 */
export function validateGenerativeTree(tree, catalog, options = {}) {
  const issues = []
  if (!isObject(catalog) || !isObject(catalog.components)) {
    return [{ path: '', message: 'the generative catalog did not load' }]
  }
  if (!Array.isArray(tree)) return [{ path: '', message: 'a tree must be an array of nodes' }]
  const top = []
  tree.forEach((node, index) => {
    if (typeof node === 'string')
      top.push({ path: `[${index}]`, message: 'must be a node, not text' })
  })
  walk(tree, catalog, '', 1, Boolean(options.partial), issues, { nodes: 0 })
  return [...top, ...issues]
}

/**
 * @param {unknown} node
 * @param {GenerativeCatalog} catalog
 * @param {boolean} [partial]
 * @returns {GenerativeNodeState}
 */
export function generativeNodeState(node, catalog, partial = false) {
  const own = (loose) => {
    const issues = []
    checkOwn(node, catalog, '', loose, issues)
    return issues.map((issue) => ({ ...issue, path: issue.path.replace(/^\./, '') }))
  }
  const strict = own(false)
  if (!strict.length) return { state: 'valid', issues: [] }
  if (!partial) return { state: 'invalid', issues: strict }
  const loose = own(true)
  return loose.length ? { state: 'invalid', issues: loose } : { state: 'pending', issues: strict }
}
