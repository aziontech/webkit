# ViewMarketplace (`view/view-marketplace`)

> The marketplace page: a medium page heading with the outlined Documentation action over the integration catalog, the integrations installed into an existing application (templates live in `view/view-template-browser`): a Featured row of three `featured` `IntegrationCard`s (centred, raised, the context badge in the corner, each with its Install or Configure action) while no filter is set, then More integrations, the rest of the catalog (All integrations, featured ones included, while a filter is set): one `PropertyFilter` (free text over name, publisher and description; Publisher, Category, Context and Status as properties, all in the URL through `useCollection`) over a grid of `IntegrationCard` tiles with the logo, the name, by the publisher, two lines of description, the category badge, the Installed tag and an Install or Configure action. A tile opens the integration in a large right `Drawer`: name and publisher in the header, the description, `KeyValueList` (publisher, category, context, version, last update, and the applications it runs on once it runs on one), an Overview of what installing adds, the permissions it needs, and the install form, a required Application `Field` with a `Select` of the applications it is not on yet. Install is an async run (`state/state-async-submit`): the button shows `loading`, a progress toast follows the user, and the outcome lands as a toast and an inline `Alert` in the drawer; success carries Configure and Open application, failure is permanent and carries Edit and Reinstall. A search that matches nothing shows No matching integrations with Clear filters; while the catalog loads the tiles are skeletons. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-marketplace/view-marketplace.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-marketplace")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Input](../../components/input.md), [IntegrationCard](../../components/integration-card.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), `TableCellStatus`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), `use-collection`, `use-shortcuts`
- Skills: `azion-ui-lists`, `azion-ui-form`, `azion-ui-errors`, `azion-ui-states`

## Asked as

marketplace; integration catalog; integrations marketplace; install an integration; browse integrations; extensions catalog; plugin catalog; app store page; integration detail; installed integrations; configure integration; marketplace de integrações; catálogo de integrações; instalar integração; loja de extensões

The page where people find something made by Azion or a partner and add it to what they run. It lists integrations, installed into an existing application; templates, which start a new project, live in `view/view-template-browser`. People browse by need ("block bots", "split traffic"), compare by publisher and context, read what an integration does and what it may touch, then install it on one application and keep working while it installs. One `useCollection` call holds the search and the filters; one drawer holds the detail and the install; the install reports by toast wherever the person is.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use marketplace for installable integrations into an existing resource; templates live in view-template-browser.
- A catalog of installable add-ons (integrations, extensions, plugins) with a publisher, a category and an installed state per account.
- Installing means choosing a target (an application) and waiting for an asynchronous run.

## When not to use

- The catalog of templates a project starts from: use `view/view-template-browser`.
- Deploying a chosen template: use `create/create-deploy-template`.
- The resources the account already created: use `view/view-card` or `view/view-table`.
- Changing the settings of an installed integration on one application: use `edit/edit-resource` from Configure.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size: "Marketplace" and one sentence of purpose. The actions slot holds only the outlined medium Documentation `Button`, which opens the docs in a new tab.

### B. Featured — `IntegrationCard` (required)

While no filter is set (`filtersActive` is false), a "Featured" `h2` over three `IntegrationCard featured` tiles in a row (below `md` a horizontal snap row, one card and a peek of the next, so the search is reached within a screen instead of after three stacked cards): the mark, the name, the publisher and the description centred on a raised surface with a primary glow at the top, and the context as a primary badge in the corner. Each carries its outlined small Install or Configure action, like a tile, so the card height carries content; the tile opens the drawer too. The grid under it leaves the featured integrations out, so no integration shows twice. Searching hides the row and brings them back into the grid, so the results start at the top.

### C. Search and filter — `PropertyFilter` (required)

Under the "More integrations" `h2` ("All integrations" while a filter is set, when the grid holds the featured ones too), one `PropertyFilter` bound with `v-bind="propertyFilterProps"`. Free text searches the name, the publisher and the description; Publisher and Category list the values in the catalog, Context is Application or Firewall, and Status is Installed or Available. Every token lives in the URL (`url: true`).

### D. Integration tiles — `IntegrationCard`, `Button` (required)

A `ul` grid, one to three tiles a row by width, of `IntegrationCard`: the logo, the name (the stretched target that emits `select`), "by" the publisher, two lines of description, the category as a secondary badge, the Installed tag from `installed`, and in the `action` slot an outlined small `Button`, Install for an available integration and Configure for an installed one, named with the integration (`Install Rate Guard`). Both the tile and its action open the drawer.

### E. No matching integrations — `EmptyState`, `Button` (required)

When `status` is `no-match`, the grid gives way to a medium `EmptyState` with the filter-slash glyph, "No matching integrations", one sentence, and an outlined small Clear filters `Button` bound to `clearFilters`.

### F. Integration drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter` (required)

A large right `Drawer` controlled by `v-model:open`. Its content is a `form` named `Install <name>` with `novalidate`. `PanelHeader` holds the logo, the name as `DrawerTitle`, "by" the publisher and the drawer's own close button. `PanelBody` scrolls; `PanelFooter` holds, at the end, Configure (outlined, a link to the integration's settings) when it is installed somewhere, and the primary submit while an application is left: Install, or Reinstall while the application that just failed is still chosen. It is the drawer's only submit.

### G. Install outcome — `Alert` (required)

The inline half of the state-async-submit outcome, at the top of the drawer: a success `Alert` naming the application ("Rate Guard is installed on storefront. It runs from the next request."), or a danger `Alert` with the server's reason and a Choose another application action that moves focus to the Application `Select` (the recovery a full or unfit application calls for); trying the same application again is the footer's Reinstall, so the drawer never shows two submits. Nothing shows while idle or running; the button and the toast carry the running state.

### H. Integration facts — `KeyValueList` (required)

A two-column `KeyValueList` named "Integration details": Publisher (in `bdi`), Category, Context, Version, Updated and, once it runs on an application, Installed on (the applications); an integration installed nowhere leaves the row out.

Under the facts, an "Overview" `h3` over what installing adds to the application, at `text-body-sm` like the rest of the drawer. The publisher's description already sits under the header, so the Overview never repeats it. Then a "Permissions" `h3` with the list of what the integration may read or add, each line led by a check glyph.

### I. Install form — `Field`, `Select` (required)

An "Install" `h3` ("Install on another application" once installed somewhere) over a required `Field` labelled Application with a `Select` of the applications it is not installed on yet. Submitting without a choice marks the `Field` invalid and shows `Field.Error` ("Select the application to install Rate Guard on."); otherwise `Field.Description` says where it runs. While the run lasts the `Field` is disabled. When no application is left, the field gives way to one sentence and the footer drops Install.

### J. Solution page — `Card`, `Select`, `Field`, `KeyValueList` (optional)

The drawer's content as a page, for the integration's own URL (the variant renders `parts/solution-page.vue`, which adds `Tabs`, `Link`, `Table` and `Tag`). A `Link` back to Marketplace, the `PageHeader`, then `Tabs` for Overview (what it does and what it needs, under section headings smaller than the page title), Usage (how to set it up, with the setting names in code), Changelog (an ordered version history, newest first, `Latest` as an info `Tag`) and Applications (a `Table` of the applications running it with their version, `TableCellStatus` Up to date or Update available, and an `Update to <version>` button). Beside it, an install card: a required Application `Select` whose options carry an `Installed` or `Update available` `Tag` (installed and current ones are disabled) and a submit that reads Install or Update; under it the facts in `KeyValueList`. Install and Update are async runs with the same toast as the drawer (Configure, Open application). The page takes `installs` (`SolutionInstall[]`) and `running` (the application a run is on) and emits `install` (application, updating); the app runs it, raises the toasts and passes the new `installs`. The variant simulates the run.

### K. Configure screen — `Field`, `Select`, `Alert`, `Button` (optional)

The settings of one installed integration on one application (the variant renders `parts/configure-page.vue`, which adds `SettingsGroup`, `Item`, `SettingsRow`, `Switch`, `Input` and `SaveBar`). `SettingsGroup`s group them; an on/off setting is a compact `SettingsRow` in an `Item.List`, the rest are `Field`s. Errors follow `state/state-form-validation` (SectionRejected): nothing is red before Save; after it a danger `Alert` above and a `Field.Error` per field, focus on the first. Changes raise a `SaveBar` with Discard and Save. Saving settings is not a deploy, so the toast has no Edit or Redeploy.

`parts/configure-page.vue` takes `settings` (`WaitingRoomSettings`, the saved values; a new value after a save resets what Discard returns to) and `loading`, and emits `submit` with the values; the app saves, confirms with the success toast and passes the saved `settings` back. The variant simulates the save.

### L. Loading catalog — `Card`, `Skeleton` (required)

