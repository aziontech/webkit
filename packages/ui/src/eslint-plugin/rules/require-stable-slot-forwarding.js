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
        'Slot "{{slot}}" is forwarded behind a check on the slots, so every {{where}} gets dynamic slots ' +
        'and re-renders on any parent update. Pass the slot always and tell the child with a prop, ' +
        'or render it through a functional outlet.'
    }
  },
  create(context) {
    const source = context.sourceCode ?? context.getSourceCode()
    const filename = context.filename ?? context.getFilename?.()
    const slotsCheck = (node) => {
      if (node.rawName !== 'template' || !directive(node, 'slot')) return null
      const condition = directive(node, 'if') ?? directive(node, 'else-if')
      const expression = condition?.value?.expression
      return expression && SLOTS_READ.test(source.getText(expression)) ? condition : null
    }
    const unstableHost = (node) => {
      const condition = slotsCheck(node)
      if (!condition) return null
      const host = node.parent
      if (!host || host.type !== 'VElement' || dynamicOtherwise(host, node, source)) return null
      const listed = inList(host)
      if (!listed && !selfReference(host, filename)) return null
      return { condition, listed }
    }
    const slotName = (node) => {
      const arg = directive(node, 'slot').key?.argument
      return arg?.type === 'VIdentifier' ? arg.name : arg ? source.getText(arg) : 'default'
    }
    const visitor = templateBodyVisitorFactory(context)
    if (!visitor) return {}
    return visitor({
      VElement(node) {
        const hit = unstableHost(node)
        if (!hit) return
        context.report({
          node: hit.condition,
          messageId: 'unstable',
          data: {
            slot: slotName(node),
            where: hit.listed ? 'row of the list' : 'level of the tree'
          }
        })
      }
    })
  }
}
