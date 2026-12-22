---
title: "Console home"
description: "The first screen after sign-in."
install: "npx @aziontech/ui add flow/home"
url: "https://design.azion.run/product-ui/demos/home"
md_url: "https://design.azion.run/product-ui/demos/home.md"
demo_url: "https://design.azion.run/demos/console"
---

# Console home

> The first screen after sign-in. It gets people back to work: a short usage band, then the resources they use most, every row a link. A new account sees a first-access screen in its place.

- Install: `npx @aziontech/ui add flow/home` (200 files)
- Open: https://design.azion.run/demos/console
- MCP: `search_demos("console home")`

## When to use

- Your app needs a landing page for a signed-in account that owns several kinds of resource.
- People come back to open something they already have, more than to study a chart.
- The same address has to serve a new account and one that is in use.

## When not to use

- The page exists to analyze traffic or cost: start from `flow/observe`.
- The page is one list of resources: start from `flow/resources`.

## Steps

1. **Home**, `/console`. Read the usage band, then open a workload, an application, a domain or a recent item. View all opens the full list of workloads or applications. Page: `src/pages/console-home-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-home`](../../blocks/dashboard/dashboard-home.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
2. **A project**, `/console/projects/:id`. Open a workload from Home. The card at the top holds its address, status and latest deployment, and the steps below it deploy from the CLI or GitHub Actions. Page: `src/pages/project-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
3. **Project versions**, `/console/projects/:id/versions`. See every version of the project, filter the list, and deploy a version from its row menu. Page: `src/pages/project-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
4. **Project build**, `/console/projects/:id/build`. Connect a repository, then set its branches and the build command. The changes wait in a save bar until you save them. Page: `src/pages/project-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
5. **Project deployments**, `/console/projects/:id/deployments`. See every deployment of the project with its version and status, and open one to read its logs. Page: `src/pages/project-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
6. **Project settings**, `/console/projects/:id/settings`. Rename the project or turn it off. Save goes back to the project page. Page: `src/pages/edit-resource-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).

## States

- [Loading](https://design.azion.run/demos/console?state=loading): The tiles, the resource panels and the domains show placeholders until the data lands. Recents stay.
- [First access](https://design.azion.run/demos/console?state=empty): An account with no resources, with a button to create a project and a domain check.
- [Failed](https://design.azion.run/demos/console?state=error): The usage figures and the resources could not load. Try again brings them back.
- [Not found](https://design.azion.run/demos/console/projects/unknown): A project id that does not exist, with a link to the resource list.

## Adapt it

- Replace the stores in `src/lib/store.ts` and `src/lib/products.ts` with your API. `src/lib/home.ts` turns their records into the rows of `workloads`, `applications`, `domains` and `recents`. Recents starts with five sample ids in that file; fill it from the last items the account opened. A prop you leave out draws sample data.
- The `tiles` and `metrics` in `src/pages/console-home-page.vue` are sample figures. Keep the tiles your metrics API can answer, and pass its values.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then delete `src/lib/demo-state.ts`, which only opens the states above, and its `useDemoState` lines in `src/pages/console-home-page.vue`.
- The Versions, Build and Deployments tabs are slots of the resource page. `src/pages/resource-tabs-page.vue` fills them from `src/lib/resource-tabs.ts`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`dashboard/dashboard-home`](../../blocks/dashboard/dashboard-home.md): The whole Home page body, in both of its states.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The Overview tab of a resource detail page: a full-bleed tab bar, sticky while the layout scrolls, over a column that opens on the resource summary card.
- [`edit/edit-resource`](../../blocks/edit/edit-resource.md): The settings page of a resource, a page body for ConsoleLayout (the layout's breadcrumb names the resource): a small Settings page heading over stacked `SettingsGroup` bands in the form column, each a heading with an anchor-link button and a hint glyph over a flush `Card` of field rows.

## Files

The command writes 200 files: the pages and shared files below, the copies of 16 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-home-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/edit-resource-page.vue`
- `src/pages/edit-resource-settings-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/project-page.vue`
- `src/pages/resource-tabs-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/home.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/people.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

