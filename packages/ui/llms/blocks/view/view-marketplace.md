# ViewMarketplace (`view/view-marketplace`)

> The marketplace page: a medium page heading with the outlined Documentation action over the integration catalog, the integrations installed into an existing application (templates live in `view/view-template-browser`): a Featured row of three `featured` `IntegrationCard`s (centred, raised, the context badge in the corner, each with its Install or Configure action) while no filter is set, then More integrations, the rest of the catalog (All integrations, featured ones included, while a filter is set): one `PropertyFilter` (free text over name, publisher and description; Publisher, Category, Context and Status as properties, all in the URL through `useCollection`) over a grid of `IntegrationCard` tiles with the logo, the name, by the publisher, two lines of description, the category badge, the Installed tag and an Install or Configure action. A tile opens the integration in a large right `Drawer`: name and publisher in the header, the description, `KeyValueList` (publisher, category, context, version, last update, and the applications it runs on once it runs on one), an Overview of what installing adds, the permissions it needs, and the install form, a required Application `Field` with a `Select` of the applications it is not on yet. Install is an async run (`state/state-async-submit`): the button shows `loading`, a progress toast follows the user, and the outcome lands as a toast and an inline `Alert` in the drawer; success carries Configure and Open application, failure is permanent and carries Edit and Reinstall. A search that matches nothing shows No matching integrations with Clear filters; while the catalog loads the tiles are skeletons. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-marketplace/view-marketplace.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-marketplace")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Input](../../components/input.md), [IntegrationCard](../../components/integration-card.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), `TableCellStatus`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), `use-collection`, `use-shortcuts`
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

### E. No matching integrations — `ListState`, `Button` (required)

When `status` is `no-match`, the grid gives way to a medium `ListState` (`filtered` from `filtersActive`) with "No matching integrations", one sentence, and a secondary small Clear filters `Button` bound to `clearFilters` in its `no-match-actions` slot.

### F. Integration drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter` (required)

A large right `Drawer` controlled by `v-model:open`. Its content is a `form` named `Install <name>` with `novalidate`. `PanelHeader` holds the logo, the name as `DrawerTitle`, "by" the publisher and the drawer's own close button. `PanelBody` scrolls; `PanelFooter` holds, at the end, Configure (outlined, a link to the integration's settings) when it is installed somewhere and has a settings page (`configurable` is not false), and the primary submit while an application is left: Install, or Reinstall while the application that just failed is still chosen. It is the drawer's only submit.

### G. Install outcome — `Alert` (required)

The inline half of the state-async-submit outcome, at the top of the drawer: a success `Alert` naming the application ("Rate Guard is installed on storefront. It runs from the next request."), or a danger `Alert` with the server's reason and a Choose another application action that moves focus to the Application `Select` (the recovery a full or unfit application calls for); trying the same application again is the footer's Reinstall, so the drawer never shows two submits. Nothing shows while idle or running; the button and the toast carry the running state.

### H. Integration facts — `KeyValueList` (required)

A two-column `KeyValueList` named "Integration details": Publisher (in `bdi`), Category, Context, Version, Updated and, once it runs on an application, Installed on (the applications); an integration installed nowhere leaves the row out.

Under the facts, an "Overview" `h3` over what installing adds to the application, at `text-body-sm` like the rest of the drawer. The publisher's description already sits under the header, so the Overview never repeats it. Then a "Permissions" `h3` with the list of what the integration may read or add, each line led by a check glyph.

### I. Install form — `Field`, `Select` (required)

An "Install" `h3` ("Install on another application" once installed somewhere) over a required `Field` labelled Application with a `Select` of the applications it is not installed on yet. Submitting without a choice marks the `Field` invalid and shows `Field.Error` ("Select the application to install Rate Guard on."); otherwise `Field.Description` says where it runs. While the run lasts the `Field` is disabled. When no application is left, the field gives way to one sentence and the footer drops Install.

### J. Solution page — `Card`, `Select`, `Field`, `KeyValueList` (optional)

