# ViewTemplateBrowser (`view/view-template-browser`)

> The template catalog people start a project from: a medium page heading with the outlined Documentation action, one `PropertyFilter` that searches the name and the description and filters by Category and Framework, then one section per category (Frameworks, Starters, Functions) with a grid of template tiles. Each tile is an `IntegrationCard` with the framework mark, the name as a button that opens the preview, two lines of description and the framework as a badge; the whole tile is the target, and the grid follows the content width through container queries. The preview is a large right `Drawer`: the mark and the name in the header, the description, a `KeyValueList` of framework, category, repository and last update, and the template's README in a `Card` through `DocProse`; its footer holds View repository and the primary Deploy, which leads to the deploy template flow (`create/create-deploy-template`), where the deploy runs and reports by toast. The filter lives in the URL through `useCollection`. A search that matches nothing shows No matching templates with Clear filters; while the catalog loads the tiles are skeletons; a catalog that fails to load shows a danger `Alert` with Retry and an Import from Git way out. Built from `PageHeader`, `Button`, `PropertyFilter`, `Card`, `IntegrationCard`, `EmptyState`, `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `KeyValueList` and `DocProse`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-template-browser/view-template-browser.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-template-browser")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DocProse](../../components/doc-prose.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [EmptyState](../../components/empty-state.md), [IntegrationCard](../../components/integration-card.md), [KeyValueList](../../components/key-value-list.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Skeleton](../../components/skeleton.md), `use-collection`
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

`PageHeader` at its medium size with the title "Templates" and one sentence of purpose. Its actions slot holds only the outlined medium Documentation `Button`, opening the docs in a new tab. There is no Create action: every template is its own way in.

### B. Search and filter — `PropertyFilter` (required)

One `PropertyFilter` bound with `v-bind="propertyFilterProps"` from `useCollection`, at full width above the sections. Free text searches the name and the description; Category and Framework are properties with `options`, in catalog order. Every token lives in the URL (`url: true`), so a filtered catalog survives a reload and can be shared. There is no second search field and no filter popover.

### C. Category sections — `IntegrationCard` (required)

One `section` per category that still has matches, labelled by its `h2` in the muted small label style (Frameworks, Starters, Functions), each with a `ul` grid of one to four tiles a row by the width of the content (container queries on the `@container/templates` section, so an open rail does not overstate the room). A tile is an `IntegrationCard`: the framework mark as its `logo` (colour marks use `az-color`, and the black Next.js mark inverts in dark), the name as an `h3` holding a button that emits `select` and opens the preview, two lines of description and the framework as a secondary badge. The title's stretched target makes the whole tile one target with the hover wash and the focus ring inside the tile; the markup lives in `IntegrationCard`, not in the block. Tiles in a row share a height.

### D. No matching templates — `EmptyState`, `Button` (required)

When `status` is `no-match`, the sections give way to a medium `EmptyState` with the filter-slash glyph, "No matching templates", one sentence, and an outlined small Clear filters `Button` bound to `clearFilters`. The filter keeps its tokens, so the person can see what hid the tiles.

### E. Preview drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter` (required)

A large right `Drawer` controlled by `v-model:open`, opened by the tile. `PanelHeader` carries the mark, the template name as `DrawerTitle` and the drawer's own close button; `PanelBody` scrolls; `PanelFooter` holds the actions at the end: View repository (outlined, trailing external-link icon, new tab) and the primary Deploy. Deploy is a link to the deploy template flow with the template's id; the drawer never runs the deploy itself.

### F. Template facts — `KeyValueList` (required)

Under the description, a two-column `KeyValueList` named "Template details": Framework, Category, Repository (in `bdi`) and Updated. Keep it to facts that help choose; settings belong to the deploy form.

### G. README — `Card`, `DocProse` (required)

A `section` labelled by its "README" heading, with the template's README in a `Card` through `DocProse`, so markdown rendered to plain HTML gets the documentation type scale. Headings inside start at `h4`, under the drawer's own headings. The sample README starts at its first section: the one-line description already sits under the drawer header, so it is not repeated as the README's first paragraph.

### H. Loading catalog — `Card`, `Skeleton` (required)

While `loading` is set, the band is `aria-busy` and named Loading templates: the filter is disabled and two sections of `Card`s holding `Skeleton` shapes (mark, name, two lines, the tag) hold the layout, under a `Skeleton` in place of each category heading.

### I. Failed catalog — `Alert`, `EmptyState`, `Button` (required)

