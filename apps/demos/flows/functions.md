---
flow: functions
---

A function from its code to its last runs. People edit the code and arguments, change the settings, and read what each invocation did.

## When to use

- Your app lets people edit and save code in the browser.
- People need the request, trace and logs of a single run.

## When not to use

- The page searches events from many services: start from `flow/observe`.
- The person needs a list of every resource: start from `flow/resources`.

## Steps

### /console/functions

Edit the source and the JSON arguments of one sample function, or open its Settings tab. Save and Discard appear when something changed.

### /console/functions/:name

Read the status, runtime and last 24 hours of a function. The menu opens its invocations, its code or the CLI steps.

### /console/functions/:name/code

Edit the source or the arguments and save. Leaving with unsaved changes asks first.

### /console/functions/:name/settings

Rename the function, choose where it runs, or turn it off. A new name changes the address of the page.

### /console/functions/:name/invocations

Pick a recent invocation to read its request path, trace and logs. Replay shows a message and runs nothing.

### /console/functions/:name/source

Browse the files, open one, then edit and save it. The save shows a message and stores nothing.

### /console/functions/:name/get-started

Copy the commands to deploy the function from the CLI or GitHub Actions.

## States

- `/console/functions?state=loading`: Loading. Placeholder lines stand in for the editor.
- `/console/functions?state=error`: Failed. The function could not load. Try again brings it back.
- `/console/functions/unknown`: Not found. A function name that does not exist, with a link back.
- `/console/functions/image-resizer/invocations?state=empty`: No invocations. A function that has not run yet.
- `/console/functions/image-resizer/invocations?state=error`: Invocations failed. Try again brings them back.
- `/console/functions/image-resizer/source?state=error`: Files failed. The file tree could not load.

## Adapt it

- Replace `findFunction` and `saveFunction` in `src/lib/functions.ts` with your API.
- Pass your records to `invocations` in `src/pages/function-invocations-page.vue` and to `files` in `src/pages/function-source-page.vue`. Both use sample data.
- Set `loading` and `error` from your requests and fetch again on `retry`. Then remove `useDemoState` from the pages.
