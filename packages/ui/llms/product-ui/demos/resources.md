---
title: "Resources"
description: "One kind of record from start to finish."
install: "npx @aziontech/ui add flow/resources"
url: "https://design.azion.run/product-ui/demos/resources"
md_url: "https://design.azion.run/product-ui/demos/resources.md"
demo_url: "https://design.azion.run/demos/console/resources"
---

# Resources

> One kind of record from start to finish. People list resources, create one, read its page, edit it, deploy it and delete it. Every step has its own address.

- Install: `npx @aziontech/ui add flow/resources` (339 files)
- Open: https://design.azion.run/demos/console/resources
- MCP: `search_demos("resources")`

## When to use

- Your app manages records that people create, change, deploy and delete.
- You need a table with search, sort, export and a menu on each row.
- A record has enough detail to need its own page with tabs.

## When not to use

- The page is the first screen after sign-in: start from `flow/home`.
- People want every deployment of the account in one list: start from `flow/deployments`.
- The records are lists of IP addresses, ASNs or countries: start from `flow/network-lists`.

## Steps

1. **Resources**, `/console/resources`. Filter or sort the list, then open a resource by its name. The row menu has Deploy, View details, Clone and Delete. Page: `src/pages/table-view-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-table`](../../blocks/view/view-table.md).
2. **Create resource**, `/console/resources/new`. Fill in Name and Domain name, then select Create resource. The new resource opens and joins the list. Page: `src/pages/single-page-create-page.vue`. Blocks: [`create/create-page`](../../blocks/create/create-page.md).
3. **Resource detail**, `/console/resources/:id`. Read the address, status and latest deployment, then copy the commands to deploy from the CLI or GitHub Actions. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Resource versions**, `/console/resources/:id/versions`. Filter the versions, add one with New version, or deploy one from its row menu. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Resource build**, `/console/resources/:id/build`. Select Continue with GitHub, then set the branches and the build command. The changes wait in a save bar until you save them. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
6. **Resource deployments**, `/console/resources/:id/deployments`. See every deployment of this resource with its version and status, and open one to read its logs. Page: `src/pages/details-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
7. **Edit a resource**, `/console/resources/:id/settings`. Change the name, turn the resource off or switch its modules. Save goes back to the resource page. Page: `src/pages/edit-resource-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
8. **Deploy with a toast**, `/console/resources/:id/deploy`. Select Deploy. A toast follows the run on every page, so you can leave, and the page then shows the live address. Page: `src/pages/async-submit-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-async-submit`](../../blocks/state/state-async-submit.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
9. **Delete a resource**, `/console/resources/:id/delete`. Type the name of the resource to confirm. The dialog closes over the list, without the deleted row. Page: `src/pages/table-view-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-table`](../../blocks/view/view-table.md).
10. **The service of a resource**, `/console/services/:id`. Bind the service to another policy, error page or origin in its topology, or add a domain. The bindings wait until you select Deploy. Page: `src/pages/service-detail-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
11. **Service deployments**, `/console/services/:id/deployments`. See the deployments of the resource behind this service, the newest first. Deploy adds one to the list. Page: `src/pages/service-detail-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
12. **Service settings**, `/console/services/:id/settings`. Rename the service, edit its domains or turn it off, then save. Delete asks you to type its name. Page: `src/pages/service-detail-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

## States

- [Loading](https://design.azion.run/demos/console/resources?state=loading): Placeholder rows, with the filter off until the data lands.
- [Empty](https://design.azion.run/demos/console/resources?state=empty): An account with no resources, with a button to create the first.
- [Failed](https://design.azion.run/demos/console/resources?state=error): The list could not load. Try again brings it back.
- [Resource loading](https://design.azion.run/demos/console/resources/1020655?state=loading): A placeholder of the whole page.
- [Resource failed](https://design.azion.run/demos/console/resources/1020655?state=error): The page could not load. Try again brings it back.
- [Not found](https://design.azion.run/demos/console/resources/unknown): An id that does not exist, with a link to the list.
- [Deploy failed](https://design.azion.run/demos/console/resources/1020655/deploy?state=error): The log opens at the failed step. Redeploy starts a run that succeeds.

## Adapt it

- Replace `src/lib/store.ts` with your API. It holds the records and the create, clone, update and delete calls.
- `src/pages/table-view-page.vue` passes `resources`, `loading`, `error` and `deleting` to the list. Set them from your requests, and fetch again on `retry`.
- `src/lib/deploy-run.ts` waits six seconds and always succeeds. Replace `requestDeploy` with your deploy request; it must reject when the deploy fails.
- The versions and build settings in `src/lib/resource-tabs.ts` are mock. The settings page keeps only the name and the Active switch, and `src/lib/services.ts` holds the three services with their domains, bindings and settings.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`view/view-table`](../../blocks/view/view-table.md): The list page of one resource type, in rows.
- [`create/create-page`](../../blocks/create/create-page.md): The page a first-level resource is created on when its fields fit on one screen: a creation header, stacked sections and a commit card that stays in view.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The page of one resource, opened from a list row or a deploy flow: its concerns in tabs and an Overview that opens on one summary card of facts, then the next step.
- [`edit/edit-resource`](../../blocks/edit/edit-resource.md): The settings page of one existing resource, as its Settings tab or as a page of its own: anchored sections of fields and a save bar that appears on the first edit.
- [`state/state-async-submit`](../../blocks/state/state-async-submit.md): A deploy page for a run of about half a minute that goes on if the person leaves: Deploy, live logs, then a danger or success alert, with toasts wherever they are.
- [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md): The dialog that confirms a permanent delete: what goes with the resource, then its name typed to enable Delete.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.

## Files

The command writes 339 files: the pages and shared files below, the copies of 25 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/async-submit-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/delete-with-confirmation-page.vue`
- `src/pages/details-page.vue`
- `src/pages/edit-resource-page.vue`
- `src/pages/edit-resource-settings-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/resource-tabs-page.vue`
- `src/pages/service-detail-page.vue`
- `src/pages/service-tabs-page.vue`
- `src/pages/single-page-create-page.vue`
- `src/pages/table-view-page.vue`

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
- `src/lib/certificates.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/deploy-run.ts`
- `src/lib/download.ts`
- `src/lib/fake-model.ts`
- `src/lib/home.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/pages.ts`
- `src/lib/panels.ts`
- `src/lib/people.ts`
- `src/lib/products.ts`
- `src/lib/resource-actions.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/services.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

