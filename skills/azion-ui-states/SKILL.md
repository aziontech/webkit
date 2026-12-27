---
name: azion-ui-states
description: Every data-backed view in a @aziontech/ui app declares its full state surface — loading, empty, partial, error, success — not just the happy path, AND behaves correctly while an async action is in flight and when it fails. Use when building or reviewing any screen that fetches, filters, submits, or paginates. Maps each state to the shipped component (Skeleton, EmptyState, Alert), locks the scope off one flag while an action runs (trigger :loading + every field :disabled, released in finally), and reports request errors via toast.
status: active
last_updated: 2026-12-27
scope: general
enforced_by: [azion-ui-component-states, azion-ui-prefer-over-custom, ui-verify]
---

# Skill: azion-ui-states

## Purpose

Most "unfinished" UI is not a styling problem: it is a missing state or a mishandled async moment.
A view that fetches renders beautifully with data and breaks with none: a spinner that never
resolves, a blank panel where an empty result should explain itself, a red toast where an inline
field error belongs. And the async moments leak just as badly: a submit that stays clickable fires
twice, a form whose fields stay editable mid-request sends data the user has already changed, a
request that fails silently leaves the user staring at a spinner that never clears.

This pattern fixes both halves of a data-backed view:

1. **The state surface** every view owns (loading, empty, partial, error, success), each mapped to
   the `@aziontech/ui` component that renders it, so the loading/empty/error of every screen
   looks the same.
2. **The async behavior**: what happens **while** an action is in flight (lock the scope off one
   flag) and **when it fails** (report the failure where the user is looking, via toast), so the
   screen behaves the same everywhere too.

## How to use

- While building: apply the state matrix **and** the async-behavior contract to any view you build.
- `/azion-ui-states <file>`: review the file's views and async flows and report, per gap: the
  quoted line, which state or behavior is missing or mis-handled, and the concrete fix naming the
  Azion UI component.

## When to invoke

- Building or reviewing any screen that fetches, filters, submits, paginates, or mutates data.
- The user asks "handle the empty state", "where do errors go", "why did it submit twice", "the form
  didn't lock", "handle the API error", "why does the spinner keep spinning after it's done".

## How to find the components

Never guess an import path. Resolve it the same way for every component below:

- Ask the **Azion UI MCP**: `suggest_component` in plain words ("empty state", "loading placeholder",
  "toast").
- Or read **`node_modules/@aziontech/ui/catalog.json`**: every key under `imports` is a real
  published subpath. If a subpath is not a key there, it does not exist.

Never copy a path from another repo file: files move; the catalog and MCP are the contract.

## Read next

This page picks the state and the surface. Read the reference of the task before you write it:

| The task | Read |
| --- | --- |
| Render the loading, failed, empty and no-match states of a list, or load it in pages | [List states and Load more](references/list-states.md) |
| Submit, save or delete; report a failed request in a toast; or start a deploy, build or import that keeps running after the person leaves | [Async actions](references/async-actions.md) |

## The state matrix — every data-backed view

A view that fetches, filters, submits, or paginates owns **all** of these. Declare each one; a view
missing any is not done.

