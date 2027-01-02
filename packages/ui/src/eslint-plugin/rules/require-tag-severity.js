import { ancestors, hasAttribute, importedTags, tagName } from '../lib/imported-tags.js'
import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

const CELL_TAGS = new Set(['td', 'TableCell', 'TableCellTags'])

function inCell(node) {
  return ancestors(node).some((parent) => {
    if (CELL_TAGS.has(parent.rawName) || CELL_TAGS.has(tagName(parent.rawName))) return true
    if (/^(Table|DataTable)\.Cell$/.test(parent.rawName)) return true
    return (
      parent.rawName === 'template' &&
      parent.startTag.attributes.some(
        (a) =>
          a.directive && a.key.name?.name === 'slot' && /^cell/.test(a.key.argument?.name ?? '')
      )
    )
  })
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Warn when a Tag in a table cell has no severity. A tag in a list says a status, so its ' +
        'colour comes from the status map (neutral, info, success, warning, danger).'
    },
    schema: [],
    messages: {
      severity:
        'Tag in a table cell with no severity: map the value to its severity (the status map of ' +
        'the resource definition), or render the status with TableCellStatus (skill ' +
        'azion-ui-tables). A plain label is severity="neutral".'
    }
  },
  create(context) {
    const tags = importedTags({ tag: 'tag' })
    const factory = templateBodyVisitorFactory(context)
    if (!factory) return tags.scriptVisitor
    return factory(
      {
        VElement(node) {
          if (!tags.is('tag', node) || hasAttribute(node, 'severity') || !inCell(node)) return
          context.report({ node: node.startTag, messageId: 'severity' })
        }
      },
      tags.scriptVisitor
    )
  }
}
