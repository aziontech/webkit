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

- Install: `npx @aziontech/ui add flow/workload` (127 files)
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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page generative AI assistant in the chat-app look: a thread history grouped by date (search, a project filter, New thread; each row shows its project, the Azion product it started on with how many it touches or the version it edits, a `HoverCard` of details, and Snooze and Settle) in a side panel on desktop and a start `Drawer` behind a floating menu button on a phone; no header bar, only floating controls over the thread: on a phone the menu button and one grouped New chat and More control, on desktop the title of the open conversation with Share and More (Rename, Archive, Delete) at the end; before the first message a welcome page with "What can I help with?", the composer in the middle on desktop and at the foot on a phone, and the support prompts as `SuggestionGroup` chips; then a `Conversation` in a centered reading column where the reader's prompts sit in bubbles at the inline end and each response is plain text in a `ChatMessage` that goes pending, thinking (`Reasoning`), streaming (`StreamingResponse` with site-name citation chips) and complete (Copy, Feedback with Good and Bad response, Read aloud, Share, Try again and More, with the `Sources` pill under the answer, above the row; a `FeedbackReasonDialog` after Bad response and a `ResponseBranches` pager over regenerated answers and edited prompts, which carry Copy and Edit), followed by follow-up questions; a `PromptInput` pinned at the foot of the column while the thread scrolls behind it, with the "+" menu at the start (Camera, Photos, Files, then tools such as Web search that ride in the composer as chips, `v-model:toolKeys`), the model picker (`v-model:modelKey`, with an Effort sub-menu holding the Ultracode and Fast mode switches, `v-model:toggleKeys`), the access picker beside it and Dictate before the button at the end (Voice while empty, Send once there is text, Stop while generating), a 4,000-character limit with a counter near it; the disclaimer only on the welcome page, at its foot.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The generative AI assistant in a right-side drawer over a resource page, so the reader asks about what they are looking at without leaving it: a workload page (`PageHeader` with an Agent `Button`, the name the console header gives the assistant, a `Card` of `KeyValueList` with a `StatusIndicator`) beside a medium `Drawer` that is not modal from `lg` (no overlay), so the page stays readable, and modal below `lg`, where it covers the page, whose `PanelHeader` holds `DrawerTitle`, a Preview `Tag`, New chat and the drawer's own close button.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.

## Files

The command writes 127 files: the pages and shared files below, the copies of 9 blocks and their parts, and one file of routes.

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

