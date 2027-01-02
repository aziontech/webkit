# ViewTemplateBrowser (`view/view-template-browser`)

> The gallery of templates people start a project from: a filter, tiles by category, and a drawer with the details, the README and Deploy. Use it to choose a starting point. For integrations added to an application that exists, use `view/view-marketplace`.

- Surface: app
- Source: `blocks/view/view-template-browser/view-template-browser.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-template-browser")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [DocProse](../../components/doc-prose.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [EmptyState](../../components/empty-state.md), [IntegrationCard](../../components/integration-card.md), [KeyValueList](../../components/key-value-list.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Skeleton](../../components/skeleton.md), `use-collection`
- Skills: `azion-ui-lists`, `azion-ui-create-surface`, `azion-ui-states`

## Asked as

template browser; template gallery; template catalog; start from a template; browse templates; templates by framework; template preview; template readme; deploy a template; starter templates; galeria de templates; catálogo de templates; navegar templates; começar a partir de um template; pré-visualizar template; template marketplace; search templates; templates catalog; project templates; pick a template

The catalog of templates a person starts a project from. They arrive from the creation hub or a "Start from a template" link, already knowing roughly what they want (a framework, a kind of site, a small function) and needing to find it, check what it contains and start the deploy. The page is one heading over one band: a single search and filter control, then the templates grouped by category. A tile opens a preview drawer with the facts and the README, and the drawer's Deploy hands off to the deploy template flow, which owns the run and its outcome.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use view-template-browser for the catalog of templates a project starts from; it is the one product template catalog.
- A gallery of starting points (framework starters, sample sites, small functions) people pick one of and deploy.
- People choose by recognising a framework mark and a name, then confirm by reading what the template contains.
- The catalog is tens of items, small enough to show every match grouped by category without paging.
- The deploy itself happens elsewhere (`create/create-deploy-template`), so this screen ends on a link.

## When not to use

- The first screen of creation, where templates are one option among import, upload and blank: use `create/create-hub`.
- Installing integrations or extensions into an existing resource: use `view/view-marketplace`.
- The resources a person already created, as cards: use `view/view-card`.
- Configuring and running the deploy of the chosen template: use `create/create-deploy-template`.
- Hundreds of items that need paging, sorting and saved preferences: use `view/view-card` with `CardList`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size with the title "Templates" and one sentence of purpose. Its actions slot holds only the outlined medium Documentation `Button`, opening the docs in a new tab. There is no Create action: every template is its own way in. The `header` slot replaces the whole heading, for an app that shares one heading and its tabs with the marketplace.

### B. Search and filter — `PropertyFilter` (required)

One `PropertyFilter` bound with `v-bind="propertyFilterProps"` from `useCollection`, at full width above the sections. Free text searches the name and the description; Category and Framework are properties with `options`, in catalog order. Every token lives in the URL (`url: true`), so a filtered catalog survives a reload and can be shared. There is no second search field and no filter popover.

### C. Category sections — `IntegrationCard` (required)

One `section` per category that still has matches, labelled by its `h2` in the muted small label style (Frameworks, Starters, Functions), each with a `ul` grid of one to four tiles a row by the width of the content (container queries on the `@container/templates` section, so an open rail does not overstate the room). A tile is an `IntegrationCard`: the framework mark as its `logo` (colour marks use `az-color`, and the black Next.js mark inverts in dark), the name as an `h3` holding a button that emits `select` and opens the preview, two lines of description and the framework as a secondary badge. The title's stretched target makes the whole tile one target with the hover wash and the focus ring inside the tile; the markup lives in `IntegrationCard`, not in the block. Tiles in a row share a height.

### D. No matching templates — `ListState`, `Button` (required)

When `status` is `no-match`, the sections give way to a medium `ListState` (`filtered` from `filtersActive`) with "No matching templates", one sentence, and a secondary small Clear filters `Button` bound to `clearFilters` in its `no-match-actions` slot. The same `ListState` holds the loading sections in its `loading` slot. The filter keeps its tokens, so the person can see what hid the tiles.

### E. Preview drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter` (required)

A large right `Drawer` controlled by `v-model:open`, opened by the tile. `PanelHeader` carries the mark, the template name as `DrawerTitle` and the drawer's own close button; `PanelBody` scrolls; `PanelFooter` holds the actions at the end: View repository (outlined, trailing external-link icon, new tab; only when the template has a `repositoryUrl`) and the primary Deploy. Deploy is a link to the deploy template flow with the template's id; the drawer never runs the deploy itself.

