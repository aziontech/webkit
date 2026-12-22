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

- Install: `npx @aziontech/ui add flow/assistant` (139 files)
- Open: https://design.azion.run/demos/console/assistant
- MCP: `search_demos("agent")`

## When to use

- Your console needs a full page to talk to an agent, with past conversations in the sidebar.
- The agent can change something in production, so a person has to approve it first.
- Answers show more than text: metrics, tables or a view from an MCP server.

## When not to use

- The chat is the whole product and needs its own frame: start from `flow/chat`.
- People ask while they look at one resource: start from `flow/workload`.

## Steps

1. **Agent**, `/console/assistant`. Write a question or pick a suggestion. The first message creates a conversation, adds it to the sidebar and opens it. Page: `src/pages/ai-chat-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
2. **A conversation**, `/console/assistant/c/:chatId`. Read the answer, open its sources, and ask a follow-up. Edit a message to ask again, stop an answer, or choose Deploy or Deny when the Agent asks to deploy. Share copies the conversation's link, and its menu renames, archives or deletes it. Page: `src/pages/ai-chat-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
3. **An MCP app answer**, `/console/assistant/mcp-app`. Pick Show the traffic of acme-store. The answer holds a view from an MCP server, and its Purge cache button is answered by the page around it. Page: `src/pages/ai-chat-mcp-app-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
4. **Approvals**, `/console/assistant/approvals`. Read what the Agent wants to run, then choose Approve or Deny. While it runs, you can stop it. Page: `src/pages/assistant-approvals-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-action-approval`](../../blocks/ai/ai-action-approval.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page generative AI assistant in the chat-app look: a thread history grouped by date (search, a project filter, New thread; each row shows its project, the Azion product it started on with how many it touches or the version it edits, a `HoverCard` of details, and Snooze and Settle) in a side panel on desktop and a start `Drawer` behind a floating menu button on a phone; no header bar, only floating controls over the thread: on a phone the menu button and one grouped New chat and More control, on desktop the title of the open conversation with Share and More (Rename, Archive, Delete) at the end; before the first message a welcome page with "What can I help with?", the composer in the middle on desktop and at the foot on a phone, and the support prompts as `SuggestionGroup` chips; then a `Conversation` in a centered reading column where the reader's prompts sit in bubbles at the inline end and each response is plain text in a `ChatMessage` that goes pending, thinking (`Reasoning`), streaming (`StreamingResponse` with site-name citation chips) and complete (Copy, Feedback with Good and Bad response, Read aloud, Share, Try again and More, with the `Sources` pill under the answer, above the row; a `FeedbackReasonDialog` after Bad response and a `ResponseBranches` pager over regenerated answers and edited prompts, which carry Copy and Edit), followed by follow-up questions; a `PromptInput` pinned at the foot of the column while the thread scrolls behind it, with the "+" menu at the start (Camera, Photos, Files, then tools such as Web search that ride in the composer as chips, `v-model:toolKeys`), the model picker (`v-model:modelKey`, with an Effort sub-menu holding the Ultracode and Fast mode switches, `v-model:toggleKeys`), the access picker beside it and Dictate before the button at the end (Voice while empty, Send once there is text, Stop while generating), a 4,000-character limit with a counter near it; the disclaimer only on the welcome page, at its foot.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.
- [`ai/ai-action-approval`](../../blocks/ai/ai-action-approval.md): A user-authorized action inside a generative AI conversation, from the messages of TanStack AI's `useChat`: the read-only call shows as a completed `ToolCall`, the explanation in `StreamingResponse`, and the call that needs approval as a `ToolApproval` card with its input in a `CodeBlock`.

## Files

The command writes 139 files: the pages and shared files below, the copies of 9 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-conversation.vue`
- `src/pages/ai-chat-mcp-app-page.vue`
- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/ai-chat-page.vue`
- `src/pages/assistant-approvals-page.vue`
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
- `src/lib/mcp-app-model.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

