---
title: "Support"
description: "A help desk for the people who answer customers."
install: "npx @aziontech/ui add flow/support"
url: "https://design.azion.run/product-ui/demos/support"
md_url: "https://design.azion.run/product-ui/demos/support.md"
demo_url: "https://design.azion.run/demos/console/support"
---

# Support

> A help desk for the people who answer customers. They work through an inbox, reply to a ticket, look up who wrote it, and keep the answers they reuse.

- Install: `npx @aziontech/ui add flow/support` (237 files)
- Open: https://design.azion.run/demos/console/support
- MCP: `search_demos("support")`

## When to use

- A team answers requests that have an owner, a status and a priority.
- An answer depends on who the customer is and what they asked before.

## When not to use

- The rows are resources, not conversations: start from `flow/resources`.
- An agent answers instead of a person: start from `flow/chat`.

## Steps

1. **Tickets**, `/console/support`. Pick a view, filter the tickets, and open one. Select several to assign, close or merge them together. Page: `src/pages/support-inbox-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-ticket-inbox`](../../blocks/view/view-ticket-inbox.md).
2. **Create ticket**, `/console/support/tickets/new`. Create a ticket for someone who called or wrote elsewhere. Pick the requester or add a contact, then save. Page: `src/pages/support-create-ticket-page.vue`. Blocks: [`create/create-ticket`](../../blocks/create/create-ticket.md).
3. **Ticket**, `/console/support/tickets/:id`. Reply to the customer or write an internal note, and set the status as you send. Change the priority, group or assignee beside the conversation. Merge moves its messages into another ticket. Page: `src/pages/support-ticket-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-ticket`](../../blocks/detail/detail-ticket.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Customer**, `/console/support/customers/:id`. See who the customer is and every ticket they opened. New ticket starts one with the requester filled in. Page: `src/pages/support-customer-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-customer`](../../blocks/detail/detail-customer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Customer activity**, `/console/support/customers/:id/activity`. Read what happened with this customer, newest first. Page: `src/pages/support-customer-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-customer`](../../blocks/detail/detail-customer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
6. **Customer notes**, `/console/support/customers/:id/notes`. Read what the team wrote about the customer, and add a note. Page: `src/pages/support-customer-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-customer`](../../blocks/detail/detail-customer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
7. **Canned responses**, `/console/support/settings/canned-responses`. Write, edit and duplicate the answers the team reuses. They appear under Insert response in a ticket. Page: `src/pages/support-canned-responses-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`settings/settings-canned-responses`](../../blocks/settings/settings-canned-responses.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

## States

- [Loading](https://design.azion.run/demos/console/support?state=loading): The table shows placeholder rows.
- [All caught up](https://design.azion.run/demos/console/support?state=empty): The view has no tickets, with a button to all open ones.
- [Failed](https://design.azion.run/demos/console/support?state=error): The tickets could not load. Try again brings them back.
- [Ticket failed](https://design.azion.run/demos/console/support/tickets/4812?state=error): Try again brings the conversation back.
- [No responses](https://design.azion.run/demos/console/support/settings/canned-responses?state=empty): The first one starts from here.
- [Ticket not found](https://design.azion.run/demos/console/support/tickets/unknown): A link goes back to the tickets.
- [Customer not found](https://design.azion.run/demos/console/support/customers/unknown): A link goes back to support.

## Adapt it

- `src/lib/support.ts` holds the tickets, customers, notes and responses in memory, with a fixed clock in `SUPPORT_NOW`. Replace its functions with your API, and pass the current time to `now`.
- Set `loading` and `error` from your requests, and fetch again on `retry`. Then delete `src/lib/demo-state.ts` and its `useDemoState` lines in the inbox, ticket and canned responses pages.
- Edit, Merge customer and Delete customer are turned off. Turn them on once your API has them.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`view/view-ticket-inbox`](../../blocks/view/view-ticket-inbox.md): The inbox a support team works from: saved views with their counts, one filter, and tickets sorted by the next deadline, with bulk assign, status, merge and close.
- [`create/create-ticket`](../../blocks/create/create-ticket.md): The page a support agent creates a ticket on for a customer who called, chatted or wrote in: who asked, what they need and who owns it.
- [`detail/detail-ticket`](../../blocks/detail/detail-ticket.md): The page where a support agent works one ticket: read the conversation, answer or leave a note, set its status, priority and assignee, and see who asked.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`detail/detail-customer`](../../blocks/detail/detail-customer.md): The profile of one customer, for the support agent about to answer them: how to reach them, how happy they are, and their tickets, activity and internal notes in tabs.
- [`settings/settings-canned-responses`](../../blocks/settings/settings-canned-responses.md): The admin page for the saved replies agents insert into a ticket (macros, canned responses): a searchable table filtered by folder and visibility, and a drawer that edits a reply with placeholders and the status it sets.

## Files

The command writes 237 files: the pages and shared files below, the copies of 18 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/support-canned-responses-page.vue`
- `src/pages/support-create-ticket-page.vue`
- `src/pages/support-customer-page.vue`
- `src/pages/support-inbox-page.vue`
- `src/pages/support-ticket-page.vue`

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
- `src/lib/download.ts`
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/support.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

