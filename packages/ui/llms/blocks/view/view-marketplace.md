# ViewMarketplace (`view/view-marketplace`)

> The marketplace page: a medium page heading with the outlined Documentation action over the integration catalog, the integrations installed into an existing application (templates live in `view/view-template-browser`): a Featured row of three `featured` `IntegrationCard`s (centred, raised, the context badge in the corner, each with its Install or Configure action) while no filter is set, then More integrations, the rest of the catalog (All integrations, featured ones included, while a filter is set): one `PropertyFilter` (free text over name, publisher and description; Publisher, Category, Context and Status as properties, all in the URL through `useCollection`) over a grid of `IntegrationCard` tiles with the logo, the name, by the publisher, two lines of description, the category badge, the Installed tag and an Install or Configure action. A tile opens the integration in a large right `Drawer` (`v-model:activeKey`, the id of the open integration; empty is closed). Its header carries the logo, the name, by the publisher and the state (Available, Installing on <application>, Installed, Installed everywhere) beside the actions: Configure once it runs somewhere, and Install, or Install on another once installed, a `DropdownMenu` of the applications with the ones that already run it disabled. The body is two columns once the panel is wide enough: the content (the inline outcome `Alert`, the description, Overview and Permissions) and, sticky while it scrolls, a `KeyValueList` of Status, Installed on, Publisher, Category, Context, Version, Updated and Documentation. Install is an async run (`state/state-async-submit`): the Install button shows `loading` and the header says Installing, the outcome lands as an inline `Alert` in the drawer, and once the drawer closes a toast follows the person; success carries Configure and Open application, failure is permanent and carries Edit and Reinstall. A search that matches nothing shows No matching integrations with Clear filters; while the catalog loads the tiles are skeletons. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-marketplace/view-marketplace.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-marketplace")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [Input](../../components/input.md), [IntegrationCard](../../components/integration-card.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellStatus`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), `use-collection`, `use-shortcuts`
- Skills: `azion-ui-lists`, `azion-ui-form`, `azion-ui-errors`, `azion-ui-states`

## Asked as

marketplace; integration catalog; integrations marketplace; install an integration; browse integrations; extensions catalog; plugin catalog; app store page; integration detail; installed integrations; configure integration; marketplace de integrações; catálogo de integrações; instalar integração; loja de extensões

The page where people find something made by Azion or a partner and add it to what they run. It lists integrations, installed into an existing application; templates, which start a new project, live in `view/view-template-browser`. People browse by need ("block bots", "split traffic"), compare by publisher and context, read what an integration does and what it may touch, then install it on one application and keep working while it installs. One `useCollection` call holds the search and the filters; the integration opens in a drawer over the catalog, with its state and the install in the drawer's header; the install reports inline in the drawer and by toast once it closes.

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

### F. Integration drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody` (required)

A large right `Drawer` over the catalog, so the list, the filter and the scroll stay put. `v-model:activeKey` holds the id of the open integration (empty is closed); an app that wants a URL per integration binds it to the route. The drawer opens with focus on its title block (marked `data-autofocus` with `tabindex="-1"`), so the body stays scrolled to its top, and closing it returns focus to the tile.

### G. Drawer header — `Tag`, `StatusIndicator`, `Button`, `DropdownMenu` (required)

`PanelHeader` holds, at the start, the logo square, the name as `DrawerTitle` with the state beside it, and "by" the publisher; at the end, the actions, which wrap under the title when the panel is narrow; then the drawer's own close button. The state is always text: an `Available` neutral `Tag`, `Installing on <application>` as a loading `StatusIndicator`, `Installed` as a success `Tag`, or `Installed everywhere` once no application is left. The actions follow it, one primary at a time:

| State                          | Actions                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------- |
| Installed nowhere              | Install (primary, a menu)                                                        |
| Installing                     | Install `loading`; the menu is disabled                                          |
| Installed on some              | Configure (outlined link to its settings), Install on another (outlined, a menu) |
| Installed on every application | Configure (primary)                                                              |

Install is a `DropdownMenu` (trailing chevron) of every application; the ones that already run the integration show disabled with Already installed as the reason, so choosing an application is the install and nothing installs twice. The permissions are in the drawer before the person opens the menu.

### H. Content — `Alert` (required)

`PanelBody` scrolls and, once the panel is wider than `--container-md` (`@md/panel`), splits into two columns, the content (3fr) and the details (2fr); narrower, the details follow the content. The content opens with the inline half of the state-async-submit outcome: a success `Alert` naming the application ("Rate Guard is installed on storefront. It runs from the next request."), or a danger `Alert` titled with the failure, the server's reason as its text and Reinstall as its action (the same application again; another application is the header menu). Nothing shows while idle or running; the header carries the running state. Then the publisher's description, an "Overview" `h3` over what installing adds to the application, and a "Permissions" `h3` with the list of what the integration may read or add, each line led by a check mark in `--success-mark`.

### I. Integration facts — `KeyValueList`, `StatusIndicator`, `Link` (required)

