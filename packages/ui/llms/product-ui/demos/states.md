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

- Install: `npx @aziontech/ui add flow/states` (288 files)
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

1. **Loading**, `/console/states/loading`. See the placeholder of an overview page. It never resolves here, so you can check its shape in both themes. Page: `src/pages/loading-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-page-skeleton`](../../blocks/state/state-page-skeleton.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **First use**, `/console/states/first-use`. Create the first resource: Import opens the Creation Center, Create opens the resource form, and the CLI command can be copied. Page: `src/pages/first-use-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-first-use`](../../blocks/state/state-first-use.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Error**, `/console/states/error`. Read what went wrong, copy the request ID for support, or select Go to home to return to the console. Page: `src/pages/error-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Edge error**, `/console/states/edge-error`. See which part of the request failed when a website does not answer. Try again reloads the page and shows the same error; Go back returns to the console. Page: `src/pages/edge-error-state-page.vue`. Blocks: [`state/state-edge-error-page`](../../blocks/state/state-edge-error-page.md), [`top-bar/top-bar-auth`](../../blocks/top-bar/top-bar-auth.md).
5. **Form validation**, `/console/states/form-validation`. Select Create with empty fields to see each message and the focus on the first one. A valid form shows a success toast and clears. Cancel opens Variables. Page: `src/pages/form-validation-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-form-validation`](../../blocks/state/state-form-validation.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
6. **Project intake**, `/console/states/project-intake`. Drop a folder or choose files. With three files or more the third one stops, so you can try it again. The upload ends on the Deploy page of a new resource; canceling every file brings the drop area back. Page: `src/pages/project-intake-state-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-project-intake`](../../blocks/state/state-project-intake.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`state/state-page-skeleton`](../../blocks/state/state-page-skeleton.md): The placeholder an app paints while a page loads, in the same grid as the real page so nothing moves when the content arrives.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`state/state-first-use`](../../blocks/state/state-first-use.md): What a list page shows before the account has any resource of that kind: what the resource is, the ways to create the first one and optional promo cards.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`state/state-edge-error-page`](../../blocks/state/state-edge-error-page.md): The page Azion serves to a visitor of a customer's site when a request fails: the code, the path You, Azion, Application, what happened, what to do and the request details.
- [`top-bar/top-bar-auth`](../../blocks/top-bar/top-bar-auth.md): The bar of the screens people see before they are signed in: sign in, sign up, password recovery and the first setup steps.
- [`state/state-form-validation`](../../blocks/state/state-form-validation.md): A create form in every state a submit can land in: idle, validation errors, sending, failed, key in use, saved and loading, plus a long sectioned form whose linked record was deleted.
- [`state/state-project-intake`](../../blocks/state/state-project-intake.md): Deploy a project by dropping its folder on the page: the drop area with Choose a folder and Choose files, then a full-screen upload with the status of each file.

## Files

The command writes 288 files: the pages and shared files below, the copies of 29 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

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

- `src/components/assistant-panel.vue`
- `src/components/events-panel.vue`
- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-actions.ts`
- `src/lib/assistant-model.ts`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/create.ts`
- `src/lib/demo-state.ts`
- `src/lib/deploy-run.ts`
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/products.ts`
- `src/lib/resource-tabs.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

