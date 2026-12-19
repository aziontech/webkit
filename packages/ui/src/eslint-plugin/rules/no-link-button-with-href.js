import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

const BUTTON = new Set(['Button', 'button'])

const isLinkVariant = (attr) =>
  !attr.directive && attr.key?.name === 'variant' && attr.value?.value === 'link'

const isHref = (attr) => {
  if (!attr.directive) return attr.key?.name === 'href'
  return (
    attr.key?.name?.name === 'bind' &&
    attr.key?.argument?.type === 'VIdentifier' &&
    attr.key.argument.name === 'href'
  )
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'A `Button variant="link"` performs an action; going to an address is a `Link`. A link ' +
        'Button with `href` is announced as a button that navigates, and loses the link affordances ' +
        '(open in a new tab, copy link address).'
    },
    schema: [],
    messages: {
      withHref:
        'Button variant="link" with an href. Navigation is a Link: replace the Button with ' +
        '`<Link :href>` (add `inline` inside a sentence).'
    }
  },
  create(context) {
    const factory = templateBodyVisitorFactory(context)
    if (!factory) return {}

    return factory({
      VElement(node) {
        if (!BUTTON.has(node.rawName ?? '')) return
        const attributes = node.startTag?.attributes ?? []
        if (!attributes.some(isLinkVariant)) return
        const href = attributes.find(isHref)
        if (href) context.report({ node: href, messageId: 'withHref' })
      }
    })
  }
}
