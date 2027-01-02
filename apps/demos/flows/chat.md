---
flow: chat
---

A chat app with its own frame: a rail with the conversations on one side and the open one beside it. The console navigation is gone, so the conversation is the whole app.

## When to use

- The chat is the product, not one page of a larger console.
- People keep many conversations and move between them.

## When not to use

- The chat is one page of a console: start from `flow/assistant`.
- The chat helps with one open resource: open the Agent beside the page with the Agent button of the header. It is in every console flow, through `src/components/assistant-panel.vue`.

## Steps

### /console/chat

Write a question or pick a suggestion to start a conversation. The rail lists the earlier ones, and New chat brings you back here.

### /console/chat/c/:chatId

Read the conversation and keep asking. Pick another one in the rail to switch, or find it with Search chats. The conversation menu shares its link, renames, archives or deletes it, and Branch continues an answer in a new conversation.

## States

- `/console/chat?state=loading`: Loading. The rail and the conversation show placeholders, and you cannot send yet.
- `/console/chat?state=empty`: No conversations. A new account sees an empty rail beside the start screen. The first message starts a conversation.
- `/console/chat?state=error`: History failed. The rail says why. Try again brings the conversations back.
- `/console/chat/c/unknown`: Conversation not found. A link starts a new chat.
- `/console/chat/c/h2?state=error`: Interrupted answer. The last answer says the connection was lost. Try again asks for it once more.

## Adapt it

- `src/lib/copilot-chats.ts` keeps the conversations and projects in memory. Replace it with your API, and pass the result to `chats` and `projects` in `src/pages/ai-chat-app-page.vue`.
- The conversation is `src/pages/ai-chat-page.vue`, shared with the console page of the Agent. Its answers come from the fake model in `src/lib/assistant-model.ts`; replace `assistantConnection` with your endpoint.
- The person in the account menu is sample data. Pass your own to `account`, and handle the menu in `account-select`.
- Set `loading` and `error` on the rail, fetch again on `retry`, and `hydrating` and `error` on the chat from your requests. Then delete `src/lib/demo-state.ts` and its `useDemoState` lines in both pages.