| State | When | Render with |
| --- | --- | --- |
| **Loading** (first paint / route enter) | data is arriving, nothing actionable yet | `Skeleton` in the shape of the arriving content — reserve the layout so it doesn't reflow |
| **Loading** (inline / a control is busy) | a button/section is working, the rest is usable | `Spinner` inside the control (or the button's own `loading` prop) |
| **Empty** (no data at all) | the collection is genuinely empty (first run) | a list: `ListState` (`empty-title`); a whole page or a region: `EmptyState` + one action |
| **Empty** (no results for a filter) | data exists, the current filter matches nothing | `ListState` with `filtered` and a Clear filters action — distinct copy from first-run empty |
| **Partial** | some rows loaded, more paging in | render what arrived + `ListState` `more-rows` ([Load more](references/list-states.md)); never blank the list |
| **Error** (request failed) | network / 5xx / 4xx not tied to one field | a list: `ListState` `error` with `@retry`; a view: an `Alert` with a retry (a `toast` for a transient action) |
| **Missing** (the page's own subject) | unknown route, record 404, 403, a failed page | a whole-page state, not an `Alert` with Try again (Whole-page states, below) |
| **Success** (transient) | a mutation completed | optional toast; don't leave the user guessing whether it worked |

**An empty state takes the height its content would.** On a list page or a tab whose main content is a
table, the empty and no-match states fill the frame down to the bottom of the page, the state centred
in it, instead of a short card over a blank half page. `DataTable` grows into the height its parent
gives it while a state replaces the rows; the page passes the height down as a chain of flex columns
([List pages](../azion-ui-lists/SKILL.md), an empty table fills the page). Loading keeps the skeleton
rows; a list with rows is as tall as its rows.

The same holds for every state that stands in for a page's main content and is its last region: the
first-use card, an idle page (`state/state-async-submit` before a run), a dashboard whose data is
empty (the tiles stay, the empty card below them reaches the bottom), a file browser's empty folder, a
catalog with no match or that failed to load. Only a state that sits inside a smaller region (one
panel of a dashboard among others, a pane of an editor, a dialog) keeps its own height. A whole-page
state (not found, no access) centres in the page as its block draws it.

Field-level validation is **not** in this matrix: a bad email or a required value stays inline next
to the field (see [Forms](../azion-ui-form/SKILL.md) and the toast boundary below). This pattern is about the
**view's** data states.

## Whole-page states: the page itself cannot be shown

The matrix above is about a view inside a page that rendered. A different case is the page whose
own subject is missing: the address matches nothing, the record behind the route does not exist,
the person may not see it, or the server failed before the page had anything to show. That is never
an `Alert` with Try again over an empty frame, and never the framework's default error screen. It is one
of the whole-page blocks:

| What happened | Status | Render |
| --- | --- | --- |
| The address matches no route | 404 | `state/state-error-page` (the primary: Go to home and Docs) |
| The route is valid and its record does not exist | 404 | `state/state-error-page` `ResourceNotFound`, naming the resource and its ID, with the way back to its list |
| A version link that points nowhere | 404 | `detail/detail-version` `NotFound` |
| The person's role does not include the page | 403 | `state/state-error-page` `Forbidden` |
| The account sent too many requests | 429 | `state/state-error-page` `RateLimited` |
| The page failed on the server | 500 | `state/state-error-page` `ServerError` |
| Scheduled maintenance | 503 | `state/state-error-page` `Maintenance` |
| The session ended while the person was away | 401 | `state/state-error-page` `SessionExpired`, signed out, without the rail |
| The whole page or shell is still arriving | | `state/state-page-skeleton`: `Session` over a list, `SessionDetail`, `SessionForm`, `SessionHome`, `VersionDetail` |
| A first-level list whose source is empty | | `state/state-first-use` ([List pages](../azion-ui-lists/SKILL.md), Empty is not no-match) |

- **Every app ships a catch-all and an error boundary** that render `state/state-error-page`
  inside the shell (every state but `SessionExpired` keeps the rail, so the person can move on).
  With Vue Router that is a last `/:pathMatch(.*)*` route, plus an `ErrorBoundary` around the page
  slot whose `fallback` slot renders the block's `ServerError`; in Nuxt it is `error.vue` (the
  "On Nuxt" table of the `AGENTS.md` block).
- **Render it on the address the person asked for.** No redirect to `/404`, so a reload tries the
  real address again; when the server renders the page, it answers with the matching HTTP status.
- **A missing record takes the page's place.** When the request for the record behind a detail
  route answers 404, the page renders `ResourceNotFound` and nothing of the record's own chrome: no
  tabs, no page actions, no Delete, no form. The raw ID is never the page title.
- **A 403 is not a 404.** Inside the product, say that the page exists and who can grant access;
  use 404 only where naming the page would leak information.
- **A failed session lookup is not "signed out".** When the request that checks the session fails
  with a 5xx or no answer, render `ServerError` with Try again; route to sign-in only on an answer
  that says the session ended.
- **A first paint has the page's shape.** `state/state-page-skeleton` draws the real page's grid
  (list, detail, form, Home); five full-width bars are not a detail page.

One surface per answer, everywhere:

- **A 401 ends the session.** An app that owns its sign-in route sends the person there, and the
  card draws the notice (`auth/auth-sign-in` `SessionExpired`). This block's `SessionExpired` is for
  a surface whose sign-in lives on another host (single sign-on), where the page itself has to say
  the session ended and offer Sign in again. `state/state-page-skeleton` `Session` is only the
  first paint while the session check runs.
- **A 403 keeps the session.** The token is valid; it lacks one permission. The page whose own
  request answers 403 renders `Forbidden` inside the shell; a 403 on one action is an `Alert`
  beside that action. Only the sign-in check itself turns a 403 into the card's `no-access`.

## Loading: pick by the direction of the flow

The loading affordances answer different questions and are **not** interchangeable. Pick by the
**direction** of the flow: data coming _in_ vs. an action going _out_:

- **Reading data _into_ a view: `Skeleton`.** There is nothing for the user to act on yet; the
  screen is arriving. Reserve the layout with skeletons so it doesn't reflow when the data lands, and
  do **not** render disabled-but-empty fields as a "loading" state: a disabled empty input reads as
  broken, not loading.
- **Committing an action _out_ of a view: the trigger's `loading` + every field `:disabled`.** The
  screen is already here and the user has committed a payload; lock the scope off one flag (While
  an action runs, below). Only the busy control shows motion.

Rules of thumb:

- **Never a Skeleton on a form the user is filling.** Filling ≠ loading; a Skeleton over live inputs
  hides the fields the user is trying to use.
- **Never a Button spinner while a view is still loading its data.** There's no committed action to
  reflect: use Skeletons for the content and only show a `:loading` trigger once the user submits.
- **A view can do both in sequence:** Skeletons while the initial data loads, then Button `:loading`
  - `:disabled` fields when the user submits the now-populated form. Two flags, two affordances.

For **ongoing activity** that is neither first paint nor a committed submit, pick by whether you can
count the work:

- **Indeterminate / streaming: `Spinner`, low emphasis, always with a label.** "Preparing
  repository…", "Provisioning… 12s", or the running step in a multi-step list: a `Spinner` beside
  text, never a bare spinner with no label. Remove it the instant the process settles.
- **A measurable whole: `Progress` (`:value` / `:max`).** When you can compute "N of M done"
  (an upload, a deploy with countable phases), show forward motion, not a spinner. Remove it on
  completion.
- **Both together only** when you have per-unit liveness _and_ a countable whole (a per-step `Spinner`
  over an overall `Progress`). Every ongoing affordance clears the moment the flow finishes.

The trigger for each state comes from the **consuming app** (its data layer / async state). The
design system ships the _rendering_ of each state; it never fetches. Keep the state flags where the
app owns them (a `ref`, a store, a query result), and route them to the components above.

## While an action runs, and when it fails

The code, the reasons and the run store are in [Async actions](references/async-actions.md). The rules:

- **One flag locks the scope.** While an action is in flight the trigger shows `:loading` and every field
  the action reads is `:disabled`, both off the same boolean; the handler returns early when the flag is
  on, and `finally` clears it on success and on failure.
- **A failed request raises a toast** with what failed and Try again; a silent `console.error` is a
  defect.
- **One `<Toaster>`, at the app root**, in its default corner. A page, a view or a copied block only
  imports `toast`.
- **A toast is for a request or system failure only.** A field error stays on its field, a rejection that
  names one field is an `Alert` in that field's section, a signed-out screen never toasts, and a failure
  that arrives after the person left is a permanent, closable toast. The placement table is in
  [Errors](../azion-ui-errors/SKILL.md).
- **A deploy, build, import or provisioning run outlives its page** and reports through one toast per run
  (`state/state-async-submit`, on the run store `useAsyncRun`). Nothing blocks the page while it runs.

## Hard rules

- Every fetch/filter/submit/paginate view renders loading **and** empty **and** error, not just the
  happy path; plus partial where it paginates.
- First-run empty and no-filter-results empty are **different copy** and different actions.
- Skeleton for data arriving; the control's own loading for an action leaving. Never a full-page
  spinner for content that has a shape, and never a Skeleton over a form the user is filling.
- Hand-rolled "Nothing here" strings or bespoke spinners are forbidden when `ListState` / `EmptyState`
  / `Skeleton` / `Spinner` exist: resolve them via the MCP/catalog.
- A list's loading, failed, empty and no-match states are one `ListState`, never `v-if` branches
  that place an `EmptyState` or an `Alert` around the list. `EmptyState` alone is for a whole page
  or a region that is not a list (see "ListState or EmptyState" in `rules/azion-ui-component-states.md`).
- Field validation is inline (`Field` + `Field.Error`), never in this matrix and never a toast.
- A page whose subject is missing (unknown route, missing record, 403, 429, 5xx) renders
  `state/state-error-page` inside the shell, never an `Alert` over an empty frame and never the
  framework's default error screen; every app ships the catch-all and the error boundary for it.
- A build or deploy run reports through one toast per run, on success and failure, and its outcome
  toasts carry **Edit** and **Redeploy**, never _View deployments_ (`state/state-async-submit`).

## Review output

For `/azion-ui-states <file>`, list gaps grouped by view / flow. Each:

```
✗ WorkloadsList.vue:31  v-if="items.length" with no empty/error branch
  state: Empty + Error missing — a failed or empty fetch renders a blank panel.
  fix: replace the branches with one ListState (loading, error with @retry, empty-title, and a Create action in its #empty slot).

✗ SomeForm.vue:44  Button :loading="submitting" but fields have no :disabled
  behavior: Lock the scope — a loading trigger over editable fields lets the payload change mid-request.
  fix: bind :disabled="submitting" on the Select / Input / Switch in the same card; guard the handler, release in finally.

✗ api.js:31  catch (e) { console.error(e) }
  behavior: Report request errors — the failure is silent; the user sees a spinner that never clears.
  fix: toast.error("Request failed.", { description: e.message, action: { label: "Try again", onClick } }); release the lock in finally.

✗ DeployPage.vue:212  <Toaster position="bottom-end" /> in a page
  behavior: One toast region — a page's Toaster is inert, or silences every toast after the user leaves the page.
  fix: delete it and keep the toast calls; the app mounts the region once (ToastPlugin or one Toaster in App.vue).
```

End with: `states + async sound` or `N gaps — fix before polish`.

## How to check it works

- Every data-backed view renders loading, empty, and error, plus partial where it paginates.
- A paged list ends in the `ListState` Load more row: a divider across the panel, one full-width `Load N more` button, the same space above and below it.
- Skeleton reserves the arriving layout; controls show their own loading; no blank async panels.
- First-run empty ≠ no-results empty (distinct copy + action).
- An unknown address and a detail route with a deleted record each render `state/state-error-page` inside the shell, with the rail still usable and no tabs or actions of the missing record.
- Every async action locks its scope off **one** flag: trigger `:loading`, every field `:disabled`.
- The handler guards on the flag and releases it in `finally` (success **and** failure).
- `<Toaster>` is mounted once, at the app root, and no page or view renders one; request/API errors raise `toast.error` / `toast.promise` with what failed + how to recover (Try again where it applies).
- Field validation stays inline (`Field` + `Field.Error`): never a toast.
- Every state component came from the MCP/catalog, not a guessed or borrowed path.
