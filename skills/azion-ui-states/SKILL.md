---
name: azion-ui-states
description: Every data-backed view in a @aziontech/ui app declares its full state surface — loading, empty, partial, error, success — not just the happy path, AND behaves correctly while an async action is in flight and when it fails. Use when building or reviewing any screen that fetches, filters, submits, or paginates. Maps each state to the shipped component (Skeleton, EmptyState, Alert), locks the scope off one flag while an action runs (trigger :loading + every field :disabled, released in finally), and reports request errors via toast.
status: active
last_updated: 2026-12-19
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

This pattern fixes **both halves** of a trustworthy data-backed view:

1. **The state surface** every view owns (loading, empty, partial, error, success), each mapped to
   the `@aziontech/ui` component that renders it, so the loading/empty/error of every screen
   looks the same.
2. **The async behavior**: what happens **while** an action is in flight (lock the scope off one
   flag) and **when it fails** (report the failure where the user is looking, via toast), so the
   screen behaves the same everywhere too.

## How to use

- [Loading, empty and error states](../azion-ui-states/SKILL.md): apply the state matrix **and** the async-behavior contract to any view you
  build in this conversation.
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

Do **not** rely on a path you saw in another repo file: files move; the catalog and MCP are the
contract.

## The state matrix — every data-backed view

A view that fetches, filters, submits, or paginates owns **all** of these. Declare each one; a view
missing any is not done.