The second column is an `aside` named Integration details holding a one-column `KeyValueList` that stays in view while the content scrolls (`@md/panel:sticky` at the top of the body): Status (a `StatusIndicator`: Not installed, Installing, Installed), Installed on (the applications, or No application yet), Publisher (in `bdi`), Category, Context, Version, Updated, and Documentation (a `Link` that opens the integration's docs in a new tab).

### J. Solution page — `Card`, `Select`, `Field`, `KeyValueList` (optional)

The drawer's content as a page, for an integration with docs of its own (the variant renders `parts/solution-page.vue`, which adds `Tabs`, `Link`, `Table`, `Tag` and `StatusIndicator`). A `Link` back to Marketplace, the `PageHeader`, then `Tabs` for Overview (what it does and what it needs, under section headings smaller than the page title), Usage (how to set it up, with the setting names in code), Changelog (an ordered version history, newest first, `Latest` as an info `Tag`) and Applications (a `Table` of the applications running it with their version, `TableCellStatus` Up to date or Update available, and an `Update to <version>` button). Beside it, an install card: a required Application `Select` whose options carry an `Installed` or `Update available` `StatusIndicator` (installed and current ones are disabled) and a submit that reads Install or Update; under it the facts in `KeyValueList`. Install and Update are async runs with the same toast as the drawer (Configure, Open application). The page takes `installs` (`SolutionInstall[]`) and `running` (the application a run is on) and emits `install` (application, updating); the app runs it, raises the toasts and passes the new `installs`. The variant simulates the run.

### K. Configure screen — `Field`, `Select`, `Alert`, `Button` (optional)

The settings of one installed integration on one application (the variant renders `parts/configure-page.vue`, which adds `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Switch`, `Input`, `Select` and `SaveBar`). Each `SettingsGroup` holds a flush `Card` with an `Item.List` of `SettingsRow`s, so a line separates every setting: the on/off setting is a compact row, Capacity, Queue page title and Session length are field rows. Errors follow `state/state-form-validation` (SectionRejected): nothing is red before Save; after it a danger `Alert` above and a `FieldError` under each field, focus on the first. Changes raise the floating `SaveBar` with Discard and Save, the one every settings page uses. Saving settings is not a deploy, so the toast has no Edit or Redeploy.

`parts/configure-page.vue` takes `settings` (`WaitingRoomSettings`, the saved values; a new value after a save resets what Discard returns to) and `loading`, and emits `submit` with the values; the app saves, confirms with the success toast and passes the saved `settings` back. The variant simulates the save.

### L. Loading catalog — `Card`, `Skeleton` (required)

While `loading` is set, the Featured row and the heading of All integrations give way to one band that is `aria-busy` and named Loading integrations: the disabled `PropertyFilter` over six `Card`s holding `Skeleton` shapes (mark, name, two lines, the badge and the action), in the grid of the tiles.

### Install toast — through `toast`

Raised through `toast` with one id for the install, so progress turns into the outcome in place, and only while the drawer is closed: with it open, the header and the inline `Alert` carry the run, so no toast covers them; closing the drawer raises the toast for the run (an outcome once). Progress is `toast.loading` ("Installing Rate Guard on storefront…", "It keeps running while you work elsewhere."). Success is `toast.success`, closable, with Configure (reopens the drawer) and Open application. Failure is `toast.error` with `duration: 0`, closable, with Edit (reopens the drawer) and Reinstall. Leaving the block dismisses it. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing and runs no install itself. `MarketplaceIntegration`, `MarketplaceInstall` and `MarketplaceProps` are exported from `view-marketplace.vue`, and `sample.ts` holds the sample catalog and applications the block renders when `integrations` and `applications` are left out (the catalog never while `loading` is set).

| Prop                   | Type                       | What it does                                                                                                              |
| ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `integrations`         | `MarketplaceIntegration[]` | The catalog; the search, the properties, Featured and the tiles run on it in the browser.                                 |
| `applications`         | `string[]`                 | The applications an integration can be installed on; the Install menu lists them, the ones it runs on disabled.           |
| `loading`              | `boolean`                  | The catalog is loading: the search disables and six skeleton tiles hold the grid.                                         |
| `installing`           | `boolean`                  | The install request is in flight: Install spins, the header says Installing and the toast follows once the drawer closes. |
| `error`                | `string`                   | Why the last install failed: the danger `Alert` with Reinstall and the permanent failure toast.                           |
| `installedApplication` | `string`                   | The application the last install succeeded on: the success `Alert`, the Installed tag and the success toast.              |
| `defaultText`          | `string`                   | Search text the filter starts with, shown as a free-text token.                                                           |
| `activeKey`            | `string` (`v-model`)       | Id of the integration whose drawer is open; empty closes it. Bind it to the route to give each its URL.                   |
| `defaultApplication`   | `string`                   | Application a run already in flight, failed or finished was started on.                                                   |

| Event              | Payload                                 | When                                                          |
| ------------------ | --------------------------------------- | ------------------------------------------------------------- |
| `select`           | `(event, integration)`                  | A tile, or its Install or Configure button, opens the drawer. |
| `update:activeKey` | `string`                                | The drawer opens on an integration, or closes.                |
| `install`          | `(event, { integration, application })` | An application chosen in the Install menu, or Reinstall.      |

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
- Open the integration in a drawer so the catalog, the filter and the scroll stay put; give its header the state and the install, and its body the content beside the sticky details.
- Show the permissions in the drawer before Install, and the target as a menu of applications with the installed ones disabled.
- Treat install as an async run: `loading` on Install, a progress toast, then the outcome as a toast and an inline `Alert`, with actions that fit an integration (Configure, Open application; Edit, Reinstall).
- Keep the failure toast until the person closes it.

## Don't

- Don't install from the tile in one click; the person opens the drawer, sees the permissions and picks the application.
- Don't put the install in a form at the bottom of the drawer; it is the header's Install menu.
- Don't point the outcome at a list of runs ("View installs", "View deployments"); the toast carries Configure or Edit and Reinstall.
- Don't use "Retry" or "Try again" for a failed install; the action is Reinstall.
- Don't offer Install for an application that already runs the integration; it shows disabled in the menu, and Install leaves the header once every application runs it.
- Don't badge every tile with more than one tag beside Installed; the publisher and the category are enough to compare.
- Don't add a Templates tab or template tiles; link to `view/view-template-browser` instead.
- Don't use `featured` for every integration tile; it marks the short Featured row only.

## Copy

- **Title:** "Marketplace". Description: "Find integrations that run on your applications."
- **Sections:** "Featured", "More integrations" ("All integrations" while a filter is set).
- **Filter:** placeholder and `aria-label` "Search integrations".
- **Tile action:** "Install" or "Configure"; its `aria-label` adds the name.
- **Drawer:** the name, "by <publisher>", the state "Available", "Installing on <application>", "Installed" or "Installed everywhere", the actions "Configure", "Install" or "Install on another", the sections "Overview" and "Permissions", the details "Status", "Installed on" ("No application yet"), "Publisher", "Category", "Context", "Version", "Updated", "Documentation" ("Read the docs"); a disabled application reads "Already installed".
- **Progress toast:** "Installing <name> on <application>…" / "It keeps running while you work elsewhere."
- **Success:** toast "<name> is installed on <application>." / "It runs from the next request to the application.", actions "Configure" and "Open application"; the inline `Alert` says the same in one line.
- **Failure:** toast "<name> wasn't installed on <application>." with the reason as a full sentence, actions "Edit" and "Reinstall"; the inline `Alert` is titled the same, carries the reason and "Reinstall".
- **No match:** "No matching integrations", "No integration matches this search. Remove a filter to widen the results.", "Clear filters".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main` landmark; the `PageHeader` title is the only `h1`, each section heading an `h2`, each tile name an `h3`.
- The drawer traps focus, is named by `DrawerTitle`, closes on Escape and returns focus to what opened it. It opens with focus on its title block, not on an action, so the body stays scrolled to its top. The details are a named `aside` landmark.
- Each tile's target is a real button named by the integration; the action button sits above it and is named with the integration, so "Install" is never ambiguous in a list.
- The Installed state is text in a `Tag`, never colour alone.
- `/` focuses the integrations search from anywhere on the page, except while typing in a field.
- The Install menu is a `DropdownMenu`: arrows move, `Enter` installs on the application, `Esc` closes and returns focus to Install; a disabled application keeps its reason readable.
- Toasts never take focus and are announced politely, the failure toast assertively; the failure toast stays until closed and its actions are reachable by keyboard.
- In Configure, `⌘ S` (`Ctrl S` off Apple) saves the settings while the `SaveBar` shows unsaved changes, the same as Save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: `integrations`, or the sample; Featured, More integrations, the filter and the tiles; a tile opens the drawer and an application in its Install menu emits `install`; `installing`, `error` and `installedApplication` show its outcome.
- Detail: `activeKey="request-signer"`; the drawer on Request Signer, Available, with the primary Install menu, the content and the sticky details.
- Installing: `installing`, with `defaultApplication="storefront"`; the header reads Installing on storefront, Install is `loading` and the details say Installing.
- Installed: `installedApplication="storefront"`; Request Signer is installed on storefront; the success Alert, the Installed tag, Configure and Install on another, storefront under Installed on; once the drawer closes, the success toast with Configure and Open application.
- AlreadyInstalled: `activeKey="waiting-room"`; Waiting Room runs on storefront: the Installed tag, Configure and Install on another with storefront disabled.
- InstallError: `error`, with `defaultApplication="checkout"`; the install on checkout failed; the danger Alert with the reason and Reinstall; once the drawer closes, the permanent toast with Edit and Reinstall.
- NoMatch: `defaultText="kubernetes"`; the integration search "kubernetes" matches nothing; the Featured row hides and the empty state offers Clear filters.
- Loading: `loading`; the search is disabled and six `Skeleton` integration tiles hold the grid in a band that is `aria-busy`.
- SolutionPage: Waiting Room as a page, storefront on 1.3.0 (Update available) and checkout on 1.4.0.
- Configure: Waiting Room settings on storefront, with the SaveBar after a change.

## Related

- `view/view-template-browser`: the one template catalog, grouped by category, with a filter and a README preview.
- `create/create-deploy-template`: where a template's Deploy leads.
- `state/state-async-submit`: the toast and inline outcome every install follows.
- `state/state-form-validation` (SectionRejected): the field, section and toast placement of a form error.
- `IntegrationCard` and `useCollection`: see `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the code below)
- `Detail` — The drawer open on Request Signer: Available in the header with the primary Install menu, the description, Overview and Permissions beside the sticky details.
- `Installing` — Install is running on storefront: the header reads Installing on storefront, the Install button shows loading and the details say Installing.
- `Installed` — The install succeeded on storefront: the success Alert at the top of the content, the Installed tag, Configure beside Install on another, storefront under Installed on, and the success toast once the drawer closes.
- `AlreadyInstalled` — An integration that already runs on storefront (Waiting Room): the Installed tag, Configure and the outlined Install on another menu, with storefront disabled in it.
- `InstallError` — The install failed on checkout: the danger Alert with the reason and Reinstall at the top of the content, and the permanent toast with Edit and Reinstall once the drawer closes.
- `NoMatch` — The Integrations tab with a search that matches no integration: the Featured row hides, the token stays and a medium EmptyState offers Clear filters.
- `Loading` — The catalog is loading: the integration search is disabled and skeleton integration tiles hold the grid.
- `SolutionPage` — The integration as a full page (Waiting Room): a Back to Marketplace `Link`, the `PageHeader`, `Tabs` for Overview, Usage, Changelog (version history, Latest marked) and Applications (a `Table` of the applications running it, `TableCellStatus` Up to date or Update available and an Update to <version> action), beside an install card whose Application `Select` marks each application Installed or Update available with a `StatusIndicator`. Install and Update are async runs that end in a toast with Configure and Open application.
- `Configure` — The screen behind Configure: the integration's settings on one application (Queue visitors `Switch`, Capacity and Queue page title fields, Session length `Select`) as `SettingsRow`s in a flush `Card` per `SettingsGroup`, errors after Save with a summary `Alert`, and the floating `SaveBar` with Discard and Save; saving is not a deploy, so its toast has no Redeploy.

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

  export interface MarketplaceProps {
    /** The catalog; filtered in the browser. Left out, the sample renders. */
    integrations?: MarketplaceIntegration[]
    /** The applications an integration can be installed on. Left out, the sample renders. */
    applications?: string[]
    /** The catalog is loading: the search disables and skeleton tiles hold the grid. */
    loading?: boolean
    /** The install request is in flight: Install spins in the drawer and the progress toast follows once it closes. */
    installing?: boolean
    /** Why the last install failed, shown in the danger alert and the failure toast with Reinstall. */
    error?: string
    /** The application the last install succeeded on; the drawer and a toast confirm it. */
    installedApplication?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Application a run already in flight, failed or finished was started on. */
    defaultApplication?: string
  }

  const props = withDefaults(defineProps<MarketplaceProps>(), {
    integrations: undefined,
    applications: undefined,
    loading: false,
    installing: false,
    error: '',
    installedApplication: '',
    defaultText: '',
    defaultApplication: ''
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, integration: MarketplaceIntegration]
    install: [event: Event, payload: MarketplaceInstall]
  }>()

  const activeKey = defineModel<string>('activeKey', { default: '' })

  defineSlots<{
    /** The catalog's page header; left out, the block's own title, description and Documentation link. */
    header(): unknown
  }>()

  const CONTEXTS: Record<MarketplaceContext, string> = {
    application: 'Application',
    firewall: 'Firewall'
  }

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
    { key: 'name', label: 'Name' },
    {
      key: 'vendor',
      label: 'Publisher',
      options: unique('vendor').map((value) => ({ value }))
    },
    {
      key: 'category',
      label: 'Category',
      options: unique('category').map((value) => ({ value }))
    },
    {
      key: 'context',
      label: 'Context',
      options: Object.entries(CONTEXTS).map(([value, label]) => ({ value, label }))
    },
    {
      key: 'status',
      label: 'Status',
      options: [
        { value: 'installed', label: 'Installed' },
        { value: 'available', label: 'Available' }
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

  const { selected, run, install } = useViewMarketplace({
    catalog,
    activeKey,
    defaultApplication: props.defaultApplication,
    installing: () => props.installing,
    error: () => props.error,
    installedApplication: () => props.installedApplication,
    onInstall: (event, payload) => emit('install', event, payload)
  })

  const detailOpen = computed({
    get: () => activeKey.value !== '',
    set: (next: boolean) => {
      if (!next) activeKey.value = ''
    }
  })

  const onSelect = (event: MouseEvent, item: MarketplaceIntegration) => {
    activeKey.value = item.id
    emit('select', event, item)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <slot name="header">
        <PageHeader
          title="Marketplace"
          description="Find integrations that run on your applications."
        >
          <template #actions>
            <Button
              label="Documentation"
              aria-label="Documentation (opens in a new tab)"
              icon="az az-book"
              variant="outline"
              size="medium"
              href="https://example.com/docs/marketplace"
              target="_blank"
            />
          </template>
        </PageHeader>
      </slot>

      <div class="layout-section-start flex flex-1 flex-col">
        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <section
            v-if="loading"
            class="flex min-w-0 flex-col gap-(--layout-group-gap) pt-(--layout-group-gap)"
            aria-busy="true"
            aria-label="Loading integrations"
          >
            <PropertyFilter
              v-bind="propertyFilterProps"
              placeholder="Search integrations"
              aria-label="Search integrations"
              disabled
            />
            <IntegrationTilesLoading />
          </section>
          <div
            v-else
            class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) pt-(--layout-group-gap)"
          >
            <FeaturedIntegrations
              v-if="!filtersActive"
              :items="featured"
              :context-labels="CONTEXTS"
              @select="onSelect"
            />

            <section
              class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)"
              aria-labelledby="marketplace-all"
            >
              <h2
                id="marketplace-all"
                class="text-title-sm text-(--text-default)"
              >
                {{ filtersActive ? 'All integrations' : 'More integrations' }}
              </h2>
              <PropertyFilter
                v-bind="propertyFilterProps"
                placeholder="Search integrations"
                aria-label="Search integrations"
              />

              <EmptyState
                :heading-level="3"
                v-if="status === 'no-match'"
                size="medium"
                class="flex-1"
                icon="az az-filter-off"
                title="No matching integrations"
                description="No integration matches this search. Remove a filter to widen the results."
              >
                <template #actions>
                  <Button
                    label="Clear filters"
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
                  :data-integration="item.id"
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
                        :label="item.status === 'installed' ? 'Configure' : 'Install'"
                        :aria-label="`${item.status === 'installed' ? 'Configure' : 'Install'} ${item.name}`"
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
      :integration="selected"
      :context-label="CONTEXTS[selected.context]"
      :applications="applications"
      :run="run"
      @install="install"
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

## `parts/configure-page.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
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
    }>(),
    { settings: undefined, loading: false }
  )

  const emit = defineEmits<{
    /** A valid Save: run the request, then pass the saved settings back as `settings`. */
    submit: [values: WaitingRoomSettings]
  }>()

  interface FormErrors {
    capacity?: string
    title?: string
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const SESSION_OPTIONS = [
    { value: '5', label: '5 minutes' },
    { value: '15', label: '15 minutes' },
    { value: '30', label: '30 minutes' },
    { value: '60', label: '1 hour' }
  ]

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
    if (!form.capacity.trim()) out.capacity = 'Enter the requests per second to let in.'
    else if (!Number.isInteger(capacity) || capacity < 1)
      out.capacity = 'Enter a whole number of 1 or more.'
    if (!form.title.trim()) out.title = 'Enter the title visitors see while they wait.'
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
        aria-label="Breadcrumb"
        class="pt-(--layout-group-gap)"
      >
        <Link
          href="/marketplace/waiting-room"
          label="Back to Waiting Room"
          size="medium"
        />
      </nav>
      <PageHeader
        title="Configure Waiting Room"
        description="Settings of Waiting Room 1.4.0 on storefront. They apply from the next request."
      />

      <form
        ref="formEl"
        class="layout-section-start flex min-w-0 flex-col pb-(--layout-boundary-end)"
        novalidate
        aria-label="Waiting Room settings"
        @submit.prevent="save"
      >
        <Alert
          v-if="Object.keys(errors).length"
          severity="danger"
          class="mb-(--layout-group-gap)"
          label="Some settings need a fix before they can be saved."
        />

        <SettingsGroup
          label="Queue"
          hint="When the queue starts and what visitors see while they wait."
          anchor="queue"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  title="Queue visitors"
                  description="Off lets every visitor in and keeps the settings below."
                  variant="compact"
                >
                  <Switch
                    v-model="form.enabled"
                    aria-label="Queue visitors"
                    :disabled="saving"
                  />
                </SettingsRow>
                <SettingsRow
                  title="Capacity"
                  required
                  description="Requests per second let through. Above it, new visitors wait in line."
                >
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      id="waiting-room-capacity"
                      v-model="form.capacity"
                      size="large"
                      class="w-full"
                      inputmode="numeric"
                      autocomplete="off"
                      aria-label="Capacity"
                      required
                      :invalid="Boolean(errors.capacity)"
                      :aria-describedby="errors.capacity ? 'waiting-room-capacity-error' : undefined"
                      :disabled="saving || !form.enabled"
                    />
                    <FieldError
                      v-if="errors.capacity"
                      id="waiting-room-capacity-error"
                      >{{ errors.capacity }}</FieldError
                    >
                  </div>
                </SettingsRow>
                <SettingsRow
                  title="Queue page title"
                  required
                  description="The heading visitors read while they wait."
                >
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      id="waiting-room-title"
                      v-model="form.title"
                      size="large"
                      class="w-full"
                      autocomplete="off"
                      aria-label="Queue page title"
                      required
                      :invalid="Boolean(errors.title)"
                      :aria-describedby="errors.title ? 'waiting-room-title-error' : undefined"
                      :disabled="saving || !form.enabled"
                    />
                    <FieldError
                      v-if="errors.title"
                      id="waiting-room-title-error"
                      >{{ errors.title }}</FieldError
                    >
                  </div>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>

        <SettingsGroup
          label="Sessions"
          hint="How long a visitor who got in keeps their place."
          anchor="sessions"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  title="Session length"
                  description="Shorter sessions free places sooner when visitors leave."
                >
                  <Select
                    v-model="form.session"
                    size="large"
                    class="w-full"
                    :disabled="saving || !form.enabled"
                  >
                    <Select.Trigger
                      class="w-full"
                      aria-label="Session length"
                    />
                    <Select.Content>
                      <Select.Item
                        v-for="option in SESSION_OPTIONS"
                        :key="option.value"
                        :value="option.value"
                        >{{ option.label }}</Select.Item
                      >
                    </Select.Content>
                  </Select>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>
      </form>

      <Transition
        enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
        enter-from-class="translate-y-2 opacity-0"
        leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
        leave-to-class="translate-y-2 opacity-0"
      >
        <SaveBar
          v-if="dirty || saving"
          shortcut="meta+s"
          @save="onSaveShortcut"
        >
          Waiting Room settings changed, not saved yet.
          <template #actions>
            <Button
              type="button"
              label="Discard"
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
              Save
              <Kbd
                meta
                size="small"
                aria-hidden="true"
                >S</Kbd
              >
            </Button>
          </template>
        </SaveBar>
      </Transition>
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
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { MarketplaceIntegration } from '../view-marketplace.vue'

  /** Where the last install run stands. */
  export type IntegrationRunState = 'idle' | 'running' | 'succeeded' | 'failed'

  export interface IntegrationRun {
    /** Id of the integration the run installs. */
    key: string
    /** Where the run stands. */
    state: IntegrationRunState
    /** The application of the run. */
    application: string
    /** Why the run failed. */
    reason: string
  }

  export interface IntegrationDrawerProps {
    /** The integration the drawer shows. */
    integration: MarketplaceIntegration
    /** Display text of where it runs. */
    contextLabel: string
    /** Every application the account can install on. */
    applications: string[]
    /** The last install run of this integration; idle when none ran. */
    run: IntegrationRun
  }

  const props = defineProps<IntegrationDrawerProps>()

  const emit = defineEmits<{
    install: [event: Event, application: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const PERMISSIONS = [
    'Read the application’s rules',
    'Add a function instance to the application',
    'Add one rule that runs the function'
  ]

  const installed = computed(() => props.integration.installedOn)
  const running = computed(() => props.run.state === 'running')
  const available = computed(() =>
    props.applications.filter((app) => !installed.value.includes(app))
  )

  const stateTag = computed(() => {
    if (installed.value.length && !available.value.length)
      return { label: 'Installed everywhere', severity: 'success' as const }
    if (installed.value.length) return { label: 'Installed', severity: 'success' as const }
    return { label: 'Available', severity: 'neutral' as const }
  })

  const menuItems = computed(() =>
    props.applications.map((app) => ({
      value: app,
      label: app,
      icon: 'az az-app-window',
      disabled: installed.value.includes(app),
      disabledReason: installed.value.includes(app) ? 'Already installed' : ''
    }))
  )

  const onSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) =>
    emit('install', event, String(value))

  const onReinstall = (event: MouseEvent) => emit('install', event, props.run.application)

  const HEADING_CLASS = 'm-0 text-title-sm text-(--text-default)'
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-(--spacing-sm)">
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
              class="flex min-w-0 flex-col gap-(--spacing-2xs) outline-none"
              tabindex="-1"
              data-autofocus
            >
              <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
                <DrawerTitle>{{ integration.name }}</DrawerTitle>
                <StatusIndicator
                  v-if="running"
                  severity="info"
                  :label="`Installing on ${run.application}`"
                  loading
                />
                <Tag
                  v-else
                  :label="stateTag.label"
                  :severity="stateTag.severity"
                  size="small"
                  :icon="installed.length ? 'az az-check' : ''"
                />
              </div>
              <span class="text-body-xs text-(--text-muted)"
                >by <bdi>{{ integration.vendor }}</bdi></span
              >
            </div>
          </div>

          <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
            <Button
              v-if="installed.length"
              label="Configure"
              icon="az az-settings"
              :variant="available.length ? 'outline' : 'primary'"
              size="medium"
              :href="`/marketplace/${integration.id}/configure`"
            />
            <DropdownMenu
              v-if="available.length"
              :items="menuItems"
              :disabled="running"
              side="bottom"
              align="end"
              @select="onSelect"
            >
              <DropdownMenu.Trigger>
                <Button
                  :label="installed.length ? 'Install on another' : 'Install'"
                  :aria-label="
                    installed.length
                      ? `Install ${integration.name} on another application`
                      : `Install ${integration.name}`
                  "
                  icon="az az-chevron-down"
                  icon-position="trailing"
                  :variant="installed.length ? 'outline' : 'primary'"
                  size="medium"
                  :loading="running"
                  :loading-label="`Installing ${integration.name}`"
                />
              </DropdownMenu.Trigger>
            </DropdownMenu>
          </div>
        </div>
      </PanelHeader>

      <PanelBody>
        <div
          class="grid min-w-0 grid-cols-1 gap-(--layout-section-gap) @md/panel:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @md/panel:items-start"
        >
          <div
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
            data-testid="integration-drawer__content"
          >
            <Alert
              v-if="run.state === 'succeeded'"
              key="installed"
              severity="success"
              :label="`${integration.name} is installed on ${run.application}. It runs from the next request.`"
            />
            <Alert
              v-else-if="run.state === 'failed'"
              key="failed"
              severity="danger"
              :title="`${integration.name} wasn't installed on ${run.application}`"
              :label="run.reason"
              action-label="Reinstall"
              @action="onReinstall"
            />

            <p class="m-0 text-body-sm text-(--text-muted)">{{ integration.description }}</p>

            <section
              class="flex flex-col gap-(--spacing-xs)"
              aria-labelledby="integration-overview"
            >
              <h3
                id="integration-overview"
                :class="HEADING_CLASS"
              >
                Overview
              </h3>
              <p class="m-0 text-body-sm text-(--text-default)">
                Installing adds a function instance to the application you choose and one rule that
                runs it. Its settings can be changed at any time from Configure.
              </p>
            </section>

            <section
              class="flex flex-col gap-(--spacing-xs)"
              aria-labelledby="integration-permissions"
            >
              <h3
                id="integration-permissions"
                :class="HEADING_CLASS"
              >
                Permissions
              </h3>
              <ul class="m-0 flex list-none flex-col gap-(--spacing-sm) p-0">
                <li
                  v-for="permission in PERMISSIONS"
                  :key="permission"
                  class="flex items-center gap-(--spacing-sm) text-body-sm text-(--text-muted)"
                >
                  <i
                    class="az az-check shrink-0 text-(--success-mark)"
                    aria-hidden="true"
                  />
                  {{ permission }}
                </li>
              </ul>
            </section>
          </div>

          <aside
            class="min-w-0 @md/panel:sticky @md/panel:top-0"
            aria-label="Integration details"
          >
            <KeyValueList>
              <KeyValueList.Item label="Status">
                <StatusIndicator
                  :severity="running ? 'info' : installed.length ? 'success' : 'neutral'"
                  :label="running ? 'Installing' : installed.length ? 'Installed' : 'Not installed'"
                  :loading="running"
                />
              </KeyValueList.Item>
              <KeyValueList.Item label="Installed on">{{
                installed.length ? installed.join(', ') : 'No application yet'
              }}</KeyValueList.Item>
              <KeyValueList.Item label="Publisher"
                ><bdi>{{ integration.vendor }}</bdi></KeyValueList.Item
              >
              <KeyValueList.Item label="Category">{{ integration.category }}</KeyValueList.Item>
              <KeyValueList.Item label="Context">{{ contextLabel }}</KeyValueList.Item>
              <KeyValueList.Item label="Version">{{ integration.version }}</KeyValueList.Item>
              <KeyValueList.Item label="Updated">{{ integration.updated }}</KeyValueList.Item>
              <KeyValueList.Item label="Documentation">
                <TableCellLink
                  :href="`https://example.com/docs/marketplace/${integration.id}`"
                  label="Read the docs"
                />
              </KeyValueList.Item>
            </KeyValueList>
          </aside>
        </div>
      </PanelBody>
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
      <Card
        class="w-full"
        :padded="false"
      >
        <template #default>
          <div class="flex flex-1 flex-col gap-(--spacing-sm) p-(--spacing-md)">
            <Skeleton
              width="2.5rem"
              height="2.5rem"
            />
            <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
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
          <div
            class="flex min-h-12 items-center justify-between border-t border-(--border-default) px-(--spacing-md) py-(--spacing-xs)"
          >
            <Skeleton
              width="5rem"
              height="1.25rem"
            />
            <Skeleton
              width="4.5rem"
              height="1.75rem"
            />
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
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import Tabs from '@aziontech/ui/tabs'
  import Tag from '@aziontech/ui/tag'
  import { computed, reactive, ref, watch } from 'vue'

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
    }>(),
    { installs: undefined, running: '' }
  )

  const emit = defineEmits<{
    /** Install, or Update on an outdated row: run it, set `running`, then pass the new `installs`. */
    install: [application: string, updating: boolean]
  }>()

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

  const columns = [
    { accessorKey: 'application', header: 'Application', principal: true, hideable: false },
    { accessorKey: 'version', header: 'Version', minWidth: 100 },
    { id: 'state', header: 'Status', minWidth: 150 },
    { id: 'update', header: '', minWidth: 120, hideable: false }
  ]

  const HEADING_CLASS = 'm-0 text-title-sm text-(--text-default)'
  const TEXT_CLASS = 'm-0 text-body-sm text-(--text-default)'
  const CODE_CLASS = 'text-label-code-sm text-(--text-default)'
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-h-full flex-col">
      <nav
        aria-label="Breadcrumb"
        class="pt-(--layout-group-gap)"
      >
        <Link
          href="/marketplace"
          label="Back to Marketplace"
          size="medium"
        />
      </nav>
      <PageHeader
        :title="integration.name"
        :description="integration.description"
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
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
              label="Overview"
            />
            <Tabs.Trigger
              value="usage"
              label="Usage"
            />
            <Tabs.Trigger
              value="changelog"
              label="Changelog"
            />
            <Tabs.Trigger
              value="applications"
              label="Applications"
            />
          </Tabs.List>
          <div class="relative isolate w-full">
            <Tabs.Content value="overview">
              <div class="flex max-w-(--container-md) flex-col gap-(--spacing-md)">
                <p :class="TEXT_CLASS">
                  When the requests per second pass the capacity you set, new visitors see a queue
                  page with their place and the estimated wait. Visitors already inside are never
                  queued.
                </p>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">What it needs</h2>
                  <ul class="m-0 flex list-disc flex-col gap-(--spacing-2xs) ps-(--spacing-lg)">
                    <li :class="TEXT_CLASS">Read the visitor's session cookie.</li>
                    <li :class="TEXT_CLASS">Answer requests with the queue page.</li>
                  </ul>
                </section>
              </div>
            </Tabs.Content>
            <Tabs.Content value="usage">
              <div class="flex max-w-(--container-md) flex-col gap-(--spacing-md)">
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">Set the capacity</h2>
                  <p :class="TEXT_CLASS">
                    Open Configure on the application and set
                    <code :class="CODE_CLASS">capacity</code> to the requests per second your origin
                    serves comfortably. Start at 80 percent of your measured peak.
                  </p>
                </section>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">Let people in faster</h2>
                  <p :class="TEXT_CLASS">
                    Lower <code :class="CODE_CLASS">session_minutes</code> so visitors who left free
                    their place sooner.
                  </p>
                </section>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">Test it</h2>
                  <p :class="TEXT_CLASS">
                    Set the capacity to 1 on a preview environment and open the application in two
                    browsers; the second one sees the queue page.
                  </p>
                </section>
              </div>
            </Tabs.Content>
            <Tabs.Content value="changelog">
              <ol
                class="m-0 flex list-none flex-col gap-(--layout-group-gap) p-0"
                aria-label="Version history"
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
                      label="Latest"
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
                      aria-label="Applications running this integration"
                    >
                      <template #cell-state="{ row }">
                        <TableCellStatus
                          :label="outdated(row.application) ? 'Update available' : 'Up to date'"
                          :severity="outdated(row.application) ? 'warning' : 'success'"
                        />
                      </template>
                      <template #header-update>
                        <span class="sr-only">Update</span>
                      </template>
                      <template #cell-update="{ row }">
                        <Button
                          v-if="outdated(row.application)"
                          :label="`Update to ${integration.version}`"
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
          aria-label="Install"
        >
          <Card>
            <template #default>
              <form
                class="flex flex-col gap-(--spacing-md)"
                novalidate
                aria-label="Install or update"
                @submit.prevent="submit"
              >
                <Field
                  required
                  :invalid="applicationInvalid"
                >
                  <Field.Label>Application</Field.Label>
                  <Select
                    v-model="form.application"
                    size="medium"
                    placeholder="Select an application"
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
                          <StatusIndicator
                            :label="option.outdated ? 'Update available' : 'Installed'"
                            :severity="option.outdated ? 'warning' : 'success'"
                          />
                        </template>
                      </Select.Item>
                    </Select.Content>
                  </Select>
                  <Field.Error v-if="applicationInvalid">
                    Select the application to install {{ integration.name }} on.
                  </Field.Error>
                  <Field.Description v-else>
                    Applications on an older version show Update available.
                  </Field.Description>
                </Field>
                <Button
                  type="submit"
                  :label="form.application && outdated(form.application) ? 'Update' : 'Install'"
                  variant="primary"
                  :loading="Boolean(running)"
                />
              </form>
            </template>
          </Card>
          <KeyValueList aria-label="Integration details">
            <KeyValueList.Item label="Publisher"
              ><bdi>{{ integration.vendor }}</bdi></KeyValueList.Item
            >
            <KeyValueList.Item label="Category">{{ integration.category }}</KeyValueList.Item>
            <KeyValueList.Item label="Context">{{ integration.context }}</KeyValueList.Item>
            <KeyValueList.Item label="Latest version">{{ integration.version }}</KeyValueList.Item>
            <KeyValueList.Item label="Updated">{{ integration.updated }}</KeyValueList.Item>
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

  import type { MarketplaceContext, MarketplaceIntegration } from '../view-marketplace.vue'

  export interface FeaturedIntegrationsProps {
    /** The integrations of the Featured row. */
    items: MarketplaceIntegration[]
    /** Display text of each context, shown as the tile badge. */
    contextLabels: Record<MarketplaceContext, string>
  }

  defineProps<FeaturedIntegrationsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent, integration: MarketplaceIntegration]
  }>()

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
      Featured
    </h2>
    <ul
      data-testid="marketplace-featured-list"
      :class="FEATURED_LIST_CLASS"
    >
      <li
        v-for="item in items"
        :key="item.id"
        class="flex w-[85%] min-w-0 shrink-0 snap-start md:w-auto"
        :data-integration="item.id"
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
              :label="item.installedOn.length ? 'Configure' : 'Install'"
              :aria-label="`${item.installedOn.length ? 'Configure' : 'Install'} ${item.name}`"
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
  type MaybeRefOrGetter,
  onMounted,
  onScopeDispose,
  reactive,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import type { IntegrationRun } from './parts/integration-drawer.vue'
