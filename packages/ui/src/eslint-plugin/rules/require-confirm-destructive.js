import { CONFIRMS, fileConfirms, localComponentFile } from '../lib/confirming-imports.js'
import { tagName } from '../lib/imported-tags.js'

const DESTRUCTIVE =
  /^(on|handle)?(Revert|Archive|Delete|Destroy|Purge)[A-Z0-9]?\w*$|^(revert|archive|delete|destroy|purge)([A-Z0-9]\w*)?$/

function declaredName(node) {
  if (node.type === 'FunctionDeclaration') return node.id?.name ?? ''
  if (
    node.type === 'VariableDeclarator' &&
    node.id.type === 'Identifier' &&
    ['ArrowFunctionExpression', 'FunctionExpression'].includes(node.init?.type)
  )
    return node.id.name
  return ''
}

function isListenerIdentifier(attribute) {
  return (
    attribute.directive &&
    attribute.key.name?.name === 'on' &&
    attribute.value?.expression?.type === 'Identifier'
  )
}

function listenerNames(element) {
  return element.startTag.attributes
    .filter(isListenerIdentifier)
    .map((attribute) => attribute.value.expression.name)
}

function boundHandlers(element, confirming, out = new Set()) {
  if (element?.type !== 'VElement') return out
  if (confirming.has(tagName(element.rawName)))
    for (const name of listenerNames(element)) out.add(name)
  for (const child of element.children ?? []) boundHandlers(child, confirming, out)
  return out
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Warn when a .vue file declares a revert, archive, delete, destroy or purge handler and ' +
        'imports no ConfirmDialog (nor a copy of the edit/edit-delete-dialog block): a destructive ' +
        'action asks first.'
    },
    schema: [],
    messages: {
      confirm:
        '{{name}} looks destructive and this file imports no ConfirmDialog: ask before it runs ' +
        '(the edit/edit-delete-dialog block: a warning Alert, the consequence and, for a ' +
        'resource, its typed name). A handler bound to an event of a local component that asks ' +
        'first passes; if the confirmation lives in a parent, disable this rule on the line and ' +
        'say where.'
    }
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? ''
    if (!filename.endsWith('.vue')) return {}
    const handlers = []
    const components = new Map()
    let confirmed = false
    const collect = (node) => {
      const name = declaredName(node)
      if (DESTRUCTIVE.test(name)) handlers.push({ node, name })
    }
    return {
      ImportDeclaration(node) {
        const source = String(node.source.value)
        if (CONFIRMS.test(source)) confirmed = true
        const file = localComponentFile(filename, source)
        for (const specifier of node.specifiers)
          if (file && specifier.type === 'ImportDefaultSpecifier')
            components.set(specifier.local.name, file)
      },
      FunctionDeclaration: collect,
      VariableDeclarator: collect,
      'Program:exit'() {
        if (confirmed || !handlers.length) return
        const confirming = new Set(
          [...components].filter(([, file]) => fileConfirms(file)).map(([name]) => name)
        )
        const relayed = boundHandlers(context.sourceCode?.ast?.templateBody, confirming)
        for (const { node, name } of handlers.filter((handler) => !relayed.has(handler.name)))
          context.report({ node, messageId: 'confirm', data: { name } })
      }
    }
  }
}
