const DESTRUCTIVE =
  /^(on|handle)?(Revert|Archive|Delete|Destroy|Purge)[A-Z0-9]?\w*$|^(revert|archive|delete|destroy|purge)([A-Z0-9]\w*)?$/

const CONFIRMS = /^@aziontech\/ui\/confirm-dialog$|(confirm|delete)-dialog(\.vue)?$/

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
        'resource, its typed name). If the confirmation lives in a parent, disable this rule on ' +
        'the line and say where.'
    }
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? ''
    if (!filename.endsWith('.vue')) return {}
    const handlers = []
    let confirmed = false
    const collect = (node) => {
      const name = declaredName(node)
      if (DESTRUCTIVE.test(name)) handlers.push({ node, name })
    }
    return {
      ImportDeclaration(node) {
        if (CONFIRMS.test(String(node.source.value))) confirmed = true
      },
      FunctionDeclaration: collect,
      VariableDeclarator: collect,
      'Program:exit'() {
        if (confirmed) return
        for (const { node, name } of handlers)
          context.report({ node, messageId: 'confirm', data: { name } })
      }
    }
  }
}