import type { MarketplaceInstall, MarketplaceIntegration } from './view-marketplace.vue'

export interface UseViewMarketplaceOptions {
  /** The catalog the page shows; a finished install adds its application to the item. */
  catalog: Ref<MarketplaceIntegration[]>
  /** Id of the integration whose drawer is open; empty while it is closed. */
  activeKey: Ref<string>
  /** Application the run starts on, for a page that opens on a run already in flight. */
  defaultApplication: string
  /** The install request is in flight. */
  installing: MaybeRefOrGetter<boolean>
  /** Why the last install failed. */
  error: MaybeRefOrGetter<string>
  /** The application the last install succeeded on. */
  installedApplication: MaybeRefOrGetter<string>
  /** Sends an install request. */
  onInstall: (event: Event, payload: MarketplaceInstall) => void
}

export interface UseViewMarketplaceReturn {
  /** The integration the drawer shows, kept while it closes. */
  selected: ComputedRef<MarketplaceIntegration | undefined>
  /** The last run of the open integration; idle when it has none. */
  run: ComputedRef<IntegrationRun>
  /** Sends the install of the open integration on one application. */
  install: (event: Event, application: string) => void
}

const INSTALL_TOAST = 'marketplace-install'

const announceRun = (
  item: MarketplaceIntegration,
  run: IntegrationRun,
  open: () => void,
  reinstall: (event: MouseEvent) => void
) => {
  const { application, reason } = run
  if (run.state === 'running')
    toast.loading(`Installing ${item.name} on ${application}…`, {
      description: 'It keeps running while you work elsewhere.',
      id: INSTALL_TOAST
    })
  else if (run.state === 'succeeded')
    toast.success(`${item.name} is installed on ${application}.`, {
      description: 'It runs from the next request to the application.',
      id: INSTALL_TOAST,
      closable: true,
      actions: [
        { label: 'Configure', onClick: open },
        { label: 'Open application', onClick: () => toast.dismiss(INSTALL_TOAST) }
      ]
    })
  else
    toast.error(`${item.name} wasn't installed on ${application}.`, {
      description: reason,
      id: INSTALL_TOAST,
      duration: 0,
      closable: true,
      actions: [
        { label: 'Edit', onClick: open },
        { label: 'Reinstall', onClick: (event: MouseEvent) => reinstall(event) }
      ]
    })
}

