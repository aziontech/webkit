---
flow: support
---

A help desk for the people who answer customers. They work through an inbox, reply to a ticket, look up who wrote it, and keep the answers they reuse.

## When to use

- A team answers requests that have an owner, a status and a priority.
- An answer depends on who the customer is and what they asked before.

## When not to use

- The rows are resources, not conversations: start from `flow/resources`.
- An agent answers instead of a person: start from `flow/chat`.

## Steps

### /console/support

Pick a view, filter the tickets, and open one. Select several to assign, close or merge them together.

### /console/support/tickets/new

Create a ticket for someone who called or wrote elsewhere. Pick the requester or add a contact, then save.

### /console/support/tickets/:id

Reply to the customer or write an internal note, and set the status as you send. Change the priority, group or assignee beside the conversation. Merge moves its messages into another ticket.

### /console/support/customers/:id

See who the customer is and every ticket they opened. New ticket starts one with the requester filled in.

### /console/support/customers/:id/activity

Read what happened with this customer, newest first.

### /console/support/customers/:id/notes

Read what the team wrote about the customer, and add a note.

### /console/support/settings/canned-responses

Write, edit and duplicate the answers the team reuses. They appear under Insert response in a ticket.

## States

- `/console/support?state=loading`: Loading. The table shows placeholder rows.
- `/console/support?state=empty`: All caught up. The view has no tickets, with a button to all open ones.
- `/console/support?state=error`: Failed. The tickets could not load. Try again brings them back.
- `/console/support/tickets/4812?state=error`: Ticket failed. Try again brings the conversation back.
- `/console/support/settings/canned-responses?state=empty`: No responses. The first one starts from here.
- `/console/support/tickets/unknown`: Ticket not found. A link goes back to the tickets.
- `/console/support/customers/unknown`: Customer not found. A link goes back to support.

## Adapt it

- `src/lib/support.ts` holds the tickets, customers, notes and responses in memory, with a fixed clock in `SUPPORT_NOW`. Replace its functions with your API, and pass the current time to `now`.
- Set `loading` and `error` from your requests, and fetch again on `retry`. Then delete `src/lib/demo-state.ts` and its `useDemoState` lines in the inbox, ticket and canned responses pages.
- Edit, Merge customer and Delete customer are turned off. Turn them on once your API has them.