The drawer's content as a page, for the integration's own URL (the variant renders `parts/solution-page.vue`, which adds `Tabs`, `Link`, `Table` and `Tag`). The `PageHeader` with a `Link` back to Marketplace in its `breadcrumbs` slot (so the title sits where every console page puts it), then `Tabs` for Overview (what it does and what it needs, under section headings smaller than the page title), Usage (how to set it up, with the setting names in code), Changelog (an ordered version history, newest first, `Latest` as an info `Tag`) and Applications (a `Table` of the applications running it with their version, `TableCellStatus` Up to date or Update available, and an `Update to <version>` button). Beside it, an install card: a required Application `Select` whose options carry an `Installed` or `Update available` `Tag` (installed and current ones are disabled) and a submit that reads Install or Update; under it the facts in `KeyValueList`. Install and Update are async runs with the same toast as the drawer (Configure, Open application). The page takes `installs` (`SolutionInstall[]`) and `running` (the application a run is on) and emits `install` (application, updating); the app runs it, raises the toasts and passes the new `installs`. The variant simulates the run.

### K. Configure screen — `Field`, `Select`, `Alert`, `Button` (optional)

The settings of one installed integration on one application (the variant renders `parts/configure-page.vue`, which adds `SettingsGroup`, `Switch`, `Input` and `SaveBar`). It sits in the form column (`layout-column-form`), with a `Link` back to the integration in the `PageHeader`'s `breadcrumbs` slot. `SettingsGroup`s group the settings; an on/off setting is a horizontal `Field` (the `Switch`, then its label and description), the rest are `Field`s, so every control starts on the column's edge. Errors follow `state/state-form-validation` (SectionRejected): nothing is red before Save; after it a danger `Alert` above and a `Field.Error` per field, focus on the first. Changes raise a `SaveBar` with Discard and Save. Saving settings is not a deploy, so the toast has no Edit or Redeploy.

`parts/configure-page.vue` takes `settings` (`WaitingRoomSettings`, the saved values; a new value after a save resets what Discard returns to) and `loading`, and emits `submit` with the values; the app saves, confirms with the success toast and passes the saved `settings` back. The variant simulates the save.

### L. Loading catalog — `Card`, `Skeleton` (required)

While `loading` is set, the Featured row and the heading of All integrations give way to one band that is `aria-busy` and named Loading integrations: the disabled `PropertyFilter` over six `Card`s holding `Skeleton` shapes (mark, name, two lines, the badge and the action), in the grid of the tiles.

### M. Failed and empty catalog — `Alert`, `EmptyState`, `Button` (required)

When `loadError` is set, a danger `Alert` with the reason and Retry (emits `retry`) takes the place of the Featured row, the filter and the tiles; the heading stays. When the catalog is `[]`, a medium `EmptyState` (the marketplace glyph, "No integrations yet", one sentence, an outlined Documentation link) takes the same place, so no empty heading, filter or grid shows.

### Install toast — through `toast`

Raised through `toast` with one id for the install, so progress turns into the outcome in place, and only while the drawer is closed: with the drawer open, the inline `Alert` and the Install button carry the run, so no toast covers the form; closing the drawer raises the toast for the run (an outcome once). Progress is `toast.loading` ("Installing Rate Guard on storefront…", "It keeps running while you work elsewhere."). Success is `toast.success`, closable, with Configure (reopens the drawer) and Open application (emits `open-application` with the integration and the application, for the app to navigate). Failure is `toast.error` with `duration: 0`, closable, with Edit (reopens the drawer with the same choice) and Reinstall. Leaving the page dismisses it. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing and runs no install itself. `MarketplaceIntegration`, `MarketplaceInstall` and `MarketplaceProps` are exported from `view-marketplace.vue`, and `sample.ts` holds the sample catalog and applications the block renders when `integrations` and `applications` are left out (the catalog never while `loading` is set).

