# Async actions

Part of [Loading, empty and error states](../SKILL.md), which says which state a view owns and what renders it.

Three jobs, in the order a screen meets them: lock the scope while the request runs, report a request that
failed, and follow a run that keeps going after the person leaves the page.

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

## A deleted row waits for the server

A confirmed delete is a request like any other. The row stays in the list until the server says it is
gone, and the dialog that asked reports the outcome:

- While the request runs, the dialog stays open and its confirm button is `:loading`.
- When it fails, a danger `Alert` in the same dialog says why, the row is still there, and the same
  button tries again.
- When it succeeds, the page takes the record out of its data, the dialog closes and the row leaves.

Every list block takes this as two props, `deleting` and `deleteError`, and emits the delete; the page
owns the records (`view/view-connectors`, `view/view-card`, `account/account-users`).

- ✅ **Do:** `await deleteToken(id)`, then refresh the list, then `toast.success('Token deleted.')`.
- ❌ **Don't:** filter the row out of the list on confirm and bring it back when the request fails.

The one exception is a small removal that offers Undo in a toast instead of asking first (a draft, a
saved query): there the row leaves at once, because Undo is the way back.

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
      submitting.value = false // release the lock on failure too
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

### What a toast is not for

Field validation never fires a toast: a bad email, a missing required value or an out-of-range number
stays **next to the field** with `Field` and `Field.Error` ([Forms](../../azion-ui-form/SKILL.md)), because
checking before the submit is error prevention. Every other placement (a rejection scoped to one field, a
signed-out screen, a failure that arrives after the person left) is in the table of
[Errors](../../azion-ui-errors/SKILL.md). A long request that started or succeeded may raise a
`toast.success`; it is optional.

## A run that outlives its screen (`state/state-async-submit`)

A build, deploy, redeploy, import or provisioning action runs on its own for tens of seconds and asks
nothing of the person meanwhile. It starts, frees them, and reports back wherever they are, on success
and on failure: the page that started it may not be mounted when the answer arrives. The block
**`state/state-async-submit`** is the standard; start from it.

- **The run lives outside the page**, in the package run store: `useAsyncRun()` from
  `@aziontech/ui/use-async-run` (`startRun({ id, kind: 'deploy', label, href }, work)`), with the
  app's router given once to `installAsyncRuns(router)` so **Edit** opens `href`. Leaving the page
  never cancels the run, loses its outcome or dismisses its toast. Never hand-roll the store, its
  toasts or a `toast.dismiss` on unmount. The block's page reads the run with `getRun(id)` and takes
  `:show-toasts="false"`, so a list page and this page can start the same run.
- **On the page that started it:** the run status as a `Tag` in the page heading (`Idle` `neutral`,
  `Deploying` `info`, `Failed` `danger`, `Deployed` `success`); an `EmptyState` while idle; the logs
  while it runs; when it ends, the outcome `Alert`: danger with the reason over the stopped logs, or
  success naming where it is live. The trigger is `loading` and the controls that would change the run
  are disabled while it runs; the rest of the page and the app stay usable.
- **Wherever the user is:** one toast per run, raised with one `id` so each state replaces the last.
  Progress is `toast.loading('Deploying web-app…', { id, description: 'acme/web-app. It keeps running
  if you leave.' })`, not closable, no action: it is the only thing that travels with the person through
  the whole app. The failure is `toast.error` with
  `duration: 0`, because a failure the person was not there for must not expire unseen, and
  `closable: true`, because anything that never expires must be dismissible by hand. The success is
  `toast.success`, closable, at the default 6 seconds.
- **Both outcome toasts carry exactly two actions, Edit and Redeploy** (`Try again` for a run that is
  not a deploy); the run store raises them: `href` or `onEdit` gives Edit, the `work` function (or
  `onRestart`) gives Redeploy. A toast you raise without the store takes them as
  `actions: [{ label: 'Edit', onClick }, { label: 'Redeploy', onClick }]` (the first two render, and
  `actions` wins over `action`), never by rebuilding the toast body in the `Toaster` slot. Both are there
  because, once dismissed, the toast was the only reference to the failure on screen.
  **Edit** opens the item the run is about; **Redeploy** starts the run again from the same source and
  turns the toast back into progress. Never _View deployments_, never _View logs_ as the only way
  out, never a link to a list of runs. The outcome `Alert` on the page carries the same two (plus, on
  success, the link to the live item).
- **Never block** the page with a modal or overlay while the run is in progress.
