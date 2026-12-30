---
title: "Custom Pages"
description: "The error pages an account serves in place of the default ones."
install: "npx @aziontech/ui add flow/custom-pages"
url: "https://design.azion.run/product-ui/demos/custom-pages"
md_url: "https://design.azion.run/product-ui/demos/custom-pages.md"
demo_url: "https://design.azion.run/demos/console/custom-pages"
---

# Custom Pages

> The error pages an account serves in place of the default ones. Each custom page is a set: one file per status code, served from a connector.

- Install: `npx @aziontech/ui add flow/custom-pages` (245 files)
- Open: https://design.azion.run/demos/console/custom-pages
- MCP: `search_demos("custom pages")`

## When to use

- A resource is a named set of rows that people edit together and save once.
- Each row points at another resource, here the connector that serves the file.
- The list has to show what each set covers without opening it.

## When not to use

- You need the error screens themselves, not the page that manages them: start from `flow/states`.
- You are setting up the origin or bucket that holds the files: start from `flow/connectors`.

## Steps

1. **Custom Pages**, `/console/custom-pages`. See which status codes each custom page covers, and open one by its name. The row menu edits, clones or deletes it: a clone starts inactive, and Delete asks you to type the name. Page: `src/pages/custom-pages-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-custom-pages`](../../blocks/view/view-custom-pages.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **Create custom page**, `/console/custom-pages/new`. Name the set, then give each status code a connector and the path of its file. Create custom page checks the rows, then opens the settings page of the new set. Page: `src/pages/custom-page-form-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-custom-pages`](../../blocks/view/view-custom-pages.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Custom page settings**, `/console/custom-pages/:id`. Add or remove pages, and change their paths, cache time or response code. Your changes wait in a save bar until you press Save or Discard. Page: `src/pages/custom-page-form-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-custom-pages`](../../blocks/view/view-custom-pages.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

## States

- [Loading](https://design.azion.run/demos/console/custom-pages?state=loading): The table shows its loading state, and the filter is off until the custom pages land.
- [No custom pages yet](https://design.azion.run/demos/console/custom-pages?state=empty): An empty account, with a button to create the first custom page.
- [Failed](https://design.azion.run/demos/console/custom-pages?state=error): A message takes the place of the table. Try again brings the custom pages back.
- [Not found](https://design.azion.run/demos/console/custom-pages/unknown): A custom page id that does not exist, with a link back to the overview.

## Adapt it

- Replace the custom page functions in `src/lib/products.ts` with your API. They keep the custom pages in memory, so a reload brings the sample back.
- In `src/pages/custom-pages-page.vue`, set `loading`, `error` and `deleting` from your requests, and fetch again on `retry`. Then remove the `useDemoState` lines, which only open the states above.
- `src/pages/custom-page-form-page.vue` reads `connectors` from the same store, so the choices match the connectors list. Fill it from your API, and pass `saveError` when a save fails.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-custom-pages`](../../blocks/view/view-custom-pages.md): The Custom Pages list of the console and its create and settings form, for the pages visitors see in place of an error code.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.

## Files

The command writes 245 files: the pages and shared files below, the copies of 20 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/custom-page-form-page.vue`
- `src/pages/custom-pages-page.vue`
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
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/products.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