When `error` is set, the search stays, disabled, and the sections give way to a danger `Alert` with the message and Retry, and a medium `EmptyState`, "Templates are unavailable", whose secondary small Import from Git `Button` still starts a project.

## Data

The block takes its records through props and emits every action; it fetches nothing. `TemplateBrowserTemplate` and `TemplateBrowserProps` are exported from `view-template-browser.vue`, and `sample.ts` holds the sample catalog the block renders when `templates` is left out (and never while `loading` or `error` is set).

| Prop             | Type                        | What it does                                                                                           |
| ---------------- | --------------------------- | ------------------------------------------------------------------------------------------------------ |
| `templates`      | `TemplateBrowserTemplate[]` | The catalog; the search, the properties and the category sections run on it in the browser.            |
| `loading`        | `boolean`                   | The catalog is loading: the filter disables and two sections of skeleton tiles hold the layout.        |
| `error`          | `string`                    | Why the catalog failed to load, shown in the danger `Alert` with Retry over the Import from Git state. |
| `defaultText`    | `string`                    | Search text the filter starts with, shown as a free-text token.                                        |
| `defaultPreview` | `string`                    | Id of the template whose preview drawer starts open.                                                   |

| Event    | Payload             | When                                     |
| -------- | ------------------- | ---------------------------------------- |
| `select` | `(event, template)` | A tile was activated; its preview opens. |
| `retry`  | `(event)`           | Retry in the error alert.                |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import ViewTemplateBrowser from './view-template-browser.vue'

  const { data, pending, error, refresh } = useTemplates()
  const loadError = "Couldn't load templates. Check your connection and retry."
</script>

<template>
  <ViewTemplateBrowser
    :templates="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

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
- **Failure:** "Couldn't load templates. Check your connection and retry." with "Retry"; the empty state "Templates are unavailable" with "Import from Git".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main` landmark; the `PageHeader` title is the only `h1`, each category is an `h2`, each tile name an `h3`.
- Each category is a `section` labelled by its heading and holds a `ul`, so the count of templates is announced.
- The tile's target is a real `button` named by the template name; the description and the framework follow it in reading order.
- The focus ring is drawn inside the tile on the stretched target, so it is never clipped by the grid.
- The drawer traps focus, is named by `DrawerTitle`, closes on Escape and returns focus to the tile that opened it.
- The `PropertyFilter` is named by its `aria-label` and announces the match count after each change.
- `/` focuses the search from anywhere on the page, except while typing in a field.
- The loading band is `aria-busy`; the failure `Alert` is announced and its Retry is a button.

## States

- Default: `templates`, or the sample; the catalog is loaded; the filter, the three category sections of tiles and the preview drawer are wired, and filtering to nothing shows No matching templates with Clear filters.
- Preview: `defaultPreview="next-starter"`; the drawer is open on Next.js Starter with its details, the README, View repository and Deploy.
- NoMatch: `defaultText="kubernetes"`; the search "kubernetes" matches nothing; the token stays and the empty state offers Clear filters.
- Loading: `loading`; the filter is disabled and two sections of `Skeleton` tiles (mark, name, two lines, tag) hold the layout in a band that is `aria-busy` and named Loading templates.
- Error: `error`; the catalog could not load; a danger `Alert` shows the message, e.g. Couldn't load templates with Retry, and a medium empty state offers Import from Git so a project can still start; the search stays, disabled. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.

## Related

- `create/create-deploy-template` — where Deploy leads; it owns the form, the run and the state-async-submit toast.
- `state/state-async-submit` — the toast and inline outcome every deploy follows.
- `view/view-marketplace` — installable integrations into an existing resource; it lists no templates.
- `create/create-hub` — the creation hub that links here for "Start from a template".
- `IntegrationCard` and `useCollection` — see `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the code below)
- `Preview` — The preview drawer open on Next.js Starter: details, the README and the Deploy entry into the deploy template flow.
- `NoMatch` — A search that matches no template: the filter keeps the token and a medium EmptyState offers Clear filters.
- `Loading` — The catalog is loading: the filter is disabled and two sections of skeleton tiles hold the layout.
- `Error` — The catalog failed to load: a danger Alert with Retry, and an EmptyState that points to Import from Git.

