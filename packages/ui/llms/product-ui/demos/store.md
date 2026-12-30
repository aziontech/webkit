---
title: "Store"
description: "The console's storage area."
install: "npx @aziontech/ui add flow/store"
url: "https://design.azion.run/product-ui/demos/store"
md_url: "https://design.azion.run/product-ui/demos/store.md"
demo_url: "https://design.azion.run/demos/console/object-storage"
---

# Store

> The console's storage area. People keep files in Object Storage buckets, and read and query the tables of a SQL database.

- Install: `npx @aziontech/ui add flow/store` (261 files)
- Open: https://design.azion.run/demos/console/object-storage
- MCP: `search_demos("store")`

## When to use

- Your app lets people browse folders, upload files and move or delete them.
- People need to look at rows and run SQL without leaving the console.
- Tables and columns are created from a form, not only from a statement.

## When not to use

- The page connects an application to a bucket or another origin: start from `flow/connectors`.
- The page is a list of resources with no files or rows inside: start from `flow/resources`.

## Steps

1. **Object Storage**, `/console/object-storage`. Filter the buckets and open one. Create bucket adds one at once, and Delete asks for the bucket name first. Page: `src/pages/object-storage-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-file-browser`](../../blocks/view/view-file-browser.md).
2. **Bucket**, `/console/object-storage/:bucket`. Open folders, upload files or create a folder from Add to files, and select files to move them. A card follows each upload and move. Page: `src/pages/object-storage-bucket-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-file-browser`](../../blocks/view/view-file-browser.md).
3. **SQL Database**, `/console/sql-database`. Pick a table to read its rows or its definition, sort them and delete rows. Create table and Insert row open the Schema page. On the Editor tab, write SQL or load a template, then select Run query: the statement reads and changes the same tables. Page: `src/pages/sql-database-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-query-editor`](../../blocks/view/view-query-editor.md).
4. **Schema**, `/console/sql-database/schema`. Add a column, insert a row or change the type of a column. Table actions creates a table or truncates this one. Each change shows in the editor too. Page: `src/pages/sql-schema-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`edit/edit-schema`](../../blocks/edit/edit-schema.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-query-editor`](../../blocks/view/view-query-editor.md).

## States

- [Buckets loading](https://design.azion.run/demos/console/object-storage?state=loading): The table shows placeholder rows.
- [No buckets](https://design.azion.run/demos/console/object-storage?state=empty): The page offers Create bucket, which brings the list back with the new one.
- [Buckets failed](https://design.azion.run/demos/console/object-storage?state=error): An alert replaces the table. Try again brings it back.
- [Bucket not found](https://design.azion.run/demos/console/object-storage/unknown): A name that does not exist.
- [Tables loading](https://design.azion.run/demos/console/sql-database?state=loading): The side panel and the rows show placeholders.
- [No tables](https://design.azion.run/demos/console/sql-database?state=empty): Create table opens the Schema page. The Editor tab still works.
- [Rows failed](https://design.azion.run/demos/console/sql-database?state=error): The tables stay listed, and Try again brings the rows back.
- [Create table](https://design.azion.run/demos/console/sql-database/schema?dialog=create): The drawer opens with the page.

## Adapt it

- Replace `src/lib/object-storage.ts` with your API. It holds the buckets, folders and uploaded files in memory.
- Run the SQL from `run` in `src/pages/sql-database-page.vue` on your database, and drop `src/lib/sql-engine.ts`. It runs common statements over the tables in memory and says so when it cannot read one.
- Replace `src/lib/sql-database.ts` with your API. It holds the tables, the query history and the draft that the editor and the Schema page share.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from `object-storage-page.vue` and `sql-database-page.vue`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`view/view-file-browser`](../../blocks/view/view-file-browser.md): The files and folders of a storage resource: a folder path, one filter, a table, and Add to files for uploads and new folders.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`view/view-query-editor`](../../blocks/view/view-query-editor.md): A SQL database in the browser: the Tables tab browses and edits rows, the Editor tab runs statements and shows the results.
- [`edit/edit-schema`](../../blocks/edit/edit-schema.md): The schema page of a SQL database: a table's columns, with drawers to create a table, add a column, insert a row or change a type, and a confirmed truncate.

## Files

The command writes 261 files: the pages and shared files below, the copies of 17 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/object-storage-bucket-page.vue`
- `src/pages/object-storage-page.vue`
- `src/pages/sql-database-page.vue`
- `src/pages/sql-schema-page.vue`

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
- `src/lib/object-storage.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/settings.ts`
- `src/lib/sql-database.ts`
- `src/lib/sql-engine.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