### F. Template facts — `KeyValueList` (required)

Under the description, a two-column `KeyValueList` named "Template details": Framework, Category, Repository (in `bdi`) and Updated. Keep it to facts that help choose; settings belong to the deploy form.

### G. README — `Card`, `DocProse` (optional)

A `section` labelled by its "README" heading, with the template's README, given through the `readme` slot (which receives the `template`), in a `Card` through `DocProse`, so markdown rendered to plain HTML gets the documentation type scale. Headings inside start at `h4`, under the drawer's own headings. With no `readme` slot the section is not shown. `parts/starter-readme.vue` is a README to start from, the one the preview passes. It starts at its first section: the one-line description already sits under the drawer header, so it is not repeated as the README's first paragraph.

### H. Loading catalog — `Card`, `Skeleton` (required)

While `loading` is set, the band is `aria-busy` and named Loading templates: the filter is disabled and two sections of `Card`s holding `Skeleton` shapes (mark, name, two lines, the tag) hold the layout, under a `Skeleton` in place of each category heading.

### I. Failed catalog — `Alert`, `EmptyState`, `Button` (required)

When `error` is set, the search stays, disabled, and the sections give way to a danger `Alert` with the message and Try again, and a medium `EmptyState`, "Templates are unavailable", whose secondary small Import from Git `Button` still starts a project.

## Data

The block takes its records through props and emits every action; it fetches nothing. `TemplateBrowserTemplate` and `TemplateBrowserProps` are exported from `view-template-browser.vue`, and `sample.ts` holds the catalog the preview and the variants pass. With `templates` left out the page says No templates yet.

| Prop | Type | What it does |
| --- | --- | --- |
| `templates` | `TemplateBrowserTemplate[]` | The catalog; the search, the properties and the category sections run on it in the browser. |
| `loading` | `boolean` | The catalog is loading: the filter disables and two sections of skeleton tiles hold the layout. |
| `error` | `string` | Why the catalog failed to load, shown in the danger `Alert` with Try again over the Import from Git state. |
| `importHref` | `string` | Where Import from Git leads when the catalog could not load; `/create/import` when left out. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `defaultPreview` | `string` | Id of the template whose preview drawer starts open, once the catalog has loaded. |
| `labels` | `TemplateBrowserLabels` | Copy that replaces the English defaults, key by key. |

| Slot | Props | What it does |
| --- | --- | --- |
| `header` |  | Replaces the page heading. |
| `readme` | `{ template }` | The previewed template's README; left out, the preview shows no README. |

| Event | Payload | When |
| --- | --- | --- |
| `select` | `(event, template)` | A tile was activated; its preview opens. |
| `retry` | `(event)` | Try again in the error alert. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { useTemplates } from '@/api'
  import TemplateReadme from '@/components/template-readme.vue'
  import ViewTemplateBrowser from './view-template-browser.vue'

  const { data, pending, error, refresh } = useTemplates()
  const loadError = "Could not load templates. Check your connection and try again."
</script>

<template>
  <ViewTemplateBrowser
    :templates="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @retry="refresh"
  >
    <template #readme="{ template }">
      <TemplateReadme :id="template.id" />
    </template>
  </ViewTemplateBrowser>
