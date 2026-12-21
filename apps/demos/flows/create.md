---
flow: create
---

The way into a new project: import a repository from GitHub or deploy a template. It also holds the pages that follow a deploy: its progress and its result.

## When to use

- People start a project from code they already have, or from a template.
- A deploy runs in several parts, and each part can fail on its own.
- People need a result page that says what was created and what to do next.

## When not to use

- The resource needs only a name and a domain: start from `flow/resources`.
- The new thing is a function that people write in the browser: start from `flow/functions`.

## Steps

### /console/create

Press Continue with GitHub, find a repository and import it, or open a template card. Uploading only shows a message.

### /console/create/templates/:slug

Press Continue with GitHub to open the form. Name the repository, fill the required access token and press Deploy: the demo creates a resource and opens its Deploy page.

### /console/create/import/:repository

The same form, for a repository picked in the Creation Center.

### /console/create/import

Pick an existing project and press Import project, or switch to New project and name one. Both end in the list of workloads.

### /console/create/deploying

Watch five Deployment Settings deploy one by one. Hide closes the dialog, Show progress opens it again, and the result page opens at the end.

### /console/create/success

Read what the deploy created, then press Manage service or add a custom domain.

## States

- `/console/create?state=loading`: Loading repositories. Placeholder rows stand in for the list.
- `/console/create?state=empty`: No repositories. The account has nothing to import, and the templates stay.
- `/console/create?state=error`: Repositories failed. Try again brings the list back.
- `/console/create/templates/nuxt-ecommerce?state=loading`: Loading settings. Placeholders stand in for the settings and Deploy is off.
- `/console/create/import?state=loading`: Loading more projects. Placeholder rows follow the first five.
- `/console/create/import?state=empty`: No projects. Only the form for a new one is left.
- `/console/create/deploying?state=error`: One deploy failed. The row gives the reason, and Try failed again deploys only that one.

## Adapt it

- Pass your GitHub data to `accounts`, `repositories` and `templates` in `src/pages/create-hub-page.vue`. `src/lib/create.ts` finds the repository or template of an address in the same sample lists.
- `onDeploy` in `src/pages/create-template-page.vue` calls `createResource` from `src/lib/store.ts`. Send the form to your API there. Pass `settings` and `variables` too, or every template shows the same samples.
- The timers in `src/pages/create-deploying-page.vue` and the 6 seconds in `src/lib/deploy-run.ts` are mock. Set `statuses` and `messages` from your deploy.
- `src/pages/create-import-page.vue` saves nothing, and `src/pages/create-success-page.vue` always shows one sample deployment.
