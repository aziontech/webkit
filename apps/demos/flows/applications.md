---
flow: applications
---

The applications of an account as cards, and the page of one application. It suits a set of items people scan by status before they open one.

## When to use

- People compare a small set of applications by status, region and requests, and want cards or a list.
- One application has versions, deployments and links to a firewall and functions.

## When not to use

- The list is long, or people sort and compare many columns: start from `flow/resources`.
- The person is creating an application: start from `flow/create`.

## Steps

### /console/applications

Filter the applications, switch between cards and a list, and open one. Select one or more to delete them, and type to confirm. Create application opens the create page.

### /console/applications/:id

Read the active version, then bind or remove a firewall or a function in the topology. The change is staged until you review it and deploy. The actions menu copies the URL or opens Settings.

### /console/applications/:id/versions

Create a version, or deploy one from its row menu. The deployed version becomes the active one.

### /console/applications/:id/build

Connect or disconnect the repository, and save the build and deploy commands.

### /console/applications/:id/deployments

Every deploy adds a row on top, and its ID opens the deployment.

### /console/applications/:id/settings

Rename the application, turn it off or switch its modules, then save. Leaving with unsaved changes asks first.

## States

- `/console/applications?state=loading`: Loading. Placeholder cards until the applications land.
- `/console/applications?state=empty`: Empty. An account with no applications, with a button to create one.
- `/console/applications?state=error`: Failed. The applications could not load. Try again brings them back.
- `/console/applications/unknown`: Not found. An application id that does not exist.

## Adapt it

- Replace `applications` and `removeApplications` in `src/lib/products.ts` with your API. The list page passes them to the `applications` prop and the `delete` event.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from `src/pages/applications-page.vue`.
- Versions, builds and deployments live in `src/lib/resource-tabs.ts` and `src/lib/products.ts`; bindings and settings in `src/lib/application-tabs.ts`. Replace each function with a request.
- `publish` in `src/pages/application-tabs-page.vue` is the deploy step; call your API there.
