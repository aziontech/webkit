---
title: "Variables"
description: "The environment variables of an account."
install: "npx @aziontech/ui add flow/variables"
url: "https://design.azion.run/product-ui/demos/variables"
md_url: "https://design.azion.run/product-ui/demos/variables.md"
demo_url: "https://design.azion.run/demos/console/variables"
---

# Variables

> The environment variables of an account. People scan the keys already saved, then create, edit, clone or delete variables without leaving the list.

- Install: `npx @aziontech/ui add flow/variables` (195 files)
- Open: https://design.azion.run/demos/console/variables
- MCP: `search_demos("variables")`

## When to use

- Your app stores pairs of a name and a value that services read at runtime.
- People often bring several variables at once, from a `.env` file or as JSON.
- Some values are secrets and have to stay hidden after they are saved.

## When not to use

- Each item has many settings and needs its own page: start from `flow/connectors`.
- The keys are access tokens for your API: start from `flow/settings`.

## Steps

1. **Variables**, `/console/variables`. Filter the list, or press Create variable and add one or more pairs by hand, with Upload or in the JSON view. The row menu edits, clones or deletes a variable, and Delete asks you to type its key. Page: `src/pages/variables-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`edit/edit-variables`](../../blocks/edit/edit-variables.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

## States

- [Loading](https://design.azion.run/demos/console/variables?state=loading): The table shows its loading state and Refresh spins until the variables land.
- [No variables yet](https://design.azion.run/demos/console/variables?state=empty): An empty account, with a button to create the first variable.
- [Failed](https://design.azion.run/demos/console/variables?state=error): A message takes the place of the table. Try again brings the variables back.

## Adapt it

- `src/lib/variables.ts` keeps the rows in memory for the session, seeded from `src/blocks/edit-variables.sample.ts`. Load `variables` from your API there and send each `save`, `clone` and `delete` to it.
- Set `saving` and `deleting` from those requests. Pass `saveError` or `deleteError` when one fails: the drawer or the dialog stays open and shows the reason.
- A saved secret that is edited with an empty value arrives in `save` with `value` undefined. Keep the stored secret in that case.
- Drop the `now` prop, which fixes the clock for the sample dates. Set `loading` and `error` from your request, fetch again on `retry`, and remove the `useDemoState` lines, which only open the states above.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`edit/edit-variables`](../../blocks/edit/edit-variables.md): The variables page: a list of names and values, some secret, and the drawer that creates or edits them, one by one or from a .env file.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.

## Files

The command writes 195 files: the pages and shared files below, the copies of 14 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/variables-page.vue`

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
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/variables.ts`
- `src/lib/workspaces.ts`

