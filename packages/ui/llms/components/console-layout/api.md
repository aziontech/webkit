# Console Layout API

> The API of each part of [Console Layout](../console-layout.md).

The root ships a compound API via `index.ts` (`Object.assign` attaches the part; vue-tsc emits `index.d.ts`), and `index.ts` re-exports the root's types (`ConsoleLayoutNavGroup`, `ConsoleLayoutNavItem`, `BreadcrumbItemData`, `ConsoleLayoutAccount`). Root binding is PascalCase `ConsoleLayout`.

`./console-layout` also exports `useConsoleLayout` and the `ConsoleLayoutContext` type, the same composable as `./use-console-layout` (it keeps its own name).

## ConsoleLayout.Breadcrumb

Import: `import ConsoleLayoutBreadcrumb from '@aziontech/ui/console-layout-breadcrumb'`

a page's own trail. Renders nothing in place; registers with the layout on mount and `KeepAlive` activation, unregisters on unmount and deactivation; the latest wins and replaces the layout's `breadcrumbs` prop and slot. Does nothing outside a `ConsoleLayout`. Crumbs are followed with the app's router.
- Props: `items: BreadcrumbItemData[]` default `[]`: the page's crumbs, each `{ label, href? }`; without a control crumb the last one is the current page. In development builds, a trail of exactly one crumb and no control calls `console.warn` once per part instance with the crumb's label: a first-level page passes no trail, and a deeper page lists its parents first (skill `azion-ui-navigation`). Production builds drop the check (`import.meta.env.DEV`).
- Events: _none_ (crumb clicks are followed by the layout).
- Slots: `default`: one or more controls that end the trail (a `Select` with `variant="ghost"`, `size="small"` and an `aria-label`); each top-level element is its own crumb (environment then version: two `Select`s); they keep the page's reactivity.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `BreadcrumbItemData[]` | `[]` | The page's crumbs; without a control crumb the last one is the current page. |

## ConsoleLayout.ToolsTrigger

Import: `import ConsoleLayoutToolsTrigger from '@aziontech/ui/console-layout-tools-trigger'`

the page's `Info` link: a `Button` with `variant="link"` (text only, `.text-body-sm`, the link colour) that opens and closes the layout's tools region. It reads the layout context with `useConsoleLayout({ optional: true })`: inside a `ConsoleLayout` it sets `aria-expanded` (`"true"` / `"false"`), `aria-controls` (the tools region body's id, only while open, when the region is in the page) and `data-state="open|closed"` from `v-model:tools-open`; a click first emits `click` and then toggles the region unless the handler called `event.preventDefault()`. Outside a layout (a block preview, a test) it still renders and emits `click`, and sets no `aria-expanded`, `aria-controls` or `data-state`. `data-testid` fallback `console-layout-tools-trigger`. Placed first in `PageHeader`'s `meta` slot.
- Props: `label: string` default `''`: the visible label; empty uses the locale catalog (`consoleLayout.info`, `Info`). `ariaLabel: string` default `''`: a fuller accessible name that starts with the visible label (`Info about workloads`, WCAG 2.5.3); empty leaves the visible label as the name.
- Events: `click`: `(event: MouseEvent)`, fired before the region toggles, so the page can set the `HelpPanel` topic first; `event.preventDefault()` keeps the region as it is.
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Visible label. Empty uses the locale catalog (`Info`). |
| `ariaLabel` | `string` | `''` | A fuller accessible name that starts with the visible label, such as Info about workloads. Empty leaves the visible label as the name. |
