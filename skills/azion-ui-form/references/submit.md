# Validation, submit and saving

When a field turns red, how the form submits and locks, where the save bar sits, what a server
rejection looks like and how unsaved edits are kept. It is a reference file of [Forms](../SKILL.md).
The field and its label are [Fields and labels](fields.md).

## Validation: on submit, once

Validation runs **on submit, once**, not on every keystroke, not on blur. The **feedback is the
field's own state plus an on-field `FieldError`**: there is **no separate error-summary block and no
`Alert` callout** for field validation; the field says what it needs, where it is.

**`required` is static; `invalid` is the error.** Two settings, two jobs:

- **`required`**: set from the first render (on the `Field`, on the `SettingsRow` and its control, or on
  the control when there is no `Field`). It shows the `*` after the label or the row title, so the user
  knows the field is mandatory before touching it, sets `aria-required` and draws no colour.
- **`invalid`**: set by a failed submit for **any** blocking problem: an empty required value or a
  malformed one. The field turns red and a `Field.Error` says what to enter (`Enter a name.`,
  `This field is required.`), so store a real message, not a flag.

**A failed submit moves focus to the first field in error**, so keyboard and screen-reader users land
on it. Call `focusFirstInvalid(formEl.value)` from `@aziontech/ui/utils/focus-invalid` after the errors
are set: it waits for the render, skips hidden and disabled fields, focuses the first
`aria-invalid` one, scrolls it into view and resolves `false` when it found none. Keep a ref on the
`<form>`, not one per field.

```vue account-settings.vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { reactive, ref } from 'vue'

  type Account = { name: string; country: string }
  const props = defineProps<{ save: (account: Account) => Promise<void> }>()

  const formEl = ref<HTMLFormElement | null>(null)
  const form = reactive<Account>({ name: '', country: '' })
  const errors = reactive({ name: '', country: '' })
  const submitting = ref(false)

  const validate = () => {
    errors.name = form.name.trim() ? '' : 'Enter a name.'
    errors.country = form.country ? '' : 'Select a country.'
    return !errors.name && !errors.country
  }

  const submit = async () => {
    if (submitting.value) return
    if (!validate()) {
      await focusFirstInvalid(formEl.value)
      return
    }
    submitting.value = true
    try {
      await props.save({ ...form })
      toast.success('Account settings saved.')
    } catch (error) {
      toast.error('Could not save the account settings.', {
        description: error instanceof Error ? error.message : undefined,
        action: { label: 'Try again', onClick: submit }
      })
    } finally {
      submitting.value = false
    }
  }
</script>

<template>
  <form
    ref="formEl"
    novalidate
    @submit.prevent="submit"
  >
    <!-- fields: `required`, `:invalid="!!errors.name"`, and `errors.name = ''` on edit -->
  </form>
</template>
```

Rules:

- **`<form novalidate @submit.prevent>`**: own the validation; the native bubble UI is inconsistent
  and unstyleable.
- **No live validation while the user types the first time.** The `invalid` state appears only after a
  failed submit and clears as the user edits (`@update:model-value="errors.x = ''"`).
- **Never pre-disable the submit button** to stop an incomplete form: let it submit and show the
  feedback.
- **Colour is never the only signal**: the error icon and message text are the non-colour cue.
- **The message lives on the field, as a `Field.Error`**: inside the `Field` in a stacked form, and in a
  `Field` around the control inside a `SettingsRow` ([Settings rows](settings-rows.md)). Its text is its
  default slot, in `--text-danger` after an `az az-circle-alert` icon, and it is
  `aria-describedby`-linked to the control.
- **No custom error-summary block** (`role="alert"` list of links) and **no `Alert` callout** for
  field validation: the field's own state and its `Field.Error` are the feedback.
- **Never `toast` a field error.** Missing or invalid input stays on the field. Toast is for
  request and API failures only (see [Loading, empty and error states](../../azion-ui-states/SKILL.md)).

## Submission: native submit, one locked scope

- **Enter must submit.** Give the primary `Button` `type="submit"` and handle the save in the form's
  `@submit.prevent`: never also in the Button's `@click`, or it runs twice. Every other `Button`
  keeps the default `type="button"`. `disabled` and `loading` block the submit, Enter included. The
  submit `Button` must sit inside the `<form>`: when the footer lives outside it, move the `<form>` up
  to wrap the footer too. No hidden `sr-only` submit button.
- **Lock off one flag.** `<fieldset :disabled="submitting">`, `:disabled="submitting"` on **every**
  `Field` (it disables the control inside) or bare control, and Save `:loading="submitting"`; guard the
  handler and release in `finally`. This is
  [Loading, empty and error states](../../azion-ui-states/SKILL.md) **Pattern 1**.
- **Bind `:disabled` on the controls, not only the `<fieldset>`.** A native `<fieldset :disabled>` blocks
  _interaction_ for the whole subtree, but Azion UI controls (`Select`, `Switch`, `Input`, …)
  render their **disabled visual** from their own `disabled` prop: a fieldset alone leaves them looking
  active mid-submit. Keep the fieldset as the native safety net. Multi-save forms (cards with
  independent saves) bind each card's controls to _that card's_ flag.
- **Report the request result where the user is looking**: `toast.success` on the happy path,
  `toast.error` with a Try again action on failure. Field errors stay inline.

## The save bar

On a long form, the actions live in a **sticky bar**, `SaveBar` (`@aziontech/ui/save-bar`), so Save and
Cancel are always reachable:

