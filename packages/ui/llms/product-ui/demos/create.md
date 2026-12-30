---
title: "Creation Center"
description: "The way into a new project: import a repository from GitHub or deploy a template."
install: "npx @aziontech/ui add flow/create"
url: "https://design.azion.run/product-ui/demos/create"
md_url: "https://design.azion.run/product-ui/demos/create.md"
demo_url: "https://design.azion.run/demos/console/create"
---

# Creation Center

> The way into a new project: import a repository from GitHub or deploy a template. It also holds the pages that follow a deploy: its progress and its result.

- Install: `npx @aziontech/ui add flow/create` (325 files)
- Open: https://design.azion.run/demos/console/create
- MCP: `search_demos("creation center")`

## When to use

- People start a project from code they already have, or from a template.
- A deploy runs in several parts, and each part can fail on its own.
- People need a result page that says what was created and what to do next.

## When not to use

- The resource needs only a name and a domain: start from `flow/resources`.
- The new thing is a function that people write in the browser: start from `flow/functions`.

## Steps

1. **Creation Center**, `/console/create`. Press Continue with GitHub, find a repository and import it, or open a template card. Upload files, or select Import an existing project. Page: `src/pages/create-hub-page.vue`. Blocks: [`create/create-hub`](../../blocks/create/create-hub.md).
2. **Deploy a template**, `/console/create/templates/:slug`. Press Continue with GitHub to open the form. Name the repository, fill the required access token and press Deploy: the demo creates a resource and opens its Deploy page. Page: `src/pages/create-template-page.vue`. Blocks: [`create/create-deploy-template`](../../blocks/create/create-deploy-template.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
3. **Import a repository**, `/console/create/import/:repository`. The same form, for a repository picked in the Creation Center. Page: `src/pages/create-template-page.vue`. Blocks: [`create/create-deploy-template`](../../blocks/create/create-deploy-template.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
4. **Import a project**, `/console/create/import`. Pick an existing project and press Import project, or switch to New project and name one. Both add the project to the list of workloads. Page: `src/pages/create-import-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`create/create-resource-picker`](../../blocks/create/create-resource-picker.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Deploying**, `/console/create/deploying`. Watch five Deployment Settings deploy one by one. Hide closes the dialog, Show progress opens it again, and the result page opens at the end. Page: `src/pages/create-deploying-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`create/create-deploy-progress-dialog`](../../blocks/create/create-deploy-progress-dialog.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
6. **Deployed**, `/console/create/success`. Read what the deploy created, then press Manage service or add a custom domain. Page: `src/pages/create-success-page.vue`. Blocks: [`create/create-deploy-success`](../../blocks/create/create-deploy-success.md), [`top-bar/top-bar-creation`](../../blocks/top-bar/top-bar-creation.md).

## States

- [Loading repositories](https://design.azion.run/demos/console/create?state=loading): Placeholder rows stand in for the list.
- [No repositories](https://design.azion.run/demos/console/create?state=empty): The account has nothing to import, and the templates stay.
- [Repositories failed](https://design.azion.run/demos/console/create?state=error): Try again brings the list back.
- [Loading settings](https://design.azion.run/demos/console/create/templates/nuxt-ecommerce?state=loading): Placeholders stand in for the settings and Deploy is off.
- [Loading more projects](https://design.azion.run/demos/console/create/import?state=loading): Placeholder rows follow the first five.
- [No projects](https://design.azion.run/demos/console/create/import?state=empty): Only the form for a new one is left.
- [One deploy failed](https://design.azion.run/demos/console/create/deploying?state=error): The row gives the reason, and Try failed again deploys only that one.

## Adapt it

- Pass your GitHub data to `accounts`, `repositories` and `templates` in `src/pages/create-hub-page.vue`. `src/lib/create.ts` finds the repository or template of an address in the same sample lists.
- `onDeploy` in `src/pages/create-template-page.vue` calls `createResource` from `src/lib/store.ts`. Send the form to your API there. Pass `settings` and `variables` too, or every template shows the same samples.
- The timers in `src/pages/create-deploying-page.vue` and the 6 seconds in `src/lib/deploy-run.ts` are mock. Set `statuses` and `messages` from your deploy.
- `src/pages/create-success-page.vue` always shows one sample deployment.

## Blocks

- [`create/create-hub`](../../blocks/create/create-hub.md): The first screen of every new project.
- [`create/create-deploy-template`](../../blocks/create/create-deploy-template.md): The page that turns a chosen source into a running project: connect Git, name the repository, fill the settings and deploy.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`create/create-resource-picker`](../../blocks/create/create-resource-picker.md): The card a create flow uses to bind one resource to another.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`create/create-deploy-progress-dialog`](../../blocks/create/create-deploy-progress-dialog.md): The dialog that follows one deploy of several Deployment Settings, each going live on its own, and the confirm that starts it from a dropped folder.
- [`create/create-deploy-success`](../../blocks/create/create-deploy-success.md): The screen a create flow ends on.
- [`top-bar/top-bar-creation`](../../blocks/top-bar/top-bar-creation.md): The bar of a create, import or deploy flow, which runs without the console's navigation.

## Files

The command writes 325 files: the pages and shared files below, the copies of 28 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/create-deploying-page.vue`
- `src/pages/create-hub-page.vue`
- `src/pages/create-import-page.vue`
- `src/pages/create-success-page.vue`
- `src/pages/create-template-page.vue`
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
- `src/lib/auth.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/create.ts`
- `src/lib/demo-state.ts`
- `src/lib/deploy-run.ts`
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