Each variant is the same screen in another state: `get_block("view/view-template-browser", { variant })`, or the file under `blocks/view/view-template-browser/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { TEMPLATE_BROWSER_COPY, type TemplateBrowserCopy } from './lib/template-browser-copy'
  import { categoriesOf, FRAMEWORKS } from './lib/template-catalog'
  import TemplateLoadingSection from './parts/template-loading-section.vue'
  import TemplatePreviewDrawer from './parts/template-preview-drawer.vue'
  import TemplateSection from './parts/template-section.vue'
  import { sampleTemplates } from './sample'

  /** Where a template is grouped in the catalog. */
  export type TemplateBrowserCategory = 'frameworks' | 'starters' | 'functions'

  /** The framework a template is built on, shown as its badge and in the preview. */
  export type TemplateBrowserFramework =
    'next' | 'astro' | 'nuxt' | 'angular' | 'hugo' | 'vite' | 'hono' | 'javascript'

  /** One template of the catalog. */
  export interface TemplateBrowserTemplate {
    /** Stable slug, passed to the deploy flow. */
    id: string
    /** The name on the tile and the drawer title. */
    title: string
    /** The section the tile is listed in. */
    category: TemplateBrowserCategory
    /** The framework badge and fact. */
    framework: TemplateBrowserFramework
    /** Icon classes of the framework mark. */
    icon: string
    /** One sentence on the tile and in the preview. */
    description: string
    /** When the template changed last, as display text. */
    updated: string
    /** Repository path, linked from View repository. */
    repository: string
  }

  /** The page's copy; any key replaces the English default. */
  export type TemplateBrowserLabels = Partial<TemplateBrowserCopy>

  export interface TemplateBrowserProps {
    /** The catalog; filtered in the browser. Left out, the sample renders. */
    templates?: TemplateBrowserTemplate[]
    /** The catalog is loading: the filter disables and skeleton tiles hold the layout. */
    loading?: boolean
    /** Why the catalog could not load, shown in the danger alert with Retry. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Id of the template whose preview starts open. */
    defaultPreview?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: TemplateBrowserLabels
  }

  const props = withDefaults(defineProps<TemplateBrowserProps>(), {
    templates: undefined,
    loading: false,
    error: '',
    defaultText: '',
    defaultPreview: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, template: TemplateBrowserTemplate]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<TemplateBrowserCopy>(() => ({ ...TEMPLATE_BROWSER_COPY, ...props.labels }))

  const templates = computed<TemplateBrowserTemplate[]>(
    () => props.templates ?? (props.loading || props.error ? [] : sampleTemplates)
  )
  const blocked = computed(() => props.loading || props.error !== '')

  const properties = computed(() => [
    { key: 'title', label: copy.value.propertyName },
    {
      key: 'category',
      label: copy.value.propertyCategory,
      options: categoriesOf(copy.value).map((category) => ({
        value: category.id,
        label: category.label
      }))
    },
    {
      key: 'framework',
      label: copy.value.propertyFramework,
      options: Object.entries(FRAMEWORKS).map(([value, label]) => ({ value, label }))
    }
  ])

  const { items, propertyFilterProps, status, clearFilters } = useCollection({
    items: templates,
    filtering: { fields: ['title', 'description'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    url: true
  })

  const sections = computed(() =>
    categoriesOf(copy.value)
      .map((category) => ({
        ...category,
        items: items.value.filter((item) => item.category === category.id)
      }))
      .filter((section) => section.items.length)
  )

  const loadingSections = [
    { tiles: 6, id: 'frameworks' },
    { tiles: 3, id: 'starters' }
  ]

  const initial = templates.value.find((item) => item.id === props.defaultPreview)
  const selected = ref<TemplateBrowserTemplate | undefined>(initial ?? templates.value[0])
  const previewOpen = ref(initial !== undefined)
  const openPreview = (event: MouseEvent, item: TemplateBrowserTemplate) => {
    selected.value = item
    previewOpen.value = true
    emit('select', event, item)
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/templates"
            target="_blank"
          />
        </template>
      </PageHeader>

      <section
        class="@container/templates layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)"
        :aria-busy="loading || undefined"
        :aria-label="loading ? copy.loadingAriaLabel : undefined"
      >
        <PropertyFilter
          v-bind="propertyFilterProps"
          :placeholder="copy.searchPlaceholder"
          :aria-label="copy.searchAriaLabel"
          :disabled="blocked"
        />

        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <div
            v-if="loading"
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
          >
            <TemplateLoadingSection
              v-for="section in loadingSections"
              :key="section.id"
              :tiles="section.tiles"
            />
          </div>

          <div
            v-else-if="error"
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
          >
            <Alert
              severity="danger"
              :label="error"
              :action-label="copy.retry"
              @action="(event: MouseEvent) => emit('retry', event)"
            />
            <EmptyState
              size="medium"
              icon="az az-layout-grid"
              :title="copy.unavailableTitle"
              :description="copy.unavailableDescription"
            >
              <template #actions>
                <Button
                  :label="copy.importFromGit"
                  icon="az az-github"
                  variant="secondary"
                  size="small"
                  href="/create/import"
                />
              </template>
            </EmptyState>
          </div>

          <EmptyState
            v-else-if="status === 'no-match'"
            size="medium"
            icon="az az-filter-off"
            :title="copy.noMatchTitle"
            :description="copy.noMatchDescription"
          >
            <template #actions>
              <Button
                :label="copy.clearFilters"
                variant="outline"
                size="small"
                @click="clearFilters"
              />
            </template>
          </EmptyState>

          <div
            v-else
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
          >
            <TemplateSection
              v-for="section in sections"
              :key="section.id"
              :category="section.id"
              :label="section.label"
              :items="section.items"
              @select="openPreview"
            />
          </div>
        </Transition>
      </section>
    </div>

    <TemplatePreviewDrawer
      v-if="selected"
      v-model:open="previewOpen"
      :template="selected"
      :labels="labels"
    />
  </div>
</template>
```

