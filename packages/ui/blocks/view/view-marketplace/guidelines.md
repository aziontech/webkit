# ViewMarketplace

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

| State                          | Actions                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------- |
| Installed nowhere              | Install (primary, a menu)                                                        |
| Installing                     | Install `loading`; the menu is disabled                                          |
| Another integration installing | Install disabled, with the reason                                                |
| Installed on some              | Configure (outlined link to its settings), Install on another (outlined, a menu) |
| Installed on every application | Configure (primary)                                                              |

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

| Prop                   | Type                       | What it does                                                                                                              |
| ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `integrations`         | `MarketplaceIntegration[]` | The catalog; the search, the properties, Featured and the tiles run on it in the browser.                                 |
| `applications`         | `string[]`                 | The applications an integration can be installed on; the Install menu lists them, the ones it runs on disabled.           |
| `loading`              | `boolean`                  | The catalog is loading: the search disables and six skeleton tiles hold the grid.                                         |
| `loadError`            | `string`                   | Why the catalog could not load: a danger `Alert` with Try again replaces the catalog. Pass `[]` for none at all.          |
| `installing`           | `boolean`                  | The install request is in flight: Install spins, the header says Installing and the toast follows once the drawer closes. |
| `error`                | `string`                   | Why the last install failed: the danger `Alert` with Reinstall and the permanent failure toast.                           |
| `installedApplication` | `string`                   | The application the last install succeeded on: the success `Alert`, the Installed tag and the success toast.              |
| `defaultText`          | `string`                   | Search text the filter starts with, shown as a free-text token.                                                           |
| `activeKey`            | `string` (`v-model`)       | Id of the integration whose drawer is open; empty closes it. Bind it to the route to give each its URL.                   |
| `defaultApplication`   | `string`                   | Application a run already in flight, failed or finished was started on.                                                   |
| `detailsHref`          | `(integration) => string`  | The page of an integration; the drawer header links it as View details. Left out or empty, no link shows.                 |
| `labels`               | `MarketplaceLabels`        | Copy that replaces the English defaults, key by key.                                                                      |

| Event              | Payload                                 | When                                                          |
| ------------------ | --------------------------------------- | ------------------------------------------------------------- |
| `select`           | `(event, integration)`                  | A tile, or its Install or Configure button, opens the drawer. |
| `update:activeKey` | `string`                                | The drawer opens on an integration, or closes.                |
| `install`          | `(event, { integration, application })` | An application chosen in the Install menu, or Reinstall.      |
| `open-application` | `(event, { integration, application })` | Open application in the success toast; the app navigates.     |
| `retry`            | `(event)`                               | Try again in the catalog load-error `Alert`.                  |

| Slot     | Props | What it does                                                                                    |
| -------- | ----- | ----------------------------------------------------------------------------------------------- |
| `header` |       | The catalog's page header; left out, the block's own title, description and Documentation link. |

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
- Don't use "Try again" or "Retry" for a failed install; the action is Reinstall.
- Don't offer Install for an application that already runs the integration; it shows disabled in the menu, and Install leaves the header once every application runs it.
- Don't badge every tile with more than one tag beside Installed; the publisher and the category are enough to compare.
- Don't add a Templates tab or template tiles; link to `view/view-template-browser` instead.
- Don't use `featured` for every integration tile; it marks the short Featured row only.

## Copy

- **Translate or reword through `labels`:** every string lives in `marketplace-copy.ts`; pass `labels` with any key (`{ searchPlaceholder: 'Buscar integrações' }`) to replace it.
- **Title:** "Marketplace". Description: "Find integrations that run on your applications."
- **Sections:** "Featured", "More integrations" ("All integrations" while a filter is set, or when none or all are featured).
- **Filter:** placeholder and `aria-label` "Search integrations".
- **Tile action:** "Install" or "Configure"; its `aria-label` adds the name.
- **Drawer:** the name, "by <publisher>", the state "Available", "Installing on <application>", "Installed" or "Installed everywhere", the actions "Configure", "Install" or "Install on another", the sections "Overview" and "Permissions", the details "Status", "Installed on" ("No application yet"), "Publisher", "Category", "Context", "Version", "Updated", "Documentation" ("Read the docs"); a disabled application reads "Already installed", and Install while another integration installs "Another install is running. Wait for it to finish.".
- **Progress toast:** "Installing <name> on <application>…" / "It keeps running while you work elsewhere."
- **Success:** toast "<name> is installed on <application>." / "It runs from the next request to the application.", actions "Configure" and "Open application"; the inline `Alert` says the same in one line.
- **Failure:** toast "<name> wasn't installed on <application>." with the reason as a full sentence, actions "Edit" and "Reinstall"; the inline `Alert` is titled the same, carries the reason and "Reinstall".
- **Load error:** the reason as a full sentence, action "Try again". **Empty:** "No integrations yet", "Integrations published for your account show up here, ready to install on your applications."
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

- Default: `integrations` and `applications` given; Featured, More integrations, the filter and the tiles; a tile opens the drawer and an application in its Install menu emits `install`; `installing`, `error` and `installedApplication` show its outcome.
- Detail: `activeKey="request-signer"`; the drawer on Request Signer, Available, with the primary Install menu, the content and the sticky details.
- Installing: `installing`, with `defaultApplication="storefront"`; the header reads Installing on storefront, Install is `loading` and the details say Installing.
- Installed: `installedApplication="storefront"`; Request Signer is installed on storefront; the success Alert, the Installed tag, Configure and Install on another, storefront under Installed on; once the drawer closes, the success toast with Configure and Open application. An integration that was installed before opens the same way, with no Alert (`activeKey="waiting-room"`: Waiting Room runs on storefront, disabled in the Install on another menu).
- InstallError: `error`, with `defaultApplication="checkout"`; the install on checkout failed; the danger Alert with the reason and Reinstall; once the drawer closes, the permanent toast with Edit and Reinstall.
- NoMatch: `defaultText="kubernetes"`; the integration search "kubernetes" matches nothing; the Featured row hides and the empty state offers Clear filters.
- Error: `loadError`; the catalog failed to load; the danger Alert with Try again replaces the catalog.
- Empty: `integrations` is `[]`; the EmptyState with Documentation replaces the catalog.
- Loading: `loading`; the search is disabled and six `Skeleton` integration tiles hold the grid in a band that is `aria-busy`.
- SolutionPage: Waiting Room as a page, storefront on 1.3.0 (Update available) and checkout on 1.4.0.
- Configure: Waiting Room settings on storefront, with the SaveBar after a change.

## Related

- `view/view-template-browser`: the one template catalog, grouped by category, with a filter and a README preview.
- `create/create-deploy-template`: where a template's Deploy leads.
- `state/state-async-submit`: the toast and inline outcome every install follows.
- `state/state-form-validation` (SectionRejected): the field, section and toast placement of a form error.
- `IntegrationCard` and `useCollection`: see `skills/azion-ui-lists`.
