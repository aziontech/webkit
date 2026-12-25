# StateFormValidation API (`state/state-form-validation`)

> The sections of [StateFormValidation](../state-form-validation.md) this page holds in full: Building blocks, Data, Copy.

## Building blocks

### A. Page heading — `PageHeader` (required)

`size="small"`, the create title and one sentence on what the object is for, with `title-id` so the `<form>` is labelled by it. No actions in the header: the form's actions sit at the end of the column.

### B. Loading rows — `Skeleton` (loading only)

While the form's data loads (the options a select offers, the record an edit form opens with), four rows shaped like the fields stand in for them (a label band, a control band 32px tall, or 80px for the Description textarea, and a hint band under it that keeps the height of the hint it stands for, wrapped or not, each on the line height of the text it replaces), so the actions do not move when the fields arrive, inside a `role="status"` region with an accessible name. Create stays disabled until the fields arrive.

### C. Field — `Field` (required)

Each control sits in a `Field` with `Field.Label` (bound by `for`), `Field.Description` and, after a submit finds a problem, `Field.Error`. The description keeps its guidance at all times; the message goes in a `Field.Error` under it (danger text with a leading `az-circle-alert` icon), never in place of the guidance. A required field takes `required` from the first render, so its label shows the Required marker; a submit sets `invalid` and adds the `Field.Error` when the value is empty or filled but wrong (malformed, too long, or already taken on the server), and both go away as the user fixes the value. All fields take `disabled` while the request is in flight.

### D. Text value — `Input` (required)

Key and Value. A required text field carries no placeholder: an example value in it reads as filled once the field is empty and in error. The expected shape and the rule live in the description (`for example API_TOKEN`).

### E. Choice — `Select` (required)

Environment, with `placeholder="Select an environment"`, `Select.Trigger` carrying the id the label points at, and `Select.Item` per value. Empty on submit takes `invalid`.

### F. Long text — `Textarea` (optional)

Description. Optionality is said in the description (`Optional. Up to 200 characters.`), never in the label; over the limit takes `invalid`.

### G. Actions — `Button` (required)

`Cancel` (`variant="outline"`, emits `cancel` so the page routes back to the Variables list, behind its own unsaved-changes guard; it never clears the form in place) then `Create` (`variant="primary"`, `type="submit"`) at the end of the column. Create shows `loading` while submitting and is `disabled` while loading; Cancel is disabled while busy. Below `md` both stack at full width.

### H. Section notice — `Alert` (conflict and rejection only)

A server rejection a field owns lands in two places, never in a toast: a danger `Alert` at the top of the section that owns the field (on this one-section form, above the fields; on a long form, under the section heading, as in SectionRejected), and the field's `invalid` state with its reason. The `Alert` says what happened, that nothing typed was lost and what to do; it closes once the user changes the value or recovers.

### I. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ Enter to submit, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### Section rejection (Section variants only)

The Section variants add `AppHeader`, `IconButton`, `Tooltip`, `Brand`, `Breadcrumb`, `DropdownMenu`, `Avatar`, `Subheader`, `SettingsRow`, `SaveBar`, `Card`, `Item`, `MultiSelect`, `RadioGroup`, `Switch`, `NumberInput` and `FieldError` to the parts above. The Section variants are a Create service page under the creation header (`top-bar/top-bar-creation`): a back `IconButton` with a `Tooltip`, the `Brand`, a `Breadcrumb` (`Services › Create service`) and the account `DropdownMenu`. Each section is a `Subheader` over a flush `Card` whose `Item.List` holds `SettingsRow`s (`Input`, `MultiSelect`, `RadioGroup` with `variant="card"`, `Switch`, `NumberInput`), and a `SaveBar variant="centered"`, the create-page bar centred over the bottom of the page, holds Cancel and Save. The Origin heading carries an id so the save can scroll it into view; the danger `Alert` opens under it with an expand transition (`motion-reduce:transition-none`) and the recovery action (`Reload origins`, `variant="secondary"`, `loading` while it runs) in its `action` slot. The Origin `Select` takes `invalid` when the server says the chosen origin no longer exists, and keeps `invalid` with a new message once the list is reloaded without it, each with a one-line `FieldError`. While the list reloads a `Skeleton` named `Loading origins` stands in for the select and Save is disabled.

### Result notices — through `toast`

