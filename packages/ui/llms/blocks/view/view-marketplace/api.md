# ViewMarketplace API (`view/view-marketplace`)

> The sections of [ViewMarketplace](../view-marketplace.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size: "Marketplace" and one sentence of purpose. The actions slot holds only the outlined medium Documentation `Button`, which opens the docs in a new tab.

### B. Featured — `IntegrationCard` (required)

While no filter is set (`filtersActive` is false) and the catalog has featured integrations, a "Featured" `h2` over three `IntegrationCard featured` tiles in a row (below `md` a horizontal snap row, one card and a peek of the next, so the search is reached within a screen instead of after three stacked cards): the mark, the name, the publisher and the description centred on a raised surface with a primary glow at the top, and the context as a primary badge in the corner. Each carries its outlined small Install or Configure action, like a tile, so the card height carries content; the tile opens the drawer too. The grid under it leaves the featured integrations out, so no integration shows twice. Searching hides the row and brings them back into the grid, so the results start at the top.

### C. Search and filter — `PropertyFilter` (required)

Under the "More integrations" `h2` ("All integrations" while a filter is set, when the grid holds the featured ones too, and when none or all of the catalog is featured), one `PropertyFilter` bound with `v-bind="propertyFilterProps"`. Free text searches the name, the publisher and the description; Publisher and Category list the values in the catalog, Context is Application or Firewall, and Status is Installed or Available. Every token lives in the URL (`url: true`).

### D. Integration tiles — `IntegrationCard`, `Button` (required)

A `ul` grid, one to three tiles a row by width, of `IntegrationCard`: the logo, the name (the stretched target that emits `select`), "by" the publisher, two lines of description, the category as a secondary badge, the Installed tag from `installed`, and in the `actions` slot an outlined small `Button`, Install for an available integration and Configure for an installed one, named with the integration (`Install Rate Guard`). Both the tile and its action open the drawer.

### E. No matching integrations — `ListState`, `Button` (required)

When `status` is `no-match`, the grid gives way to a medium `ListState` (`filtered` from `filtersActive`) with "No matching integrations", one sentence, and a secondary small Clear filters `Button` bound to `clearFilters` in its `no-match-actions` slot.

### F. Integration drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody` (required)

A large right `Drawer` over the catalog, so the list, the filter and the scroll stay put. `v-model:activeKey` holds the id of the open integration (empty is closed); an app that wants a URL per integration binds it to the route. The drawer opens with focus on its title block (marked `data-autofocus` with `tabindex="-1"`), so the body stays scrolled to its top, and closing it returns focus to the tile.

### G. Drawer header — `StatusIndicator`, `Button`, `DropdownMenu` (required)

`PanelHeader` holds, at the start, the logo square, the name as `DrawerTitle` with the state beside it, and "by" the publisher; at the end, the actions, which wrap under the title when the panel is narrow; then the drawer's own close button. The state is always a `StatusIndicator`: `Available` (neutral), `Installing on <application>` (loading), `Installed` (success), or `Installed everywhere` once no application is left. The actions follow it, one primary at a time:

| State | Actions |
| --- | --- |
| Installed nowhere | Install (primary, a menu) |
| Installing | Install `loading`; the menu is disabled |
| Another integration installing | Install disabled, with the reason |
| Installed on some | Configure (outlined link to its settings), Install on another (outlined, a menu) |
| Installed on every application | Configure (primary) |

Install is a `DropdownMenu` (trailing chevron) of every application; the ones that already run the integration show disabled with Already installed as the reason, so choosing an application is the install and nothing installs twice. The permissions are in the drawer before the person opens the menu.

### H. Content — `Alert` (required)

`PanelBody` scrolls and, once the panel is wider than `--container-md` (`@md/panel`), splits into two columns, the content (3fr) and the details (2fr); narrower, the details follow the content. The content opens with the inline half of the state-async-submit outcome: a success `Alert` naming the application ("Rate Guard is installed on storefront. It runs from the next request."), or a danger `Alert` titled with the failure, the server's reason as its text and Reinstall as its action (the same application again; another application is the header menu). Nothing shows while idle or running; the header carries the running state. Then the publisher's description, an "Overview" `h3` over what installing adds to the application, and a "Permissions" `h3` with the list of what the integration may read or add, each line led by a check mark in `--success-mark`.

### I. Integration facts — `KeyValueList`, `StatusIndicator`, `Link` (required)

The second column is an `aside` named Integration details holding a one-column `KeyValueList` that stays in view while the content scrolls (`@md/panel:sticky` at the top of the body): Status (a `StatusIndicator`: Not installed, Installing, Installed), Installed on (the applications, or No application yet), Publisher (in `bdi`), Category, Context, Version, Updated, and Documentation (a `Link` that opens the integration's docs in a new tab).

### J. Solution page — `Card`, `Select`, `Field`, `KeyValueList` (optional)

The drawer's content as a page, for the integration's own URL (the variant renders `parts/solution-page.vue`, which adds `Tabs`, `Link`, `Table`, `Tag` and `StatusIndicator`). The `PageHeader` with a `Link` back to Marketplace in its `breadcrumbs` slot (so the title sits where every console page puts it), then `Tabs` for Overview (what it does and what it needs, under section headings smaller than the page title), Usage (how to set it up, with the setting names in code), Changelog (an ordered version history, newest first, `Latest` as an info `Tag`) and Applications (a `Table` of the applications running it with their version, `TableCellStatus` Up to date or Update available, and an `Update to <version>` button). Beside it, an install card: a required Application `Select` whose options carry an `Installed` or `Update available` `StatusIndicator` (installed and current ones are disabled) and a submit that reads Install or Update; under it the facts in `KeyValueList`. Install and Update are async runs with the same toast as the drawer (Configure, Open application). The page takes `integration` (`SolutionIntegration`; left out, the page says Integration not found), `changelog` (`SolutionRelease[]`: `version`, `date` and `notes`, newest first; with none, the Changelog tab hides), a `usage` slot (left out, the Usage tab hides; `parts/waiting-room-usage.vue` is the one the variant passes), `installs` (`SolutionInstall[]`), `applications` (`string[]`, the ones the Select offers; left out, only those in `installs`) and `running` (the application a run is on) and emits `install` (application, updating); the app runs it, raises the toasts and passes the new `installs`. The variant simulates the run.

### K. Configure screen — `Field`, `Select`, `Alert`, `Button` (optional)

The settings of one installed integration on one application (the variant renders `parts/configure-page.vue`, which adds `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Switch`, `Input`, `Select` and `SaveBar`). It sits in the form column (`layout-column-form`), with a `Link` back to the integration in the `PageHeader`'s `breadcrumbs` slot. Each `SettingsGroup` holds a flush `Card` with an `Item.List` of `SettingsRow`s, so a line separates every setting: the on/off setting is a compact row, Capacity, Queue page title and Session length are field rows. Errors follow `state/state-form-validation` (SectionRejected): nothing is red before Save, and the fields the switch locks are not checked while the queue is off (Save sends the saved value for one left invalid); after it a danger `Alert` above and a `FieldError` under each field, focus on the first. Changes raise the floating `SaveBar` with Discard and Save, the one every settings page uses. Saving settings is not a deploy, so the toast has no Edit or Redeploy.

`parts/configure-page.vue` takes `settings` (`WaitingRoomSettings`, the saved values; a new value after a save resets what Discard returns to) and `loading`, and emits `submit` with the values; the app saves, confirms with the success toast and passes the saved `settings` back. The variant simulates the save.

### L. Loading catalog — `Card`, `Skeleton` (required)

While `loading` is set, the Featured row and the heading of All integrations give way to one band that is `aria-busy` and named Loading integrations: the disabled `PropertyFilter` over six `Card`s holding `Skeleton` shapes (mark, name, two lines, the badge and the action), in the grid of the tiles.

### M. Failed and empty catalog — `Alert`, `EmptyState`, `Button` (required)

When `loadError` is set, a danger `Alert` with the reason and Try again (emits `retry`) takes the place of the Featured row, the filter and the tiles; the heading stays. When the catalog is `[]`, a medium `EmptyState` (the marketplace glyph, "No integrations yet", one sentence, an outlined Documentation link) takes the same place, so no empty heading, filter or grid shows.

### Outcomes — through `toast`

Raised through `toast` with one id for the install, so progress turns into the outcome in place, and only while the drawer is closed: with it open, the header and the inline `Alert` carry the run, so no toast covers them; closing the drawer raises the toast for the run (an outcome once). Progress is `toast.loading` ("Installing Rate Guard on storefront…", "It keeps running while you work elsewhere."). Success is `toast.success`, closable, with Configure (reopens the drawer) and Open application (emits `open-application` with the integration and the application, for the app to navigate). Failure is `toast.error` with `duration: 0`, closable, with Edit (reopens the drawer) and Reinstall. Leaving the block dismisses it. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing and runs no install itself. `MarketplaceIntegration`, `MarketplaceInstall` and `MarketplaceProps` are exported from `view-marketplace.vue`, and `sample.ts` holds the catalog and the applications the preview and the variants pass. With `integrations` left out the page says No integrations yet; with `applications` left out the drawer offers no Install.

| Prop | Type | What it does |
| --- | --- | --- |
| `integrations` | `MarketplaceIntegration[]` | The catalog; the search, the properties, Featured and the tiles run on it in the browser. |
| `applications` | `string[]` | The applications an integration can be installed on; the Install menu lists them, the ones it runs on disabled. |
| `loading` | `boolean` | The catalog is loading: the search disables and six skeleton tiles hold the grid. |
| `loadError` | `string` | Why the catalog could not load: a danger `Alert` with Try again replaces the catalog. Pass `[]` for none at all. |
| `installing` | `boolean` | The install request is in flight: Install spins, the header says Installing and the toast follows once the drawer closes. |
| `error` | `string` | Why the last install failed: the danger `Alert` with Reinstall and the permanent failure toast. |
| `installedApplication` | `string` | The application the last install succeeded on: the success `Alert`, the Installed tag and the success toast. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `activeKey` | `string` (`v-model`) | Id of the integration whose drawer is open; empty closes it. Bind it to the route to give each its URL. |
| `defaultApplication` | `string` | Application a run already in flight, failed or finished was started on. |
| `detailsHref` | `(integration) => string` | The page of an integration; the drawer header links it as View details. Left out or empty, no link shows. |
| `labels` | `MarketplaceLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `select` | `(event, integration)` | A tile, or its Install or Configure button, opens the drawer. |
| `update:activeKey` | `string` | The drawer opens on an integration, or closes. |
| `install` | `(event, { integration, application })` | An application chosen in the Install menu, or Reinstall. |
| `open-application` | `(event, { integration, application })` | Open application in the success toast; the app navigates. |
| `retry` | `(event)` | Try again in the catalog load-error `Alert`. |

| Slot | Props | What it does |
| --- | --- | --- |
| `header` |  | The catalog's page header; left out, the block's own title, description and Documentation link. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { installIntegration, reasonOf, useApplications, useIntegrations } from '@/api'
  import ViewMarketplace, { type MarketplaceInstall } from './view-marketplace.vue'

  const { data, pending } = useIntegrations()
  const { data: applications } = useApplications()
  const installing = ref(false)
  const installError = ref('')
  const installedOn = ref('')

  const install = async (_event: Event, { integration, application }: MarketplaceInstall) => {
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

Then you may delete `sample.ts` with the variants: the page imports neither.
