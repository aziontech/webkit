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
const CASE_METHODS = new Set([
  'toLowerCase',
  'toUpperCase',
  'toLocaleLowerCase',
  'toLocaleUpperCase'
])
const SENTENCE_TEXT = /[A-Za-z]\s+[A-Za-z]/
const COPY_OBJECT = /(copy|labels)$/i

const memberName = (node) => {
  if (node?.type === 'Identifier') return node.name
  if (node?.type === 'MemberExpression' && !node.computed) return node.property.name
  return ''
}

const caseCallOf = (node) => {
  const { callee } = node
  if (callee?.type !== 'MemberExpression' || callee.computed) return ''
  return CASE_METHODS.has(callee.property.name) ? callee.property.name : ''
}

const inSentence = (node) => {
  const parent = node.parent
  if (parent?.type === 'TemplateLiteral' && parent.expressions.includes(node)) {
    return parent.quasis.some((quasi) => SENTENCE_TEXT.test(quasi.value.cooked ?? ''))
  }
  if (parent?.type === 'CallExpression' && parent.arguments.includes(node)) {
    return (
      parent.callee.type === 'MemberExpression' &&
      COPY_OBJECT.test(memberName(parent.callee.object))
    )
  }
  return false
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Warn when a label binding, or a sentence built in script, changes the case of its text ' +
        'with toLowerCase or toUpperCase. ' +
        'A noun is written in each form the copy needs (Network List, network list), never ' +
        'derived by code, which breaks proper nouns and acronyms.'
    },
    schema: [],
    messages: {
      sentenceCall:
        'A sentence takes {{call}}() of a noun: write the noun in the copy in the form the ' +
        'sentence needs (a `noun` field beside the label), since code turns `API` into `api` ' +
        'and `Network List` into `network list` everywhere (skill azion-ui-microcopy).',
      caseCall:
        'The {{prop}} binding calls {{call}}(): write each form of the noun by hand (the resource ' +
        "definition's noun forms), since code turns `API` into `api` and `Network List` into " +
        '`network list` everywhere (skill azion-ui-microcopy).'
    }
  },
  create(context) {
    const script = {
      CallExpression(node) {
        const call = caseCallOf(node)
        if (call && inSentence(node))
          context.report({ node, messageId: 'sentenceCall', data: { call } })
      }
    }
    const factory = templateBodyVisitorFactory(context)
    if (!factory) return script
    const source = context.sourceCode ?? context.getSourceCode()
    return factory(
      {
        VAttribute(node) {
          if (!node.directive || node.key.name?.name !== 'bind') return
          const prop = node.key.argument?.name
          if (!LABEL_PROPS.has(prop) || !node.value?.expression) return
          const match = source.getText(node.value.expression).match(CASE_CALL)
          if (match) context.report({ node, messageId: 'caseCall', data: { prop, call: match[1] } })
        }
      },
      script
    )
  }
}
