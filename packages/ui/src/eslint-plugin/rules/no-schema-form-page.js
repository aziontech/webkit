import { importedTags } from '../lib/imported-tags.js'
import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

const PAGE_PATH = /[\\/](pages|views)[\\/]/

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Warn when SchemaForm renders a page form: in a file under pages/ or views/, or in a file ' +
        'that also renders a SaveBar. SchemaForm is for schemas known only at run time; a ' +
        "resource's create page or settings tab starts from its block, each field written by hand."
    },
    schema: [],
    messages: {
      page:
        'SchemaForm {{where}}: a page form is not generated from a schema. Start from the block ' +
        '(create/create-page, edit/edit-resource, create/create-drawer) and write each Field with ' +
        'the control its value takes (skill azion-ui-form, "From an API schema to controls"). ' +
        'Keep SchemaForm for a schema the app only learns at run time.'
    }
  },
  create(context) {
    const tags = importedTags({ form: 'schema-form', bar: 'save-bar' })
    const factory = templateBodyVisitorFactory(context)
    if (!factory) return tags.scriptVisitor
    const inPages = PAGE_PATH.test(context.filename ?? context.getFilename?.() ?? '')
    const forms = []
    let saveBar = false
    return factory(
      {
        VElement(node) {
          if (tags.is('form', node)) forms.push(node)
          if (tags.is('bar', node)) saveBar = true
        },
        'VElement[parent.type="VDocumentFragment"]:exit'() {
          if (!inPages && !saveBar) return
          const where = inPages ? 'in a routed page file' : 'beside a SaveBar'
          for (const node of forms)
            context.report({ node: node.startTag, messageId: 'page', data: { where } })
          forms.length = 0
        }
      },
      tags.scriptVisitor
    )
  }
}
