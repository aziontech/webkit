---
title: "Network lists"
description: "The lists of IP addresses, ASNs or countries that firewall rules allow or block."
install: "npx @aziontech/ui add flow/network-lists"
url: "https://design.azion.run/product-ui/demos/network-lists"
md_url: "https://design.azion.run/product-ui/demos/network-lists.md"
demo_url: "https://design.azion.run/demos/console/network-lists"
---

# Network lists

> The lists of IP addresses, ASNs or countries that firewall rules allow or block. People find a list, read its entries, copy it or delete it, and walk through a wizard that creates one.

- Install: `npx @aziontech/ui add flow/network-lists` (206 files)
- Open: https://design.azion.run/demos/console/network-lists
- MCP: `search_demos("network lists")`

## When to use

- Your app keeps reusable lists that other rules refer to.
- Each record is small: a type, a status and a set of entries.
- Creating a record takes a few decisions, so a wizard asks for them one at a time.

## When not to use

- The work is on the firewall rules that read the lists: start from `flow/secure`.
- Each record needs tabs, settings and a deploy: start from `flow/resources`.

## Steps

1. **Network Lists**, `/console/network-lists`. Filter the lists by type, status or last editor, then open one by its name. The row menu has View details, Clone and Delete. Page: `src/pages/network-lists-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-network-lists`](../../blocks/view/view-network-lists.md).
2. **A network list**, `/console/network-lists/:id`. Read the type, the status and every entry of the list. Delete network list asks for confirmation, then goes back to the lists. Page: `src/pages/network-list-detail-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-network-lists`](../../blocks/view/view-network-lists.md).
3. **Create access list**, `/console/network-lists/new`. Choose the policy that reads the list, name it, pick the type, paste the entries, then review and select Create access list. The new list lands first in Network lists. Page: `src/pages/access-list-create-page.vue`. Blocks: [`create/create-wizard`](../../blocks/create/create-wizard.md).

## States

- [Loading](https://design.azion.run/demos/console/network-lists?state=loading): Placeholder rows, with the filter off until the data lands.
- [Empty](https://design.azion.run/demos/console/network-lists?state=empty): An account with no lists, with Create network list.
- [Failed](https://design.azion.run/demos/console/network-lists?state=error): An alert takes the place of the table. Try again brings the lists back.
- [List loading](https://design.azion.run/demos/console/network-lists/7412?state=loading): The facts and the entries show placeholders.
- [List failed](https://design.azion.run/demos/console/network-lists/7412?state=error): An alert takes the place of the page body, with Try again.
- [Not found](https://design.azion.run/demos/console/network-lists/unknown): An id that does not exist, with a link back to the lists.

## Adapt it

- Replace `src/lib/network-lists.ts` with your API. It holds the lists and the create, clone and delete calls.
- Set `loading` and `error` from your request in `src/pages/network-lists-page.vue` and `src/pages/network-list-detail-page.vue`, and fetch again on `retry`.
- `src/pages/access-list-create-page.vue` sends the values of `submit` to the store. Pass your own `policies`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`view/view-network-lists`](../../blocks/view/view-network-lists.md): The Network Lists page of the console and the page of one list: the IP addresses, ASNs or countries that firewall rules match.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`create/create-wizard`](../../blocks/create/create-wizard.md): The page a first-level resource is created on one step at a time, with a step rail and one create action at the end.

## Files

The command writes 206 files: the pages and shared files below, the copies of 15 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/access-list-create-page.vue`
- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/network-list-detail-page.vue`
- `src/pages/network-lists-page.vue`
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
- `src/lib/network-lists.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

