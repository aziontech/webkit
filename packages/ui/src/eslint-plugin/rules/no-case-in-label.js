import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

const LABEL_PROPS = new Set([
  'label',
  'title',
  'description',
  'placeholder',
  'aria-label',
  'ariaLabel',
  'empty-title',
  'emptyTitle',
  'action-label',
  'actionLabel',
  'content'
])

const CASE_CALL = /\.(toLowerCase|toUpperCase|toLocaleLowerCase|toLocaleUpperCase)\s*\(/

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Warn when a label binding changes the case of its text with toLowerCase or toUpperCase. ' +
        'A noun is written in each form the copy needs (Network List, network list), never ' +
        'derived by code, which breaks proper nouns and acronyms.'
    },
    schema: [],
    messages: {
      caseCall:
        'The {{prop}} binding calls {{call}}(): write each form of the noun by hand (the resource ' +
        "definition's noun forms), since code turns `API` into `api` and `Network List` into " +
        '`network list` everywhere (skill azion-ui-microcopy).'
    }
  },
  create(context) {
    const factory = templateBodyVisitorFactory(context)
    if (!factory) return {}
    const source = context.sourceCode ?? context.getSourceCode()
    return factory({
      VAttribute(node) {
        if (!node.directive || node.key.name?.name !== 'bind') return
        const prop = node.key.argument?.name
        if (!LABEL_PROPS.has(prop) || !node.value?.expression) return
        const match = source.getText(node.value.expression).match(CASE_CALL)
        if (match) context.report({ node, messageId: 'caseCall', data: { prop, call: match[1] } })
      }
    })
  }
}
