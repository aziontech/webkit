---
flow: workloads
---

The list of workloads, the page of one workload, and the domains they answer on. It takes a person from finding a workload to deploying it and putting a domain on it.

## When to use

- Your app manages deployed services that each have versions, builds, deployments and settings.
- People add domains and check the certificate and status of each one.

## When not to use

- The page covers every kind of resource, not only workloads: start from `flow/resources`.
- The person is setting up something new from a template or a repository: start from `flow/create`.
- The page is about deployments across the account: start from `flow/deployments`.

## Steps

### /console/workloads

Filter the workloads and open one by its name. The row menu deploys, clones or deletes a workload, or opens its events; Delete asks to confirm.

### /console/workloads/:id

Read the address, status and latest deployment, then follow the steps to deploy from the CLI or GitHub Actions. In the actions menu, View logs opens the last 15 minutes of the workload in a panel under the page, and View metrics opens its metrics.

### /console/workloads/:id/versions

See every version, filter the list, and deploy a version from its row menu.

### /console/workloads/:id/build

Connect a repository, then set its branches and the build command. The changes wait in a save bar until you save them.

### /console/workloads/:id/deployments

See every deployment with its version and status, and open one to read its logs.

### /console/workloads/:id/settings

This address leads to the settings of the same resource in `flow/resources`. Rename it or turn it off there.

### /console/domains

Check the environment, policy and certificate of each domain, and open one by its name. Add domain opens the form. The row menu edits a domain in a drawer, or deletes it after you confirm.

### /console/domains/create

Give the domain a name and a hostname, then save. It joins the Domains list.

### /console/workloads/new

In a drawer over the list, pick an environment, then a free platform domain or your own domain. Add stores the domain and opens Domains.

### /console/workloads/:id/deploy

Pick the versions and the environment, then deploy. Production opens the deploying page. Preview opens the Deployments tab with the new row on top.

### /console/workloads/:id/checklist

Finish the steps left before production: a custom domain, a security policy and error pages. Each action marks its step done, and the page remembers it.

### /console/domains/:id

Read the status, workload and certificate of a domain. Delete domain asks you to type the domain.

## States

- `/console/workloads?state=loading`: Loading. Placeholder rows until the workloads land.
- `/console/workloads?state=empty`: Empty. An account with no workloads, with a button to create one.
- `/console/workloads?state=error`: Failed. The workloads could not load. Try again brings them back.
- `/console/workloads/unknown`: Not found. A workload id that does not exist, with a link to the resource list.
- `/console/domains?state=empty`: No domains. The Domains page before the first one is added.
- `/console/domains?state=error`: Domains failed. The list could not load. Try again brings it back.
- `/console/domains/unknown`: Domain not found. A link leads back to Domains.
- `/console/workloads/1020655/deploy?state=error`: Deploy failed to load. The drawer shows the reason and Try again.

## Adapt it

- Replace `src/lib/store.ts` (workloads) and `src/lib/products.ts` (domains) with your API.
- Set `loading` and `error` from your requests and fetch again on `retry`. Then remove `useDemoState` from the pages.
- `src/lib/resource-tabs.ts` fills Versions, Build and Deployments. The deploy drawer and the checklist use sample data.