While `loading` is set, the Featured row and the heading of All integrations give way to one band that is `aria-busy` and named Loading integrations: the disabled `PropertyFilter` over six `Card`s holding `Skeleton` shapes (mark, name, two lines, the badge and the action), in the grid of the tiles.

### Install toast — through `toast`

Raised through `toast` with one id for the install, so progress turns into the outcome in place, and only while the drawer is closed: with the drawer open, the inline `Alert` and the Install button carry the run, so no toast covers the form; closing the drawer raises the toast for the run (an outcome once). Progress is `toast.loading` ("Installing Rate Guard on storefront…", "It keeps running while you work elsewhere."). Success is `toast.success`, closable, with Configure and Open application. Failure is `toast.error` with `duration: 0`, closable, with Edit (reopens the drawer with the same choice) and Reinstall. Leaving the page dismisses it. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing and runs no install itself. `MarketplaceIntegration`, `MarketplaceInstall` and `MarketplaceProps` are exported from `view-marketplace.vue`, and `sample.ts` holds the sample catalog and applications the block renders when `integrations` and `applications` are left out (the catalog never while `loading` is set).

| Prop                   | Type                       | What it does                                                                                                 |
| ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `integrations`         | `MarketplaceIntegration[]` | The catalog; the search, the properties, Featured and the tiles run on it in the browser.                    |
| `applications`         | `string[]`                 | The applications an integration can be installed on; the drawer's `Select` lists the ones it is not on yet.  |
| `loading`              | `boolean`                  | The catalog is loading: the search disables and six skeleton tiles hold the grid.                            |
| `installing`           | `boolean`                  | The install request is in flight: Install spins, the field locks and the progress toast shows.               |
| `error`                | `string`                   | Why the last install failed: the danger `Alert` with Reinstall and the permanent failure toast.              |
| `installedApplication` | `string`                   | The application the last install succeeded on: the success `Alert`, the Installed tag and the success toast. |
| `defaultText`          | `string`                   | Search text the filter starts with, shown as a free-text token.                                              |
| `defaultIntegration`   | `string`                   | Id of the integration whose drawer starts open.                                                              |
| `defaultApplication`   | `string`                   | Application the install field starts with.                                                                   |

| Event     | Payload                                 | When                                                          |
| --------- | --------------------------------------- | ------------------------------------------------------------- |
| `select`  | `(event, integration)`                  | A tile, or its Install or Configure button, opens the drawer. |
| `install` | `(event, { integration, application })` | Install (or Reinstall) with an application chosen.            |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import ViewMarketplace, { type MarketplaceInstall } from './view-marketplace.vue'

  const { data, pending } = useIntegrations()
  const { data: applications } = useApplications()
  const installing = ref(false)
  const installError = ref('')
  const installedOn = ref('')

  const install = async (event: Event, { integration, application }: MarketplaceInstall) => {
    installing.value = true
    installError.value = ''
    installedOn.value = ''
    try {
      await installIntegration(integration.id, application)
      installedOn.value = application
    } catch (failure) {
      installError.value = reasonOf(failure)
    } finally {
      installing.value = false
    }
  }
</script>

<template>
  <ViewMarketplace
    :integrations="data ?? []"
    :applications="applications ?? []"
    :loading="pending"
    :installing="installing"
    :error="installError"
    :installed-application="installedOn"
    @install="install"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Run the catalog on one `useCollection` call with `filtering`, `propertyFiltering` and `url: true`; derive the Status property from where each integration is installed.
- Use `IntegrationCard` for every integration tile, with the installed state as the `installed` prop and one action in the `actions` slot.
- Hide the Featured row while any filter is set.
- Keep templates out of this page: a template starts a project, so it lives in `view/view-template-browser`.
- Open the detail in a drawer so the catalog, the filter and the scroll stay put.
- Show the permissions before the install form, and the target as a required field.
- Treat install as an async run: `loading` on Install, a progress toast, then the outcome as a toast and an inline `Alert`, with actions that fit an integration (Configure, Open application; Edit, Reinstall).
- Keep the failure toast until the person closes it.

## Don't

- Don't install from the tile in one click; the person must pick the application and see the permissions.
- Don't point the outcome at a list of runs ("View installs", "View deployments"); the toast carries Configure or Edit and Reinstall.
- Don't use "Retry" or "Try again" for a failed install; the action is Reinstall.
- Don't show Install for an application that already runs the integration; filter it out of the `Select`.
- Don't badge every tile with more than one tag beside Installed; the publisher and the category are enough to compare.
- Don't add a Templates tab or template tiles; link to `view/view-template-browser` instead.
- Don't use `featured` for every integration tile; it marks the short Featured row only.

## Copy

- **Translate or reword through `labels`:** every string lives in `marketplace-copy.ts`; pass `labels` with any key (`{ searchPlaceholder: 'Buscar integrações' }`) to replace it.
- **Title:** "Marketplace". Description: "Find integrations that run on your applications."
- **Sections:** "Featured", "More integrations" ("All integrations" while a filter is set).
- **Filter:** placeholder and `aria-label` "Search integrations".
- **Tile action:** "Install" or "Configure"; its `aria-label` adds the name.
- **Drawer:** the name, "by <publisher>", "Overview", "Permissions", "Install" or "Install on another application", the field "Application" with "Select an application".
- **Validation:** "Select the application to install <name> on."
- **Progress toast:** "Installing <name> on <application>…" / "It keeps running if you close this panel."
- **Success:** toast "<name> is installed on <application>." / "It runs from the next request to the application.", actions "Configure" and "Open application"; the inline `Alert` says the same in one line.
- **Failure:** toast "<name> wasn't installed on <application>." with the reason as a full sentence, actions "Edit" and "Reinstall"; the inline `Alert` carries the reason and "Choose another application", and the footer submit reads "Reinstall".
- **No match:** "No matching integrations", "No integration matches this search. Remove a filter to widen the results.", "Clear filters".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main` landmark; the `PageHeader` title is the only `h1`, each section heading an `h2`, each tile name an `h3`.
- Each tile's target is a real button named by the integration; the action button sits above it and is named with the integration, so "Install" is never ambiguous in a list.
- The Installed state is text in a `Tag`, never colour alone.
- `/` focuses the integrations search from anywhere on the page, except while typing in a field.
- The drawer traps focus, is named by `DrawerTitle`, closes on Escape and returns focus to what opened it; its form has an accessible name. It opens with focus on its title block (the name and publisher, marked `data-autofocus` with `tabindex="-1"`), not on the Application field near the bottom, so the body stays scrolled to its top and Version and Updated stay in view; Tab reaches Application.
- The Application field is required and labelled; its error is tied to the `Select` through the `Field`, and focus stays on Install so the person can correct and resubmit.
- Toasts never take focus and are announced politely, the failure toast assertively; the failure toast stays until closed and its actions are reachable by keyboard.
- In Configure, `⌘ S` (`Ctrl S` off Apple) saves the settings while the `SaveBar` shows unsaved changes, the same as Save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the install drawer, the same as Install (Reinstall after a failed run), and does nothing while the install runs or when no application is left; Install carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: `integrations`, or the sample; Featured, More integrations, the filter and the tiles; a tile opens the drawer and Install emits `install`; `installing`, `error` and `installedApplication` show its outcome.
- Detail: `defaultIntegration="request-signer"`; the drawer is open on Request Signer with its details, overview, permissions and the install form.
- Installing: `installing`, with `defaultApplication="storefront"`; Install is running on storefront; the button is `loading`, the field disabled and the progress toast says it keeps running.
- Installed: `installedApplication="storefront"`; Request Signer is installed on storefront; the success Alert, the Installed tag, Configure in the footer and the success toast with Configure and Open application.
- InstallError: `error`, with `defaultApplication="checkout"`; the install on checkout failed; the danger Alert with the reason and Choose another application, the footer submit reading Reinstall, and the permanent toast with Edit and Reinstall.
- NoMatch: `defaultText="kubernetes"`; the integration search "kubernetes" matches nothing; the Featured row hides and the empty state offers Clear filters.
- Loading: `loading`; the search is disabled and six `Skeleton` integration tiles hold the grid in a band that is `aria-busy`.
- SolutionPage: Waiting Room as a page, storefront on 1.3.0 (Update available) and checkout on 1.4.0.
- Configure: Waiting Room settings on storefront, with the SaveBar after a change.

## Related

- `view/view-template-browser` — the one template catalog, grouped by category, with a filter and a README preview.
- `create/create-deploy-template` — where a template's Deploy leads.
- `state/state-async-submit` — the toast and inline outcome every install follows.
- `state/state-form-validation` (SectionRejected) — the field, section and toast placement of a form error.
- `IntegrationCard` and `useCollection` — see `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the code below)
- `Detail` — The detail drawer open on Request Signer: details, overview, permissions and the install form.
- `Installing` — Install is running on storefront: the button shows loading, the field is disabled and the progress toast says it keeps running if the panel closes.
- `Installed` — The install succeeded: the success Alert in the drawer, the Installed tag on the tile, Configure in the footer and the success toast with Configure and Open application.
- `InstallError` — The install failed on checkout: the danger Alert with the reason and Choose another application, the footer submit reading Reinstall, and the permanent failure toast with Edit and Reinstall.
- `NoMatch` — The Integrations tab with a search that matches no integration: the Featured row hides, the token stays and a medium EmptyState offers Clear filters.
- `Loading` — The catalog is loading: the integration search is disabled and skeleton integration tiles hold the grid.
- `SolutionPage` — The integration as a full page (Waiting Room): a Back to Marketplace `Link`, the `PageHeader`, `Tabs` for Overview, Usage, Changelog (version history, Latest marked) and Applications (a `Table` of the applications running it, `TableCellStatus` Up to date or Update available and an Update to <version> action), beside an install card whose Application `Select` tags each application Installed or Update available. Install and Update are async runs that end in a toast with Configure and Open application.
- `Configure` — The screen behind Configure: the integration's settings on one application (Queue visitors `Switch`, Capacity and Queue page title fields, Session length `Select`) in `SettingsGroup`s, errors after Save with a summary `Alert`, and a `SaveBar` with Discard and Save; saving is not a deploy, so its toast has no Redeploy.