| Prop                   | Type                       | What it does                                                                                                 |
| ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `integrations`         | `MarketplaceIntegration[]` | The catalog; the search, the properties, Featured and the tiles run on it in the browser.                    |
| `applications`         | `string[]`                 | The applications an integration can be installed on; the drawer's `Select` lists the ones it is not on yet.  |
| `loading`              | `boolean`                  | The catalog is loading: the search disables and six skeleton tiles hold the grid.                            |
| `loadError`            | `string`                   | Why the catalog could not load: a danger `Alert` with Retry replaces the catalog. Pass `[]` for none at all. |
| `installing`           | `boolean`                  | The install request is in flight: Install spins, the field locks and the progress toast shows.               |
| `error`                | `string`                   | Why the last install failed: the danger `Alert` with Reinstall and the permanent failure toast.              |
| `installedApplication` | `string`                   | The application the last install succeeded on: the success `Alert`, the Installed tag and the success toast. |
| `defaultText`          | `string`                   | Search text the filter starts with, shown as a free-text token.                                              |
| `defaultIntegration`   | `string`                   | Id of the integration whose drawer starts open.                                                              |
| `defaultApplication`   | `string`                   | Application the install field starts with.                                                                   |

| Event              | Payload                                 | When                                                                                          |
| ------------------ | --------------------------------------- | --------------------------------------------------------------------------------------------- |
| `select`           | `(event, integration)`                  | A tile, or its Install or Configure button, opens the drawer.                                 |
| `install`          | `(event, { integration, application })` | Install (or Reinstall) with an application chosen.                                            |
| `open-application` | `(event, { integration, application })` | Open application in the success toast; the app opens the application the install finished on. |
| `retry`            | `(event)`                               | Retry in the catalog load-error `Alert`.                                                      |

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
- **Load error:** the reason as a full sentence, action "Retry". **Empty:** "No integrations yet", "Integrations published for your account show up here, ready to install on your applications."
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
- Error: `loadError`; the catalog failed to load; the danger Alert with Retry replaces the catalog.
- Empty: `integrations` is `[]`; the EmptyState with Documentation replaces the catalog.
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

- `Default` — primary (the files below)
- `Detail` — The detail drawer open on Request Signer: details, overview, permissions and the install form.
- `Installing` — Install is running on storefront: the button shows loading, the field is disabled and the progress toast says it keeps running if the panel closes.
- `Installed` — The install succeeded: the success Alert in the drawer, the Installed tag on the tile, Configure in the footer and the success toast with Configure and Open application.
- `InstallError` — The install failed on checkout: the danger Alert with the reason and Choose another application, the footer submit reading Reinstall, and the permanent failure toast with Edit and Reinstall.
- `NoMatch` — The Integrations tab with a search that matches no integration: the Featured row hides, the token stays and a medium ListState offers Clear filters.
- `Loading` — The catalog is loading: the integration search is disabled and skeleton integration tiles hold the grid.
- `Error` — The catalog could not load: the heading stays and a danger Alert with Retry takes the place of the Featured row, the filter and the tiles; Retry emits `retry`.
- `Empty` — No integration is published for the account: the heading stays and a medium EmptyState with the marketplace glyph and Documentation takes the place of the Featured row, the filter and the tiles.
- `SolutionPage` — The integration as a full page (Waiting Room): a Back to Marketplace `Link`, the `PageHeader`, `Tabs` for Overview, Usage, Changelog (version history, Latest marked) and Applications (a `Table` of the applications running it, `TableCellStatus` Up to date or Update available and an Update to <version> action), beside an install card whose Application `Select` tags each application Installed or Update available. Install and Update are async runs that end in a toast with Configure and Open application.
- `Configure` — The screen behind Configure: the integration's settings on one application (Queue visitors `Switch`, Capacity and Queue page title fields, Session length `Select`) in `SettingsGroup`s, errors after Save with a summary `Alert`, and a `SaveBar` with Discard and Save; saving is not a deploy, so its toast has no Redeploy.

Each variant is the same screen in another state: `get_block("view/view-marketplace", { variant })`, or the file under `blocks/view/view-marketplace/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-marketplace`.

- `blocks/view/view-marketplace/view-marketplace.vue` (`Default`)
- `blocks/view/view-marketplace/sample.ts`
- `blocks/view/view-marketplace/marketplace-copy.ts`
- `blocks/view/view-marketplace/parts/configure-page.vue`
- `blocks/view/view-marketplace/parts/integration-drawer.vue`
- `blocks/view/view-marketplace/parts/integration-tiles-loading.vue`
- `blocks/view/view-marketplace/parts/solution-page.vue`
- `blocks/view/view-marketplace/parts/featured-integrations.vue`
- `blocks/view/view-marketplace/use-view-marketplace.ts`
