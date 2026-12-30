---
title: "Connectors"
description: "The connectors applications send requests to: an HTTP origin, an Object Storage bucket or a Live Ingest endpoint."
install: "npx @aziontech/ui add flow/connectors"
url: "https://design.azion.run/product-ui/demos/connectors"
md_url: "https://design.azion.run/product-ui/demos/connectors.md"
demo_url: "https://design.azion.run/demos/console/connectors"
---

# Connectors

> The connectors applications send requests to: an HTTP origin, an Object Storage bucket or a Live Ingest endpoint. People find one in the list, or open a form page to create or change it.

- Install: `npx @aziontech/ui add flow/connectors` (270 files)
- Open: https://design.azion.run/demos/console/connectors
- MCP: `search_demos("connectors")`

## When to use

- A resource has enough settings to need its own page, not a drawer.
- The fields change with the type picked, such as an origin, a bucket or a stream.
- Other resources point at this one by name, so a delete has to say what stops working.

## When not to use

- Each item is only a name and a value: start from `flow/variables`.
- The resource has versions and deployments to follow: start from `flow/applications`.

## Steps

1. **Connectors**, `/console/connectors`. Filter the connectors and open one by its name. The row menu edits, clones or deletes it: a clone starts inactive, and Delete asks you to type the name. Page: `src/pages/connectors-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-connectors`](../../blocks/view/view-connectors.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **Create connector**, `/console/connectors/new`. Name the connector, pick its type and fill in the origin that type needs. Create connector checks the fields, then opens the settings page of the new connector. Page: `src/pages/connector-form-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-connectors`](../../blocks/view/view-connectors.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Connector settings**, `/console/connectors/:id`. Change its name, its origin or its connection settings. The type is locked, and your changes wait in a save bar until you press Save or Discard. Page: `src/pages/connector-form-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-connectors`](../../blocks/view/view-connectors.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

## States

- [Loading](https://design.azion.run/demos/console/connectors?state=loading): The table shows its loading state, and the filter is off until the connectors land.
- [No connectors yet](https://design.azion.run/demos/console/connectors?state=empty): An empty account, with a button to create the first connector.
- [Failed](https://design.azion.run/demos/console/connectors?state=error): A message takes the place of the table. Try again brings the connectors back.
- [Not found](https://design.azion.run/demos/console/connectors/unknown): A connector id that does not exist, with a link back to the overview.

## Adapt it

- Replace the connector functions in `src/lib/products.ts` with your API. They keep the connectors in memory, so a reload brings the sample back.
- In `src/pages/connectors-page.vue`, set `loading`, `error` and `deleting` from your requests, and fetch again on `retry`. Then remove the `useDemoState` lines, which only open the states above.
- For a long list, pass `fetch` in place of `connectors` to filter, sort and page on the server.
- `src/pages/connector-form-page.vue` offers the `buckets` of `src/lib/object-storage.ts`. Fill them from your API, and pass `saveError` when a save fails.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-connectors`](../../blocks/view/view-connectors.md): The Connectors list of the console and its create and settings form, for the origins an application reads from: HTTP addresses, an Object Storage bucket or Live Ingest.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.

## Files

The command writes 270 files: the pages and shared files below, the copies of 21 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/connector-form-page.vue`
- `src/pages/connectors-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`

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
- `src/lib/products.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

