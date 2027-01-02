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

- Install: `npx @aziontech/ui add flow/home` (285 files)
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

1. **Home**, `/console`. Read the usage band, then open a workload, an application, a domain or a recent item. View all opens the full list of workloads or applications. Page: `src/pages/console-home-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-home`](../../blocks/dashboard/dashboard-home.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **A project**, `/console/projects/:id`. Open a workload from Home. The card at the top holds its address, status and latest deployment, and the steps below it deploy from the CLI or GitHub Actions. Page: `src/pages/project-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Project versions**, `/console/projects/:id/versions`. See every version of the project, filter the list, and deploy a version from its row menu. Page: `src/pages/project-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Project build**, `/console/projects/:id/build`. Connect a repository, then set its branches and the build command. The changes wait in a save bar until you save them. Page: `src/pages/project-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Project deployments**, `/console/projects/:id/deployments`. See every deployment of the project with its version and status, and open one to read its logs. Page: `src/pages/project-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
6. **Project settings**, `/console/projects/:id/settings`. Rename the project or turn it off. Save goes back to the project page. Page: `src/pages/edit-resource-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`dashboard/dashboard-home`](../../blocks/dashboard/dashboard-home.md): The Home page body: usage tiles and the latest workloads, applications, domains and recents, or a first-access screen while the account owns nothing.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The page of one resource, opened from a list row or a deploy flow: its concerns in tabs and an Overview that opens on one summary card of facts, then the next step.
- [`edit/edit-resource`](../../blocks/edit/edit-resource.md): The settings page of one existing resource, as its Settings tab or as a page of its own: anchored sections of fields and a save bar that appears on the first edit.

## Files

The command writes 285 files: the pages and shared files below, the copies of 21 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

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

