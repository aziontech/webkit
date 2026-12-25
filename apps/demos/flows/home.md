---
flow: home
---

The first screen after sign-in. It gets people back to work: a short usage band, then the resources they use most, every row a link. A new account sees a first-access screen in its place.

## When to use

- Your app needs a landing page for a signed-in account that owns several kinds of resource.
- People come back to open something they already have, more than to study a chart.
- The same address has to serve a new account and one that is in use.

## When not to use

- The page exists to analyze traffic or cost: start from `flow/observe`.
- The page is one list of resources: start from `flow/resources`.

## Steps

### /console

Read the usage band, then open a workload, an application, a domain or a recent item. View all opens the full list of workloads or applications.

### /console/projects/:id

Open a workload from Home. The card at the top holds its address, status and latest deployment, and the steps below it deploy from the CLI or GitHub Actions.

### /console/projects/:id/versions

See every version of the project, filter the list, and deploy a version from its row menu.

### /console/projects/:id/build

Connect a repository, then set its branches and the build command. The changes wait in a save bar until you save them.

### /console/projects/:id/deployments

See every deployment of the project with its version and status, and open one to read its logs.

### /console/projects/:id/settings

Rename the project or turn it off. Save goes back to the project page.

## States

- `/console?state=loading`: Loading. The tiles, the resource panels and the domains show placeholders until the data lands. Recents stay.
- `/console?state=empty`: First access. An account with no resources, with a button to create a project and a domain check.
- `/console?state=error`: Failed. The usage figures and the resources could not load. Try again brings them back.
- `/console/projects/unknown`: Not found. A project id that does not exist, with a link to the resource list.

## Adapt it

- Replace the stores in `src/lib/store.ts` and `src/lib/products.ts` with your API. `src/lib/home.ts` turns their records into the rows of `workloads`, `applications`, `domains` and `recents`. Recents starts with five sample ids in that file; fill it from the last items the account opened. A prop you leave out draws sample data.
- The `tiles` and `metrics` in `src/pages/console-home-page.vue` are sample figures. Keep the tiles your metrics API can answer, and pass its values.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then delete `src/lib/demo-state.ts`, which only opens the states above, and its `useDemoState` lines in `src/pages/console-home-page.vue`.
- The Versions, Build and Deployments tabs are slots of the resource page. `src/pages/resource-tabs-page.vue` fills them from `src/lib/resource-tabs.ts`.
