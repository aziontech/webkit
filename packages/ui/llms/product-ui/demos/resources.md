---
title: "Resources"
description: "One kind of record from start to finish."
install: "npx @aziontech/ui add flow/resources"
url: "https://design.azion.run/product-ui/demos/resources"
md_url: "https://design.azion.run/product-ui/demos/resources.md"
demo_url: "https://design.azion.run/demos/console/resources"
---

# Resources

> One kind of record from start to finish. People list resources, create one, read its page, edit it, deploy it and delete it. Every step has its own address.

- Install: `npx @aziontech/ui add flow/resources` (257 files)
- Open: https://design.azion.run/demos/console/resources
- MCP: `search_demos("resources")`

## When to use

- Your app manages records that people create, change, deploy and delete.
- You need a table with search, sort, export and a menu on each row.
- A record has enough detail to need its own page with tabs.

## When not to use

- The page is the first screen after sign-in: start from `flow/home`.
- People want every deployment of the account in one list: start from `flow/deployments`.
- The records are lists of IP addresses, ASNs or countries: start from `flow/network-lists`.

## Steps

1. **Resources**, `/console/resources`. Filter or sort the list, then open a resource by its name. The row menu has Deploy, View details, Clone and Delete. Page: `src/pages/table-view-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-table`](../../blocks/view/view-table.md).
2. **Create resource**, `/console/resources/new`. Fill in Name and Domain name, then select Create resource. The new resource opens and joins the list. Page: `src/pages/single-page-create-page.vue`. Blocks: [`create/create-page`](../../blocks/create/create-page.md).
3. **Resource detail**, `/console/resources/:id`. Read the address, status and latest deployment, then copy the commands to deploy from the CLI or GitHub Actions. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
4. **Resource versions**, `/console/resources/:id/versions`. Filter the versions, add one with New version, or deploy one from its row menu. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
5. **Resource build**, `/console/resources/:id/build`. Select Continue with GitHub, then set the branches and the build command. The changes wait in a save bar until you save them. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
6. **Resource deployments**, `/console/resources/:id/deployments`. See every deployment of this resource with its version and status, and open one to read its logs. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
7. **Edit a resource**, `/console/resources/:id/settings`. Change the name, turn the resource off or switch its modules. Save goes back to the resource page. Page: `src/pages/edit-resource-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
8. **Deploy with a toast**, `/console/resources/:id/deploy`. Select Deploy. A toast follows the run on every page, so you can leave, and the page then shows the live address. Page: `src/pages/async-submit-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-async-submit`](../../blocks/state/state-async-submit.md).
9. **Delete a resource**, `/console/resources/:id/delete`. Type the name of the resource to confirm. The dialog closes over the list, without the deleted row. Page: `src/pages/table-view-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-table`](../../blocks/view/view-table.md).
10. **The service of a resource**, `/console/services/:id`. Bind the service to another policy, error page or origin in its topology, or add a domain. The bindings wait until you select Deploy. Page: `src/pages/service-detail-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
11. **Service deployments**, `/console/services/:id/deployments`. See the deployments of the resource behind this service, the newest first. Deploy adds one to the list. Page: `src/pages/service-detail-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
12. **Service settings**, `/console/services/:id/settings`. Rename the service, edit its domains or turn it off, then save. Delete asks you to type its name. Page: `src/pages/service-detail-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).

## States

- [Loading](https://design.azion.run/demos/console/resources?state=loading): Placeholder rows, with the filter off until the data lands.
- [Empty](https://design.azion.run/demos/console/resources?state=empty): An account with no resources, with a button to create the first.
- [Failed](https://design.azion.run/demos/console/resources?state=error): The list could not load. Try again brings it back.
- [Resource loading](https://design.azion.run/demos/console/resources/1020655?state=loading): A placeholder of the whole page.
- [Resource failed](https://design.azion.run/demos/console/resources/1020655?state=error): The page could not load. Try again brings it back.
- [Not found](https://design.azion.run/demos/console/resources/unknown): An id that does not exist, with a link to the list.
- [Deploy failed](https://design.azion.run/demos/console/resources/1020655/deploy?state=error): The log opens at the failed step. Redeploy starts a run that succeeds.

## Adapt it

- Replace `src/lib/store.ts` with your API. It holds the records and the create, clone, update and delete calls.
- `src/pages/table-view-page.vue` passes `resources`, `loading`, `error` and `deleting` to the list. Set them from your requests, and fetch again on `retry`.
- `src/lib/deploy-run.ts` waits six seconds and always succeeds. Return the result of your deploy request from `outcome`.
- The versions and build settings in `src/lib/resource-tabs.ts` are mock. The settings page keeps only the name and the Active switch, and `src/lib/services.ts` holds the three services with their domains, bindings and settings.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`view/view-table`](../../blocks/view/view-table.md): The list page of one resource type, in rows.
- [`create/create-page`](../../blocks/create/create-page.md): The page a first-level resource is created on in one screen: its own creation header with no sidebar, a centred form column opening with a small page heading, then stacked sections, each a heading with a Hint over a flush Card of field rows, and a raised commit card centred at the bottom that the form scrolls under, carrying an optional leading slot plus Cancel and the submit Button.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The Overview tab of a resource detail page: a full-bleed tab bar, sticky while the layout scrolls, over a column that opens on the resource summary card.
- [`edit/edit-resource`](../../blocks/edit/edit-resource.md): The settings page of a resource, a page body for ConsoleLayout (the layout's breadcrumb names the resource): a small Settings page heading over stacked `SettingsGroup` bands in the form column, each a heading with an anchor-link button and a hint glyph over a flush `Card` of field rows.
- [`state/state-async-submit`](../../blocks/state/state-async-submit.md): The async counterpart of the server rejection in the SectionRejected state of the `state/state-form-validation` block: a deploy that runs for about half a minute, so the user walks away before it ends.
- [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md): The destructive confirmation a resource list uses for Delete: a warning `Alert`, a sentence naming what goes with the resource (`consequence`) and, when `docsHref` is set, a Help Center link, then the typed confirmation `ConfirmDialog` draws from `confirmation-phrase`: the resource name in code type and an input the user must match exactly (case-sensitive) before Delete enables.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.

## Files

The command writes 257 files: the pages and shared files below, the copies of 20 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/async-submit-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/delete-with-confirmation-page.vue`
- `src/pages/details-page.vue`
- `src/pages/edit-resource-page.vue`
- `src/pages/edit-resource-settings-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/resource-tabs-page.vue`
- `src/pages/service-detail-page.vue`
- `src/pages/service-tabs-page.vue`
- `src/pages/single-page-create-page.vue`
- `src/pages/table-view-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/certificates.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/deploy-run.ts`
- `src/lib/download.ts`
- `src/lib/home.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/pages.ts`
- `src/lib/people.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/services.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

