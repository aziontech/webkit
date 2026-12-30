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

- Install: `npx @aziontech/ui add flow/applications` (287 files)
- Open: https://design.azion.run/demos/console/applications
- MCP: `search_demos("applications")`

## When to use

- People compare a small set of applications by status, region and requests, and want cards or a list.
- One application has versions, deployments and links to a firewall and functions.

## When not to use

- The list is long, or people sort and compare many columns: start from `flow/resources`.
- The person is creating an application: start from `flow/create`.

## Steps

1. **Applications**, `/console/applications`. Filter the applications, switch between cards and a list, and open one. Select one or more to delete them, and type to confirm. Create application opens the create page. Page: `src/pages/applications-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-card`](../../blocks/view/view-card.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **An application**, `/console/applications/:id`. Read the active version, then bind or remove a firewall or a function in the topology. The change is staged until you review it and deploy. The actions menu copies the URL or opens Settings. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Application versions**, `/console/applications/:id/versions`. Create a version, or deploy one from its row menu. The deployed version becomes the active one. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Application build**, `/console/applications/:id/build`. Connect or disconnect the repository, and save the build and deploy commands. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Application deployments**, `/console/applications/:id/deployments`. Every deploy adds a row on top, and its ID opens the deployment. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
6. **Application settings**, `/console/applications/:id/settings`. Rename the application, turn it off or switch its modules, then save. Leaving with unsaved changes asks first. Page: `src/pages/application-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-card`](../../blocks/view/view-card.md): A first-level list people switch between rows and cards, with one filter, multi-select delete and saved view settings.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The page of one resource, opened from a list row or a deploy flow: its concerns in tabs and an Overview that opens on one summary card of facts, then the next step.
- [`edit/edit-resource`](../../blocks/edit/edit-resource.md): The settings page of one existing resource, as its Settings tab or as a page of its own: anchored sections of fields and a save bar that appears on the first edit.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.

## Files

The command writes 287 files: the pages and shared files below, the copies of 21 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/application-page.vue`
- `src/pages/application-tabs-page.vue`
- `src/pages/applications-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

- `src/components/assistant-panel.vue`
- `src/components/events-panel.vue`
- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/application-tabs.ts`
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
- `src/lib/resource-actions.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