A toast shows the result of a save that no field owns: `toast.error` with **Try again** when the request failed and no field is to blame (row 3 of `skills/azion-ui-errors`), `toast.success` naming the new object when the save went through. Both use one `id`, and the previous result is dismissed when a new submit starts, so attempts never stack. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block fetches nothing and fakes no request: Create validates the draft, then emits `submit` with the values, and the page that owns the request passes back what happened. `FormValidationValues`, `FormValidationSaved` and `FormValidationProps` are exported from `state-form-validation.vue`; the Section variants export `FormValidationOrigin`, `FormValidationService` and `FormValidationSectionProps` from `variants/section-rejected.vue`. `sample.ts` holds the filled entries, the origins and the rejection message the variants pass.

| Prop | Type | What it does |
| --- | --- | --- |
| `loading` | `boolean` | The form's data is still arriving: `Skeleton` rows stand in for the fields and Create is disabled. |
| `submitting` | `boolean` | The create request is in flight: Create spins, the fields and Cancel are disabled. |
| `error` | `string` | A failure no field owns, the description of the error toast with Try again; the entries are kept. |
| `takenKey` | `string` | A key the server reported as in use: Key turns `invalid`, the danger `Alert` opens, Key takes focus. |
| `saved` | `FormValidationSaved` | The variable the request created (`key`, `environment`): the success toast names it, the form clears. |
| `defaultValues` | `Partial<FormValidationValues>` | Entries the form opens with, such as a kept draft. |
| `defaultSubmitted` | `boolean` | Opens with the validation messages shown, as after a press on Create. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Create, or Try again in the error toast, with every field valid. |
| `cancel` | `(event)` | Cancel, or `Esc` on the page while it is not busy. |

The Section form takes `origins`, `originError`, `reloading` and `submitting`, and emits `submit` `(event, values)`, `cancel` `(event)` and `reload-origins` `(event)`. A chosen origin missing from a new `origins` list is cleared and flagged with Select an origin to continue.

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import StateFormValidation, { type FormValidationValues } from './state-form-validation.vue'

  const { create, pending, error, conflictKey, created } = useCreateVariable()
  const onSubmit = (_event: Event, values: FormValidationValues) => create(values)
</script>

<template>
  <StateFormValidation
    :submitting="pending"
    :error="error ? 'The request didn\'t reach the server. Your entries are kept.' : ''"
    :taken-key="conflictKey ?? ''"
    :saved="created"
    @submit="onSubmit"
  />
</template>
```

Then delete `sample.ts` and its imports in the variants.

## Copy

- **Translate or reword through `labels`:** every string lives in `form-validation-copy.ts`; pass `labels` with any key (`{ title: 'Criar variável' }`) to replace it.
- **Page heading:** `Create` plus the entity, matching the page it lists: `Create variable`. Lead: one sentence on what it is for: `Add a key-value pair your services read at runtime.`
- **Field labels:** one to three words, no colon, no parentheses: `Key`, `Value`, `Environment`, `Description`.
- **Field descriptions:** a constraint or purpose, one sentence with a period: `Uppercase letters, digits and underscores, for example API_TOKEN.`, `Optional. Up to 200 characters.`
- **Required message:** the one sentence every block uses: `This field is required.`; for a select, the action: `Select an environment.`
- **Invalid message:** what is wrong and the rule: `Use uppercase letters, digits and underscores, starting with a letter.`
- **Conflict message:** the fact, on the field: `A variable named API_TOKEN already exists.` The section `Alert` adds what happened and what to do: `A variable named API_TOKEN already exists in this account, so it wasn't created. Your entries are kept: change the key and press Create again.`
- **Error toast:** what did not happen, then what was kept: title `The variable wasn't created.`, description `The request didn't reach the server. Your entries are kept.`, action `Try again`.
- **Success toast:** past tense, names the object and where it applies: `API_TOKEN was created.` / `It is available in Production.`
- **Section Alert:** the fact, the cause, what was not lost, what to do: `Origin "web-origin-prod" no longer exists. Another user deleted it while you were filling in this form, so the service wasn't created. Nothing else was lost: reload the origin list and select another one.` Field reasons: `This origin no longer exists.`, then `Select an origin to continue.`
- **Actions:** `Cancel`, `Create`, `Try again`; on the long form `Cancel`, `Save`, `Reload origins`.