| State                                    | When                                            | Render with                                                                                                   |
| ---------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Loading** (first paint / route enter)  | data is arriving, nothing actionable yet        | `Skeleton` in the shape of the arriving content — reserve the layout so it doesn't reflow                     |
| **Loading** (inline / a control is busy) | a button/section is working, the rest is usable | `Spinner` inside the control (or the button's own `loading` prop)                                             |
| **Empty** (no data at all)               | the collection is genuinely empty (first run)   | a list: `ListState` (`empty-title`); a whole page or a region: `EmptyState` + one action                      |
| **Empty** (no results for a filter)      | data exists, the current filter matches nothing | `ListState` with `filtered` and a Clear filters action — distinct copy from first-run empty                   |
| **Partial**                              | some rows loaded, more paging in                | render what arrived + `ListState` `more-rows` (Load more, below); never blank the list                        |
| **Error** (request failed)               | network / 5xx / 4xx not tied to one field       | a list: `ListState` `error` with `@retry`; a view: an `Alert` with a retry (a `toast` for a transient action) |
| **Missing** (the page's own subject)     | unknown route, record 404, 403, a failed page   | a whole-page state, not an `Alert` with Try again (Whole-page states, below)                                  |
| **Success** (transient)                  | a mutation completed                            | optional toast; don't leave the user guessing whether it worked                                               |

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
to the field (see [Forms](../azion-ui-form/SKILL.md) and the toast-vs-field boundary below). This pattern is about the
**view's** data states, not a single input's.

## Whole-page states: the page itself cannot be shown

The matrix above is about a view inside a page that rendered. A different case is the page whose
own subject is missing: the address matches nothing, the record behind the route does not exist,
the person may not see it, or the server failed before the page had anything to show. That is never
an `Alert` with Try again over an empty frame, and never the framework's default error screen. It is one
of the whole-page blocks:

| What happened                                    | Status | Render                                                                                                             |
| ------------------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------ |
| The address matches no route                     | 404    | `state/state-error-page` (the primary: Go to home and Docs)                                                        |
| The route is valid and its record does not exist | 404    | `state/state-error-page` `ResourceNotFound`, naming the resource and its ID, with the way back to its list         |
| A version link that points nowhere               | 404    | `detail/detail-version` `NotFound`                                                                                 |
| The person's role does not include the page      | 403    | `state/state-error-page` `Forbidden`                                                                               |
| The account sent too many requests               | 429    | `state/state-error-page` `RateLimited`                                                                             |
| The page failed on the server                    | 500    | `state/state-error-page` `ServerError`                                                                             |
| Scheduled maintenance                            | 503    | `state/state-error-page` `Maintenance`                                                                             |
| The session ended while the person was away      | 401    | `state/state-error-page` `SessionExpired`, signed out, without the rail                                            |
| The whole page or shell is still arriving        |        | `state/state-page-skeleton`: `Session` over a list, `SessionDetail`, `SessionForm`, `SessionHome`, `VersionDetail` |
| A first-level list whose source is empty         |        | `state/state-first-use` ([List pages](../azion-ui-lists/SKILL.md), Empty is not no-match)                          |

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

One surface per answer, everywhere (decisions F12-P12-1 and F12-P12-2):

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
  screen is already here and the user has committed a payload; lock the scope off one flag (see the
  next section). Only the busy control shows motion.

Rules of thumb:

- **Never a Skeleton on a form the user is filling.** Filling ≠ loading; a Skeleton over live inputs
  hides the fields the user is trying to use.
- **Never a Button spinner while a view is still loading its data.** There's no committed action to
  reflect: use Skeletons for the content and only show a `:loading` trigger once the user submits.
- **A view can do both in sequence:** Skeletons while the initial data loads, then Button `:loading`
  - `:disabled` fields when the user submits the now-populated form. Two different flags, two
    different affordances.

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

The state-matrix render for a list: the rows, then one `ListState` for loading, failed and empty:

```vue list-page.vue
<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import Skeleton from '@aziontech/ui/skeleton'

  type Row = { id: string; name: string }
  const rows = ref<Row[]>([])
  const loading = ref(true)
  const error = ref('')

  const fetchRows = async (): Promise<Row[]> => {
    const response = await fetch('/api/workloads')
    if (!response.ok) throw new Error('The workloads could not be loaded.')
    return response.json()
  }
  const onCreate = () => {
    /* open the create flow */
  }

  const load = async () => {
    loading.value = true
    error.value = ''
    try {
      rows.value = await fetchRows()
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }
  onMounted(load)
</script>

<template>
  <!-- the rows show only when there is something to show -->
  <ul
    v-if="!loading && !error"
    class="flex flex-col gap-(--spacing-xs)"
  >
    <li
      v-for="r in rows"
      :key="r.id"
    >
      {{ r.name }}
    </li>
  </ul>

  <!-- ListState picks loading, failed or empty, draws it and announces it -->
  <ListState
    :loading="loading"
    :error="error"
    error-title="Could not load the workloads"
    :count="rows.length"
    empty-title="No workloads yet"
    @retry="load"
  >
    <!-- Loading: reserve the shape of the arriving rows -->
    <template #loading>
      <div class="flex flex-col gap-(--spacing-sm)">
        <Skeleton
          v-for="n in 3"
          :key="n"
          variant="rectangle"
          width="100%"
          height="44px"
        />
      </div>
    </template>

    <!-- Empty: one reason + one action; role none because ListState announces it -->
    <template #empty>
      <EmptyState
        role="none"
        title="No workloads yet"
        description="Create your first workload to see it here."
      >
        <template #actions>
          <Button
            label="Create workload"
            variant="primary"
            @click="onCreate"
          />
        </template>
      </EmptyState>
    </template>
  </ListState>
</template>
```

### Load more — a divider, then one full-width button

A list that loads in pages ends in the Load more row of `ListState`: a divider across the panel
under the last row, then one full-width ghost button that names the next page, `Load 10 more`. Pass
`more-rows` while rows remain, `more-count` with the size of the next page (the smaller of the
batch and what is left), and `loading-more` while the page is on its way; answer `load-more` by
fetching it. The button keeps focus and stays in its loading state while `loading-more` is on, then
the row leaves when the last page arrives. The pickers (`Select.Content`, `MultiSelect.Content`,
`Command`) take the same `more-rows`, `loading-more` and `load-more` and draw the same row; `Combobox`
takes them on `ComboboxLoadMore` in its `load-more` slot.

```vue
<script setup lang="ts">
  import ListState from '@aziontech/ui/list-state'
  import { computed, ref } from 'vue'

  const PAGE_SIZE = 10
  const props = defineProps<{
    fetchPage: (offset: number) => Promise<{ items: { id: string; name: string }[]; total: number }>
  }>()

  const rows = ref<{ id: string; name: string }[]>([])
  const total = ref(0)
  const loadingMore = ref(false)
  const nextCount = computed(() => Math.min(PAGE_SIZE, total.value - rows.value.length))

  async function loadMore() {
    loadingMore.value = true
    try {
      const page = await props.fetchPage(rows.value.length)
      rows.value = [...rows.value, ...page.items]
      total.value = page.total
    } finally {
      loadingMore.value = false
    }
  }
</script>

<template>
  <ul>
    <li
      v-for="row in rows"
      :key="row.id"
    >
      {{ row.name }}
    </li>
  </ul>
  <ListState
    :count="rows.length"
    :more-rows="nextCount > 0"
    :more-count="nextCount"
    :loading-more="loadingMore"
    @load-more="loadMore"
  />
</template>
```

- **Do:** lay the row edge to edge at the bottom of its panel or card, so the divider spans it and
  the button sits the same distance from the divider and from the bottom edge, and name the next
  page in the label (`Load 10 more`); the last page names what is left (`Load 3 more`).
- **Don't:** hand-roll a Load more button in a footer slot, a text link, or a second divider over
  the row (`ListState` draws the divider and the button), or replace the rows with a spinner while
  the next page loads; the rows stay and the button shows the loading state.

The trigger for each state comes from the **consuming app** (its data layer / async state). The
design system ships the _rendering_ of each state; it never fetches. Keep the state flags where the
app owns them (a `ref`, a store, a query result), and route them to the components above.

## Lock the scope while an action is in flight

While an async action runs, **one boolean drives the whole scope**: the trigger shows `:loading`, and
**every field the action reads is `:disabled` off that same flag**. Not the button alone: a loading
button next to editable fields still lets the user change the payload after they committed it.

Why both, off one flag:

- **No double-submit.** `:loading` disables the trigger and shows a spinner; the handler also guards
  on the flag (`if (submitting.value) return`).
- **No mid-flight edits.** Disabling the inputs freezes the payload the user just committed.
- **One source of truth.** A single `ref` flips on entry and off on settle (success _or_ failure), so
  the button and the fields can never disagree.

```vue deploy-page.vue
<script setup>
  import { ref } from 'vue'
  import Button from '@aziontech/ui/button'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'

  const submitting = ref(false)
  const scope = ref('')
  const repoName = ref('')

  const runDeploy = async () => {
    // Guard: the flag is also the re-entrancy lock.
    if (submitting.value) return
    submitting.value = true
    try {
      await deploy({ scope: scope.value, repoName: repoName.value })
    } finally {
      // Release on BOTH paths — success and failure — so the scope never stays stuck.
      submitting.value = false
    }
  }
</script>

<template>
  <Select
    v-model="scope"
    :disabled="submitting"
  >
    <Select.Trigger />
    <Select.Content><!-- options --></Select.Content>
  </Select>
  <Input
    v-model="repoName"
    :disabled="submitting"
  />
  <Button
    label="Deploy"
    variant="primary"
    :loading="submitting"
    @click="runDeploy"
  />
</template>
```

Rules:

- **Bind `:loading` and every field's `:disabled` to the same flag.** Never a loading button over
  live fields.
- **Guard the handler on the flag** (`if (submitting.value) return`): `:loading` disabling the
  button is the visual lock, the guard is the logical one.
- **Release in `finally`.** The flag must clear on failure too, or a failed request bricks the form.
- **`:disabled` is not `:loading`.** Only the trigger takes `:loading` (spinner); the fields take
  `:disabled`. Don't put a spinner on every input.

## Report request/API errors via toast

A request-level failure (network down, 4xx/5xx not tied to one field, "Deploy failed") is a
**transient, screen-level event**: it surfaces through `@aziontech/ui/toast`, not by mutating the
form and not by a silent `console.error`. Mount the region once; raise from anywhere.

```js main.js
// main.js — mount the region once for the whole app.
import { ToastPlugin } from '@aziontech/ui/toast'
createApp(App).use(router).use(ToastPlugin).mount('#app')
// ToastPlugin registers <Toaster> globally. (Alternatively: place a single
// <Toaster /> at the app root and import { toast } directly.)
```

```vue settings-page.vue
<script setup>
  import { ref } from 'vue'
  import { toast } from '@aziontech/ui/toast'

  const submitting = ref(false)

  const saveSettings = async () => {
    if (submitting.value) return
    submitting.value = true
    try {
      await save()
      toast.success('Settings saved.')
    } catch (error) {
      // Say what failed and how to recover — never just "Error".
      toast.error("Settings weren't saved.", {
        description: error?.message ?? 'Check your connection and try again.',
        action: { label: 'Try again', onClick: () => saveSettings() }
      })
    } finally {
      submitting.value = false // release the lock from the section above on failure too
    }
  }
</script>
```

Prefer `toast.promise` when the whole lifecycle maps to one request: it raises a loading toast and
settles it to success/error in place:

```js reports-page.vue
toast.promise(exportReport(), {
  loading: 'Exporting the report…',
  success: 'Report exported.',
  error: (e) => `The report wasn't exported. ${e?.message ?? 'Try again.'}`
})
```

Rules:

- **Mount `<Toaster>` exactly once, at the app root** (via `ToastPlugin` or a single `<Toaster />`
  in `App.vue`, beside the layout). **A page, a view or a copied block never renders a `<Toaster>`;
  it only imports `toast`.** Only the first `Toaster` to mount is active, and it gives the role up
  when it unmounts: a page's copy is either inert, or, when it mounted first, it silences every
  toast in the app once the user leaves that page. A full page routed outside the console layout
  (a create page, an onboarding step) is still a route of the same app, not a root.
- **Toasts sit at the bottom-end corner, the `Toaster` default** (bottom right in a left-to-right
  page). It is the corner a reader reaches last, so a toast never covers the title, the navigation
  or the primary action, and every app puts toasts in the same place. Don't pass `position` to the
  `Toaster` or `ToastPlugin`.
- **Use the typed shortcut for the severity:** `toast.error` for failures, `toast.success` for the
  happy path, `toast.promise` to track a request end-to-end.
- **The message is actionable.** State what failed and the recovery; attach an
  `action: { label, onClick }` (e.g. "Try again") when the user can retry. Never a bare "Error".
- **Release the lock on error** (the `finally` above) so the toast's Try again actually re-runs.

### The toast-vs-inline-field boundary (do not cross it)

`toast` is for **request / system** errors. **Field validation is not.** A bad email, a missing
required value, an out-of-range number stays **next to the field** with `Field` and `Field.Error`
([Forms](../azion-ui-form/SKILL.md), and `/azion-ui-ux-heuristics` for error placement): validating before submit is error
prevention, and it never fires a global toast.

| Failure                                                  | Where it goes                                     |
| -------------------------------------------------------- | ------------------------------------------------- |
| Field is invalid / required / malformed                  | inline `Field` + `Field.Error`, next to the field |
| Request failed (network, 5xx, 4xx not tied to one field) | `toast.error` / `toast.promise`                   |
| Long request succeeded / started                         | `toast.success` (optional)                        |

Two more rows exist, and both are places a toast is **wrong**: a server rejection **scoped to one
field** (an `Alert` in that field's own section + the field's `invalid` state) and anything on a
**signed-out** screen (one `Alert` in the card; **auth never toasts**). The inverse case, a
failure that arrives **after** the user left the screen, is the one that _must_ be a toast, and a
permanent, closable one. The full table lives in **[Errors](../azion-ui-errors/SKILL.md)**.

## Async actions — the run that outlives its screen (`state/state-async-submit`)

The design sample's `/forms/async-deployment` screen is the standard for every build, deploy,
redeploy, import or provisioning screen: an action that runs on its own for tens of seconds starts,
frees the user, and reports back wherever they are, on success and on failure.

- **The run lives outside the page**, in the package run store: `useAsyncRun()` from
  `@aziontech/ui/use-async-run` (`startRun({ id, kind: 'deploy', label, href }, work)`), with the
  app's router given once to `installAsyncRuns(router)` so **Edit** opens `href`. Leaving the page
  never cancels the run, loses its outcome or dismisses its toast. Never hand-roll the store, its
  toasts or a `toast.dismiss` on unmount.
- **On the page that started it:** the run status as a `Tag` in the page heading (`Idle` `neutral`,
  `Deploying` `info`, `Failed` `danger`, `Deployed` `success`); an `EmptyState` while idle; the logs
  while it runs; when it ends, the outcome `Alert`: danger with the reason over the stopped logs, or
  success naming where it is live. The trigger is `loading` and the controls that would change the run
  are disabled while it runs; the rest of the page and the app stay usable.
- **Wherever the user is:** one toast per run, raised with one `id` so each state replaces the last.
  Progress is `toast.loading('Deploying web-app…', { id, description: 'acme/web-app. It keeps running
  if you leave.' })`, not closable, no action. The failure is `toast.error` with `duration: 0` and
  `closable: true`; the success is `toast.success`, closable, default duration.
- **Both outcome toasts carry exactly two actions, Edit and Redeploy** (`Try again` for a run that is
  not a deploy); the run store raises them: `href` or `onEdit` gives Edit, the `work` function (or
  `onRestart`) gives Redeploy.
  **Edit** opens the item the run is about; **Redeploy** starts the run again from the same source and
  turns the toast back into progress. Never _View deployments_, never a link to a list of runs. The
  outcome `Alert` on the page carries the same two (plus, on success, the link to the live item).
- **Never block** the page with a modal or overlay while the run is in progress.

## Hard rules

- Every fetch/filter/submit/paginate view renders loading **and** empty **and** error, not just the
  happy path; plus partial where it paginates.
- First-run empty and no-filter-results empty are **different copy** and different actions.
- Skeleton for data arriving; the control's own loading for an action leaving. Never a full-page
  spinner for content that has a shape, and never a Skeleton over a form the user is filling.
- Every async action locks its scope off **one** flag: trigger `:loading`, every field `:disabled`;
  the handler guards on the flag and releases it in `finally` (success **and** failure).
- Request/API errors raise `toast.error` / `toast.promise` with what failed + how to recover;
  `<Toaster>` is mounted once, at the app root, never in a page. Never a silent `console.error`.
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
