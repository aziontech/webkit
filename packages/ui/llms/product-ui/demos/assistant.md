---
title: "Agent"
description: "A chat page for the Agent inside the console."
install: "npx @aziontech/ui add flow/assistant"
url: "https://design.azion.run/product-ui/demos/assistant"
md_url: "https://design.azion.run/product-ui/demos/assistant.md"
demo_url: "https://design.azion.run/demos/console/assistant"
---

# Agent

> A chat page for the Agent inside the console. People ask about their resources, read answers that hold text, charts and views, and approve an action before it runs.

- Install: `npx @aziontech/ui add flow/assistant` (220 files)
- Open: https://design.azion.run/demos/console/assistant
- MCP: `search_demos("agent")`

## When to use

- Your console needs a full page to talk to an agent, with past conversations in the sidebar.
- The agent can change something in production, so a person has to approve it first.
- Answers show more than text: metrics, tables or a view from an MCP server.

## When not to use

- The chat is the whole product and needs its own frame: start from `flow/chat`.
- People ask while they look at one resource: open the Agent beside the page with the Agent button of the header. It is in every console flow, through `src/components/assistant-panel.vue`.

## Steps

1. **Agent**, `/console/assistant`. Write a question or pick a suggestion. The first message creates a conversation, adds it to the sidebar and opens it. Page: `src/pages/ai-chat-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **A conversation**, `/console/assistant/c/:chatId`. Read the answer, open its sources, and ask a follow-up. Edit a message to ask again, stop an answer, or choose Deploy or Deny when the Agent asks to deploy. Share copies the conversation's link, and its menu renames, archives or deletes it. Page: `src/pages/ai-chat-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **An MCP app answer**, `/console/assistant/mcp-app`. Pick Show the traffic of acme-store. The answer holds a view from an MCP server, and its Purge cache button is answered by the page around it. Page: `src/pages/ai-chat-mcp-app-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Approvals**, `/console/assistant/approvals`. Read what the Agent wants to run, then choose Approve or Deny. While it runs, you can stop it. Page: `src/pages/assistant-approvals-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-action-approval`](../../blocks/ai/ai-action-approval.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

## States

- [Loading](https://design.azion.run/demos/console/assistant/c/h2?state=loading): Placeholders stand in for the messages while the conversation is restored.
- [Interrupted answer](https://design.azion.run/demos/console/assistant/c/h2?state=error): The last answer says the connection was lost. Try again asks for it once more.
- [Conversation not found](https://design.azion.run/demos/console/assistant/c/unknown): A link starts a new chat.
- [Failed action](https://design.azion.run/demos/console/assistant/approvals?state=error): The deployment failed and production did not change. Try again runs it once more.

## Adapt it

- `src/lib/assistant-model.ts` is a fake model with written answers from `src/lib/assistant.ts`. Replace `assistantConnection` with a connection to your endpoint. The page passes the values of `useChat` to the block, so its props stay the same.
- `src/lib/copilot-chats.ts` keeps the conversations in memory. Load and save them with your API.
- The approvals page plays sample messages from `src/blocks/ai-action-approval.sample.ts`. Feed `messages` and `loading` from your agent, and answer `approve` and `deny`.
- Set `hydrating` and `error` from your request. Then delete `src/lib/demo-state.ts` and the `useDemoState` lines in `src/pages/ai-chat-page.vue` and `src/pages/assistant-approvals-page.vue`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`ai/ai-action-approval`](../../blocks/ai/ai-action-approval.md): A conversation where the assistant asks before it acts: a card names the change and its input, and people approve or deny it.

## Files

The command writes 220 files: the pages and shared files below, the copies of 14 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-conversation.vue`
- `src/pages/ai-chat-mcp-app-page.vue`
- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/ai-chat-page.vue`
- `src/pages/assistant-approvals-page.vue`
- `src/pages/console-shell-page.vue`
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
- `src/lib/mcp-app-model.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

