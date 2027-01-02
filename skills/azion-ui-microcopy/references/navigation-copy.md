# Navigation names and narrow copy

Part of [Interface text](../SKILL.md), which holds the rules every string follows.

## Navigation, tabs and accordions

- **One name per destination**, identical in the nav item, page title, breadcrumb, and document
  title. A rename changes all of them in the same commit.
- **Nav items are nouns**, plural for collections. Actions never appear as nav items.
- **Two or three words maximum**, and never an abbreviation that appears nowhere else in the product.
- **A section heading names the domain, not the widget:** `Deployment settings`, never
  `Settings section` or `Configuration area`.
- **A collapsed accordion's title has to be enough to decide whether to open it.** When settings are
  collapsed by default with a common option pre-selected, the closed row states the choice in effect,
  so a reader who never opens it still knows what will happen. A title that hides the current value
  makes collapsing a trap instead of a simplification.
- **Tabs are nouns and never verbs**, and a tab label matches the heading of the panel it reveals.

## Copy that survives every width

Copy is responsive, or the layout is not. Write for the narrowest width the surface supports, then
let it breathe wider. Never write long and rely on truncation.

- **Labels at three words or fewer** so a two column form collapsing to one column does not wrap
  every field name.
- **Table headers at one or two words.** At narrow widths a table shows fewer columns, so the primary
  column's header must make sense with no neighbours.
- **Truncation is for data, never for interface copy.** When a value must truncate, keep the
  identifying part at the start and expose the full value through a tooltip or a copy action.
- **A button keeps its words at every width.** When a surface shows an icon only variant, the
  `ariaLabel` carries exactly the same words as the visible label it replaces.
- **An overlay's title is the same string in every presentation** it takes across breakpoints
  (dialog, drawer, bottom sheet), because it is the same task.
- **No copy that depends on position, order, or input device.** No `on the right`, no `below`, no
  `click` when the surface is also touch operated. Name the thing, and use `select` for the action.
