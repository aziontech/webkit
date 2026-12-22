---
title: "Workloads and domains"
description: "The list of workloads, the page of one workload, and the domains they answer on."
install: "npx @aziontech/ui add flow/workloads"
url: "https://design.azion.run/product-ui/demos/workloads"
md_url: "https://design.azion.run/product-ui/demos/workloads.md"
demo_url: "https://design.azion.run/demos/console/workloads"
---

# Workloads and domains

> The list of workloads, the page of one workload, and the domains they answer on. It takes a person from finding a workload to deploying it and putting a domain on it.

- Install: `npx @aziontech/ui add flow/workloads` (246 files)
- Open: https://design.azion.run/demos/console/workloads
- MCP: `search_demos("workloads and domains")`

## When to use

- Your app manages deployed services that each have versions, builds, deployments and settings.
- People add domains and check the certificate and status of each one.

## When not to use

- The page covers every kind of resource, not only workloads: start from `flow/resources`.
- The person is setting up something new from a template or a repository: start from `flow/create`.
- The page is about deployments across the account: start from `flow/deployments`.

## Steps

1. **Workloads**, `/console/workloads`. Filter the workloads and open one by its name. The row menu deploys, clones or deletes a workload, and Delete asks to confirm. Page: `src/pages/workloads-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-table`](../../blocks/view/view-table.md).
2. **A workload**, `/console/workloads/:id`. Read the address, status and latest deployment, then follow the steps to deploy from the CLI or GitHub Actions. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
3. **Workload versions**, `/console/workloads/:id/versions`. See every version, filter the list, and deploy a version from its row menu. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
4. **Workload build**, `/console/workloads/:id/build`. Connect a repository, then set its branches and the build command. The changes wait in a save bar until you save them. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
5. **Workload deployments**, `/console/workloads/:id/deployments`. See every deployment with its version and status, and open one to read its logs. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
6. **Workload settings**, `/console/workloads/:id/settings`. This address leads to the settings of the same resource in `flow/resources`. Rename it or turn it off there. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
7. **Domains**, `/console/domains`. Check the environment, policy and certificate of each domain, and open one by its name. Add domain opens the form. The row menu edits a domain in a drawer, or deletes it after you confirm. Page: `src/pages/domains-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`create/create-drawer`](../../blocks/create/create-drawer.md), [`detail/detail-domains-card`](../../blocks/detail/detail-domains-card.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
8. **Create domain**, `/console/domains/create`. Give the domain a name and a hostname, then save. It joins the Domains list. Page: `src/pages/domain-create-page.vue`. Blocks: [`create/create-page`](../../blocks/create/create-page.md).
9. **Add domain**, `/console/workloads/new`. In a drawer over the list, pick an environment, then a free platform domain or your own domain. Add stores the domain and opens Domains. Page: `src/pages/workload-add-domain-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`create/create-drawer`](../../blocks/create/create-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-table`](../../blocks/view/view-table.md).
10. **Deploy a workload**, `/console/workloads/:id/deploy`. Pick the versions and the environment, then deploy. Production opens the deploying page. Preview opens the Deployments tab with the new row on top. Page: `src/pages/workload-deploy-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`create/create-deploy-drawer`](../../blocks/create/create-deploy-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
11. **Production checklist**, `/console/workloads/:id/checklist`. Finish the steps left before production: a custom domain, a security policy and error pages. Each action marks its step done, and the page remembers it. Page: `src/pages/workload-checklist-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-production-checklist`](../../blocks/detail/detail-production-checklist.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
12. **A domain**, `/console/domains/:id`. Read the status, workload and certificate of a domain. Delete domain asks you to type the domain. Page: `src/pages/domain-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).

## States

- [Loading](https://design.azion.run/demos/console/workloads?state=loading): Placeholder rows until the workloads land.
- [Empty](https://design.azion.run/demos/console/workloads?state=empty): An account with no workloads, with a button to create one.
- [Failed](https://design.azion.run/demos/console/workloads?state=error): The workloads could not load. Try again brings them back.
- [Not found](https://design.azion.run/demos/console/workloads/unknown): A workload id that does not exist, with a link to the resource list.
- [No domains](https://design.azion.run/demos/console/domains?state=empty): The Domains page before the first one is added.
- [Domains failed](https://design.azion.run/demos/console/domains?state=error): The list could not load. Try again brings it back.
- [Domain not found](https://design.azion.run/demos/console/domains/unknown): A link leads back to Domains.
- [Deploy failed to load](https://design.azion.run/demos/console/workloads/1020655/deploy?state=error): The drawer shows the reason and Try again.

## Adapt it

- Replace `src/lib/store.ts` (workloads) and `src/lib/products.ts` (domains) with your API.
- Set `loading` and `error` from your requests and fetch again on `retry`. Then remove `useDemoState` from the pages.
- `src/lib/resource-tabs.ts` fills Versions, Build and Deployments. The deploy drawer and the checklist use sample data.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`view/view-table`](../../blocks/view/view-table.md): The list page of one resource type, in rows.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The Overview tab of a resource detail page: a full-bleed tab bar, sticky while the layout scrolls, over a column that opens on the resource summary card.
- [`create/create-drawer`](../../blocks/create/create-drawer.md): The right-side form drawer every item created or edited inside a resource opens, such as a domain, a record, an environment, a variable or a rule: a panel header with the title, a muted one-line description and the close button; a disabled-while-saving fieldset of `SettingsGroup` bands, each a heading with a hint glyph over its stacked `Field` components; and one submit button in the footer that reads Add, or Save when the drawer edits, so it never repeats the name of the trigger that opened it; required fields carry the Required marker from the start, an empty submit marks them invalid with a `Field.Error` under each, the button shows its loading state while the save is in flight, a successful save closes the drawer with a toast naming the item, and a failed save keeps the values with a danger Alert and Try again above the footer.
- [`detail/detail-domains-card`](../../blocks/detail/detail-domains-card.md): The domains card of a resource settings tab: a borderless data-driven table of the addresses the resource answers on, each with its environment as the row's one category chip, its deployment policy as text, its certificate as a verified glyph and text, and a row actions menu, over a footer that counts them and adds one.
- [`create/create-page`](../../blocks/create/create-page.md): The page a first-level resource is created on in one screen: its own creation header with no sidebar, a centred form column opening with a small page heading, then stacked sections, each a heading with a Hint over a flush Card of field rows, and a raised commit card centred at the bottom that the form scrolls under, carrying an optional leading slot plus Cancel and the submit Button.
- [`create/create-deploy-drawer`](../../blocks/create/create-deploy-drawer.md): The drawer a platform deploys from, opened by the outlined Deploy button on a service or a project.
- [`detail/detail-production-checklist`](../../blocks/detail/detail-production-checklist.md): A production checklist on a resource overview: a card that names the gates between the generated hostname and production, counts how many are done and lists each as a row, with an expand button (named by a `Tooltip`) and clickable rows that open the same list as a drawer where every step carries its description and its action.

## Files

The command writes 246 files: the pages and shared files below, the copies of 20 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/details-page.vue`
- `src/pages/domain-create-page.vue`
- `src/pages/domain-page.vue`
- `src/pages/domains-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/resource-tabs-page.vue`
- `src/pages/workload-add-domain-page.vue`
- `src/pages/workload-checklist-page.vue`
- `src/pages/workload-deploy-page.vue`
- `src/pages/workloads-page.vue`

### Shared files

- `src/components/domain-not-found.vue`
- `src/components/domain-summary-card.vue`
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
- `src/lib/deploy-targets.ts`
- `src/lib/domains.ts`
- `src/lib/download.ts`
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

