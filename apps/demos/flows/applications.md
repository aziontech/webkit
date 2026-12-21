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

Read the active version, then bind or remove a firewall or a function in the topology. The change is staged until you review it and deploy. The tabs hold the versions and deployments.

## States

- `/console/applications?state=loading`: Loading. Placeholder cards until the applications land.
- `/console/applications?state=empty`: Empty. An account with no applications, with a button to create one.
- `/console/applications?state=error`: Failed. The applications could not load. Try again brings them back.
- `/console/applications/unknown`: Not found. An application id that does not exist.

## Adapt it

- Replace `applications` and `removeApplications` in `src/lib/products.ts` with your API. The list page passes them to the `applications` prop and the `delete` event.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from `src/pages/applications-page.vue`.
- Only the name and the address of an open application come from the store. Its versions, deployments and topology are sample data in `src/blocks/detail-resource.sample.ts`.
- A deploy shows a message and stores nothing. The drawer and its deploy step live in `src/blocks/detail-resource-application.vue`; call your API there.
