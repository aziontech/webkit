import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

const DESTINATION_ALIASES = new Set(['path', 'to', 'url', 'route'])
const NAVIGATION_KEYS = new Set(['items', 'children', 'groups', 'navigation', 'nodes'])
const NAVIGATION_NAME = /nav|menu|sidebar|rail|node/i
const NAVIGATION_TYPE = /SidebarMenu|Navigation|MenuNode|NavItem|NavGroup/

function propertyName(node) {
  if (node.computed) return null
  if (node.key?.type === 'Identifier') return node.key.name
  if (node.key?.type === 'Literal') return String(node.key.value)
  return null
}

function declaresNavigation(declarator, sourceCode) {
  if (declarator.id.type !== 'Identifier') return false
  const annotation = declarator.id.typeAnnotation
  if (annotation && NAVIGATION_TYPE.test(sourceCode.getText(annotation))) return true
  return NAVIGATION_NAME.test(declarator.id.name)
}

const SCOPE_BOUNDARY =
  /^(CallExpression|ReturnStatement|FunctionDeclaration|\w*FunctionExpression)$/

function attributeNavigates(attribute) {
  const name = attribute.key?.argument?.name ?? attribute.key?.name
  return typeof name === 'string' && (NAVIGATION_KEYS.has(name) || NAVIGATION_NAME.test(name))
}

function verdict(current, sourceCode) {
  if (current.type === 'Property' && NAVIGATION_KEYS.has(propertyName(current))) return true
  if (current.type === 'VariableDeclarator') return declaresNavigation(current, sourceCode)
  if (current.type === 'VAttribute') return attributeNavigates(current)
  return SCOPE_BOUNDARY.test(current.type) ? false : undefined
}

function inNavigation(node, sourceCode) {
  for (let current = node.parent; current; current = current.parent) {
    const found = verdict(current, sourceCode)
    if (found !== undefined) return found
  }
  return false
}

function keyName(property) {
  if (property.type !== 'Property' || property.computed) return null
  if (property.key.type === 'Identifier') return property.key.name
  if (property.key.type === 'Literal') return String(property.key.value)
  return null
}

function routeLike(node) {
  if (!node) return false
  if (node.type === 'Literal') return typeof node.value === 'string' && node.value.startsWith('/')
  if (node.type === 'TemplateLiteral') return (node.quasis[0]?.value.cooked ?? '').startsWith('/')
  return node.type === 'ObjectExpression'
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Flag a navigation node (an object with `id` and `label` inside a navigation tree: an ' +
        '`items`, `children`, `groups`, `navigation` or `nodes` list, a navigation or menu ' +
        'variable, or a menu-typed one) that names its destination `path`, `to`, `url` or `route` instead of `href`: ' +
        'SidebarMenu reads only `href`, so the row renders as a button with nowhere to go.'
    },
    schema: [],
    messages: {
      alias:
        "SidebarMenu reads a row's destination from `href` only; `{{key}}` is not read, so this " +
        'row renders as a button with no link. Rename `{{key}}` to `href` (with Vue Router, put ' +
        "the route's path there and call `router.push(node.href)` in `@navigate`)."
    }
  },
  create(context) {
    const sourceCode = context.sourceCode ?? context.getSourceCode()
    function check(node) {
      const keys = new Map()
      for (const property of node.properties) {
        const key = keyName(property)
        if (key) keys.set(key, property)
      }
      if (!keys.has('id') || !keys.has('label') || keys.has('href')) return
      if (!inNavigation(node, sourceCode)) return
      for (const key of DESTINATION_ALIASES) {
        const property = keys.get(key)
        if (property && routeLike(property.value)) {
          context.report({ node: property.key, messageId: 'alias', data: { key } })
          return
        }
      }
    }

    const scriptVisitor = { ObjectExpression: check }
    const factory = templateBodyVisitorFactory(context)
    return factory ? factory({ ObjectExpression: check }, scriptVisitor) : scriptVisitor
  }
}
