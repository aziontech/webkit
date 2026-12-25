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

- Install: `npx @aziontech/ui add flow/support` (165 files)
- Open: https://design.azion.run/demos/console/support
- MCP: `search_demos("support")`

## When to use

- A team answers requests that have an owner, a status and a priority.
- An answer depends on who the customer is and what they asked before.

## When not to use

- The rows are resources, not conversations: start from `flow/resources`.
- An agent answers instead of a person: start from `flow/chat`.

## Steps

1. **Tickets**, `/console/support`. Pick a view, filter the tickets, and open one. Select several to assign, close or merge them together. Page: `src/pages/support-inbox-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-ticket-inbox`](../../blocks/view/view-ticket-inbox.md).
2. **Create ticket**, `/console/support/tickets/new`. Create a ticket for someone who called or wrote elsewhere. Pick the requester or add a contact, then save. Page: `src/pages/support-create-ticket-page.vue`. Blocks: [`create/create-ticket`](../../blocks/create/create-ticket.md).
3. **Ticket**, `/console/support/tickets/:id`. Reply to the customer or write an internal note, and set the status as you send. Change the priority, group or assignee beside the conversation. Merge moves its messages into another ticket. Page: `src/pages/support-ticket-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-ticket`](../../blocks/detail/detail-ticket.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
4. **Customer**, `/console/support/customers/:id`. See who the customer is and every ticket they opened. New ticket starts one with the requester filled in. Page: `src/pages/support-customer-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-customer`](../../blocks/detail/detail-customer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
5. **Customer activity**, `/console/support/customers/:id/activity`. Read what happened with this customer, newest first. Page: `src/pages/support-customer-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-customer`](../../blocks/detail/detail-customer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
6. **Customer notes**, `/console/support/customers/:id/notes`. Read what the team wrote about the customer, and add a note. Page: `src/pages/support-customer-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-customer`](../../blocks/detail/detail-customer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
7. **Canned responses**, `/console/support/settings/canned-responses`. Write, edit and duplicate the answers the team reuses. They appear under Insert response in a ticket. Page: `src/pages/support-canned-responses-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`settings/settings-canned-responses`](../../blocks/settings/settings-canned-responses.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`view/view-ticket-inbox`](../../blocks/view/view-ticket-inbox.md): The support agent's ticket inbox: a `PageHeader` with Create ticket over one `CollectionControls` band (a `Select` of saved views with their counts, such as My open tickets (4), Unassigned (3) and Overdue (2, needs action), in its `leading` slot; its filter over status, priority, assignee, group, channel and tag, with free text over subject, requester and number; Refresh and the preferences, with no Download) and a `DataTable` of the view's tickets on `useCollection`, most urgent SLA first: a selection checkbox, Subject as a `TableCellLink` with an unread mark, the requester `Avatar`, name and number under it, Status as `TableCellStatus`, `PriorityTag`, the assignee `Avatar` with presence, the next SLA as a `Countdown` (paused while Pending or On hold) and Updated as `TableCellTime`; Group and Channel are hidden columns.
- [`create/create-ticket`](../../blocks/create/create-ticket.md): The page a support agent creates a ticket on, on behalf of a customer: the creation header with Back, the brand, Tickets › Create ticket and the account, then a centred form column with a small `PageHeader` and three `SettingsGroup` bands of `SettingsRow`s in flush `Card`s.
- [`detail/detail-ticket`](../../blocks/detail/detail-ticket.md): The support agent's view of one ticket, as in Zendesk Agent Workspace, a Freshdesk ticket or a Help Scout conversation.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.
- [`detail/detail-customer`](../../blocks/detail/detail-customer.md): The profile of one customer a support agent opens from a ticket or a search, as a page body for ConsoleLayout.
- [`settings/settings-canned-responses`](../../blocks/settings/settings-canned-responses.md): The admin page for the saved replies support agents insert into a ticket (macros, canned responses, saved replies): a `PageHeader` with New response, a `PropertyFilter` that searches title and body and filters by folder and visibility, and a `DataTable` of responses (title with the first line of the reply, folder `Tag`, visibility Personal / Team / Everyone, last used with `TableCellTime`, usage count) with Edit, Duplicate and Delete in `TableCellActions`.

## Files

The command writes 165 files: the pages and shared files below, the copies of 13 blocks and their parts, and one file of routes.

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

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/download.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/support.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

