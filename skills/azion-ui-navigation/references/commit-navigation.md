# Commit navigation

Where the reader lands after each commit, the leave guard, the toasts and the wiring they need once
per app. It is a reference file of [Navigation](../SKILL.md); read it when you write a submit, cancel,
deploy or delete handler.

One contract for every product, so no screen invents its own landing.

## Install once

Install the two app-wide pieces **once**, in `main.ts`, beside the router:

```ts main.ts
// src/main.ts
import { installAsyncRuns } from '@aziontech/ui/use-async-run'
import { installLeaveGuard } from '@aziontech/ui/use-leave-guard'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({ history: createWebHistory(), routes: [] })
installLeaveGuard(router)
installAsyncRuns(router)
```

In `App.vue`, `useRouterLinks()` from `@aziontech/ui/use-router-links` sends every in-app `href`
a component renders through the router, so a `Button href` never reloads the page and the leave
guard runs.

`installLeaveGuard` takes any object with `beforeEach` (Vue Router's `Router` fits); every form,
version editor and drawer form calls `useLeaveGuard(form)` instead of `useUnsavedChanges` and binds
its `dialogProps` to one `ConfirmDialog` with **Keep editing**, **Discard changes** and, when it can
save, **Save changes**. A navigation the user already committed to runs through
`leaveWithoutAsking(() => router.replace(path))`, so it never asks. `installAsyncRuns` lets the
outcome toast's **Edit** open the run's `href`; the runs themselves start with
`useAsyncRun().startRun(options, work)`.

## The table

| # | Moment | What happens | Where the user is after |
| --- | --- | --- | --- |
| N1 | **Create** a first-level resource (focused shell, `SaveBar variant="centered"`) | Save creates and stops: it never deploys. Success toast names it: `"<name> created."`, with **no** Open action (the user is already there). | `router.replace` (inside `leaveWithoutAsking`) to the resource page, its first tab; a versioned resource opens its draft version. Back never returns to `/new`. |
| N2 | **Cancel** a create | The leave guard asks if the form is dirty. | The page the flow came from (`?from=`, a same-origin path), else the product list. Never `router.back()`. |
| N3 | **Save** settings of a resource (a Settings tab, `SaveBar` mounted only when dirty) | Discard restores in place; Save saves. Success toast `"<name> saved."`. A setting that only takes effect on the next deploy says so in the SaveBar hint; Save still does not deploy. | Stays. |
| N4 | **Save a draft version** (`detail/detail-version`) | **Save** keeps the draft; **Save and build** (the primary) builds it into a Ready version; the editor shows the build state inline. | Stays. |
| N5 | **Deploy** a Ready version (resource page or version editor) | Opens `create/create-deploy-drawer`: the drawer is the review. Submit closes it and starts a run in the run store (`useAsyncRun`): a loading toast, then an outcome toast with exactly **Edit** and **Redeploy**. | Stays. Never moved to a deployments page. |
| N6 | **`latest` deployment policy** | Every build deploys, so the draft's single primary reads **Build and deploy** (`deploys-on-build` on `detail/detail-version`) and the SaveBar hint says it deploys. | Stays. |
| N7 | **Add or edit an item** inside a resource (rule, record, origin) | A `large` drawer; Save closes it; toast `"<name> added."` / `"<name> saved."`. A dirty close asks through the same guard. | Stays on the tab. |
| N8 | **Delete** from the resource page | `ConfirmDialog` (typed confirmation for a destructive one); toast `"<name> deleted."`. | `router.replace` (inside `leaveWithoutAsking`) to the product list. |
| N9 | **Delete** from a list row | The same dialog and toast. | Stays; the row is gone. |
| N10 | **Leave with unsaved changes** (any page, version editor or drawer) | One route guard (`installLeaveGuard`) asks Keep editing / Discard changes / Save changes; a reload or tab close asks the browser to confirm. | Where they chose to go, or stays. |
| N11 | **Switch version** | The version `Select` at the end of the breadcrumb emits `version-change (event, versionId)`; Add version sits in its footer. | `router.push` to `/<product>/:id/versions/:versionId`. |
| N12 | **A long run** (build, deploy, purge, import) started anywhere | `useAsyncRun().startRun(...)`: one toast per run id, loading then success or a permanent failure toast, each with **Edit** and **Redeploy** (a deploy) or **Try again**; it keeps reporting after the page unmounts. | Wherever the user went. |

## Rules across the rows

- **Edit and settings pages are console pages.** Only create, import and deploy-a-template flows use
  the focused shell; editing a resource, its settings tab, a version editor and a deploy's progress
  render inside `ConsoleLayout`.
- **A save never moves the user**, and a create always does (to what it created). Only Delete from
  the resource page and Create replace the history entry.
- **One toast per outcome, named.** The toast names the resource (`"edge-app created."`), never
  "Saved successfully", and a navigation already made makes an Open action redundant.
