---
flow: deployments
---

Every deployment of the account in one list, and a page for each. People come here to see what went out, find out why one failed, and run or promote it again.

## When to use

- Several projects deploy, and people need one place to follow them all.
- A run can fail, and the person has to read its log to know why.
- People redeploy or promote a version by hand.

## When not to use

- You only need the deployments of one record: use the Deployments tab of `flow/resources`.
- The page follows traffic and errors after a deploy: start from `flow/observe`.

## Steps

### /console/deployments

Filter by project, environment or status, then select a row to open the deployment. The row menu has View details, Redeploy and Promote to production.

### /console/deployments/:id

Read who started the run, where it went and how long it took, then open a step of the log. Deployment actions has Redeploy, and Logs and Requests open Real-Time Events.

## States

- `/console/deployments?state=loading`: Loading. Placeholder rows, with the filter off until the data lands.
- `/console/deployments?state=empty`: Empty. An account that has never deployed, with a link to the documentation.
- `/console/deployments?state=error`: Failed to load. The list could not load. Try again brings it back.
- `/console/deployments/1048199`: Failed run. The log opens at the step that failed. Redeploy queues a new run and opens it.
- `/console/deployments/1048172`: Queued. The log waits for a runner, and Visit is off.
- `/console/deployments/unknown`: Not found. An id that does not exist, with a link to the overview.

## Adapt it

- Replace the deployment functions in `src/lib/products.ts` with your API: `listDeployments`, `findDeployment`, `redeployDeployment` and `promoteDeployment`.
- `src/pages/deployments-page.vue` passes `deployments`, `loading`, `error` and `promoting` to the list. Set them from your requests, and fetch again on `retry`.
- The logs are two sample runs, one that succeeds and one that fails. Return your own lines from `deploymentSteps`. A redeployed run stays queued in the demo.
- In `src/pages/deployment-page.vue`, the service, preset, bucket and deployment settings come from `sampleDeploymentTarget`. Pass your own `target`.