## `sample.ts`

```ts
import type {
  TemplateBrowserCategory,
  TemplateBrowserFramework,
  TemplateBrowserTemplate
} from './view-template-browser.vue'

const template = (
  slug: string,
  title: string,
  category: TemplateBrowserCategory,
  framework: TemplateBrowserFramework,
  icon: string,
  description: string,
  updated: string
): TemplateBrowserTemplate => ({
  id: slug,
  title,
  category,
  framework,
  icon,
  description,
  updated,
  repository: `example-org/templates/${slug}`
})

export const sampleTemplates: TemplateBrowserTemplate[] = [
  template(
    'next-starter',
    'Next.js Starter',
    'frameworks',
    'next',
    'az-color az-nextjs',
    'A Next.js app with server rendering and static pages, ready to deploy.',
    'Oct 28, 2026'
  ),
  template(
    'astro-blog',
    'Astro Blog',
    'frameworks',
    'astro',
    'az-color az-astro',
    'A content-first blog with Markdown posts, an RSS feed and a sitemap.',
    'Oct 21, 2026'
  ),
  template(
    'nuxt-store',
    'Nuxt Storefront',
    'frameworks',
    'nuxt',
    'az-color az-nuxt',
    'A product catalog with a cart, rendered on the server and cached close to buyers.',
    'Oct 14, 2026'
  ),
  template(
    'angular-dashboard',
    'Angular Dashboard',
    'frameworks',
    'angular',
    'az-color az-angular',
    'A single-page admin dashboard with routing and lazy-loaded modules.',
    'Sep 30, 2026'
  ),
  template(
    'hugo-docs',
    'Hugo Docs',
    'frameworks',
    'hugo',
    'az az-hugo',
    'A documentation site with search, versioned sections and dark mode.',
    'Sep 22, 2026'
  ),
  template(
    'static-site',
    'Static Site',
    'starters',
    'vite',
    'az az-object-storage',
    'Publish a folder of built files and serve it from the closest location.',
    'Nov 2, 2026'
  ),
  template(
    'reverse-proxy',
    'Reverse Proxy',
    'starters',
    'javascript',
    'az az-connectors',
    'Front an origin you already run and pass every request on to it.',
    'Oct 30, 2026'
  ),
  template(
    'rest-api',
    'REST API',
    'starters',
    'hono',
    'az az-hono',
    'A small JSON API with routing, validation and a key-value store.',
    'Oct 18, 2026'
  ),
  template(
    'hello-function',
    'Hello Function',
    'functions',
    'javascript',
    'az az-functions',
    'The smallest function that answers a request, to see how a deploy works.',
    'Nov 4, 2026'
  ),
  template(
    'ab-test',
    'A/B Test',
    'functions',
    'javascript',
    'az az-functions',
    'Split traffic between two versions of a page with a sticky cookie.',
    'Oct 9, 2026'
  ),
  template(
    'geo-redirect',
    'Geo Redirect',
    'functions',
    'javascript',
    'az az-functions',
    'Send visitors to the regional version of a site from their location.',
    'Sep 27, 2026'
  )
]
```

## `lib/template-catalog.ts`

