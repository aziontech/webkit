---
title: "Chat"
description: "A chat app with its own frame: a rail with the conversations on one side and the open one beside it."
install: "npx @aziontech/ui add flow/chat"
url: "https://design.azion.run/product-ui/demos/chat"
md_url: "https://design.azion.run/product-ui/demos/chat.md"
demo_url: "https://design.azion.run/demos/console/chat"
---

# Chat

> A chat app with its own frame: a rail with the conversations on one side and the open one beside it. The console navigation is gone, so the conversation is the whole app.

- Install: `npx @aziontech/ui add flow/chat` (83 files)
- Open: https://design.azion.run/demos/console/chat
- MCP: `search_demos("chat")`

## When to use

- The chat is the product, not one page of a larger console.
- People keep many conversations and move between them.

## When not to use

- The chat is one page of a console: start from `flow/assistant`.
- The chat helps with one open resource: start from `flow/workload`.

## Steps

1. **Chat**, `/console/chat`. Write a question or pick a suggestion to start a conversation. The rail lists the earlier ones, and New chat brings you back here. Page: `src/pages/ai-chat-app-page.vue`. Blocks: [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`shell/shell-ai-chat`](../../blocks/shell/shell-ai-chat.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
2. **A chat**, `/console/chat/c/:chatId`. Read the conversation and keep asking. Pick another one in the rail to switch, or find it with Search chats. The conversation menu shares its link, renames, archives or deletes it, and Branch continues an answer in a new conversation. Page: `src/pages/ai-chat-app-page.vue`. Blocks: [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`shell/shell-ai-chat`](../../blocks/shell/shell-ai-chat.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).

## States

- [Loading](https://design.azion.run/demos/console/chat?state=loading): The rail and the conversation show placeholders, and you cannot send yet.
- [No conversations](https://design.azion.run/demos/console/chat?state=empty): A new account sees an empty rail beside the start screen. The first message starts a conversation.
- [History failed](https://design.azion.run/demos/console/chat?state=error): The rail says why. Try again brings the conversations back.
- [Conversation not found](https://design.azion.run/demos/console/chat/c/unknown): A link starts a new chat.
- [Interrupted answer](https://design.azion.run/demos/console/chat/c/h2?state=error): The last answer says the connection was lost. Try again asks for it once more.

## Adapt it

- `src/lib/copilot-chats.ts` keeps the conversations and projects in memory. Replace it with your API, and pass the result to `chats` and `projects` in `src/pages/ai-chat-app-page.vue`.
- The conversation is `src/pages/ai-chat-page.vue`, shared with the console page of the Agent. Its answers come from the fake model in `src/lib/assistant-model.ts`; replace `assistantConnection` with your endpoint.
- The person in the account menu is sample data. Pass your own to `account`, and handle the menu in `account-select`.
- Set `loading` and `error` on the rail, fetch again on `retry`, and `hydrating` and `error` on the chat from your requests. Then delete `src/lib/demo-state.ts` and its `useDemoState` lines in both pages.

## Blocks

- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page generative AI assistant in the chat-app look: a thread history grouped by date (search, a project filter, New thread; each row shows its project, the Azion product it started on with how many it touches or the version it edits, a `HoverCard` of details, and Snooze and Settle) in a side panel on desktop and a start `Drawer` behind a floating menu button on a phone; no header bar, only floating controls over the thread: on a phone the menu button and one grouped New chat and More control, on desktop the title of the open conversation with Share and More (Rename, Archive, Delete) at the end; before the first message a welcome page with "What can I help with?", the composer in the middle on desktop and at the foot on a phone, and the support prompts as `SuggestionGroup` chips; then a `Conversation` in a centered reading column where the reader's prompts sit in bubbles at the inline end and each response is plain text in a `ChatMessage` that goes pending, thinking (`Reasoning`), streaming (`StreamingResponse` with site-name citation chips) and complete (Copy, Feedback with Good and Bad response, Read aloud, Share, Try again and More, with the `Sources` pill under the answer, above the row; a `FeedbackReasonDialog` after Bad response and a `ResponseBranches` pager over regenerated answers and edited prompts, which carry Copy and Edit), followed by follow-up questions; a `PromptInput` pinned at the foot of the column while the thread scrolls behind it, with the "+" menu at the start (Camera, Photos, Files, then tools such as Web search that ride in the composer as chips, `v-model:toolKeys`), the model picker (`v-model:modelKey`, with an Effort sub-menu holding the Ultracode and Fast mode switches, `v-model:toggleKeys`), the access picker beside it and Dictate before the button at the end (Voice while empty, Send once there is text, Stop while generating), a 4,000-character limit with a counter near it; the disclaimer only on the welcome page, at its foot.
- [`shell/shell-ai-chat`](../../blocks/shell/shell-ai-chat.md): The app shell of a standalone AI chat product, as the Claude and ChatGPT apps draw it: `AppLayout` with no header bar, a resizable and collapsible `Sidebar` at the inline start (the Azion AI mark and a New chat icon button in its header, `ConversationHistory` with Search, Projects and the chats grouped by date as its body, and the account at its foot as a `DropdownMenu` with Settings, Get help and Log out), and the chat as the single `main`, filling the screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.

## Files

The command writes 83 files: the pages and shared files below, the copies of 5 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-app-page.vue`
- `src/pages/ai-chat-conversation.vue`
- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/ai-chat-page.vue`

### Shared files

- `src/lib/assistant-actions.ts`
- `src/lib/assistant-model.ts`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/auth.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/demo-state.ts`
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/mock-request.ts`