| The form | `SaveBar` |
| --- | --- |
| A create page | `variant="centered"`: Cancel and the submit in a raised card centred at the bottom of the form, always shown, at every width; never a hand-built sticky pill |
| An in-page form saved as one unit | `variant="plain"`: always shown, on the form column |
| A full-page wizard step | `variant="fade"`: no border, Back in `#leading`, the step's submit in `#actions` |
| A settings page | the default `floating`, mounted only while the form is dirty or saving, with the status sentence in its default slot |

```vue edit-page.vue
<SaveBar variant="plain">
  <template #actions>
    <Button type="button" label="Cancel" variant="outline" size="medium" :disabled="submitting" @click="cancel" />
    <Button type="submit" label="Save" variant="primary" size="medium" :loading="submitting" />
  </template>
</SaveBar>
```

**The floating bar sits beside the page column, never inside it.** The column
(`layout-column-form`, `layout-boundary`) holds the heading and the form; the `Transition` with the
`SaveBar` is its sibling one level up, at the scroll region. There its border and fill run edge to
edge and its content lines up with every other settings bar (a resource's Settings tab, a
workload's Settings, a function's Settings). Inside the column the bar takes the column's width and
side inset and reads as a second, narrower bar. Every settings and resource tab says the same thing:
`You have unsaved changes.`, and `Saving changes…` while the save runs. The `dirty` mark goes on the
tab the form lives in, read from the same `isDirty` that shows the bar.

```vue build-tab.vue
<div>
  <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
    <Subheader title="Build" size="small" />
    <form>…</form>
  </div>
  <Transition …>
    <SaveBar v-if="dirty || saving" shortcut="meta+s" @save="save">
      <span v-if="saving">Saving changes…</span>
      <template v-else>You have unsaved changes.</template>
      <template #actions>…</template>
    </SaveBar>
  </Transition>
</div>
```

## The server rejects one section (`state/state-form-validation`, SectionRejected)

The value is not malformed: the API rejected it (a linked resource another user deleted, a name
already taken, a value only that section owns). It is the one place an `Alert` is right in a form, and
the field turns `invalid` too. The form does four things, and never toasts:

1. **One danger `Alert` above that section**, under its `Subheader`, saying what happened, why,
   that nothing else was lost, and what to do, as separate sentences: `Origin "web-origin-prod" no
   longer exists. Another user deleted it while you were filling in this form, so the service wasn't
   created. Nothing else was lost: reload the origin list and select another one.`
2. **The recovery action on that `Alert`** (`#actions` slot, `variant="secondary"`): `Reload origins`,
   with `loading` while it runs; meanwhile the field gives way to a `Skeleton` and Save is disabled.
3. **The field turns `invalid`** with its own one-line reason under it (`This origin no longer
   exists.`), wired by `aria-describedby`. After the reload clears the stale value its message becomes
   `Select an origin to continue.` and the `Alert` closes.
4. **The page takes the user there**: after the lock is released, scroll the section to the top of the
   scroll container (instant under `prefers-reduced-motion`) and focus the field with
   `preventScroll`. Every other entry is kept.

Where each error renders, row by row (field, section `Alert`, toast, auth card, background-job toast),
is [Errors](../../azion-ui-errors/SKILL.md).

## Unsaved changes: `useLeaveGuard` (`edit/edit-resource`)

Every edit form keeps a saved baseline and asks before its edits are lost. Do not hand-roll
`JSON.stringify` baselines, `beforeunload` listeners or per-page `onBeforeRouteLeave` hooks: install
the app-wide guard once (`installLeaveGuard(router)` in `main.ts`) and register each form with it.

```js edit-page.vue
import ConfirmDialog from '@aziontech/ui/confirm-dialog'
import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'

const guard = useLeaveGuard(() => form, {
  onDiscard: (baseline) => Object.assign(form, baseline),
  onSave: save
})
```

- `useLeaveGuard` is `useUnsavedChanges` (`@aziontech/ui/use-unsaved-changes`) registered with the
  route guard while the form is mounted: any link, Back or the browser's Back asks while it is dirty.
  Use `useUnsavedChanges` alone only for a form no route change can leave (a dialog).
- A tab that is a child route changes the path, so leaving it with a dirty draft asks with the
  default `scope: 'page'` ([Commit navigation](../../azion-ui-navigation/references/commit-navigation.md)). A query or hash change on
  the same path never asks; a draft inside an in-page tab still kept in the `?tab=` query passes
  `scope: 'tab'`, so a change of only the `tab` query asks too.
- After a commit that navigates (Create, Delete), wrap the navigation in
  `leaveWithoutAsking(() => router.replace(path))` so it never asks.
- `isDirty` shows the `SaveBar` and the `dirty` mark on the section's `Tabs.Trigger`; `commit()` after a
  successful save, `discard()` for the bar's Discard (a ref source is restored in place, a getter
  source goes through `onDiscard`).
- `confirmLeave()` resolves `true` at once while clean; while dirty it opens the dialog and resolves
  with the user's choice. The route guard calls it for you; call it yourself when a drawer closes.
- Render one `ConfirmDialog v-bind="guard.dialogProps"` with the `#actions` slot holding Keep editing
  (`guard.keepEditing`), Discard changes (`guard.discardAndLeave`) and, when `onSave` is set, Save
  changes (`guard.saveAndLeave`, `:loading="guard.dialogProps.loading"`); labels come from
  `guard.labels` (built in for en, pt-BR and es).
- The browser's own reload / close prompt runs while dirty; turn the guards off with
  `enabled: false` while a successful save navigates away.
- When the record was saved elsewhere after the form opened, follow `edit-resource#StaleRecord`: a
  warning `Alert` above the form with Reload, and an overwrite `ConfirmDialog` before Save.
