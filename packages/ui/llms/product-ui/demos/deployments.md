---
title: "Deployments"
description: "Every deployment of the account in one list, and a page for each."
install: "npx @aziontech/ui add flow/deployments"
url: "https://design.azion.run/product-ui/demos/deployments"
md_url: "https://design.azion.run/product-ui/demos/deployments.md"
demo_url: "https://design.azion.run/demos/console/deployments"
---

# Deployments

> Every deployment of the account in one list, and a page for each. People come here to see what went out, find out why one failed, and run or promote it again.

- Install: `npx @aziontech/ui add flow/deployments` (198 files)
- Open: https://design.azion.run/demos/console/deployments
- MCP: `search_demos("deployments")`

## When to use

- Several projects deploy, and people need one place to follow them all.
- A run can fail, and the person has to read its log to know why.
- People redeploy or promote a version by hand.

## When not to use

- You only need the deployments of one record: use the Deployments tab of `flow/resources`.
- The page follows traffic and errors after a deploy: start from `flow/observe`.

## Steps

1. **Deployments**, `/console/deployments`. Filter by project, environment or status, then select a row to open the deployment. The row menu has View details, Redeploy and Promote to production. Page: `src/pages/deployments-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-table`](../../blocks/view/view-table.md).
2. **A deployment**, `/console/deployments/:id`. Read who started the run, where it went and how long it took, then open a step of the log. Deployment actions has Redeploy, and Logs and Requests open Real-Time Events. Page: `src/pages/deployment-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-deployment-logs`](../../blocks/detail/detail-deployment-logs.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).

## States

- [Loading](https://design.azion.run/demos/console/deployments?state=loading): Placeholder rows, with the filter off until the data lands.
- [Empty](https://design.azion.run/demos/console/deployments?state=empty): An account that has never deployed, with a link to the documentation.
- [Failed to load](https://design.azion.run/demos/console/deployments?state=error): The list could not load. Try again brings it back.
- [Failed run](https://design.azion.run/demos/console/deployments/1048199): The log opens at the step that failed. Redeploy queues a new run and opens it.
- [Queued](https://design.azion.run/demos/console/deployments/1048172): The log waits for a runner, and Visit is off.
- [Not found](https://design.azion.run/demos/console/deployments/unknown): An id that does not exist, with a link to the overview.

## Adapt it

- Replace the deployment functions in `src/lib/products.ts` with your API: `listDeployments`, `findDeployment`, `redeployDeployment` and `promoteDeployment`.
- `src/pages/deployments-page.vue` passes `deployments`, `loading`, `error` and `promoting` to the list. Set them from your requests, and fetch again on `retry`.
- The logs are two sample runs, one that succeeds and one that fails. Return your own lines from `deploymentSteps`. A redeployed run stays queued in the demo.
- In `src/pages/deployment-page.vue`, the service, preset, bucket and deployment settings come from `sampleDeploymentTarget`. Pass your own `target`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`view/view-table`](../../blocks/view/view-table.md): The list page of one resource type, in rows.
- [`detail/detail-deployment-logs`](../../blocks/detail/detail-deployment-logs.md): The deploy logs of a build or deploy run with known steps, wherever it is shown: `LogViewer.Steps` lists the pipeline as an Accordion of steps, each with its status glyph and the status in words for assistive technology, its title and its time, with its sentence and its own LogViewer inside the open step, or every line as one continuous LogViewer in the Complete view, with a flush Progress on the bottom edge while it runs.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.

## Files

The command writes 198 files: the pages and shared files below, the copies of 16 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/deployment-page.vue`
- `src/pages/deployments-page.vue`
- `src/pages/not-found-page.vue`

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
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/services.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

