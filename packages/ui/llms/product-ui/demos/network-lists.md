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

- Install: `npx @aziontech/ui add flow/network-lists` (128 files)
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

1. **Network Lists**, `/console/network-lists`. Filter the lists by type, status or last editor, then open one by its name. The row menu has View details, Clone and Delete. Page: `src/pages/network-lists-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-network-lists`](../../blocks/view/view-network-lists.md).
2. **A network list**, `/console/network-lists/:id`. Read the type, the status and every entry of the list. Delete network list asks for confirmation, then goes back to the lists. Page: `src/pages/network-list-detail-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-network-lists`](../../blocks/view/view-network-lists.md).
3. **Create access list**, `/console/network-lists/new`. Choose the policy that reads the list, name it, pick the type, paste the entries, then review and select Create access list. Open it by its address: Create network list is turned off in the demo, and the new list is not saved. Page: `src/pages/access-list-create-page.vue`. Blocks: [`create/create-wizard`](../../blocks/create/create-wizard.md).

## States

- [Loading](https://design.azion.run/demos/console/network-lists?state=loading): Placeholder rows, with the filter off until the data lands.
- [Empty](https://design.azion.run/demos/console/network-lists?state=empty): An account with no lists. Create network list is off and gives the reason.
- [Failed](https://design.azion.run/demos/console/network-lists?state=error): An alert takes the place of the table. Try again brings the lists back.
- [List loading](https://design.azion.run/demos/console/network-lists/7412?state=loading): The facts and the entries show placeholders.
- [List failed](https://design.azion.run/demos/console/network-lists/7412?state=error): An alert takes the place of the page body, with Try again.
- [Not found](https://design.azion.run/demos/console/network-lists/unknown): An id that does not exist, with a link back to the lists.

## Adapt it

- Replace `src/lib/network-lists.ts` with your API. It holds the lists and the clone and delete calls.
- Set `loading` and `error` from your request in `src/pages/network-lists-page.vue` and `src/pages/network-list-detail-page.vue`, and fetch again on `retry`.
- To turn creation on, remove `create-disabled-reason` from `src/pages/network-lists-page.vue` and open the wizard on `create`.
- `src/pages/access-list-create-page.vue` only waits and shows a toast. Send the values of `submit` to your API, and pass your own `policies`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`view/view-network-lists`](../../blocks/view/view-network-lists.md): The Network Lists page and the page of one list.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.
- [`create/create-wizard`](../../blocks/create/create-wizard.md): The page a first-level resource is created on one step at a time, built on the `Wizard` component: the creation header, then the Wizard filling the page: its step rail in a full-height column on the start side (completed steps reachable, later ones locked) and a content column that scrolls on its own with the page heading, the current step's heading and fields, and its footer bar fixed at the bottom of the view with Previous and Next, the content fading into it as it scrolls, Next turning into the create action on the last step.

## Files

The command writes 128 files: the pages and shared files below, the copies of 10 blocks and their parts, and one file of routes.

### Pages

- `src/pages/access-list-create-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/network-list-detail-page.vue`
- `src/pages/network-lists-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/in-app-links.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/network-lists.ts`
- `src/lib/organization-marks.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

