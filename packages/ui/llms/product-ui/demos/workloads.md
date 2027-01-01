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

- Install: `npx @aziontech/ui add flow/workloads` (325 files)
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

1. **Workloads**, `/console/workloads`. Filter the workloads and open one by its name. The row menu deploys, clones or deletes a workload, or opens its events; Delete asks to confirm. Page: `src/pages/workloads-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-table`](../../blocks/view/view-table.md).
2. **A workload**, `/console/workloads/:id`. Read the address, status and latest deployment, then follow the steps to deploy from the CLI or GitHub Actions. In the actions menu, View logs opens the last 15 minutes of the workload in a panel under the page, and View metrics opens its metrics. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Workload versions**, `/console/workloads/:id/versions`. See every version, filter the list, and deploy a version from its row menu. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Workload build**, `/console/workloads/:id/build`. Connect a repository, then set its branches and the build command. The changes wait in a save bar until you save them. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Workload deployments**, `/console/workloads/:id/deployments`. See every deployment with its version and status, and open one to read its logs. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
6. **Workload settings**, `/console/workloads/:id/settings`. This address leads to the settings of the same resource in `flow/resources`. Rename it or turn it off there. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
7. **Domains**, `/console/domains`. Check the environment, policy and certificate of each domain, and open one by its name. Add domain opens the form. The row menu edits a domain in a drawer, or deletes it after you confirm. Page: `src/pages/domains-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`create/create-drawer`](../../blocks/create/create-drawer.md), [`detail/detail-domains-card`](../../blocks/detail/detail-domains-card.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
8. **Create domain**, `/console/domains/create`. Give the domain a name and a hostname, then save. It joins the Domains list. Page: `src/pages/domain-create-page.vue`. Blocks: [`create/create-page`](../../blocks/create/create-page.md).
9. **Add domain**, `/console/workloads/new`. In a drawer over the list, pick an environment, then a free platform domain or your own domain. Add stores the domain and opens Domains. Page: `src/pages/workload-add-domain-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`create/create-drawer`](../../blocks/create/create-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-table`](../../blocks/view/view-table.md).
10. **Deploy a workload**, `/console/workloads/:id/deploy`. Pick the versions and the environment, then deploy. Production opens the deploying page. Preview opens the Deployments tab with the new row on top. Page: `src/pages/workload-deploy-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`create/create-deploy-drawer`](../../blocks/create/create-deploy-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
11. **Production checklist**, `/console/workloads/:id/checklist`. Finish the steps left before production: a custom domain, a security policy and error pages. Each action marks its step done, and the page remembers it. Page: `src/pages/workload-checklist-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-production-checklist`](../../blocks/detail/detail-production-checklist.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
12. **A domain**, `/console/domains/:id`. Read the status, workload and certificate of a domain. Delete domain asks you to type the domain. Page: `src/pages/domain-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`view/view-table`](../../blocks/view/view-table.md): The list page of one resource type, in rows.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The page of one resource, opened from a list row or a deploy flow: its concerns in tabs and an Overview that opens on one summary card of facts, then the next step.
- [`create/create-drawer`](../../blocks/create/create-drawer.md): The side drawer that adds or edits an item inside another resource, such as a domain, a record or an environment.
- [`detail/detail-domains-card`](../../blocks/detail/detail-domains-card.md): The domains one resource answers on, with the environment, policy and certificate of each, and one action to add another.
- [`create/create-page`](../../blocks/create/create-page.md): The page a first-level resource is created on when its fields fit on one screen: a creation header, stacked sections and a commit card that stays in view.
- [`create/create-deploy-drawer`](../../blocks/create/create-deploy-drawer.md): The drawer that deploys one service or one project.
- [`detail/detail-production-checklist`](../../blocks/detail/detail-production-checklist.md): The few setup gates between a live service and production traffic: how many are done, which is next, and a drawer that explains and starts each one.

## Files

The command writes 325 files: the pages and shared files below, the copies of 25 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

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

- `src/components/assistant-panel.vue`
- `src/components/domain-not-found.vue`
- `src/components/domain-summary-card.vue`
- `src/components/events-panel.vue`
- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-actions.ts`
- `src/lib/assistant-model.ts`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/certificates.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/deploy-targets.ts`
- `src/lib/domains.ts`
- `src/lib/download.ts`
- `src/lib/fake-model.ts`
- `src/lib/home.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/people.ts`
- `src/lib/products.ts`
- `src/lib/resource-actions.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