```ts
import type {
  TemplateBrowserCategory,
  TemplateBrowserFramework
} from '../view-template-browser.vue'
import type { TemplateBrowserCopy } from './template-browser-copy'

export const categoriesOf = (
  copy: TemplateBrowserCopy
): { id: TemplateBrowserCategory; label: string }[] => [
  { label: copy.categoryFrameworks, id: 'frameworks' },
  { label: copy.categoryStarters, id: 'starters' },
  { label: copy.categoryFunctions, id: 'functions' }
]

export const FRAMEWORKS: Record<TemplateBrowserFramework, string> = {
  next: 'Next.js',
  astro: 'Astro',
  nuxt: 'Nuxt',
  angular: 'Angular',
  hugo: 'Hugo',
  vite: 'Vite',
  hono: 'Hono',
  javascript: 'JavaScript'
}

export const MARKS: Partial<Record<TemplateBrowserFramework, string>> = {
  next: '[[data-theme=dark]_&]:invert'
}

export const categoryLabel = (copy: TemplateBrowserCopy, id: string): string =>
  categoriesOf(copy).find((category) => category.id === id)?.label ?? id
```

## `lib/template-browser-copy.ts`

```ts
export const TEMPLATE_BROWSER_COPY = {
  title: 'Templates',
  description: 'Start a project from a template and deploy it in a few steps.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',

  loadingAriaLabel: 'Loading templates',
  searchPlaceholder: 'Search templates',
  searchAriaLabel: 'Search templates',
  propertyName: 'Name',
  propertyCategory: 'Category',
  propertyFramework: 'Framework',

  categoryFrameworks: 'Frameworks',
  categoryStarters: 'Starters',
  categoryFunctions: 'Functions',

  retry: 'Retry',
  unavailableTitle: 'Templates are unavailable',
  unavailableDescription:
    'The catalog shows here once it loads. You can still deploy from your own repository.',
  importFromGit: 'Import from Git',
  noMatchTitle: 'No matching templates',
  noMatchDescription: 'No template matches this search. Remove a filter to widen the results.',
  clearFilters: 'Clear filters',

  detailsAriaLabel: 'Template details',
  detailFramework: 'Framework',
  detailCategory: 'Category',
  detailRepository: 'Repository',
  detailUpdated: 'Updated',
  readme: 'README',
  readmeDeployTitle: 'Deploy',
  readmeDeployBody:
    'Deploy creates a copy of this repository in your Git account, builds it and publishes it. Every push to the main branch deploys again.',
  readmeLocalTitle: 'Run it locally',
  readmeSettingsTitle: 'Settings',
  readmeSettingsBuild: 'The build command and the output folder are read from the project.',
  readmeSettingsEnvironment: 'Environment variables can be added after the first deploy.',
  viewRepository: 'View repository',
  viewRepositoryAriaLabel: 'View repository (opens in a new tab)',
  deploy: 'Deploy'
}

export type TemplateBrowserCopy = typeof TEMPLATE_BROWSER_COPY
```

## `parts/template-loading-section.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'

  export interface TemplateLoadingSectionProps {
    /** How many skeleton tiles the section holds. */
    tiles: number
  }

  defineProps<TemplateLoadingSectionProps>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Skeleton
      width="6rem"
      height="1rem"
    />
    <ul
      class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 @xl/templates:grid-cols-2 @4xl/templates:grid-cols-3 @7xl/templates:grid-cols-4"
    >
      <li
        v-for="tile in tiles"
        :key="tile"
        class="flex min-w-0"
      >
        <Card class="w-full">
          <template #default>
            <div class="flex flex-col items-start gap-(--spacing-md)">
              <Skeleton
                width="2.5rem"
                height="2.5rem"
              />
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <Skeleton
                  width="60%"
                  height="1rem"
                />
                <Skeleton height="0.875rem" />
                <Skeleton
                  width="80%"
                  height="0.875rem"
                />
              </div>
              <Skeleton
                width="4rem"
                height="1.25rem"
              />
            </div>
          </template>
        </Card>
      </li>
    </ul>
  </div>
