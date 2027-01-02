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

- Install: `npx @aziontech/ui add flow/marketplace` (256 files)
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

1. **Marketplace**, `/console/marketplace`. Search or filter the integrations and open one to read its permissions. Select Install and pick an application, or View details to open its page. Page: `src/pages/marketplace-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-marketplace`](../../blocks/view/view-marketplace.md).
2. **An integration**, `/console/marketplace/:id`. Read what the integration does and install it on an application. The catalog and this page share one list of installs. Waiting Room also has usage notes, a changelog and an update for applications on an older version. Page: `src/pages/marketplace-solution-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-marketplace`](../../blocks/view/view-marketplace.md).
3. **Configure an integration**, `/console/marketplace/:id/configure`. Change the capacity, the queue page title or the session length. A save bar appears with Discard and Save, and saved values stay for the session. Only Waiting Room has settings. Page: `src/pages/marketplace-configure-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-marketplace`](../../blocks/view/view-marketplace.md).
4. **Templates**, `/console/marketplace/templates`. Search the templates by name, category or framework. Selecting one opens a preview, and Deploy opens its page in the Creation Center. Page: `src/pages/create-templates-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-template-browser`](../../blocks/view/view-template-browser.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`view/view-marketplace`](../../blocks/view/view-marketplace.md): The catalog of integrations people install on an application they already have: featured cards, a filter, tiles, and a drawer to read and install one.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`view/view-template-browser`](../../blocks/view/view-template-browser.md): The gallery of templates people start a project from: a filter, tiles by category, and a drawer with the details, the README and Deploy.

## Files

The command writes 256 files: the pages and shared files below, the copies of 21 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/create-templates-page.vue`
- `src/pages/marketplace-configure-page.vue`
- `src/pages/marketplace-page.vue`
- `src/pages/marketplace-solution-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

- `src/components/assistant-panel.vue`
- `src/components/events-panel.vue`
- `src/components/group-create-drawer.vue`
- `src/components/marketplace-header.vue`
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

