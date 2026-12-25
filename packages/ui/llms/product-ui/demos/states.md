---
title: "States"
description: "The screens a console shows when there is nothing normal to show: loading, first use, a failed page, a failed request to a website, a form with mistakes and an upload."
install: "npx @aziontech/ui add flow/states"
url: "https://design.azion.run/product-ui/demos/states"
md_url: "https://design.azion.run/product-ui/demos/states.md"
demo_url: "https://design.azion.run/demos/console/states/loading"
---

# States

> The screens a console shows when there is nothing normal to show: loading, first use, a failed page, a failed request to a website, a form with mistakes and an upload. Each one has its own address, so you can copy the one you need.

- Install: `npx @aziontech/ui add flow/states` (216 files)
- Open: https://design.azion.run/demos/console/states/loading
- MCP: `search_demos("states")`

## When to use

- A page of your app has no loading, first-use or error screen yet.
- You need a full error page for a wrong address or for a website that does not answer.
- You want to see how a form reports mistakes, or how an upload pauses and goes on.

## When not to use

- You want the states of a list with its data: start from `flow/resources`.
- You want the whole path from an upload to a live project: start from `flow/create`.

## Steps

1. **Loading**, `/console/states/loading`. See the placeholder of an overview page. It never resolves here, so you can check its shape in both themes. Page: `src/pages/loading-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-page-skeleton`](../../blocks/state/state-page-skeleton.md).
2. **First use**, `/console/states/first-use`. Create the first resource: Import opens the Creation Center, Create opens the resource form, and the CLI command can be copied. Page: `src/pages/first-use-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-first-use`](../../blocks/state/state-first-use.md).
3. **Error**, `/console/states/error`. Read what went wrong, copy the request ID for support, or select Go to home to return to the console. Page: `src/pages/error-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
4. **Edge error**, `/console/states/edge-error`. See which part of the request failed when a website does not answer. Try again reloads the page and shows the same error; Go back returns to the console. Page: `src/pages/edge-error-state-page.vue`. Blocks: [`state/state-edge-error-page`](../../blocks/state/state-edge-error-page.md), [`top-bar/top-bar-auth`](../../blocks/top-bar/top-bar-auth.md).
5. **Form validation**, `/console/states/form-validation`. Select Create with empty fields to see each message and the focus on the first one. A valid form shows a success toast and clears. Cancel opens Variables. Page: `src/pages/form-validation-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-form-validation`](../../blocks/state/state-form-validation.md).
6. **Project intake**, `/console/states/project-intake`. Drop a folder or choose files. With three files or more the third one stops, so you can try it again. The upload ends on the Deploy page of a new resource; canceling every file brings the drop area back. Page: `src/pages/project-intake-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-project-intake`](../../blocks/state/state-project-intake.md).

## States

- [First use loading](https://design.azion.run/demos/console/states/first-use?state=loading): The placeholders keep the shape of the methods and the cards.
- [Form loading](https://design.azion.run/demos/console/states/form-validation?state=loading): Placeholders stand in for the fields, and Create waits.
- [Request failed](https://design.azion.run/demos/console/states/form-validation?state=error): A toast says the variable was not created and the entries stay. Try again sends them.

## Adapt it

- No file or variable leaves the browser. Replace the timers in `src/pages/form-validation-state-page.vue` and `src/pages/project-intake-state-page.vue` with your requests.
- On the form, set `submitting`, `saved` and `error` from the request. Pass `takenKey` when the server says the key exists.
- Pass the real `code`, `requestId` and `time` to both error pages. They draw sample values here.
- Delete `src/lib/demo-state.ts` and its `useDemoState` lines. It only opens the states above.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`state/state-page-skeleton`](../../blocks/state/state-page-skeleton.md): The skeleton wires an app paints while a page is still arriving: the Home overview (Overview), the first-access Home (Onboarding), the whole shell while an expired session signs out (Session, with one body per family of page it covers: Session for a list, SessionDetail, SessionForm and SessionHome), the version page (VersionDetail), sectioned cards whose rows end in a switch band, and any resource or version page (ResourcePage), tab bands over a heading and a card of rows.
- [`state/state-first-use`](../../blocks/state/state-first-use.md): The block a first-level list renders before the account owns any resource of that kind: a flush Card holding an EmptyState (the resource glyph, headline, lead and a Documentation link) over an Item.List of the ways to create the first one, from the `methods` prop, each led by `Item.Media type="icon"` (the CLI method copies `azion deploy`), with the promo cards of the `promos` prop below it (an empty list hides its section), each a link covering its card: Catalog templates (only for resource kinds that have a template catalog) and agent onboarding, whose frames carry the Claude, Codex, Gemini and Cursor marks from the Azion UI assets.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.
- [`state/state-edge-error-page`](../../blocks/state/state-edge-error-page.md): The page Azion serves to a visitor of a customer's site when a request fails: a standalone page, no Azion product chrome, no account actions.
- [`top-bar/top-bar-auth`](../../blocks/top-bar/top-bar-auth.md): The console bar for the signed-out and onboarding screens: sign in, sign up, password recovery and the first-run steps.
- [`state/state-form-validation`](../../blocks/state/state-form-validation.md): A standalone form that walks through every state a submit can land in, one story per state, on a single Create variable page with no card around it: a heading, then `Field`s wrapping `Input`, `Select` and `Textarea` straight on the canvas in the form column, with Cancel and Create at the end of the column.
- [`state/state-project-intake`](../../blocks/state/state-project-intake.md): The surfaces a project passes through when it is dropped on the page: the drop target (`FileDropzone` with `directories`, its title saying what dropping does and Choose a folder and Choose files `Button`s as the keyboard way in, only Choose files on a phone), then the full-screen Initializing overlay: an `UploadProgress` card in the flow listing the received files with their status in words (Done, the percentage while uploading, Waiting), Cancel and Try again, over the upload summary.

## Files

The command writes 216 files: the pages and shared files below, the copies of 24 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/edge-error-state-page.vue`
- `src/pages/error-state-page.vue`
- `src/pages/first-use-state-page.vue`
- `src/pages/form-validation-state-page.vue`
- `src/pages/loading-state-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/project-intake-state-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/create.ts`
- `src/lib/demo-state.ts`
- `src/lib/deploy-run.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

