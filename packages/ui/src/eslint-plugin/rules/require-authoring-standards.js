import { CONTENT_CHECKS, isJsComposable, MESSAGES } from '../lib/authoring-checks.js'

function fileHeaderStart(text, rel) {
  let from = text.startsWith('#!') ? text.indexOf('\n') + 1 : 0
  if (rel.endsWith('.vue')) {
    const script = /<script\b[^>]*>/.exec(text)
    if (!script) return -1
    from = script.index + script[0].length
  }
  const start = from + text.slice(from).search(/\S/)
  if (!text.startsWith('/**', start) || text.startsWith('/**/', start)) return -1
  const end = text.indexOf('*/', start + 3)
  if (end < 0 || !/^[ \t]*\r?\n[ \t]*\r?\n/.test(text.slice(end + 2))) return -1
  return /^[\s*]*@[a-z][\w-]*/im.test(text.slice(start + 3, end)) ? start : -1
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce the Azion UI construction standards (defineModel, typed props/emits/slots, composable contract) on your own components.'
    },
    schema: [],
    messages: Object.fromEntries(Object.entries(MESSAGES))
  },
  create(context) {
    const filename = context.filename ?? context.getFilename()
    const rel = typeof filename === 'string' ? filename.split('\\').join('/') : ''

    return {
      Program(node) {
        const sourceCode = context.sourceCode ?? context.getSourceCode()
        const text = sourceCode.text
        const header = fileHeaderStart(text, rel)
        for (const c of CONTENT_CHECKS) {
          if (!c.applies(rel)) continue
          if (c.locate) {
            for (const index of c.locate(text, rel)) {
              if (c.id === 'prose-comment' && index === header) continue
              context.report({ loc: sourceCode.getLocFromIndex(index), messageId: c.id })
            }
          } else if (c.violated(text, rel)) {
            context.report({ node, messageId: c.id })
          }
        }
        if (isJsComposable(rel)) {
          context.report({ node, messageId: 'composable-js' })
        }
      }
    }
  }
}