interface InstallResults {
  running: () => void
  succeeded: (application: string) => void
  failed: (reason: string) => void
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
  const { catalog, activeKey } = options

  const find = (id: string) => catalog.value.find((item) => item.id === id)
  const shownKey = ref(activeKey.value)
  watch(activeKey, (next) => {
    if (next) shownKey.value = next
  })
  const selected = computed(() => (shownKey.value ? find(shownKey.value) : undefined))

  const state = reactive<IntegrationRun>({
    key: activeKey.value,
    state: 'idle',
    application: options.defaultApplication,
    reason: ''
  })
  const runItem = computed(() => find(state.key))

  const run = computed<IntegrationRun>(() =>
    selected.value && state.key === selected.value.id
      ? { ...state }
      : { key: selected.value?.id ?? '', state: 'idle', application: '', reason: '' }
  )

  let announced = false
  const announce = () => {
    const item = runItem.value
    if (!item || activeKey.value === state.key || state.state === 'idle') {
      toast.dismiss(INSTALL_TOAST)
      return
    }
    if (announced && state.state !== 'running') return
    announced = state.state !== 'running'
    announceRun(item, state, openRun, reinstall)
  }

  const settle = (next: Partial<IntegrationRun>) => {
    announced = false
    Object.assign(state, next)
    announce()
  }

  const send = (event: Event, item: MarketplaceIntegration, application: string) => {
    if (!application || toValue(options.installing)) return
    Object.assign(state, { key: item.id, application })
    options.onInstall(event, { integration: item, application })
  }

  function openRun() {
    toast.dismiss(INSTALL_TOAST)
    activeKey.value = state.key
  }

  function reinstall(event: Event) {
    const item = runItem.value
    if (item) send(event, item, state.application)
  }

  const install = (event: Event, application: string) => {
    const item = selected.value
    if (item) send(event, item, application)
  }

  followInstall(options, {
    running: () => settle({ state: 'running', reason: '' }),
    succeeded: (application) => {
      const item = runItem.value
      if (item && !item.installedOn.includes(application))
        item.installedOn = [...item.installedOn, application]
      settle({ state: 'succeeded', application, reason: '' })
    },
    failed: (reason) => settle({ state: 'failed', reason })
  })

  watch(activeKey, announce)
  onScopeDispose(() => toast.dismiss(INSTALL_TOAST))

  return { selected, run, install }
}
```
