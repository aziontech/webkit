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

- Install: `npx @aziontech/ui add flow/chat` (94 files)
- Open: https://design.azion.run/demos/console/chat
- MCP: `search_demos("chat")`

## When to use

- The chat is the product, not one page of a larger console.
- People keep many conversations and move between them.

## When not to use

- The chat is one page of a console: start from `flow/assistant`.
- The chat helps with one open resource: open the Agent beside the page with the Agent button of the header. It is in every console flow, through `src/components/assistant-panel.vue`.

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

- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`shell/shell-ai-chat`](../../blocks/shell/shell-ai-chat.md): The frame of a product that is a chat with an assistant: the past chats and the account in a rail at the start, and the conversation in the rest of the screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.

## Files

The command writes 94 files: the pages and shared files below, the copies of 5 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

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

