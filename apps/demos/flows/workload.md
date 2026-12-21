---
flow: workload
---

The details page of one workload, with the Agent in a drawer beside it. People ask about what they are looking at and keep the page in view.

## When to use

- A details page raises questions the agent can answer from the same data.
- People need the answer and the page at the same time.

## When not to use

- The conversation is the main task, or people come back to old ones: start from `flow/assistant`.
- You need the list, the create form and the settings of workloads: start from `flow/workloads`.

## Steps

### /console/workloads/storefront

Read the workload, then choose Agent to open the drawer. Ask a question or pick a suggestion, and choose Deploy or Deny if the Agent asks to deploy. New chat in the drawer starts again.

## States

- `/console/workloads/storefront?state=loading`: Restoring the conversation. The drawer is open with placeholders for the messages, and the workload stays readable behind it.

## Adapt it

- The page is `src/pages/ai-chat-drawer-page.vue`. It passes no `workload`, so the details are sample data. Pass the workload your API returns.
- The drawer answers with the fake model in `src/lib/assistant-model.ts`. Replace `assistantConnection` with your endpoint, and send the workload id with each message so the agent knows what is open.
- The conversation lasts until you leave the page. Save its messages with your API, and set `hydrating` while you restore them.
- Delete `src/lib/demo-state.ts` and its `useDemoState` lines in the page once your request sets `hydrating`.
