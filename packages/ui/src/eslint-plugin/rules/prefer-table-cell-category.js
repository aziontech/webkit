import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

const TAG_NAMES = new Set(['tag'])
const TABLE_NAMES = new Set(['datatable', 'data-table'])

const lower = (element) => (element.rawName || element.name || '').toLowerCase()

const isConstant = (expression) =>
  expression?.type === 'Literal' ||
  (expression?.type === 'TemplateLiteral' && expression.expressions.length === 0)

const severityOf = (element) =>
  element.startTag.attributes.find((attribute) =>
    attribute.directive
      ? attribute.key.name.name === 'bind' && attribute.key.argument?.name === 'severity'
      : attribute.key.name === 'severity'
  )

const constantSeverity = (element) => {
  const attribute = severityOf(element)
  if (!attribute) return true
  if (!attribute.directive) return true
  return isConstant(attribute.value?.expression)
}

const cellSlotName = (element) => {
  if (element.name !== 'template') return null
  const slot = element.startTag.attributes.find(
    (attribute) => attribute.directive && attribute.key.name.name === 'slot'
  )
  const name = slot?.key.argument?.name
  return typeof name === 'string' && name.startsWith('cell-') ? name : null
}

const meaningful = (element) =>
  element.children.filter(
    (child) =>
      child.type === 'VElement' ||
      child.type === 'VExpressionContainer' ||
      (child.type === 'VText' && child.value.trim() !== '')
  )

const tableCellSlot = (node) => {
  for (let parent = node.parent; parent && parent.type === 'VElement'; parent = parent.parent) {
    if (meaningful(parent).length !== 1) return null
    const slot = cellSlotName(parent)
    if (!slot) continue
    const table = parent.parent
    return table?.type === 'VElement' && TABLE_NAMES.has(lower(table)) ? slot : null
  }
  return null
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Report a Tag whose severity is left out or is a constant when it is the whole content of a #cell-* slot of DataTable. A chip that never changes colour is a ' +
        'category (an environment, a region, a plan), not a status: TableCellCategory draws it neutral, truncates it and shows a dash when the ' +
        'value is empty. A Tag whose severity is bound to an expression is a status (use TableCellStatus for it), and a marker beside other ' +
        'content (a Default or Current tag after the name) is not the cell, so both are left alone.'
    },
    schema: [],
    messages: {
      preferCategory:
        'Tag in the {{slot}} slot of DataTable with {{severity}}: a chip that never changes colour is a category. ' +
        "Use TableCellCategory from '@aziontech/ui/table-cell-category' (label, optional icon; a dash when empty). " +
        'Keep a bound severity, through TableCellStatus, for a real status. Skill azion-ui-tables, Category cells.'
    }
  },
  create(context) {
    const factory = templateBodyVisitorFactory(context)
    if (!factory) return {}

    return factory({
      VElement(node) {
        if (!TAG_NAMES.has(lower(node)) || !constantSeverity(node)) return
        const slot = tableCellSlot(node)
        if (!slot) return
        context.report({
          node: node.startTag,
          messageId: 'preferCategory',
          data: {
            slot: `#${slot}`,
            severity: severityOf(node) ? 'a constant severity' : 'no severity'
          }
        })
      }
    })
  }
}
