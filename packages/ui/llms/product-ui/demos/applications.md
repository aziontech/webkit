---
title: "Applications"
description: "The applications of an account as cards, and the page of one application."
install: "npx @aziontech/ui add flow/applications"
url: "https://design.azion.run/product-ui/demos/applications"
md_url: "https://design.azion.run/product-ui/demos/applications.md"
demo_url: "https://design.azion.run/demos/console/applications"
---

# Applications

> The applications of an account as cards, and the page of one application. It suits a set of items people scan by status before they open one.

- Install: `npx @aziontech/ui add flow/applications` (201 files)
- Open: https://design.azion.run/demos/console/applications
- MCP: `search_demos("applications")`

## When to use

- People compare a small set of applications by status, region and requests, and want cards or a list.
- One application has versions, deployments and links to a firewall and functions.

## When not to use

- The list is long, or people sort and compare many columns: start from `flow/resources`.
- The person is creating an application: start from `flow/create`.

## Steps

1. **Applications**, `/console/applications`. Filter the applications, switch between cards and a list, and open one. Select one or more to delete them, and type to confirm. Create application opens the create page. Page: `src/pages/applications-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-card`](../../blocks/view/view-card.md).
2. **An application**, `/console/applications/:id`. Read the active version, then bind or remove a firewall or a function in the topology. The change is staged until you review it and deploy. The actions menu copies the URL or opens Settings. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
3. **Application versions**, `/console/applications/:id/versions`. Create a version, or deploy one from its row menu. The deployed version becomes the active one. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
4. **Application build**, `/console/applications/:id/build`. Connect or disconnect the repository, and save the build and deploy commands. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
5. **Application deployments**, `/console/applications/:id/deployments`. Every deploy adds a row on top, and its ID opens the deployment. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
6. **Application settings**, `/console/applications/:id/settings`. Rename the application, turn it off or switch its modules, then save. Leaving with unsaved changes asks first. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).

## States

- [Loading](https://design.azion.run/demos/console/applications?state=loading): Placeholder cards until the applications land.
- [Empty](https://design.azion.run/demos/console/applications?state=empty): An account with no applications, with a button to create one.
- [Failed](https://design.azion.run/demos/console/applications?state=error): The applications could not load. Try again brings them back.
- [Not found](https://design.azion.run/demos/console/applications/unknown): An application id that does not exist.

## Adapt it

- Replace `applications` and `removeApplications` in `src/lib/products.ts` with your API. The list page passes them to the `applications` prop and the `delete` event.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from `src/pages/applications-page.vue`.
- Versions, builds and deployments live in `src/lib/resource-tabs.ts` and `src/lib/products.ts`; bindings and settings in `src/lib/application-tabs.ts`. Replace each function with a request.
- `publish` in `src/pages/application-tabs-page.vue` is the deploy step; call your API there.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`view/view-card`](../../blocks/view/view-card.md): A first-level list page that shows its resources as a list or as cards, the person's choice: a medium page heading with the resource name and its one-line description and the outlined medium Documentation action beside a primary medium Create application at the same height, then the `CollectionControls` row (`preferences-type="menus"`, `show-view`): its property filter (Name, Status, Region, Requests in 24h, or free text) grows to fill the row, followed by a Delete button that counts the selection and opens a `ConfirmDialog` (the edit-delete-dialog pattern: a warning `Alert`, the selected names and its typed confirmation phrase, delete), then its Columns menu (checkbox items: which fields the rows and cards show, Name always shown) and its View settings popover: View (List or Cards) leads it, then, in the list only, Appearance (density, column lines, row stripes, wrap lines) and Columns (resizable, movable), and Reset columns; every change applies at once.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The Overview tab of a resource detail page: a full-bleed tab bar, sticky while the layout scrolls, over a column that opens on the resource summary card.
- [`edit/edit-resource`](../../blocks/edit/edit-resource.md): The settings page of a resource, a page body for ConsoleLayout (the layout's breadcrumb names the resource): a small Settings page heading over stacked `SettingsGroup` bands in the form column, each a heading with an anchor-link button and a hint glyph over a flush `Card` of field rows.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.

## Files

The command writes 201 files: the pages and shared files below, the copies of 16 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/application-page.vue`
- `src/pages/application-tabs-page.vue`
- `src/pages/applications-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/application-tabs.ts`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