</template>
```

`TemplateReadme` is your component that renders the repository's README as HTML; give each template its `repositoryUrl` for View repository. Then you may delete `sample.ts` with the variants: the page imports neither.

## Do

- Run the catalog on one `useCollection` call with `filtering`, `propertyFiltering` and `url: true`, and bind `propertyFilterProps`.
- Group the matches by category in a fixed order and drop a category with no match.
- Make the tile's name the only interactive element, and stretch it over the tile.
- Show the framework on the tile as text in a badge, not only as the mark.
- Open the preview in a drawer, so the catalog and the filter stay where they were.
- End the preview on Deploy, a link into `create/create-deploy-template`, and let that flow run the deploy and raise the state-async-submit toast.
- Keep README headings below the drawer title (`h4` and down).

## Don't

- Don't deploy from the tile or the drawer without the deploy flow; the template needs a scope, a repository name and its settings.
- Don't put a Deploy button on every tile; the preview is where a person confirms the choice.
- Don't page the catalog or add preferences; a grouped list of tens of items reads better whole.
- Don't colour the tile per framework; the surface stays neutral and the brand shows only in the mark.
- Don't hide the filter while loading or after a failure; disable it, so the page keeps its shape.
- Don't show the README as raw markdown or in a code block.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/template-browser-copy.ts`; pass `labels` with any key (`{ searchPlaceholder: 'Buscar templates' }`) to replace it.
- **Title:** "Templates". Description: one sentence with a period, e.g. "Start a project from a template and deploy it in a few steps."
- **Filter:** placeholder and `aria-label` "Search templates".
- **Sections:** the category in title case, plural: "Frameworks", "Starters", "Functions".
- **Tile:** the template name as its owner writes it, e.g. "Next.js Starter"; a description of one sentence, under two lines.
- **Drawer actions:** "View repository", "Deploy".
- **No match:** "No matching templates", then "No template matches this search. Remove a filter to widen the results.", and "Clear filters".
- **Failure:** "Could not load templates. Check your connection and try again." with "Try again"; the empty state "Templates are unavailable" with "Import from Git".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main` landmark; the `PageHeader` title is the only `h1`, each category is an `h2`, each tile name an `h3`.
- Each category is a `section` labelled by its heading and holds a `ul`, so the count of templates is announced.
- The tile's target is a real `button` named by the template name; the description and the framework follow it in reading order.
- The focus ring is drawn inside the tile on the stretched target, so it is never clipped by the grid.
- The drawer traps focus, is named by `DrawerTitle`, closes on Escape and returns focus to the tile that opened it.
- The `PropertyFilter` is named by its `aria-label` and announces the match count after each change.
- `/` focuses the search from anywhere on the page, except while typing in a field.
- The loading band is `aria-busy`; the failure `Alert` is announced and its Try again is a button.

## States

- Default: `templates` given; the catalog is loaded; the filter, the three category sections of tiles and the preview drawer are wired, and filtering to nothing shows No matching templates with Clear filters.
- Preview: `defaultPreview="next-starter"`; the drawer is open on Next.js Starter with its details, the README, View repository and Deploy.
- NoMatch: `defaultText="kubernetes"`; the search "kubernetes" matches nothing; the token stays and the empty state offers Clear filters.
- Empty: `templates` is `[]`; the page says No templates yet, with no category section.
- Loading: `loading`; the filter is disabled and two sections of `Skeleton` tiles (mark, name, two lines, tag) hold the layout in a band that is `aria-busy` and named Loading templates.
- Error: `error`; the catalog could not load; a danger `Alert` shows the message, e.g. Could not load templates with Try again, and a medium empty state offers Import from Git so a project can still start; the search stays, disabled. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.

## Related

- `create/create-deploy-template`: where Deploy leads; it owns the form, the run and the state-async-submit toast.
- `state/state-async-submit`: the toast and inline outcome every deploy follows.
- `view/view-marketplace`: installable integrations into an existing resource; it lists no templates.
- `create/create-hub`: the creation hub that links here for "Start from a template".
- `IntegrationCard` and `useCollection`: see `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the files below)
- `Preview` — Use to link straight to one template: pass its id in `defaultPreview` and the drawer opens on it.
- `NoMatch` — Use to check a filter that hides every template: Clear filters brings them back.
- `Loading` — Use while the catalog loads: pass `loading`.
- `Empty` — Use when no template is published: pass `[]`.
- `Error` — Use when the catalog could not load: pass the message in `error`, and answer `retry`. Import from Git still works.

Each variant is the same screen in another state: `get_block("view/view-template-browser", { variant })`, or the file under `blocks/view/view-template-browser/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-template-browser`, or read every file on [view-template-browser/code.md](view-template-browser/code.md).

- `blocks/view/view-template-browser/view-template-browser.vue` (`Default`)
- `blocks/view/view-template-browser/sample.ts`
- `blocks/view/view-template-browser/lib/template-catalog.ts`
- `blocks/view/view-template-browser/lib/template-browser-copy.ts`
- `blocks/view/view-template-browser/parts/template-loading-section.vue`
- `blocks/view/view-template-browser/parts/template-preview-drawer.vue`
- `blocks/view/view-template-browser/parts/template-section.vue`
- `blocks/view/view-template-browser/parts/starter-readme.vue`