Each variant is the same screen in another state: `get_block("view/view-marketplace", { variant })`, or the file under `blocks/view/view-marketplace/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import IntegrationCard from '@aziontech/ui/integration-card'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from './marketplace-copy'
  import FeaturedIntegrations from './parts/featured-integrations.vue'
  import IntegrationDrawer from './parts/integration-drawer.vue'
  import IntegrationTilesLoading from './parts/integration-tiles-loading.vue'
  import { sampleApplications, sampleIntegrations } from './sample'
  import { useViewMarketplace } from './use-view-marketplace'

  /** Where an integration runs. */
  export type MarketplaceContext = 'application' | 'firewall'

  /** One integration of the catalog. */
  export interface MarketplaceIntegration {
    /** Stable slug, used in the Configure link. */
    id: string
    /** The name on the tile and the drawer title. */
    name: string
    /** Who publishes it. */
    vendor: string
    /** Icon classes of its mark. */
    logo: string
    /** The category badge and filter value. */
    category: string
    /** Where it runs. */
    context: MarketplaceContext
    /** One sentence on the tile and in the drawer. */
    description: string
    /** The current version, as display text. */
    version: string
    /** When it changed last, as display text. */
    updated: string
    /** Listed in the Featured row. */
    featured: boolean
    /** The applications it already runs on. */
    installedOn: string[]
  }

  /** What an install sends. */
  export interface MarketplaceInstall {
    /** The integration to install. */
    integration: MarketplaceIntegration
    /** The application to install it on. */
    application: string
  }

  /** The page's copy; any key replaces the English default. */
  export type MarketplaceLabels = Partial<MarketplaceCopy>

  export interface MarketplaceProps {
    /** The catalog; filtered in the browser. Left out, the sample renders. */
    integrations?: MarketplaceIntegration[]
    /** The applications an integration can be installed on. Left out, the sample renders. */
    applications?: string[]
    /** The catalog is loading: the search disables and skeleton tiles hold the grid. */
    loading?: boolean
    /** The install request is in flight: Install spins, the field locks and the progress toast shows. */
    installing?: boolean
    /** Why the last install failed, shown in the danger alert and the failure toast with Reinstall. */
    error?: string
    /** The application the last install succeeded on; the drawer and a toast confirm it. */
    installedApplication?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Id of the integration whose drawer starts open. */
    defaultIntegration?: string
    /** Application the install field starts with. */
    defaultApplication?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: MarketplaceLabels
  }

  const props = withDefaults(defineProps<MarketplaceProps>(), {
    integrations: undefined,
    applications: undefined,
    loading: false,
    installing: false,
    error: '',
    installedApplication: '',
    defaultText: '',
    defaultIntegration: '',
    defaultApplication: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, integration: MarketplaceIntegration]
    install: [event: Event, payload: MarketplaceInstall]
  }>()

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const contexts = computed<Record<MarketplaceContext, string>>(() => ({
    application: copy.value.contextApplication,
    firewall: copy.value.contextFirewall
  }))

  const source = computed<MarketplaceIntegration[]>(
    () => props.integrations ?? (props.loading ? [] : sampleIntegrations)
  )
  const catalog = ref<MarketplaceIntegration[]>([])
  watch(
    source,
    (next) => {
      catalog.value = next.map((item) => ({ ...item, installedOn: [...item.installedOn] }))
    },
    { immediate: true }
  )
  const applications = computed(() => props.applications ?? sampleApplications)

  const withStatus = (item: MarketplaceIntegration) => ({
    ...item,
    status: item.installedOn.length ? 'installed' : 'available'
  })

  const unique = (key: 'vendor' | 'category') =>
    [...new Set(catalog.value.map((item) => item[key]))].sort()

  const properties = computed(() => [
    { key: 'name', label: copy.value.propertyName },
    {
      key: 'vendor',
      label: copy.value.propertyPublisher,
      options: unique('vendor').map((value) => ({ value }))
    },
    {
      key: 'category',
      label: copy.value.propertyCategory,
      options: unique('category').map((value) => ({ value }))
    },
    {
      key: 'context',
      label: copy.value.propertyContext,
      options: Object.entries(contexts.value).map(([value, label]) => ({ value, label }))
    },
    {
      key: 'status',
      label: copy.value.propertyStatus,
      options: [
        { value: 'installed', label: copy.value.statusInstalled },
        { value: 'available', label: copy.value.statusAvailable }
      ]
    }
  ])

  const { items, propertyFilterProps, status, filtersActive, clearFilters } = useCollection({
    items: () => catalog.value.map(withStatus),
    filtering: { fields: ['name', 'vendor', 'description'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    url: true
  })

  const featured = computed(() => catalog.value.filter((item) => item.featured))
  const gridItems = computed(() =>
    filtersActive.value ? items.value : items.value.filter((item) => !item.featured)
  )

  const detailOpen = ref(props.defaultIntegration !== '')
  const application = ref(props.defaultApplication)

  const { selected, available, applicationInvalid, run, openDetail, install } = useViewMarketplace({
    catalog,
    applications,
    detailOpen,
    application,
    defaultIntegration: props.defaultIntegration,
    installing: () => props.installing,
    error: () => props.error,
    installedApplication: () => props.installedApplication,
    onInstall: (event, payload) => emit('install', event, payload),
    copy
  })

  const onSelect = (event: MouseEvent, item: MarketplaceIntegration) => {
    openDetail(item.id)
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
            href="https://example.com/docs/marketplace"
            target="_blank"
          />
        </template>
      </PageHeader>

      <div class="layout-section-start">
        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <section
            v-if="loading"
            class="flex min-w-0 flex-col gap-(--layout-group-gap) pt-(--layout-group-gap)"
            aria-busy="true"
            :aria-label="copy.loadingAriaLabel"
          >
            <PropertyFilter
              v-bind="propertyFilterProps"
              :placeholder="copy.searchPlaceholder"
              :aria-label="copy.searchAriaLabel"
              disabled
            />
            <IntegrationTilesLoading />
          </section>
          <div
            v-else
            class="flex min-w-0 flex-col gap-(--layout-section-gap) pt-(--layout-group-gap)"
          >
            <FeaturedIntegrations
              v-if="!filtersActive"
              :items="featured"
              :context-labels="contexts"
              :labels="labels"
              @select="onSelect"
            />

            <section
              class="flex min-w-0 flex-col gap-(--layout-group-gap)"
              aria-labelledby="marketplace-all"
            >
              <h2
                id="marketplace-all"
                class="text-title-sm text-(--text-default)"
              >
                {{ filtersActive ? copy.allIntegrations : copy.moreIntegrations }}
              </h2>
              <PropertyFilter
                v-bind="propertyFilterProps"
                :placeholder="copy.searchPlaceholder"
                :aria-label="copy.searchAriaLabel"
              />

              <EmptyState
                :heading-level="3"
                v-if="status === 'no-match'"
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

              <ul
                v-else
                class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 sm:grid-cols-2 xl:grid-cols-3"
              >
                <li
                  v-for="item in gridItems"
                  :key="item.id"
                  class="flex min-w-0"
                >
                  <IntegrationCard
                    class="w-full"
                    :title="item.name"
                    :vendor="item.vendor"
                    :logo="item.logo"
                    :description="item.description"
                    :badges="[{ label: item.category, severity: 'neutral' }]"
                    :installed="item.status === 'installed'"
                    @select="(event: MouseEvent) => onSelect(event, item)"
                  >
                    <template #actions>
                      <Button
                        :label="item.status === 'installed' ? copy.configure : copy.install"
                        :aria-label="
                          copy.tileActionAriaLabel(
                            item.status === 'installed' ? copy.configure : copy.install,
                            item.name
                          )
                        "
                        variant="outline"
                        size="small"
                        @click="(event: MouseEvent) => onSelect(event, item)"
                      />
                    </template>
                  </IntegrationCard>
                </li>
              </ul>
            </section>
          </div>
        </Transition>
      </div>
    </div>

    <IntegrationDrawer
      v-if="selected"
      v-model:open="detailOpen"
      v-model:application="application"
      :integration="selected"
      :context-label="contexts[selected.context]"
      :labels="labels"
      :available="available"
      :installing="installing"
      :invalid="applicationInvalid"
      :run="run"
      @submit="install"
    />
  </div>
</template>
```

