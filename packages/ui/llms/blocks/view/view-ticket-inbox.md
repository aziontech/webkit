# ViewTicketInbox (`view/view-ticket-inbox`)

> The inbox a support team works from: saved views with their counts, one filter, and tickets sorted by the next deadline, with bulk assign, status, merge and close. Use it for a queue several people share. For the conversation of one ticket, use `detail/detail-ticket`.

- Surface: app
- Source: `blocks/view/view-ticket-inbox/view-ticket-inbox.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-ticket-inbox")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `alexMorganAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [Countdown](../../components/countdown.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DropdownMenuItem`, `DropdownMenuRoot`, `DropdownMenuTrigger`, [EmptyState](../../components/empty-state.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PriorityTag](../../components/priority-tag.md), [RadioGroup](../../components/radio-group.md), [Select](../../components/select.md), [SelectionBar](../../components/selection-bar.md), `TableCellLink`, `TableCellStatus`, `TableCellTime`, `use-collection`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

ticket inbox; support inbox; helpdesk; help desk views; ticket list; ticket queue; agent inbox; support queue; saved views; unassigned tickets; overdue tickets; sla countdown; bulk assign tickets; caixa de entrada de tickets; caixa de suporte; fila de chamados; lista de tickets; lista de chamados; visões salvas; chamados sem responsável; chamados atrasados; atribuir chamados em massa

The support agent's inbox. An agent opens a saved view (their own open tickets, the unassigned queue, what is overdue), scans what needs an answer first, opens a ticket, and moves several tickets at once: assigns them, changes their status, merges duplicates or closes them. It follows Zendesk views, the Freshdesk ticket list and the Help Scout mailbox, on the house list page. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- A help desk's ticket queue, where agents work saved views with SLA targets.
- Any assignable work queue with owners, priorities and deadlines (review requests, abuse reports, onboarding cases).

## When not to use

- One ticket's conversation with the customer: use the `message-thread` component on the ticket's own page.
- A resource list with no owner, priority or deadline: use `view/view-table`.
- A log of who did what: use `account/account-activity-history`.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

Title `Tickets` and one sentence. The one action is the primary medium Create ticket. `ConfigProvider` only fixes the clock (`now`) for a test, a preview or a server render; with no `now` the countdowns read the real clock.

### B. Views and filter — `Select`, `CollectionControls` (required)

The controls band (`parts/inbox-controls.vue`). A `Select` labelled View leads it: each saved view with its count (`My open tickets (4)`), and a view marked `urgent` (Overdue) says `needs action` with its count above zero. The views are presets of this one list, not pages, so they never become a side menu (the rail navigates, the page does not). The filter grows beside it, with Status, Priority, Assignee, Group, Organization, Channel and Tag as properties and free text over subject, requester, email, organization and number. A link that opens the inbox for one organization (the Organization link of `detail/detail-customer`, `/tickets?organization=Acme%20Inc.`) reaches it as an `Organization = <name>` token in `defaultQuery`. Refresh and the Preferences cog (page size 25, 50 or 100; columns, Updated, Group and Channel hidden by default) close the row. The row is one `CollectionControls`: the select goes in its `leading` slot, `:show-download="false"` leaves Download out (the inbox has no export) and `:show-clear="false"` leaves Clear filters to the table's no-match state. Below `@2xl` of the band the select takes its own line.

### C. Bulk actions — `SelectionBar`, `Button`, `DropdownMenuRoot`, `DropdownMenuTrigger`, `DropdownMenuItem`, `Avatar`, `ConfirmDialog`, `RadioGroup` (conditional)

`parts/ticket-bulk-actions.vue`, a `SelectionBar` docked at the bottom of the list while tickets are selected: `3 selected` (spoken through the shared announcer), `Select all 12 tickets` in its `#start` once the whole page is ticked and more match (`selectAllMatching`), Clear selection, then, in `#actions`, Assign (an agent menu, each agent with their avatar and presence), Change status (the five statuses), Merge (disabled with a reason under two tickets) and Close. Every label counts the selection: `Assign (3)`. Merge and Close ask first, in a `ConfirmDialog`: Merge lists the selected tickets in a `RadioGroup` named Ticket to keep (the first one picked by default) and confirms with `Merge 3 tickets`; Close confirms with `Close 3 tickets`. Assign and Change status act on the pick. The menus open upward, away from the bottom edge. An action emits `bulk-action`, clears the selection and returns focus to the table's header checkbox; the app saves, refreshes the list and confirms in a toast.

### D. Ticket table — `Card`, `DataTable`, `DataTablePagination`, `TableCellLink`, `TableCellStatus`, `PriorityTag`, `Countdown`, `TableCellTime`, `useCollection` (required)

One `useCollection` over the view's tickets (selection on, sorted by Next SLA, most urgent first; tickets with no SLA last), `DataTable` bound with `v-bind="tableProps"` in a flush `Card`. Columns: Subject (`parts/ticket-subject-cell.vue`: a `TableCellLink` to the ticket, an unread mark in `--info-mark` with the hidden word Unread, then the requester's avatar, name and `#number` in muted text; while the table is narrower than `--container-sm` a third line carries the triage facts, the status, the `PriorityTag` and the running SLA `Countdown`, and the Status, Priority, Assignee and Next SLA columns hide (`narrow: false`), so each fact shows once and the subject takes the full width), Status as `TableCellStatus` (New warning, since it waits for triage; Open info; Pending and On hold neutral; Solved success), Priority as a small `PriorityTag` sorted by rank, Assignee (`parts/ticket-assignee-cell.vue`: the `Avatar` with presence and the name, or muted Unassigned), Next SLA as a small `Countdown` (paused while Pending or On hold, a dash when no target runs), then the hidden Updated as `TableCellTime`, Group and Channel. The Subject cell stops at `--container-xs` once the table is `--container-sm` wide, so the visible columns stay whole at 1280 with the rail open. A row click or Enter on a focused row emits `open`; clicks on the link, the checkbox or a button do not.