</template>
```

## `parts/template-preview-drawer.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DocProse from '@aziontech/ui/doc-prose'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { computed } from 'vue'

  import { TEMPLATE_BROWSER_COPY, type TemplateBrowserCopy } from '../lib/template-browser-copy'
  import { categoryLabel, FRAMEWORKS, MARKS } from '../lib/template-catalog'
  import type { TemplateBrowserTemplate } from '../view-template-browser.vue'

  export interface TemplatePreviewDrawerProps {
    /** The template the drawer previews. */
    template: TemplateBrowserTemplate
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TemplateBrowserCopy>
  }

  const props = withDefaults(defineProps<TemplatePreviewDrawerProps>(), {
    labels: () => ({})
  })

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<TemplateBrowserCopy>(() => ({ ...TEMPLATE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 items-center gap-(--spacing-sm)">
          <span
            class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
          >
            <i
              :class="[template.icon, MARKS[template.framework]]"
              class="text-body-lg leading-none text-(--text-default)"
              aria-hidden="true"
            />
          </span>
          <DrawerTitle>{{ template.title }}</DrawerTitle>
        </div>
      </PanelHeader>

      <PanelBody>
        <div class="flex flex-col gap-(--layout-section-gap)">
          <p class="m-0 text-body-sm text-(--text-muted)">{{ template.description }}</p>

          <KeyValueList
            :columns="2"
            :aria-label="copy.detailsAriaLabel"
          >
            <KeyValueList.Item :label="copy.detailFramework">{{
              FRAMEWORKS[template.framework]
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailCategory">{{
              categoryLabel(copy, template.category)
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailRepository"
              ><bdi>{{ template.repository }}</bdi></KeyValueList.Item
            >
            <KeyValueList.Item :label="copy.detailUpdated">{{
              template.updated
            }}</KeyValueList.Item>
          </KeyValueList>

          <section
            class="flex flex-col gap-(--layout-group-gap)"
            aria-labelledby="template-readme"
          >
            <h3
              id="template-readme"
              class="text-heading-2xs text-(--text-default)"
            >
              {{ copy.readme }}
            </h3>
            <Card>
              <template #default>
                <DocProse size="small">
                  <h4>{{ copy.readmeDeployTitle }}</h4>
                  <p>{{ copy.readmeDeployBody }}</p>
                  <h4>{{ copy.readmeLocalTitle }}</h4>
                  <pre><code>npm install
npm run dev</code></pre>
                  <h4>{{ copy.readmeSettingsTitle }}</h4>
                  <ul>
                    <li>{{ copy.readmeSettingsBuild }}</li>
                    <li>{{ copy.readmeSettingsEnvironment }}</li>
                  </ul>
                </DocProse>
              </template>
            </Card>
          </section>
        </div>
      </PanelBody>

      <PanelFooter>
        <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
          <Button
            :label="copy.viewRepository"
            :aria-label="copy.viewRepositoryAriaLabel"
            icon="az az-external-link"
            icon-position="trailing"
            variant="outline"
            size="medium"
            :href="`https://example.com/${template.repository}`"
            target="_blank"
          />
          <Button
            :label="copy.deploy"
            icon="az az-cloud-upload"
            variant="primary"
            size="medium"
            :href="`/create/deploy?template=${template.id}`"
          />
        </div>
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
```

## `parts/template-section.vue`

```ts
<script setup lang="ts">
  import IntegrationCard from '@aziontech/ui/integration-card'

  import { FRAMEWORKS, MARKS } from '../lib/template-catalog'
  import type {
    TemplateBrowserCategory,
    TemplateBrowserTemplate
  } from '../view-template-browser.vue'

  export interface TemplateSectionProps {
    /** The category the section lists. */
    category: TemplateBrowserCategory
    /** The section heading. */
    label: string
    /** The templates of the category that match the filter. */
    items: TemplateBrowserTemplate[]
  }

  defineProps<TemplateSectionProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent, template: TemplateBrowserTemplate]
  }>()
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    :aria-labelledby="`templates-${category}`"
  >
    <h2
      :id="`templates-${category}`"
      class="text-label-sm text-(--text-muted)"
    >
      {{ label }}
    </h2>
    <ul
      class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 @xl/templates:grid-cols-2 @4xl/templates:grid-cols-3 @7xl/templates:grid-cols-4"
    >
      <li
        v-for="item in items"
        :key="item.id"
        class="flex min-w-0"
      >
        <IntegrationCard
          class="w-full"
          :title="item.title"
          :logo="[item.icon, MARKS[item.framework]].filter(Boolean).join(' ')"
          :description="item.description"
          :badges="[{ label: FRAMEWORKS[item.framework], severity: 'neutral' }]"
          @select="(event: MouseEvent) => emit('select', event, item)"
        />
      </li>
    </ul>
  </section>
</template>
```
