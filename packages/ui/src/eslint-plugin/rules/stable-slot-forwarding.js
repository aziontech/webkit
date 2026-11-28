import { basename } from 'node:path'

import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

const SLOTS_READ = /(^|[^\w$.])\$?slots\b/

const directive = (element, name) =>
  (element.startTag?.attributes || []).find(
    (attr) => attr.directive && attr.key?.name?.name === name
  )

const pascal = (name) =>
  name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')

function dynamicOtherwise(host, own, source) {
  return (host.children || []).some((child) => {
    if (child === own || child.type !== 'VElement' || child.rawName !== 'template') return false
    if (!directive(child, 'slot')) return false
    if (directive(child, 'for')) return true
    const condition = directive(child, 'if') ?? directive(child, 'else-if')
    const expression = condition?.value?.expression
    return Boolean(expression) && !SLOTS_READ.test(source.getText(expression))
  })
}

function inList(element) {
  for (let node = element; node && node.type === 'VElement'; node = node.parent) {
    if (directive(node, 'for')) return true
  }
  return false
}

function selfReference(element, filename) {
  const own = basename(filename || '').replace(/\.vue$/, '')
  if (!own) return false
  const tag = String(element.rawName || '')
  return tag === own || tag === pascal(own)
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow forwarding a slot behind a slots check on a component rendered in a list or recursively.'
    },
    schema: [],
    messages: {
      unstable:
        'Slot "{{slot}}" is forwarded behind a check on the slots, so every {{where}} gets dynamic slots and re-renders on any parent update. Pass the slot always and tell the child with a prop, or render it through a functional outlet.'
    }
  },
  create(context) {
    const visitor = templateBodyVisitorFactory(context)
    if (!visitor) return {}
    const filename = context.filename ?? context.getFilename?.()
    const source = context.sourceCode ?? context.getSourceCode()
    return visitor({
      VElement(node) {
        if (node.rawName !== 'template') return
        const slot = directive(node, 'slot')
        if (!slot) return
        const condition = directive(node, 'if') ?? directive(node, 'else-if')
        if (!condition?.value?.expression) return
        if (!SLOTS_READ.test(source.getText(condition.value.expression))) return
        const host = node.parent
        if (!host || host.type !== 'VElement') return
        if (dynamicOtherwise(host, node, source)) return
        const listed = inList(host)
        if (!listed && !selfReference(host, filename)) return
        const arg = slot.key?.argument
        context.report({
          node: condition,
          messageId: 'unstable',
          data: {
            slot: arg?.type === 'VIdentifier' ? arg.name : arg ? source.getText(arg) : 'default',
            where: listed ? 'row of the list' : 'level of the tree'
          }
        })
      }
    })
  }
}
