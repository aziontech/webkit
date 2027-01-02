---
flow: states
---

The screens a console shows when there is nothing normal to show: loading, first use, a failed page, a failed request to a website, a form with mistakes and an upload. Each one has its own address, so you can copy the one you need.

## When to use

- A page of your app has no loading, first-use or error screen yet.
- You need a full error page for a wrong address or for a website that does not answer.
- You want to see how a form reports mistakes, or how an upload pauses and goes on.

## When not to use

- You want the states of a list with its data: start from `flow/resources`.
- You want the whole path from an upload to a live project: start from `flow/create`.

## Steps

### /console/states/loading

See the placeholder of an overview page. It never resolves here, so you can check its shape in both themes.

### /console/states/first-use

Create the first resource: Import opens the Creation Center, Create opens the resource form, and the CLI command can be copied.

### /console/states/error

Read what went wrong, copy the request ID for support, or select Go to home to return to the console.

### /console/states/edge-error

See which part of the request failed when a website does not answer. Try again reloads the page and shows the same error; Go back returns to the console.

### /console/states/form-validation

Select Create with empty fields to see each message and the focus on the first one. A valid form shows a success toast and clears. Cancel opens Variables.

### /console/states/project-intake

Drop a folder or choose files. With three files or more the third one stops, so you can try it again. The upload ends on the Deploy page of a new resource; canceling every file brings the drop area back.

## States

- `/console/states/first-use?state=loading`: First use loading. The placeholders keep the shape of the methods and the cards.
- `/console/states/form-validation?state=loading`: Form loading. Placeholders stand in for the fields, and Create waits.
- `/console/states/form-validation?state=error`: Request failed. A toast says the variable was not created and the entries stay. Try again sends them.

## Adapt it

- No file or variable leaves the browser. Replace the timers in `src/pages/form-validation-state-page.vue` and `src/pages/project-intake-state-page.vue` with your requests.
- On the form, set `submitting`, `saved` and `error` from the request. Pass `takenKey` when the server says the key exists.
- Pass the real `code`, `requestId` and `time` to both error pages. They draw sample values here.
- Delete `src/lib/demo-state.ts` and its `useDemoState` lines. It only opens the states above.
