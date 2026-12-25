import { quietFrame, rawBoxHeights } from '../lib/box-classes.js'
import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Keep every control, row and bar on the height scale of the theme and every box in the one border colour, so two of them side by side always match.'
    },
    schema: [],
    messages: {
      height:
        '"{{utility}}" writes a height by hand. Take the step of the kind of element: ' +
        '--height-control-* (button, field, select), --height-row-* (menu, list and navigation row), ' +
        '--height-cell-* (table row), bar-sm | bar-md | bar-lg | bar-xl (header, toolbar, footer) or ' +
        '--height-touch. The step changes on touch by itself, so drop the pointer-coarse: height too.',
      border:
        '"{{utility}}" frames a box in a second border colour. Every box takes --border-default; ' +
        '--border-muted only rules a divider (border-b, border-t) and --border-mark an empty ' +
        'checkbox, radio or switch.'
    }
  },
  create(context) {
    function scan(node, text) {
      if (typeof text !== 'string' || !text) return
      for (const utility of rawBoxHeights(text))
        context.report({ node, messageId: 'height', data: { utility } })
      const utility = quietFrame(text)
      if (utility) context.report({ node, messageId: 'border', data: { utility } })
    }

    const scriptVisitor = {
      Literal(node) {
        scan(node, node.value)
      },
      TemplateElement(node) {
        scan(node, node.value?.raw)
      }
    }

    const defineTemplateBodyVisitor = templateBodyVisitorFactory(context)
    if (!defineTemplateBodyVisitor) return scriptVisitor

    return defineTemplateBodyVisitor(
      {
        ...scriptVisitor,
        VLiteral(node) {
          if (node.parent?.key?.name === 'class') scan(node, node.value)
        }
      },
      scriptVisitor
    )
  }
}
