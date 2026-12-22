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

- Install: `npx @aziontech/ui add flow/create` (251 files)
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
4. **Import a project**, `/console/create/import`. Pick an existing project and press Import project, or switch to New project and name one. Both add the project to the list of workloads. Page: `src/pages/create-import-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`create/create-resource-picker`](../../blocks/create/create-resource-picker.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
5. **Deploying**, `/console/create/deploying`. Watch five Deployment Settings deploy one by one. Hide closes the dialog, Show progress opens it again, and the result page opens at the end. Page: `src/pages/create-deploying-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`create/create-deploy-progress-dialog`](../../blocks/create/create-deploy-progress-dialog.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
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
- [`create/create-deploy-template`](../../blocks/create/create-deploy-template.md): The deploy template page, a focused flow outside the console shell: the creation header with Back to Creation Center and the Start from a template crumb, the template preview card naming the repository it clones from, then the step the flow is on with Browse templates under it.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.
- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`create/create-resource-picker`](../../blocks/create/create-resource-picker.md): The card a create flow uses to bind one resource to another: a lead, a ToggleGroup choosing between an existing resource and a new one, then either a hint over a searchable list of the existing resources with a selected mark, paged five at a time with skeleton rows while the next page loads and a `ListState` under the list for Load more and the no-match line, or a Name `Field` around an `Input` whose helper text carries the allowed characters and turns into the required message once Next is pressed empty; a resource that needs more than a name fills the `#create` slot instead, whose `create(event)` emits `create` so the app opens its own create flow.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`create/create-deploy-progress-dialog`](../../blocks/create/create-deploy-progress-dialog.md): The modal progress of one deploy that sends several Deployment Settings live, each on its own, and the drop-to-deploy confirm that starts it.
- [`create/create-deploy-success`](../../blocks/create/create-deploy-success.md): The outcome screen a create flow ends on, in the terminal column of the wizard page: a heading with its lead; the deployment card with the service name with a Live StatusIndicator and its creation time, Visit site, the domain with Add custom domain, and the repository with its branch; the Resources list that tags each row Created or Bound; Next steps as `IntegrationCard`s that open the docs or carry on in the console; Get started with the CLI or GitHub Actions for a resource made from the CLI; and the Manage service button (Manage resource when nothing serves it yet).
- [`top-bar/top-bar-creation`](../../blocks/top-bar/top-bar-creation.md): The console bar for the focused creation shell: create, import and deploy-template flows that run without the navigation rail (edit and settings pages stay in the console shell).

## Files

The command writes 251 files: the pages and shared files below, the copies of 23 blocks and their parts, and one file of routes.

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

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/auth.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/create.ts`
- `src/lib/demo-state.ts`
- `src/lib/deploy-run.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