### E. Empty view and no match — `EmptyState`, `ListState` (required)

A view with no tickets replaces the table with a flush `Card` holding `You're all caught up`, `No tickets in My open tickets.` and Show all open tickets (switching the view; absent on All open). Filters that hide every ticket fill the table's `#empty` slot with a medium `ListState`, `No matching tickets` and Clear filters.

### F. Load failure — `Alert` (conditional)

A danger `Alert` with Try again takes the table's place; the controls stay, disabled.

## Data

The block takes its records through props and emits every action; it fetches nothing. `TicketInboxTicket`, `TicketInboxView`, `TicketInboxAgent`, `TicketInboxBulkPayload` and `TicketInboxProps` are exported from `view-ticket-inbox.vue`. `sample.ts` holds the tickets, views, agents and clock the preview and the variants pass; with `tickets` left out the page says You're all caught up. Keep passing `views` while `error` is set: the views load before the tickets, so the View select keeps naming the view that failed; `sampleTicketsOf` stands in for the server deciding which tickets a view holds. `lib/ticket-fields.ts` holds the statuses, the status colours, the priority order and the sort comparators; `statusLabel` reads each status's words from the copy catalog (`statusNew` … `statusSolved`), so the status cell, the Change status menu and the Status filter values translate through `labels` while `status` stays the English key.

