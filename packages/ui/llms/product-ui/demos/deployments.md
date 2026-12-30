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

- Install: `npx @aziontech/ui add flow/deployments` (280 files)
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

1. **Deployments**, `/console/deployments`. Filter by project, environment or status, then select a row to open the deployment. The row menu has View details, Redeploy and Promote to production. Page: `src/pages/deployments-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-table`](../../blocks/view/view-table.md).
2. **A deployment**, `/console/deployments/:id`. Read who started the run, where it went and how long it took, then open a step of the log. Deployment actions has Redeploy, and Logs and Requests open Real-Time Events. Page: `src/pages/deployment-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-deployment-logs`](../../blocks/detail/detail-deployment-logs.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`view/view-table`](../../blocks/view/view-table.md): The list page of one resource type, in rows.
- [`detail/detail-deployment-logs`](../../blocks/detail/detail-deployment-logs.md): The logs of a build or deploy run with known steps, as it streams and once it settles: each step with its status, time and own log, or every line as one log.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.

## Files

The command writes 280 files: the pages and shared files below, the copies of 21 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/deployment-page.vue`
- `src/pages/deployments-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

- `src/components/assistant-panel.vue`
- `src/components/events-panel.vue`
- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-actions.ts`
- `src/lib/assistant-model.ts`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/services.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