## `sample.ts`

```ts
import type { MarketplaceContext, MarketplaceIntegration } from './view-marketplace.vue'

export const sampleApplications: string[] = ['storefront', 'checkout', 'docs', 'api']

const integration = (
  id: string,
  name: string,
  vendor: string,
  logo: string,
  category: string,
  context: MarketplaceContext,
  description: string,
  extra: Partial<MarketplaceIntegration> = {}
): MarketplaceIntegration => ({
  id,
  name,
  vendor,
  logo,
  category,
  context,
  description,
  version: '1.4.0',
  updated: 'Oct 30, 2026',
  featured: false,
  installedOn: [],
  ...extra
})

export const sampleIntegrations: MarketplaceIntegration[] = [
  integration(
    'request-signer',
    'Request Signer',
    'Acme',
    'az az-key',
    'Access control',
    'firewall',
    'Sign every request with a rotating key, so the origin only answers traffic that passed through.',
    { featured: true }
  ),
  integration(
    'waiting-room',
    'Waiting Room',
    'Acme',
    'az az-hourglass',
    'Traffic management',
    'application',
    'Queue visitors during a traffic surge and let them in as capacity frees up.',
    { featured: true, installedOn: ['storefront'] }
  ),
  integration(
    'bot-score',
    'Bot Score',
    'Acme',
    'az az-shield',
    'Bot management',
    'firewall',
    'Score each request on known bot behaviour and block the ones above your threshold.',
    { featured: true }
  ),
  integration(
    'split-traffic',
    'Split Traffic',
    'Azion',
    'az az-sitemap',
    'Testing',
    'application',
    'Send a share of visitors to a second version of a page and keep each one on theirs.'
  ),
  integration(
    'geo-content',
    'Geo Content',
    'Azion',
    'az az-globe',
    'Personalization',
    'application',
    'Serve a regional version of a page from the visitor’s country, with a fallback.'
  ),
  integration(
    'signed-urls',
    'Signed URLs',
    'Azion',
    'az az-link',
    'Access control',
    'firewall',
    'Issue links that expire, so protected files can only be fetched for a limited time.',
    { installedOn: ['docs', 'api'] }
  ),
  integration(
    'rate-guard',
    'Rate Guard',
    'Acme',
    'az az-sliders-horizontal',
    'Access control',
    'firewall',
    'Limit how many requests one client can make in a window, per path or per key.'
  ),
  integration(
    'payload-limit',
    'Payload Limit',
    'Azion',
    'az az-box',
    'Traffic management',
    'firewall',
    'Refuse request bodies above a size you set, before they reach the origin.'
  ),
  integration(
    'request-id',
    'Request ID',
    'Azion',
    'az az-hash',
    'Observability',
    'application',
    'Add a unique identifier header to every request, to trace it across services.'
  ),
  integration(
    'phone-check',
    'Phone Check',
    'Acme',
    'az az-phone',
    'Fraud prevention',
    'firewall',
    'Validate phone numbers on sign-up forms and flag numbers linked to fraud.'
  ),
  integration(
    'queue-writer',
    'Queue Writer',
    'Azion',
    'az az-inbox',
    'Messaging',
    'application',
    'Write each request to a queue for processing later, and answer the client right away.'
  ),
  integration(
    'schedule-block',
    'Scheduled Block',
    'Azion',
    'az az-calendar-x',
    'Access control',
    'firewall',
    'Close an application to traffic on a schedule, such as outside business hours.'
  )
]

export const sampleSolution = {
  id: 'waiting-room',
  name: 'Waiting Room',
  vendor: 'Acme',
  category: 'Traffic management',
  context: 'Application',
  version: '1.4.0',
  updated: 'Oct 30, 2026',
  description: 'Queue visitors during a traffic surge and let them in as capacity frees up.'
}

export const sampleSolutionChangelog = [
  {
    version: '1.4.0',
    date: 'Oct 30, 2026',
    notes: [
      'Visitors keep their place when they reload the queue page.',
      'New setting: the queue page title.'
    ]
  },
  {
    version: '1.3.0',
    date: 'Aug 12, 2026',
    notes: ['Capacity can change without restarting the queue.']
  },
  {
    version: '1.2.1',
    date: 'Jun 3, 2026',
    notes: ['Fixed the estimated wait for queues above 10,000 visitors.']
  }
]

export const sampleSolutionInstalls = [
  { application: 'storefront', version: '1.3.0' },
  { application: 'checkout', version: '1.4.0' }
]

export const sampleSolutionApplications = ['storefront', 'checkout', 'docs', 'api']

export const sampleWaitingRoomSettings = {
  enabled: true,
  capacity: '400',
  title: 'You are in line',
  session: '15'
}
```

## `marketplace-copy.ts`

```ts
export const MARKETPLACE_COPY = {
  title: 'Marketplace',
  description: 'Find integrations that run on your applications.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',

  loadingAriaLabel: 'Loading integrations',
  searchPlaceholder: 'Search integrations',
  searchAriaLabel: 'Search integrations',
  featured: 'Featured',
  allIntegrations: 'All integrations',
  moreIntegrations: 'More integrations',
  noMatchTitle: 'No matching integrations',
  noMatchDescription: 'No integration matches this search. Remove a filter to widen the results.',
  clearFilters: 'Clear filters',
  configure: 'Configure',
  install: 'Install',
  tileActionAriaLabel: (action: string, name: string) => `${action} ${name}`,

  propertyName: 'Name',
  propertyPublisher: 'Publisher',
  propertyCategory: 'Category',
  propertyContext: 'Context',
  propertyStatus: 'Status',
  contextApplication: 'Application',
  contextFirewall: 'Firewall',
  statusInstalled: 'Installed',
  statusAvailable: 'Available',

  installingToast: (name: string, application: string) => `Installing ${name} on ${application}…`,
  installingToastDescription: 'It keeps running while you work elsewhere.',
  installedToast: (name: string, application: string) => `${name} is installed on ${application}.`,
  installedToastDescription: 'It runs from the next request to the application.',
  openApplication: 'Open application',
  failedToast: (name: string, application: string) => `${name} wasn't installed on ${application}.`,
  edit: 'Edit',
  reinstall: 'Reinstall',

  installFormAriaLabel: (name: string) => `Install ${name}`,
  byVendor: 'by',
  installedAlert: (name: string, application: string) =>
    `${name} is installed on ${application}. It runs from the next request.`,
  failedAlert: (name: string, application: string, reason: string) =>
    `${name} wasn't installed on ${application}. ${reason}`,
  chooseAnotherApplication: 'Choose another application',
  detailsAriaLabel: 'Integration details',
  detailPublisher: 'Publisher',
  detailCategory: 'Category',
  detailContext: 'Context',
  detailVersion: 'Version',
  detailLatestVersion: 'Latest version',
  detailUpdated: 'Updated',
  detailInstalledOn: 'Installed on',
  overview: 'Overview',
  overviewBody:
    'Installing adds a function instance to the application you choose and one rule that runs it. Its settings can be changed at any time from Configure.',
  permissions: 'Permissions',
  permissionReadRules: 'Read the application’s rules',
  permissionAddInstance: 'Add a function instance to the application',
  permissionAddRule: 'Add one rule that runs the function',
  installOnAnother: 'Install on another application',
  application: 'Application',
  selectApplication: 'Select an application',
  applicationRequired: (name: string) => `Select the application to install ${name} on.`,
  applicationDescription: 'The integration runs on every request to this application.',
  installedEverywhere: (name: string) => `${name} is installed on every application.`,
  drawerShortcutGroup: 'Drawer',

  breadcrumb: 'Breadcrumb',
  backToWaitingRoom: 'Back to Waiting Room',
  configureTitle: 'Configure Waiting Room',
  configureDescription:
    'Settings of Waiting Room 1.4.0 on storefront. They apply from the next request.',
  settingsAriaLabel: 'Waiting Room settings',
  settingsInvalid: 'Some settings need a fix before they can be saved.',
  queue: 'Queue',
  queueHint: 'When the queue starts and what visitors see while they wait.',
  queueVisitors: 'Queue visitors',
  queueVisitorsDescription: 'Off lets every visitor in and keeps the settings below.',
  capacity: 'Capacity',
  capacityDescription: 'Requests per second let through. Above it, new visitors wait in line.',
  capacityRequired: 'Enter the requests per second to let in.',
  capacityWhole: 'Enter a whole number of 1 or more.',
  queueTitle: 'Queue page title',
  queueTitleRequired: 'Enter the title visitors see while they wait.',
  sessions: 'Sessions',
  sessionsHint: 'How long a visitor who got in keeps their place.',
  sessionLength: 'Session length',
  sessionLengthDescription: 'Shorter sessions free places sooner when visitors leave.',
  session5: '5 minutes',
  session15: '15 minutes',
  session30: '30 minutes',
  session60: '1 hour',
  unsavedChanges: 'Waiting Room settings changed, not saved yet.',
  discard: 'Discard',
  save: 'Save',

  backToMarketplace: 'Back to Marketplace',
  tabOverview: 'Overview',
  tabUsage: 'Usage',
  tabChangelog: 'Changelog',
  tabApplications: 'Applications',
  solutionOverview:
    'When the requests per second pass the capacity you set, new visitors see a queue page with their place and the estimated wait. Visitors already inside are never queued.',
  whatItNeeds: 'What it needs',
  needsCookie: "Read the visitor's session cookie.",
  needsQueuePage: 'Answer requests with the queue page.',
  setCapacity: 'Set the capacity',
  setCapacityBefore: 'Open Configure on the application and set',
  setCapacityAfter:
    'to the requests per second your origin serves comfortably. Start at 80 percent of your measured peak.',
  fasterTitle: 'Let people in faster',
  fasterBefore: 'Lower',
  fasterAfter: 'so visitors who left free their place sooner.',
  testIt: 'Test it',
  testItBody:
    'Set the capacity to 1 on a preview environment and open the application in two browsers; the second one sees the queue page.',
  versionHistory: 'Version history',
  latest: 'Latest',
  runningApplications: 'Applications running this integration',
  columnApplication: 'Application',
  columnVersion: 'Version',
  columnStatus: 'Status',
  update: 'Update',
  updateAvailable: 'Update available',
  upToDate: 'Up to date',
  updateTo: (version: string) => `Update to ${version}`,
  installAside: 'Install',
  installOrUpdate: 'Install or update',
  outdatedDescription: 'Applications on an older version show Update available.'
}

