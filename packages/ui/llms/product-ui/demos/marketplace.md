---
title: "Marketplace"
description: "A catalog of integrations and templates."
install: "npx @aziontech/ui add flow/marketplace"
url: "https://design.azion.run/product-ui/demos/marketplace"
md_url: "https://design.azion.run/product-ui/demos/marketplace.md"
demo_url: "https://design.azion.run/demos/console/marketplace"
---

# Marketplace

> A catalog of integrations and templates. People find an integration, install it on one of their applications and change its settings, or pick a template to start a project.

- Install: `npx @aziontech/ui add flow/marketplace` (181 files)
- Open: https://design.azion.run/demos/console/marketplace
- MCP: `search_demos("marketplace")`

## When to use

- Your app offers add-ons that customers install on something they own.
- People need to read what an add-on does and what it may access before they install it.
- Templates and add-ons belong in the same place.

## When not to use

- People start a project from their own repository: start from `flow/create`.
- The page lists what the account already has: start from `flow/resources`.
- People connect the account to their own origin or storage: start from `flow/connectors`.

## Steps

1. **Marketplace**, `/console/marketplace`. Search or filter the integrations and open one to read its permissions. Select Install and pick an application, or View details to open its page. Page: `src/pages/marketplace-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-marketplace`](../../blocks/view/view-marketplace.md).
2. **An integration**, `/console/marketplace/:id`. Read what the integration does and install it on an application. The catalog and this page share one list of installs. Waiting Room also has usage notes, a changelog and an update for applications on an older version. Page: `src/pages/marketplace-solution-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-marketplace`](../../blocks/view/view-marketplace.md).
3. **Configure an integration**, `/console/marketplace/:id/configure`. Change the capacity, the queue page title or the session length. A save bar appears with Discard and Save, and saved values stay for the session. Only Waiting Room has settings. Page: `src/pages/marketplace-configure-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-marketplace`](../../blocks/view/view-marketplace.md).
4. **Templates**, `/console/marketplace/templates`. Search the templates by name, category or framework. Selecting one opens a preview, and Deploy opens its page in the Creation Center. Page: `src/pages/create-templates-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-template-browser`](../../blocks/view/view-template-browser.md).

## States

- [Loading](https://design.azion.run/demos/console/marketplace?state=loading): Placeholder tiles hold the grid and the search is off.
- [Empty](https://design.azion.run/demos/console/marketplace?state=empty): No integration is published for the account yet.
- [Failed](https://design.azion.run/demos/console/marketplace?state=error): An alert replaces the catalog. Try again brings it back.
- [Templates loading](https://design.azion.run/demos/console/marketplace/templates?state=loading): Placeholder tiles in two sections.
- [Templates failed](https://design.azion.run/demos/console/marketplace/templates?state=error): Try again reloads them, and Import from Git is still there.
- [Not found](https://design.azion.run/demos/console/marketplace/unknown): No integration has this address.

## Adapt it

- The catalog, the applications and the installs live in `src/lib/products.ts`, shared by the catalog and the details page. Replace them there with your data.
- Replace the timer in `onInstall` with your request. Set `installing`, then `installedApplication` or `error`.
- Only Waiting Room has usage notes, a changelog and settings. Its text is sample copy in `src/blocks/view-marketplace.sample.ts` and `src/blocks/view-marketplace.marketplace-copy.ts`.
- Pass `templates` in `src/pages/create-templates-page.vue`. `src/lib/create.ts` maps each one to a deploy page.
- Set `loading`, `loadError` and `error` from your requests, then delete `src/lib/demo-state.ts` and its `useDemoState` lines.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`view/view-marketplace`](../../blocks/view/view-marketplace.md): The marketplace page: a medium page heading with the outlined Documentation action over the integration catalog, the integrations installed into an existing application (templates live in `view/view-template-browser`): a Featured row of three `featured` `IntegrationCard`s (centred, raised, the context badge in the corner, each with its Install or Configure action) while no filter is set, then More integrations, the rest of the catalog (All integrations, featured ones included, while a filter is set): one `PropertyFilter` (free text over name, publisher and description; Publisher, Category, Context and Status as properties, all in the URL through `useCollection`) over a grid of `IntegrationCard` tiles with the logo, the name, by the publisher, two lines of description, the category badge, the Installed tag and an Install or Configure action.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.
- [`view/view-template-browser`](../../blocks/view/view-template-browser.md): The template catalog people start a project from: a medium page heading with the outlined Documentation action, one `PropertyFilter` that searches the name and the description and filters by Category and Framework, then one section per category (Frameworks, Starters, Functions) with a grid of template tiles.

## Files

The command writes 181 files: the pages and shared files below, the copies of 16 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/create-templates-page.vue`
- `src/pages/marketplace-configure-page.vue`
- `src/pages/marketplace-page.vue`
- `src/pages/marketplace-solution-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/marketplace-header.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/products.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

