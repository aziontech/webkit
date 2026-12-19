const COPY_NAMES = new Set([
  'label',
  'title',
  'description',
  'placeholder',
  'alt',
  'tooltip',
  'hint',
  'help',
  'eyebrow',
  'text',
  'heading',
  'header',
  'legend',
  'caption',
  'summary',
  'message',
  'subtitle',
  'noMatch',
  'confirmText'
])

const COPY_SUFFIXES = [
  'Label',
  'Title',
  'Description',
  'Placeholder',
  'Tooltip',
  'Hint',
  'Text',
  'Message',
  'Caption',
  'Heading',
  'Summary',
  'Eyebrow'
]

const LITERAL_TAGS = new Set(['code', 'pre', 'kbd', 'samp', 'svg', 'style', 'script'])

const LETTER = /\p{L}/u

const camelOf = (name) => String(name).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())

export const isCopyName = (name) => {
  const camel = camelOf(name)
  if (camel.startsWith('data') && /^data[A-Z]/.test(camel)) return false
  return COPY_NAMES.has(camel) || COPY_SUFFIXES.some((suffix) => camel.endsWith(suffix))
}

const tagOf = (element) =>
  String(element?.rawName ?? '')
    .replace(/[-.]/g, '')
    .toLowerCase()

function insideLiteralTag(node) {
  for (let current = node.parent; current; current = current.parent) {
    if (current.type === 'VElement' && LITERAL_TAGS.has(tagOf(current))) return true
  }
  return false
}

function wordsOf(expression) {
  if (!expression) return null
  if (expression.type === 'Literal')
    return typeof expression.value === 'string' && LETTER.test(expression.value) ? expression : null
  if (expression.type === 'TemplateLiteral')
    return expression.quasis.some((quasi) => LETTER.test(quasi.value.cooked ?? ''))
      ? expression
      : null
  if (expression.type === 'ConditionalExpression')
    return wordsOf(expression.consequent) ?? wordsOf(expression.alternate)
  if (expression.type === 'LogicalExpression')
    return wordsOf(expression.right) ?? wordsOf(expression.left)
  if (expression.type === 'BinaryExpression' && expression.operator === '+')
    return wordsOf(expression.left) ?? wordsOf(expression.right)
  return null
}

const attributeName = (attribute) => {
  if (!attribute.directive) return attribute.key.rawName ?? attribute.key.name
  if (attribute.key.name?.name !== 'bind') return null
  const argument = attribute.key.argument
  return argument?.type === 'VIdentifier' ? (argument.rawName ?? argument.name) : null
}

function templateVisitor(context) {
  const report = (node, what) => context.report({ node, messageId: 'literalCopy', data: { what } })
  return {
    VText(node) {
      if (!LETTER.test(node.value) || insideLiteralTag(node)) return
      report(node, `text "${node.value.trim().slice(0, 40)}"`)
    },
    'VElement > VExpressionContainer'(node) {
      if (insideLiteralTag(node)) return
      const found = wordsOf(node.expression)
      if (found) report(found, 'an interpolated string')
    },
    VAttribute(node) {
      const name = attributeName(node)
      if (!name || !isCopyName(name)) return
      if (!node.directive) {
        if (node.value && LETTER.test(node.value.value)) report(node, `the ${name} attribute`)
        return
      }
      const found = wordsOf(node.value?.expression)
      if (found) report(found, `the ${name} binding`)
    }
  }
}

function keyOf(property) {
  if (property.computed) return null
  return property.key.type === 'Identifier' ? property.key.name : property.key.value
}

function scriptVisitor(context) {
  return {
    Property(node) {
      const key = keyOf(node)
      if (typeof key !== 'string' || !isCopyName(key)) return
      const found = wordsOf(node.value)
      if (found)
        context.report({ node: found, messageId: 'literalCopy', data: { what: `the ${key} key` } })
    }
  }
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Block copy lives in its typed catalog and reaches the screen through `labels`, never as a literal.'
    },
    schema: [],
    messages: {
      literalCopy:
        'Literal user-facing copy in {{what}}. Move it to the block catalog (`lib/<what>-copy.ts` or `<stem>-copy.ts`) and read it from `copy`, so `labels` can replace it (contributing/rules/blocks.md, F12-LB-1).'
    }
  },
  create(context) {
    const services = context.sourceCode?.parserServices ?? context.parserServices
    const script = scriptVisitor(context)
    if (typeof services?.defineTemplateBodyVisitor !== 'function') return script
    return services.defineTemplateBodyVisitor(templateVisitor(context), script)
  }
}
