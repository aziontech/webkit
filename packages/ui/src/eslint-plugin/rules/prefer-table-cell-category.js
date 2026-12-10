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

const tableCellSlot = (node) => {
  for (let parent = node.parent; parent && parent.type === 'VElement'; parent = parent.parent) {
    const slot = cellSlotName(parent)
    if (slot)
      return parent.parent?.type === 'VElement' && TABLE_NAMES.has(lower(parent.parent))
        ? slot
        : null
  }
  return null
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Report a Tag whose severity is left out or is a constant inside a #cell-* slot of DataTable. A chip that never changes colour is a ' +
        'category (an environment, a region, a plan), not a status: TableCellCategory draws it neutral, truncates it and shows a dash when the ' +
        'value is empty. A Tag whose severity is bound to an expression is a status and is left alone (use TableCellStatus for it).'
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
