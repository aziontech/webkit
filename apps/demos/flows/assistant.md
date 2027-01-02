---
flow: assistant
---

A chat page for the Agent inside the console. People ask about their resources, read answers that hold text, charts and views, and approve an action before it runs.

## When to use

- Your console needs a full page to talk to an agent, with past conversations in the sidebar.
- The agent can change something in production, so a person has to approve it first.
- Answers show more than text: metrics, tables or a view from an MCP server.

## When not to use

- The chat is the whole product and needs its own frame: start from `flow/chat`.
- People ask while they look at one resource: open the Agent beside the page with the Agent button of the header. It is in every console flow, through `src/components/assistant-panel.vue`.

## Steps

### /console/assistant

Write a question or pick a suggestion. The first message creates a conversation, adds it to the sidebar and opens it.

### /console/assistant/c/:chatId

Read the answer, open its sources, and ask a follow-up. Edit a message to ask again, stop an answer, or choose Deploy or Deny when the Agent asks to deploy. Share copies the conversation's link, and its menu renames, archives or deletes it.

### /console/assistant/mcp-app

Pick Show the traffic of acme-store. The answer holds a view from an MCP server, and its Purge cache button is answered by the page around it.

### /console/assistant/approvals

Read what the Agent wants to run, then choose Approve or Deny. While it runs, you can stop it.

## States

- `/console/assistant/c/h2?state=loading`: Loading. Placeholders stand in for the messages while the conversation is restored.
- `/console/assistant/c/h2?state=error`: Interrupted answer. The last answer says the connection was lost. Try again asks for it once more.
- `/console/assistant/c/unknown`: Conversation not found. A link starts a new chat.
- `/console/assistant/approvals?state=error`: Failed action. The deployment failed and production did not change. Try again runs it once more.

## Adapt it

- `src/lib/assistant-model.ts` is a fake model with written answers from `src/lib/assistant.ts`. Replace `assistantConnection` with a connection to your endpoint. The page passes the values of `useChat` to the block, so its props stay the same.
- `src/lib/copilot-chats.ts` keeps the conversations in memory. Load and save them with your API.
- The approvals page plays sample messages from `src/blocks/ai-action-approval.sample.ts`. Feed `messages` and `loading` from your agent, and answer `approve` and `deny`.
- Set `hydrating` and `error` from your request. Then delete `src/lib/demo-state.ts` and the `useDemoState` lines in `src/pages/ai-chat-page.vue` and `src/pages/assistant-approvals-page.vue`.
