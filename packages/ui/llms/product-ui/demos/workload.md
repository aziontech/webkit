---
title: "Workload with an agent drawer"
description: "The details page of one workload, with the Agent in a drawer beside it."
install: "npx @aziontech/ui add flow/workload"
url: "https://design.azion.run/product-ui/demos/workload"
md_url: "https://design.azion.run/product-ui/demos/workload.md"
demo_url: "https://design.azion.run/demos/console/workloads/storefront"
---

# Workload with an agent drawer

> The details page of one workload, with the Agent in a drawer beside it. People ask about what they are looking at and keep the page in view.

- Install: `npx @aziontech/ui add flow/workload` (132 files)
- Open: https://design.azion.run/demos/console/workloads/storefront
- MCP: `search_demos("workload with an agent drawer")`

## When to use

- A details page raises questions the agent can answer from the same data.
- People need the answer and the page at the same time.

## When not to use

- The conversation is the main task, or people come back to old ones: start from `flow/assistant`.
- You need the list, the create form and the settings of workloads: start from `flow/workloads`.

## Steps

1. **A workload**, `/console/workloads/storefront`. Read the workload, then choose Agent to open the drawer. Ask a question or pick a suggestion, and choose Deploy or Deny if the Agent asks to deploy. New chat in the drawer starts again. Page: `src/pages/ai-chat-drawer-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).

## States

- [Restoring the conversation](https://design.azion.run/demos/console/workloads/storefront?state=loading): The drawer is open with placeholders for the messages, and the workload stays readable behind it.

## Adapt it

- The page is `src/pages/ai-chat-drawer-page.vue`. It passes no `workload`, so the details are sample data. Pass the workload your API returns.
- The drawer answers with the fake model in `src/lib/assistant-model.ts`. Replace `assistantConnection` with your endpoint, and send the workload id with each message so the agent knows what is open.
- The conversation lasts until you leave the page. Save its messages with your API, and set `hydrating` while you restore them.
- Delete `src/lib/demo-state.ts` and its `useDemoState` lines in the page once your request sets `hydrating`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a drawer beside a resource page, so people ask about what they see and keep it in view; a button takes it to full screen and back.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.

## Files

The command writes 132 files: the pages and shared files below, the copies of 9 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-drawer-page.vue`
- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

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
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