| Prop | Type | What it does |
| --- | --- | --- |
| `tickets` | `TicketInboxTicket[]` | The active view's tickets; filter, sort, selection and pages run on them in the browser. `[]` is an empty view. |
| `views` | `TicketInboxView[]` | The saved views with their counts; `urgent` marks a count that needs action (Overdue). |
| `agents` | `TicketInboxAgent[]` | The agents Assign offers, with presence. |
| `viewKey` | `string` | The active view, two-way with `v-model:view-key` (`my-open` by default); fetch the view it names. |
| `now` | `Date` | A fixed clock for a test or a server render. Leave it out in the app. |
| `loading` | `boolean` | A request is in flight. With no tickets it is the first load; with tickets a refresh. |
| `error` | `string` | Why the load failed, shown in the danger `Alert` with Try again. |
| `defaultQuery` | `PropertyFilterQuery` | Filter tokens applied on mount, for a link that opens the inbox already filtered. |
| `defaultSelectedKeys` | `string[]` | Ticket numbers selected on mount. |
| `labels` | `TicketInboxLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create ticket. |
| `open` | `(event, ticket)` | A row click or Enter on a focused row. |
| `bulk-action` | `(event, { action, value, tickets })` | Assign (`value` the agent), Change status (`value` the status), Merge (`value` the number of the ticket kept) or Close. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `update:viewKey` | `(key)` | Another view was picked. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { useTicketInbox } from '@/api'
  import ViewTicketInbox from './view-ticket-inbox.vue'

  const { viewKey, tickets, views, agents, pending, error, refresh, runBulk, openTicket } =
    useTicketInbox()
  const loadError = 'The tickets could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <ViewTicketInbox
    v-model:view-key="viewKey"
    :tickets="tickets ?? []"
    :views="views"
    :agents="agents"
    :loading="pending"
    :error="error ? loadError : ''"
    @open="(_event, ticket) => openTicket(ticket.id)"
    @bulk-action="(_event, payload) => runBulk(payload)"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Then you may delete `sample.ts` with the variants: the page imports neither. A queue too large for the browser moves to `useCollection` server mode (`fetch`), which pages and filters on the server.

## Do

- Sort by the next SLA target so the most urgent ticket is on top, and pause the countdown while the ticket waits on the customer.
- Keep the views few and named for the work: My open tickets, Unassigned, Overdue, All open, Solved.
- Count the selection in every bulk label and clear the selection after the action.
- Confirm a bulk action's result in a toast from the app, with the number of tickets it changed.

## Don't

- Don't turn the views into a side menu or tabs that navigate: they are presets of this one list.
- Don't show unread by colour alone: the mark comes with the hidden word Unread.
- Don't open the ticket when the agent clicks the checkbox or a control in the row.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/ticket-inbox-copy.ts`; pass `labels` with any key (`{ createTicket: 'Criar ticket' }`) to replace it.
- **Title:** `Tickets`. **Create:** `Create ticket`. **View select:** `View`. **Filter:** `Filter tickets`.
- **Statuses:** `New`, `Open`, `Pending`, `On hold`, `Solved`. **Unassigned:** `Unassigned`.
- **Bulk:** `3 selected`, `Select all 12 tickets`, `Clear selection`, `Assign (3)`, `Change status (3)`, `Merge (3)`, `Close (3)`; Merge's reason `Select two or more tickets to merge them.`; the confirmations `Merge 3 tickets` (with Ticket to keep) and `Close 3 tickets`.
- **Empty view:** `You're all caught up`, `No tickets in <view>.`, `Show all open tickets`. **No match:** `No matching tickets`, `No ticket in this view matches these filters.`, `Clear filters`.
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` of its own and no second navigation: the `PageHeader` title is the only `h1`; the table is named after the active view.
- Focus order: Create ticket, View, the filter, Refresh, preferences, the table (select all, then the rows, one tab stop with the arrow keys), pagination, then the bulk controls of the docked selection bar while a selection exists.
- Rows: Arrow Up and Down move, Enter opens the ticket, Space toggles its selection; the subject link is reachable with Tab too.
- Announcements: the selection bar speaks the count through the shared announcer; the filter announces its match count; Refresh shows its busy state; the result of a bulk action comes from the app's toast.
- Presence is part of the assignee avatar's name (`Jane Doe, online`), so the printed name beside it is hidden from screen readers; priority and status are text, never colour alone.
- Names and numbers keep their own direction (`dir="auto"`, `dir="ltr"`) inside a right-to-left page.

## States

- Default: My open tickets with four tickets, one overdue, one paused, two unread, the clock fixed with `now`; views, filter, sorting, selection, bulk actions and paging wired.
- Empty: My open tickets holds no ticket (`tickets` is `[]`); You're all caught up with Show all open tickets.
- Loading: the first load (`loading` with no tickets); the disabled controls and the table's loading rows.
- Error: the tickets did not load (`error` is set); a danger Alert with the message and Try again.
- Filtered: `defaultQuery` filters My open tickets by Channel = Phone; No matching tickets with Clear filters.
- Selected: `defaultSelectedKeys` selects three tickets; the bulk bar counts them.

## Related

- `view/view-table`: the list page this one follows.
- `account/account-activity-history`: the same filtered table for an audit log.

## Variants

- `Default` — primary (the files below)
- `Empty` — Use when the view holds no ticket: pass `[]`. The page offers all open tickets.
- `Loading` — Use while the first request runs: pass `loading` with no tickets.
- `Error` — Use when the tickets could not load: pass the message in `error`, and answer `retry`.
- `Filtered` — Use to open the inbox already filtered: pass the query in `defaultQuery`. This one matches nothing.
- `Selected` — Use to act on several tickets at once: the selection bar offers Assign, Change status, Merge and Close.

Each variant is the same screen in another state: `get_block("view/view-ticket-inbox", { variant })`, or the file under `blocks/view/view-ticket-inbox/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-ticket-inbox`, or read every file on [view-ticket-inbox/code.md](view-ticket-inbox/code.md).

- `blocks/view/view-ticket-inbox/view-ticket-inbox.vue` (`Default`)
- `blocks/view/view-ticket-inbox/sample.ts`
- `blocks/view/view-ticket-inbox/lib/ticket-fields.ts`
- `blocks/view/view-ticket-inbox/lib/ticket-inbox-copy.ts`
- `blocks/view/view-ticket-inbox/parts/inbox-controls.vue`
- `blocks/view/view-ticket-inbox/parts/ticket-bulk-actions.vue`
- `blocks/view/view-ticket-inbox/parts/ticket-subject-cell.vue`
- `blocks/view/view-ticket-inbox/parts/ticket-assignee-cell.vue`