export type MarketplaceCopy = typeof MARKETPLACE_COPY
```

## `parts/configure-page.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from '../marketplace-copy'
  import { sampleWaitingRoomSettings } from '../sample'

  /** The Waiting Room settings the form edits, and the values Save sends. */
  export interface WaitingRoomSettings {
    enabled: boolean
    /** Requests per second let in, as typed. */
    capacity: string
    title: string
    /** Session length in minutes. */
    session: string
  }

  const props = withDefaults(
    defineProps<{
      /** The saved settings; a new value after a save resets what Discard returns to. Left out, the sample renders. */
      settings?: WaitingRoomSettings
      /** The save is in flight: Discard locks and Save spins. */
      loading?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<MarketplaceCopy>
    }>(),
    { settings: undefined, loading: false, labels: () => ({}) }
  )

  const emit = defineEmits<{
    /** A valid Save: run the request, then pass the saved settings back as `settings`. */
    submit: [values: WaitingRoomSettings]
  }>()

  interface FormErrors {
    capacity?: string
    title?: string
  }

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const sessionOptions = computed(() => [
    { value: '5', label: copy.value.session5 },
    { value: '15', label: copy.value.session15 },
    { value: '30', label: copy.value.session30 },
    { value: '60', label: copy.value.session60 }
  ])

  const saved = computed(() => props.settings ?? sampleWaitingRoomSettings)
  const form = reactive({ ...saved.value })
  const dirty = computed(() => JSON.stringify(form) !== JSON.stringify(saved.value))
  const submitted = ref(false)
  const saving = computed(() => props.loading)
  const formEl = ref<HTMLElement | null>(null)

  const errors = computed((): FormErrors => {
    if (!submitted.value) return {}
    const out: FormErrors = {}
    const capacity = Number(form.capacity)
    if (!form.capacity.trim()) out.capacity = copy.value.capacityRequired
    else if (!Number.isInteger(capacity) || capacity < 1) out.capacity = copy.value.capacityWhole
    if (!form.title.trim()) out.title = copy.value.queueTitleRequired
    return out
  })

  const discard = () => {
    Object.assign(form, saved.value)
    submitted.value = false
  }

  const save = () => {
    submitted.value = true
    if (saving.value) return
    if (Object.keys(errors.value).length) {
      nextTick(() => formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    emit('submit', { ...form })
  }

  watch(saved, (next) => {
    Object.assign(form, next)
    submitted.value = false
  })

  const onSaveShortcut = () => {
    if (!dirty.value || saving.value) return
    save()
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-h-full flex-col">
      <nav
        :aria-label="copy.breadcrumb"
        class="pt-(--layout-group-gap)"
      >
        <Link
          href="/marketplace/waiting-room"
          :label="copy.backToWaitingRoom"
          size="medium"
        />
      </nav>
      <PageHeader
        :title="copy.configureTitle"
        :description="copy.configureDescription"
      />

      <form
        ref="formEl"
        class="layout-section-start flex min-w-0 flex-col pb-(--layout-boundary-end)"
        novalidate
        :aria-label="copy.settingsAriaLabel"
        @submit.prevent="save"
      >
        <Alert
          v-if="Object.keys(errors).length"
          severity="danger"
          :label="copy.settingsInvalid"
        />

        <SettingsGroup
          :label="copy.queue"
          :hint="copy.queueHint"
        >
          <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
            <Item.List>
              <SettingsRow
                :title="copy.queueVisitors"
                :description="copy.queueVisitorsDescription"
                variant="compact"
              >
                <Switch
                  v-model="form.enabled"
                  :aria-label="copy.queueVisitors"
                  :disabled="saving"
                />
              </SettingsRow>
            </Item.List>
            <Field
              required
              :invalid="Boolean(errors.capacity)"
              :disabled="saving || !form.enabled"
            >
              <Field.Label>{{ copy.capacity }}</Field.Label>
              <Input
                v-model="form.capacity"
                size="large"
                inputmode="numeric"
                autocomplete="off"
              />
              <Field.Error v-if="errors.capacity">{{ errors.capacity }}</Field.Error>
              <Field.Description v-else>{{ copy.capacityDescription }}</Field.Description>
            </Field>
            <Field
              required
              :invalid="Boolean(errors.title)"
              :disabled="saving || !form.enabled"
            >
              <Field.Label>{{ copy.queueTitle }}</Field.Label>
              <Input
                v-model="form.title"
                size="large"
                autocomplete="off"
              />
              <Field.Error v-if="errors.title">{{ errors.title }}</Field.Error>
            </Field>
          </div>
        </SettingsGroup>

        <SettingsGroup
          :label="copy.sessions"
          :hint="copy.sessionsHint"
        >
          <Field :disabled="saving || !form.enabled">
            <Field.Label>{{ copy.sessionLength }}</Field.Label>
            <Select
              v-model="form.session"
              size="large"
            >
              <Select.Trigger class="w-full" />
              <Select.Content>
                <Select.Item
                  v-for="option in sessionOptions"
                  :key="option.value"
                  :value="option.value"
                  >{{ option.label }}</Select.Item
                >
              </Select.Content>
            </Select>
            <Field.Description>{{ copy.sessionLengthDescription }}</Field.Description>
          </Field>
        </SettingsGroup>
      </form>

      <SaveBar
        v-if="dirty"
        shortcut="meta+s"
        @save="onSaveShortcut"
      >
        {{ copy.unsavedChanges }}
        <template #actions>
          <Button
            type="button"
            :label="copy.discard"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="discard"
          />
          <Button
            type="button"
            variant="primary"
            size="medium"
            :loading="saving"
            @click="save"
            :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
          >
            {{ copy.save }}
            <span
              v-if="shortcutsEnabled"
              class="pointer-coarse:hidden"
              aria-hidden="true"
              data-testid="shortcut-hint"
            >
              <Kbd
                meta
                size="small"
                >S</Kbd
              >
            </span>
          </Button>
        </template>
      </SaveBar>
    </div>
  </div>
</template>
```

## `parts/integration-drawer.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from '../marketplace-copy'
  import type { MarketplaceIntegration } from '../view-marketplace.vue'

  export interface IntegrationDrawerRun {
    /** idle, running, succeeded or failed. */
    state: string
    /** The application of the last run. */
    application: string
    /** Why the last run failed. */
    reason: string
  }

  export interface IntegrationDrawerProps {
    /** The integration the drawer shows. */
    integration: MarketplaceIntegration
    /** Display text of where it runs. */
    contextLabel: string
    /** The applications it can still be installed on. */
    available: string[]
    /** The install request is in flight. */
    installing?: boolean
    /** The application field shows its error. */
    invalid?: boolean
    /** The last install run. */
    run: IntegrationDrawerRun
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<MarketplaceCopy>
  }

  const props = withDefaults(defineProps<IntegrationDrawerProps>(), {
    installing: false,
    invalid: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  const application = defineModel<string>('application', { default: '' })

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const installEl = ref<HTMLElement | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const submitLabel = computed(() =>
    props.run.state === 'failed' && application.value === props.run.application
      ? copy.value.reinstall
      : copy.value.install
  )

  const chooseApplication = () =>
    installEl.value?.querySelector<HTMLElement>('[role="combobox"], button')?.focus()

  useShortcuts({
    keys: 'meta+enter',
    label: () => submitLabel.value,
    group: copy.value.drawerShortcutGroup,
    element: formEl,
    when: () => open.value && props.available.length > 0 && !props.installing,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.installFormAriaLabel(integration.name)"
        novalidate
        @submit.prevent="(event: Event) => emit('submit', event)"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 items-center gap-(--spacing-sm)">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
            >
              <i
                :class="integration.logo"
                class="text-body-lg leading-none text-(--text-default)"
                aria-hidden="true"
              />
            </span>
            <div
              class="flex min-w-0 flex-col outline-none"
              tabindex="-1"
              data-autofocus
            >
              <DrawerTitle>{{ integration.name }}</DrawerTitle>
              <span class="text-body-xs text-(--text-muted)"
                >{{ copy.byVendor }} <bdi>{{ integration.vendor }}</bdi></span
              >
            </div>
          </div>
        </PanelHeader>

        <PanelBody>
          <div class="flex flex-col gap-(--layout-section-gap)">
            <Alert
              key="alert-1"
              v-if="run.state === 'succeeded'"
              severity="success"
              :label="copy.installedAlert(integration.name, run.application)"
            />
            <Alert
              key="alert-2"
              v-else-if="run.state === 'failed'"
              severity="danger"
              :label="copy.failedAlert(integration.name, run.application, run.reason)"
              :action-label="available.length ? copy.chooseAnotherApplication : ''"
              @action="chooseApplication"
            />

            <p class="m-0 text-body-sm text-(--text-muted)">{{ integration.description }}</p>

            <KeyValueList
              :columns="2"
              :aria-label="copy.detailsAriaLabel"
            >
              <KeyValueList.Item :label="copy.detailPublisher"
                ><bdi>{{ integration.vendor }}</bdi></KeyValueList.Item
              >
              <KeyValueList.Item :label="copy.detailCategory">{{
                integration.category
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailContext">{{ contextLabel }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailVersion">{{
                integration.version
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailUpdated">{{
                integration.updated
              }}</KeyValueList.Item>
              <KeyValueList.Item
                v-if="integration.installedOn.length"
                :label="copy.detailInstalledOn"
                >{{ integration.installedOn.join(', ') }}</KeyValueList.Item
              >
            </KeyValueList>

            <section
              class="flex flex-col gap-(--layout-group-gap)"
              aria-labelledby="integration-overview"
            >
              <h3
                id="integration-overview"
                class="text-heading-2xs text-(--text-default)"
              >
                {{ copy.overview }}
              </h3>
              <p class="m-0 text-body-sm text-(--text-default)">{{ copy.overviewBody }}</p>
            </section>

            <section
              class="flex flex-col gap-(--layout-group-gap)"
              aria-labelledby="integration-permissions"
            >
              <h3
                id="integration-permissions"
                class="text-heading-2xs text-(--text-default)"
              >
                {{ copy.permissions }}
              </h3>
              <ul class="m-0 flex list-none flex-col gap-(--spacing-sm) p-0">
                <li
                  v-for="permission in [
                    copy.permissionReadRules,
                    copy.permissionAddInstance,
                    copy.permissionAddRule
                  ]"
                  :key="permission"
                  class="flex items-center gap-(--spacing-sm) text-body-sm text-(--text-muted)"
                >
                  <i
                    class="az az-check shrink-0 text-(--success-foreground)"
                    aria-hidden="true"
                  />
                  {{ permission }}
                </li>
              </ul>
            </section>

            <section
              ref="installEl"
              class="flex flex-col gap-(--layout-group-gap)"
              aria-labelledby="integration-install"
            >
              <h3
                id="integration-install"
                class="text-heading-2xs text-(--text-default)"
              >
                {{ integration.installedOn.length ? copy.installOnAnother : copy.install }}
              </h3>
              <Field
                v-if="available.length"
                :invalid="invalid"
                :disabled="installing"
                required
              >
                <Field.Label>{{ copy.application }}</Field.Label>
                <Select
                  v-model="application"
                  size="medium"
                  :placeholder="copy.selectApplication"
                >
                  <Select.Trigger class="w-full" />
                  <Select.Content>
                    <Select.Item
                      v-for="app in available"
                      :key="app"
                      :value="app"
                      >{{ app }}</Select.Item
                    >
                  </Select.Content>
                </Select>
                <Field.Error v-if="invalid">
                  {{ copy.applicationRequired(integration.name) }}
                </Field.Error>
                <Field.Description v-else>
                  {{ copy.applicationDescription }}
                </Field.Description>
              </Field>
              <p
                v-else
                class="m-0 text-body-sm text-(--text-muted)"
              >
                {{ copy.installedEverywhere(integration.name) }}
              </p>
            </section>
          </div>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              v-if="integration.installedOn.length"
              :label="copy.configure"
              icon="az az-settings"
              variant="outline"
              size="medium"
              :href="`/marketplace/${integration.id}/configure`"
            />
            <Button
              key="button-2"
              v-if="available.length"
              variant="primary"
              size="medium"
              type="submit"
              :loading="installing"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ submitLabel }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
```

## `parts/integration-tiles-loading.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'
</script>

<template>
  <ul class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 sm:grid-cols-2 xl:grid-cols-3">
    <li
      v-for="tile in 6"
      :key="tile"
      class="flex min-w-0"
    >
      <Card class="w-full">
        <template #default>
          <div class="flex flex-col gap-(--spacing-md)">
            <div class="flex items-start gap-(--spacing-md)">
              <Skeleton
                width="2.5rem"
                height="2.5rem"
              />
              <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
                <Skeleton
                  width="50%"
                  height="1rem"
                />
                <Skeleton height="0.875rem" />
                <Skeleton
                  width="75%"
                  height="0.875rem"
                />
              </div>
            </div>
            <div class="flex items-center justify-between">
              <Skeleton
                width="5rem"
                height="1.25rem"
              />
              <Skeleton
                width="4.5rem"
                height="2rem"
              />
            </div>
          </div>
        </template>
      </Card>
    </li>
  </ul>
</template>
```

## `parts/solution-page.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import Field from '@aziontech/ui/field'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import Tabs from '@aziontech/ui/tabs'
  import Tag from '@aziontech/ui/tag'
  import { computed, reactive, ref, watch } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from '../marketplace-copy'
  import {
    sampleSolution,
    sampleSolutionApplications,
    sampleSolutionChangelog,
    sampleSolutionInstalls
  } from '../sample'

  /** An application that runs the integration, at the version it has. */
  export interface SolutionInstall {
    application: string
    version: string
  }

  const props = withDefaults(
    defineProps<{
      /** The applications that run the integration. Left out, the sample renders. */
      installs?: SolutionInstall[]
      /** The application an install or update is running on; empty when none runs. */
      running?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<MarketplaceCopy>
    }>(),
    { installs: undefined, running: '', labels: () => ({}) }
  )

  const emit = defineEmits<{
    /** Install, or Update on an outdated row: run it, set `running`, then pass the new `installs`. */
    install: [application: string, updating: boolean]
  }>()

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const integration = sampleSolution
  const changelog = sampleSolutionChangelog

  const installs = computed(() => props.installs ?? sampleSolutionInstalls)
  const APPLICATIONS = sampleSolutionApplications
  const installedVersion = (app: string) =>
    installs.value.find((item) => item.application === app)?.version
  const outdated = (app: string) => {
    const version = installedVersion(app)
    return Boolean(version) && version !== integration.version
  }
  const options = computed(() =>
    APPLICATIONS.map((app) => ({
      value: app,
      installed: Boolean(installedVersion(app)),
      outdated: outdated(app)
    }))
  )

  const activeTab = ref('overview')
  const form = reactive({ application: '' })
  const showErrors = ref(false)
  const applicationInvalid = computed(() => showErrors.value && !form.application)
  const running = computed(() => props.running)

  const runOn = (app: string) => emit('install', app, outdated(app))

  watch(running, (now, before) => {
    if (!before || now) return
    form.application = ''
    showErrors.value = false
  })

  const submit = () => {
    showErrors.value = true
    if (!form.application || running.value) return
    runOn(form.application)
  }

  const columns = computed(() => [
    {
      accessorKey: 'application',
      header: copy.value.columnApplication,
      principal: true,
      hideable: false
    },
    { accessorKey: 'version', header: copy.value.columnVersion, minWidth: 100 },
    { id: 'state', header: copy.value.columnStatus, minWidth: 150 },
    { id: 'update', header: '', minWidth: 120, hideable: false }
  ])

  const HEADING_CLASS = 'm-0 text-title-sm text-(--text-default)'
  const TEXT_CLASS = 'm-0 text-body-sm text-(--text-default)'
  const CODE_CLASS = 'text-label-code-sm text-(--text-default)'
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-h-full flex-col">
      <nav
        :aria-label="copy.breadcrumb"
        class="pt-(--layout-group-gap)"
      >
        <Link
          href="/marketplace"
          :label="copy.backToMarketplace"
          size="medium"
        />
      </nav>
      <PageHeader
        :title="integration.name"
        :description="integration.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/marketplace/waiting-room"
            target="_blank"
          />
        </template>
      </PageHeader>

      <div
        class="layout-section-start grid min-w-0 grid-cols-1 gap-(--layout-section-gap) lg:grid-cols-[minmax(0,1fr)_var(--container-2xs)]"
      >
        <Tabs v-model="activeTab">
          <Tabs.List>
            <Tabs.Trigger
              value="overview"
              :label="copy.tabOverview"
            />
            <Tabs.Trigger
              value="usage"
              :label="copy.tabUsage"
            />
            <Tabs.Trigger
              value="changelog"
              :label="copy.tabChangelog"
            />
            <Tabs.Trigger
              value="applications"
              :label="copy.tabApplications"
            />
          </Tabs.List>
          <div class="relative isolate w-full">
            <Tabs.Content value="overview">
              <div class="flex max-w-(--container-md) flex-col gap-(--spacing-md)">
                <p :class="TEXT_CLASS">{{ copy.solutionOverview }}</p>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">{{ copy.whatItNeeds }}</h2>
                  <ul class="m-0 flex list-disc flex-col gap-(--spacing-2xs) ps-(--spacing-lg)">
                    <li :class="TEXT_CLASS">{{ copy.needsCookie }}</li>
                    <li :class="TEXT_CLASS">{{ copy.needsQueuePage }}</li>
                  </ul>
                </section>
              </div>
            </Tabs.Content>
            <Tabs.Content value="usage">
              <div class="flex max-w-(--container-md) flex-col gap-(--spacing-md)">
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">{{ copy.setCapacity }}</h2>
                  <p :class="TEXT_CLASS">
                    {{ copy.setCapacityBefore }}
                    <code :class="CODE_CLASS">capacity</code>
                    {{ copy.setCapacityAfter }}
                  </p>
                </section>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">{{ copy.fasterTitle }}</h2>
                  <p :class="TEXT_CLASS">
                    {{ copy.fasterBefore }}
                    <code :class="CODE_CLASS">session_minutes</code>
                    {{ copy.fasterAfter }}
                  </p>
                </section>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">{{ copy.testIt }}</h2>
                  <p :class="TEXT_CLASS">{{ copy.testItBody }}</p>
                </section>
              </div>
            </Tabs.Content>
            <Tabs.Content value="changelog">
              <ol
                class="m-0 flex list-none flex-col gap-(--layout-group-gap) p-0"
                :aria-label="copy.versionHistory"
              >
                <li
                  v-for="(entry, index) in changelog"
                  :key="entry.version"
                  class="flex flex-col gap-(--spacing-xs) border-b border-(--border-muted) pb-(--layout-group-gap) last:border-b-0"
                >
                  <div class="flex flex-wrap items-center gap-(--spacing-xs)">
                    <h2 :class="HEADING_CLASS">
                      {{ entry.version }}
                    </h2>
                    <Tag
                      v-if="index === 0"
                      :label="copy.latest"
                      severity="info"
                      size="small"
                    />
                    <span class="text-body-sm text-(--text-muted)">{{ entry.date }}</span>
                  </div>
                  <ul class="m-0 flex flex-col gap-(--spacing-2xs) ps-(--spacing-lg)">
                    <li
                      v-for="note in entry.notes"
                      :key="note"
                      class="text-body-sm text-(--text-default)"
                    >
                      {{ note }}
                    </li>
                  </ul>
                </li>
              </ol>
            </Tabs.Content>
            <Tabs.Content value="applications">
              <div>
                <Card :padded="false">
                  <template #default>
                    <DataTable
                      :data="installs"
                      :columns="columns"
                      row-key="application"
                      :bordered="false"
                      :aria-label="copy.runningApplications"
                    >
                      <template #cell-state="{ row }">
                        <TableCellStatus
                          :label="outdated(row.application) ? copy.updateAvailable : copy.upToDate"
                          :severity="outdated(row.application) ? 'warning' : 'success'"
                        />
                      </template>
                      <template #header-update>
                        <span class="sr-only">{{ copy.update }}</span>
                      </template>
                      <template #cell-update="{ row }">
                        <Button
                          v-if="outdated(row.application)"
                          :label="copy.updateTo(integration.version)"
                          variant="outline"
                          size="small"
                          :loading="running === row.application"
                          :disabled="Boolean(running) && running !== row.application"
                          @click="runOn(row.application)"
                        />
                      </template>
                    </DataTable>
                  </template>
                </Card>
              </div>
            </Tabs.Content>
          </div>
        </Tabs>

        <aside
          class="flex min-w-0 flex-col gap-(--layout-group-gap)"
          :aria-label="copy.installAside"
        >
          <Card>
            <template #default>
              <form
                class="flex flex-col gap-(--spacing-md)"
                novalidate
                :aria-label="copy.installOrUpdate"
                @submit.prevent="submit"
              >
                <Field
                  required
                  :invalid="applicationInvalid"
                >
                  <Field.Label>{{ copy.application }}</Field.Label>
                  <Select
                    v-model="form.application"
                    size="medium"
                    :placeholder="copy.selectApplication"
                  >
                    <Select.Trigger class="w-full" />
                    <Select.Content>
                      <Select.Item
                        v-for="option in options"
                        :key="option.value"
                        :value="option.value"
                        :disabled="option.installed && !option.outdated"
                      >
                        {{ option.value }}
                        <template
                          v-if="option.installed"
                          #tag
                        >
                          <Tag
                            :label="option.outdated ? copy.updateAvailable : copy.statusInstalled"
                            :severity="option.outdated ? 'warning' : 'success'"
                            size="small"
                          />
                        </template>
                      </Select.Item>
                    </Select.Content>
                  </Select>
                  <Field.Error v-if="applicationInvalid">
                    {{ copy.applicationRequired(integration.name) }}
                  </Field.Error>
                  <Field.Description v-else>
                    {{ copy.outdatedDescription }}
                  </Field.Description>
                </Field>
                <Button
                  type="submit"
                  :label="
                    form.application && outdated(form.application) ? copy.update : copy.install
                  "
                  variant="primary"
                  :loading="Boolean(running)"
                />
              </form>
            </template>
          </Card>
          <KeyValueList :aria-label="copy.detailsAriaLabel">
            <KeyValueList.Item :label="copy.detailPublisher"
              ><bdi>{{ integration.vendor }}</bdi></KeyValueList.Item
            >
            <KeyValueList.Item :label="copy.detailCategory">{{
              integration.category
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailContext">{{
              integration.context
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailLatestVersion">{{
              integration.version
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailUpdated">{{
              integration.updated
            }}</KeyValueList.Item>
          </KeyValueList>
        </aside>
      </div>
    </div>
  </div>
</template>
```

## `parts/featured-integrations.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IntegrationCard from '@aziontech/ui/integration-card'
  import { computed } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from '../marketplace-copy'
  import type { MarketplaceContext, MarketplaceIntegration } from '../view-marketplace.vue'

  export interface FeaturedIntegrationsProps {
    /** The integrations of the Featured row. */
    items: MarketplaceIntegration[]
    /** Display text of each context, shown as the tile badge. */
    contextLabels: Record<MarketplaceContext, string>
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<MarketplaceCopy>
  }

  const props = withDefaults(defineProps<FeaturedIntegrationsProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, integration: MarketplaceIntegration]
  }>()

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const FEATURED_LIST_CLASS =
    '-m-(--spacing-2xs) flex list-none snap-x snap-mandatory scroll-px-(--spacing-2xs) gap-(--spacing-md) ' +
    'overflow-x-auto p-(--spacing-2xs) md:m-0 md:grid md:grid-cols-3 md:overflow-visible md:p-0'
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    aria-labelledby="marketplace-featured"
  >
    <h2
      id="marketplace-featured"
      class="text-title-sm text-(--text-default)"
    >
      {{ copy.featured }}
    </h2>
    <ul
      data-testid="marketplace-featured-list"
      :class="FEATURED_LIST_CLASS"
    >
      <li
        v-for="item in items"
        :key="item.id"
        class="flex w-[85%] min-w-0 shrink-0 snap-start md:w-auto"
      >
        <IntegrationCard
          class="w-full"
          featured
          :title="item.name"
          :vendor="item.vendor"
          :logo="item.logo"
          :description="item.description"
          :badges="[{ label: contextLabels[item.context] }]"
          :installed="item.installedOn.length > 0"
          @select="(event: MouseEvent) => emit('select', event, item)"
        >
          <template #actions>
            <Button
              :label="item.installedOn.length ? copy.configure : copy.install"
              :aria-label="
                copy.tileActionAriaLabel(
                  item.installedOn.length ? copy.configure : copy.install,
                  item.name
                )
              "
              variant="outline"
              size="small"
              @click="(event: MouseEvent) => emit('select', event, item)"
            />
          </template>
        </IntegrationCard>
      </li>
    </ul>
  </section>
</template>
```

## `use-view-marketplace.ts`

```ts
import { toast } from '@aziontech/ui/toast'
import {
  computed,
  type ComputedRef,
  type DeepReadonly,
  type MaybeRefOrGetter,
  onMounted,
  onScopeDispose,
  reactive,
  readonly,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import type { MarketplaceCopy } from './marketplace-copy'
import type { IntegrationDrawerRun } from './parts/integration-drawer.vue'
import type { MarketplaceInstall, MarketplaceIntegration } from './view-marketplace.vue'

export interface UseViewMarketplaceOptions {
  /** The catalog the page shows; a finished install adds its application to the item. */
  catalog: Ref<MarketplaceIntegration[]>
  /** The applications an integration can be installed on. */
  applications: MaybeRefOrGetter<string[]>
  /** Whether the detail drawer is open. */
  detailOpen: Ref<boolean>
  /** The application picked in the install field. */
  application: Ref<string>
  /** Id of the integration the drawer starts on. */
  defaultIntegration: string
  /** The install request is in flight. */
  installing: MaybeRefOrGetter<boolean>
  /** Why the last install failed. */
  error: MaybeRefOrGetter<string>
  /** The application the last install succeeded on. */
  installedApplication: MaybeRefOrGetter<string>
  /** Sends a valid install request. */
  onInstall: (event: Event, payload: MarketplaceInstall) => void
  /** The block copy, for the install toasts. */
  copy: MaybeRefOrGetter<MarketplaceCopy>
}

export interface UseViewMarketplaceReturn {
  /** The integration the drawer shows. */
  selected: ComputedRef<MarketplaceIntegration | undefined>
  /** The applications the selected integration can still be installed on. */
  available: ComputedRef<string[]>
  /** The application field shows its error. */
  applicationInvalid: ComputedRef<boolean>
  /** The last install run. */
  run: DeepReadonly<IntegrationDrawerRun>
  /** Opens the drawer on an integration, resetting the form when it changes. */
  openDetail: (id: string) => void
  /** Validates the form, then sends the install. */
  install: (event: Event) => void
}

const INSTALL_TOAST = 'marketplace-install'

const announceRun = (
  copy: MarketplaceCopy,
  item: MarketplaceIntegration,
  run: IntegrationDrawerRun,
  configure: () => void,
  reinstall: (event: MouseEvent) => void
) => {
  const { application, reason } = run
  if (run.state === 'running')
    toast.loading(copy.installingToast(item.name, application), {
      description: copy.installingToastDescription,
      id: INSTALL_TOAST
    })
  else if (run.state === 'succeeded')
    toast.success(copy.installedToast(item.name, application), {
      description: copy.installedToastDescription,
      id: INSTALL_TOAST,
      closable: true,
      actions: [
        { label: copy.configure, onClick: configure },
        { label: copy.openApplication, onClick: () => toast.dismiss(INSTALL_TOAST) }
      ]
    })
  else
    toast.error(copy.failedToast(item.name, application), {
      description: reason,
      id: INSTALL_TOAST,
      duration: 0,
      closable: true,
      actions: [
        { label: copy.edit, onClick: configure },
        { label: copy.reinstall, onClick: (event: MouseEvent) => reinstall(event) }
      ]
    })
}

interface InstallResults {
  running: () => void
  succeeded: (application: string) => void
  failed: (reason: string) => void
}

interface InstallRunnerState {
  selected: ComputedRef<MarketplaceIntegration | undefined>
  picked: Ref<string>
  showErrors: Ref<boolean>
  detailOpen: Ref<boolean>
  run: IntegrationDrawerRun
  configure: () => void
  install: (event: Event) => void
  copy: MaybeRefOrGetter<MarketplaceCopy>
}

const installRunner = (state: InstallRunnerState): InstallResults & { announce: () => void } => {
  const { selected, picked, showErrors, detailOpen, run, configure, install, copy } = state
  let announced = false
  const announce = () => {
    const item = selected.value
    if (!item || detailOpen.value || run.state === 'idle') {
      toast.dismiss(INSTALL_TOAST)
      return
    }
    if (announced && run.state !== 'running') return
    announced = run.state !== 'running'
    announceRun(toValue(copy), item, run, configure, install)
  }

  const showRunning = () => {
    const item = selected.value
    if (!item) return
    const application = picked.value
    announced = false
    Object.assign(run, { state: 'running', application, reason: '' })
    announce()
  }

  const showSucceeded = (application: string) => {
    const item = selected.value
    if (!item) return
    if (!item.installedOn.includes(application))
      item.installedOn = [...item.installedOn, application]
    picked.value = ''
    showErrors.value = false
    announced = false
    Object.assign(run, { state: 'succeeded', application, reason: '' })
    announce()
  }

  const showFailed = (reason: string) => {
    const item = selected.value
    if (!item) return
    const application = run.application || picked.value
    picked.value = application
    announced = false
    Object.assign(run, { state: 'failed', application, reason })
    announce()
  }

  return { announce, running: showRunning, succeeded: showSucceeded, failed: showFailed }
}

const followInstall = (options: UseViewMarketplaceOptions, show: InstallResults) => {
  watch(
    () => toValue(options.installing),
    (next) => {
      if (next) show.running()
      else if (toValue(options.error)) show.failed(toValue(options.error))
    }
  )
  watch(
    () => toValue(options.error),
    (next) => {
      if (next) show.failed(next)
    }
  )
  watch(
    () => toValue(options.installedApplication),
    (next) => {
      if (next) show.succeeded(next)
    }
  )

  onMounted(() => {
    if (toValue(options.installing)) show.running()
    else if (toValue(options.error)) show.failed(toValue(options.error))
    else if (toValue(options.installedApplication))
      show.succeeded(toValue(options.installedApplication))
  })
}

export function useViewMarketplace(options: UseViewMarketplaceOptions): UseViewMarketplaceReturn {
  const { catalog, detailOpen, application: picked } = options

  const selectedId = ref(options.defaultIntegration || 'request-signer')
  const selected = computed<MarketplaceIntegration | undefined>(
    () => catalog.value.find((item) => item.id === selectedId.value) ?? catalog.value[0]
  )
  const available = computed(() =>
    toValue(options.applications).filter((app) => !selected.value?.installedOn.includes(app))
  )

  const showErrors = ref(false)
  const applicationInvalid = computed(() => showErrors.value && !picked.value)

  const run = reactive<IntegrationDrawerRun>({ state: 'idle', application: '', reason: '' })

  const openDetail = (id: string) => {
    if (selectedId.value !== id) {
      selectedId.value = id
      picked.value = ''
      showErrors.value = false
      Object.assign(run, { state: 'idle', application: '', reason: '' })
    }
    detailOpen.value = true
  }

  const configure = () => {
    toast.dismiss(INSTALL_TOAST)
    openDetail(selectedId.value)
  }

  const install = (event: Event) => {
    showErrors.value = true
    const integration = selected.value
    if (!integration || !picked.value || toValue(options.installing)) return
    options.onInstall(event, { integration, application: picked.value })
  }

  const show = installRunner({
    selected,
    picked,
    showErrors,
    detailOpen,
    run,
    configure,
    install,
    copy: options.copy
  })
  watch(detailOpen, show.announce)
  followInstall(options, show)

  onScopeDispose(() => toast.dismiss(INSTALL_TOAST))

  return {
    selected,
    available,
    applicationInvalid,
    run: readonly(run),
    openDetail,
    install
  }
}
```
