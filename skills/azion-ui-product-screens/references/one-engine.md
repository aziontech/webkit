# One engine, many resources

How a console with many similar resources stays on the blocks, and what a screen shows when the API does
not supply a field. Part of [Building a console screen](../SKILL.md); the block and variant of each
screen are in [Console screens to blocks](console-screens.md).

## How the engine conforms

A console with dozens of similar resources will not copy one SFC per resource per screen. It builds
a shared engine, and the rule "start every screen from a block" still holds. The engine conforms
this way:

- **The engine owns data, the blocks own the screens.** The service, the cache, the typed records,
  the registry of resources and the routes may be generic. A page, a form and a table are not
  generated from the API contract.
- **The engine's pages are the blocks.** The generic list page is `view/view-table`, the generic
  create page is `create/create-page`, the generic detail page is `detail/detail-resource` with
  `edit/edit-resource`: each copied once with `add`, recorded in `azion-ui.blocks.json`, and
  parameterized by a typed resource definition. Its components, their order, the props and the
  classes stay as copied, and every lettered section and every variant of the block is still there:
  loading, first use, no match, error, the delete confirmation.
- **The resource definition carries what the block's guidelines ask per resource**, written by a
  person for each resource, never derived from key names. Type it with `ResourceDefinition` and
  check it with `defineResource` (`@aziontech/ui/utils/resource-definition`), which refuses a
  definition with a missing noun form, a first column that is not the name link or a delete
  dialog with no consequence; `view/view-table` takes its `fetch` (the Server state) and its
  controls row and row menu are typed parts:
  - the noun in each form the copy needs (`Network List`, `network list`, `Network Lists`); no
    code changes its case;
  - the columns, each with its cell recipe from [Tables](../../azion-ui-tables/SKILL.md) (name link,
    `TableCellId`, `TableCellStatus`, `TableCellTime`, `TableCellLink` for a reference or a domain,
    `TableCellTags`), which columns are hidden by default, and which stay on a narrow table;
  - one typed map from each API code to its label and, for a status, its severity;
  - the filter properties the server can filter ([List pages](../../azion-ui-lists/SKILL.md), server
    mode);
  - the row actions, the empty sentence, the first-use methods and the sentence of consequence in
    the delete dialog;
  - the form: its sections and, per field, the control from [Forms](../../azion-ui-form/SKILL.md)
    ("From an API schema to controls"), the label and the help text.
- **A resource with a block of its own leaves the engine.** These screens are never generic; each
  has a row in [the map](console-screens.md#the-map): rule lists and the rule builder, function code and arguments, variables and
  network lists, versions and the version page, deploy and releases, the file browser, the query
  editor, purge, Data Stream, certificate import, WAF tuning, DNS zones and Home.
- **Depth before breadth.** A request for many resources at once ("all of the API") is a question
  of order before it is a plan: prove the generic four on one or two resources against their
  guidelines, then ask which resources come next. Coverage is never traded for the blocks silently.

## When the API does not supply what a block draws

A block was designed for the product, and an API version may lack a field it shows (a usage figure,
a count, the name behind a reference). Then:

- Render the reduced state the block's guidelines give for missing data: the region's empty or
  error state, a dash in a cell, `Unknown <noun> (ID n)` for a reference
  ([Showing API data](../../azion-ui-api-data/SKILL.md)).
- Tell the person which region is reduced and which endpoint would fill it.
- Offer in the filter only what the server applies (List pages, server mode).

Sample values are never invented to fill the region, and the region is never dropped without a
word.
