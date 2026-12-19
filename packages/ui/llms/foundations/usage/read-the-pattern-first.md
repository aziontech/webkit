# Using Azion UI in an app: Read the pattern first

> Part of [Using Azion UI in an app](../usage.md).

A **pattern** is the written guidance for one kind of screen or problem: how a form, a table, a state or an error is built here. A **block** is the copyable screen that already follows it. Before composing a screen, read the pattern for the job, then start from its block. Each pattern is the `SKILL.md` named below (in `node_modules/@aziontech/ui/skills/`), and the same file is the page on the docs site:

| Job | Pattern | Docs page |
| --- | --- | --- |
| A whole product screen, end to end (the routing table) | `azion-ui-product-screens` | `/patterns/product-screens` |
| An Azion web page (rule `azion-ui-site-pages`, SD-01 to SD-25) | `azion-ui-site-pages` | `/patterns/site-pages` |
| A form, and the control each value takes (dates in `DatePicker`, periods in `DateRangePicker`, references in a searchable picker, never an ID or ISO date typed as text) | `azion-ui-form` | `/patterns/form` |
| Where a create lives: page, drawer or dialog | `azion-ui-create-surface` | `/patterns/create-surface` |
| A data table: columns, toolbar, scroll, cell recipes | `azion-ui-tables` | `/patterns/tables` |
| The list page around a table: filters, collection, selection | `azion-ui-lists` | `/patterns/lists` |
| A chart, a stat or a figure | `azion-ui-data-viz` | `/patterns/data-viz` |
| A whole architecture, an attack path or a topology | `azion-ui-architecture-maps` | `/patterns/architecture-maps` |
| API data: references by name, remote pickers, fresh lookups, typed records | `azion-ui-api-data` | `/patterns/api-data` |
| Loading, empty, error and success; async behaviour | `azion-ui-states` | `/patterns/ui-states` |
| Where a failure goes: field, section, toast, signed-out screen | `azion-ui-errors` | `/patterns/errors` |
| Explaining a field, section or page in place | `azion-ui-in-product-help` | `/patterns/in-product-help` |
| Shells, levels, breadcrumb, and drawers: never the way into a resource; `large`, then at most one `medium` | `azion-ui-navigation` | `/patterns/navigation` |
| Page width, inset and rhythm | `azion-ui-layout` | `/patterns/layout` |
| Every interface string | `azion-ui-microcopy` | `/patterns/microcopy` |
| AI chat, streamed answers and actions the reader approves | `azion-ui-ai-surfaces` | `/patterns/ai-surfaces` |
| A model that answers with Azion UI components (generative UI) | `azion-ui-generative-ui` | `/patterns/generative-ui` |
| Which block and variant draws each Azion console screen; many resources on one engine | `azion-ui-product-screens` (`references/console-screens.md`) | `/patterns/product-screens/console-screens` |
| Calling the Azion API: CORS, the dev and edge proxy, the token | `azion-ui-azion-api` | `/patterns/azion-api` |
| A Metrics or Events GraphQL explorer | `azion-ui-query-explorer` | `/patterns/query-explorer` |

The working steps are skills you run, not pages to read. Structure and states first, polish last:

- **Right component per moment:** `/azion-ui-ux-heuristics`
- **Foundation:** `/azion-ui-quick-cleanup` (tokens, typography, spacing rhythm) · `/azion-ui-theming-dark-mode`
- **Polish:** `/azion-ui-motion-polish` > `/azion-ui-final-polish`
- **Verify:** `/azion-ui-verify` (real browser, both themes, several widths, axe), and use the page you built the way a person does: `npx @aziontech/ui page <url> 'type textbox "Name" "x"' 'click button "Save"' 'expect text "was created"'` (or the MCP tool `check_page`) fills the form by role and accessible name and prints the accessibility tree
- **Adopting Azion UI in an existing app:** `/azion-ui-adoption`
