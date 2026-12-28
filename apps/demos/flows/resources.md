---
flow: resources
---

One kind of record from start to finish. People list resources, create one, read its page, edit it, deploy it and delete it. Every step has its own address.

## When to use

- Your app manages records that people create, change, deploy and delete.
- You need a table with search, sort, export and a menu on each row.
- A record has enough detail to need its own page with tabs.

## When not to use

- The page is the first screen after sign-in: start from `flow/home`.
- People want every deployment of the account in one list: start from `flow/deployments`.
- The records are lists of IP addresses, ASNs or countries: start from `flow/network-lists`.

## Steps

### /console/resources

Filter or sort the list, then open a resource by its name. The row menu has Deploy, View details, Clone and Delete.

### /console/resources/new

Fill in Name and Domain name, then select Create resource. The new resource opens and joins the list.

### /console/resources/:id

Read the address, status and latest deployment, then copy the commands to deploy from the CLI or GitHub Actions.

### /console/resources/:id/versions

Filter the versions, add one with New version, or deploy one from its row menu.

### /console/resources/:id/build

Select Continue with GitHub, then set the branches and the build command. The changes wait in a save bar until you save them.

### /console/resources/:id/deployments

See every deployment of this resource with its version and status, and open one to read its logs.

### /console/resources/:id/settings

Change the name, turn the resource off or switch its modules. Save goes back to the resource page.

### /console/resources/:id/deploy

Select Deploy. A toast follows the run on every page, so you can leave, and the page then shows the live address.

### /console/resources/:id/delete

Type the name of the resource to confirm. The dialog closes over the list, without the deleted row.

### /console/services/:id

Bind the service to another policy, error page or origin in its topology, or add a domain. The bindings wait until you select Deploy.

### /console/services/:id/deployments

See the deployments of the resource behind this service, the newest first. Deploy adds one to the list.

### /console/services/:id/settings

Rename the service, edit its domains or turn it off, then save. Delete asks you to type its name.

## States

- `/console/resources?state=loading`: Loading. Placeholder rows, with the filter off until the data lands.
- `/console/resources?state=empty`: Empty. An account with no resources, with a button to create the first.
- `/console/resources?state=error`: Failed. The list could not load. Try again brings it back.
- `/console/resources/1020655?state=loading`: Resource loading. A placeholder of the whole page.
- `/console/resources/1020655?state=error`: Resource failed. The page could not load. Try again brings it back.
- `/console/resources/unknown`: Not found. An id that does not exist, with a link to the list.
- `/console/resources/1020655/deploy?state=error`: Deploy failed. The log opens at the failed step. Redeploy starts a run that succeeds.

## Adapt it

- Replace `src/lib/store.ts` with your API. It holds the records and the create, clone, update and delete calls.
- `src/pages/table-view-page.vue` passes `resources`, `loading`, `error` and `deleting` to the list. Set them from your requests, and fetch again on `retry`.
- `src/lib/deploy-run.ts` waits six seconds and always succeeds. Replace `requestDeploy` with your deploy request; it must reject when the deploy fails.
- The versions and build settings in `src/lib/resource-tabs.ts` are mock. The settings page keeps only the name and the Active switch, and `src/lib/services.ts` holds the three services with their domains, bindings and settings.
