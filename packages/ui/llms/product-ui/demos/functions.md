---
title: "Functions"
description: "A function from its code to its last runs."
install: "npx @aziontech/ui add flow/functions"
url: "https://design.azion.run/product-ui/demos/functions"
md_url: "https://design.azion.run/product-ui/demos/functions.md"
demo_url: "https://design.azion.run/demos/console/functions"
---

# Functions

> A function from its code to its last runs. People edit the code and arguments, change the settings, and read what each invocation did.

- Install: `npx @aziontech/ui add flow/functions` (153 files)
- Open: https://design.azion.run/demos/console/functions
- MCP: `search_demos("functions")`

## When to use

- Your app lets people edit and save code in the browser.
- People need the request, trace and logs of a single run.

## When not to use

- The page searches events from many services: start from `flow/observe`.
- The person needs a list of every resource: start from `flow/resources`.

## Steps

1. **Functions**, `/console/functions`. Edit the source and the JSON arguments of the first function, or open its Settings tab. Save and Discard appear when something changed. Page: `src/pages/functions-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`edit/edit-function`](../../blocks/edit/edit-function.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
2. **A function**, `/console/functions/:name`. Read the status, runtime and last 24 hours of a function. The menu opens its invocations, its source files or the CLI steps. Page: `src/pages/function-overview-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
3. **Function code**, `/console/functions/:name/code`. Edit the source or the arguments and save. Leaving with unsaved changes asks first. Page: `src/pages/function-editor-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-function`](../../blocks/edit/edit-function.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
4. **Function settings**, `/console/functions/:name/settings`. Rename the function, choose where it runs, or turn it off. A new name changes the address of the page. Page: `src/pages/function-editor-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-resource`](../../blocks/detail/detail-resource.md), [`edit/edit-function`](../../blocks/edit/edit-function.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
5. **Invocations**, `/console/functions/:name/invocations`. Pick a recent invocation to read its request path, trace and logs. Replay adds a new invocation and opens it. Page: `src/pages/function-invocations-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-invocations`](../../blocks/detail/detail-invocations.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
6. **Source**, `/console/functions/:name/source`. Browse the files, open one, then edit and save it. The saved files stay for the session. Page: `src/pages/function-source-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-source`](../../blocks/detail/detail-source.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
7. **Get started**, `/console/functions/:name/get-started`. Copy the commands to deploy the function from the CLI or GitHub Actions. Page: `src/pages/function-get-started-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-get-started`](../../blocks/detail/detail-get-started.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).

## States

- [Loading](https://design.azion.run/demos/console/functions?state=loading): Placeholder lines stand in for the editor.
- [Failed](https://design.azion.run/demos/console/functions?state=error): The function could not load. Try again brings it back.
- [Not found](https://design.azion.run/demos/console/functions/unknown): A function name that does not exist, with a link back.
- [No invocations](https://design.azion.run/demos/console/functions/image-resizer/invocations?state=empty): A function that has not run yet.
- [Invocations failed](https://design.azion.run/demos/console/functions/image-resizer/invocations?state=error): Try again brings them back.
- [Files failed](https://design.azion.run/demos/console/functions/image-resizer/source?state=error): The file tree could not load.

## Adapt it

- Replace `findFunction` and `saveFunction` in `src/lib/functions.ts` with your API.
- Replace `invocationsOf`, `replayInvocation`, `filesOf` and `saveFiles` in the same file. They start from sample data.
- Set `loading` and `error` from your requests and fetch again on `retry`. Then remove `useDemoState` from the pages.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`edit/edit-function`](../../blocks/edit/edit-function.md): The page that edits a function: its source code, its default arguments as JSON and its settings, with one save bar for all three.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`detail/detail-resource`](../../blocks/detail/detail-resource.md): The page of one resource, opened from a list row or a deploy flow: its concerns in tabs and an Overview that opens on one summary card of facts, then the next step.
- [`detail/detail-invocations`](../../blocks/detail/detail-invocations.md): One run of a function, end to end: its status and outcome, the path the request took, the trace that timed each step and the logs on the same clock.
- [`detail/detail-source`](../../blocks/detail/detail-source.md): The source files of a version, a deployment or a function, laid out like a code host: the file tree beside the open file, to read, edit or compare with the version before.
- [`detail/detail-get-started`](../../blocks/detail/detail-get-started.md): The first commands for a resource made from the CLI and not deployed yet: three numbered steps to copy, for the CLI or for GitHub Actions.

## Files

The command writes 153 files: the pages and shared files below, the copies of 12 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/function-editor-page.vue`
- `src/pages/function-get-started-page.vue`
- `src/pages/function-invocations-page.vue`
- `src/pages/function-overview-page.vue`
- `src/pages/function-page.vue`
- `src/pages/function-source-page.vue`
- `src/pages/functions-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

- `src/components/function-not-found.vue`
- `src/components/function-summary-card.vue`
- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/function-page.ts`
- `src/lib/functions.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/people.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

