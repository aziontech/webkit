import { ancestors, importedTags } from '../lib/imported-tags.js'
import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Warn when PageTabs renders inside a PageHeader. A tabbed resource page draws its tab bar ' +
        'below the heading, as detail/detail-resource does.'
    },
    schema: [],
    messages: {
      nested:
        'PageTabs inside PageHeader: a tabbed resource page renders PageTabs as its own row under ' +
        'the heading, as the detail/detail-resource block does (skill azion-ui-navigation).'
    }
  },
  create(context) {
    const tags = importedTags({ header: 'page-header', tabs: 'page-tabs' })
    const factory = templateBodyVisitorFactory(context)
    if (!factory) return tags.scriptVisitor
    return factory(
      {
        VElement(node) {
          if (!tags.is('tabs', node)) return
          if (ancestors(node).some((parent) => tags.is('header', parent)))
            context.report({ node: node.startTag, messageId: 'nested' })
        }
      },
      tags.scriptVisitor
    )
  }
}
