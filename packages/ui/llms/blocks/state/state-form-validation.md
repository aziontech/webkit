# StateFormValidation (`state/state-form-validation`)

> A standalone form that walks through every state a submit can land in, one story per state, on a single Create variable page with no card around it: a heading, then `Field`s wrapping `Input`, `Select` and `Textarea` straight on the canvas in the form column, with Cancel and Create at the end of the column. Validation runs only on submit. A required field carries the Required marker from the start; on submit an empty or filled but wrong one takes `invalid`, and a `Field.Error` (danger text with a leading alert icon) adds the message under the description, which keeps its guidance; there is no summary. Submit moves focus to the first field in error. A rejected request that no field owns raises an error toast with Try again and keeps the entries. A rejection a field owns, a key already in use, lands on that field and in a danger `Alert` above the fields, and never toasts. A successful save raises a success toast and clears the form. Its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. While the form loads, `Skeleton` rows stand in for the fields and Create is disabled. The block fetches nothing: Create emits `submit` with the values, and the page passes back `submitting`, `error`, `takenKey` or `saved`. Below md the actions stack at full width. Its page-level parts are `PageHeader`; the Section variants add `Subheader`, `SettingsRow`, `SaveBar`, `AppHeader`, `Breadcrumb`, `Card`, `Item`, `MultiSelect`, `RadioGroup`, `Switch`, `NumberInput` and `Alert`. The Section variants move the same rules to a long sectioned Create service page (the creation header, section headings over flush `Card` groups of `Item` rows, a centered `SaveBar`): another user deleted the linked origin, Save comes back with an error the Origin section owns, the page scrolls there, one danger `Alert` under the heading says what happened with the recovery action on it (Reload origins), and the Origin select turns invalid with its own reason and takes the focus; reloading swaps the select for a `Skeleton` and disables Save, and once reloaded the Alert closes and the select asks for another origin. Never a toast, never a summary. A page body for a create page: render it under the focused creation header (top-bar/top-bar-creation), not in ConsoleLayout.

- Surface: app
- Source: `blocks/state/state-form-validation/state-form-validation.vue` in `@aziontech/ui`
- MCP: `get_block("state/state-form-validation")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [DropdownMenu](../../components/dropdown-menu.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-entry-focus`, `use-escape-to-cancel`, `use-shortcuts`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-states`

## Asked as

form validation; validation errors; submit states; required fields; server error on submit; conflict error; saved state; validação de formulário; erros de validação; campos obrigatórios; submit outcomes; every submit outcome; server validation; server-side error; rejected save; field scoped error; section error; stale reference; linked resource deleted; api error on save; reload options; form error; erro de formulário; validação no servidor; erro da api; salvamento rejeitado; error de formulario; validación en el servidor

Every state a submit can land in, on one create form. The user's job is to create a resource and, when something stops the save, to know exactly which control to touch and that nothing they typed was lost. The primary is a short Create variable page (heading, four fields straight on the canvas, Cancel and Create); the variants walk it through validation, the in-flight lock, an unscoped failure, a conflict, success and loading. The Section variants carry the same rules to a long sectioned create page, where the server rejects the save because of one section: another user deleted the origin the form links to, so the page takes the user to that section, says what happened and that nothing else was lost, offers the one action that recovers (Reload origins) and marks the field with its own reason. The Section variants are a focused create page with their own creation header and no rail.

This block is a page body for a create page: render it under the focused creation header (`top-bar/top-bar-creation`), not in `ConsoleLayout`.

## When to use

- Use state-form-validation as the reference for every submit outcome of a create or edit form: required, invalid, in flight, conflict, section rejected, unscoped failure, saved.
- As the reference for the submit states of any create or edit form: what happens on Create with gaps, while the request is in flight, and on each kind of answer.
- A short create form with a handful of fields and no sections (a variable, a key, a token).
- A long, sectioned create or edit form whose save can be rejected because of one section (a linked resource deleted or changed by someone else): SectionRejected, SectionReloading, SectionReloaded.

## When not to use

- A sectioned create page with many settings and a sticky save bar: build it from `create/create-page` and apply these states to it.
- A create that runs for tens of seconds and can be left (build, deploy, import): use `state/state-async-submit`.
- Settings of an existing object saved section by section: use `settings/settings-form`.
- Signed-out screens: use `auth/auth-sign-in`, where nothing toasts.
- A create launched from a list without leaving it: use `create/create-drawer`.

## Where the error renders

| Error | Where it renders | Variant |
| --- | --- | --- |
| A value the user left empty or typed wrong (client-side) | On the field: `invalid`, its message in a `Field.Error` under the description, focus on the first field in error | ValidationErrors |
| A value the server refused that one field owns (a key already in use) | On the field (`invalid` with its reason) and in a danger `Alert` above the fields of its section; never a toast | Conflict |
| A rejection one section of a long form owns (a linked resource deleted) | A danger `Alert` under that section's heading with the recovery action, the field `invalid` with its own reason, the section scrolled into view and the field focused; never a toast | SectionRejected |
| A failure no field or section owns (network, timeout, 500) | `toast.error` with Try again, every entry kept | ServerError |
| A save that went through | `toast.success` naming the new object, the form cleared | Saved |

## Building blocks

- A. Page heading — `PageHeader` (required)
- B. Loading rows — `Skeleton` (loading only)
- C. Field — `Field` (required)
- D. Text value — `Input` (required)
- E. Choice — `Select` (required)
- F. Long text — `Textarea` (optional)
- G. Actions — `Button` (required)
- H. Section notice — `Alert` (conflict and rejection only)
- I. Shortcut keycap — `Kbd` (optional)
- Section rejection (Section variants only)
- Result notices — through `toast`

What each part takes: [state-form-validation/api.md](state-form-validation/api.md#building-blocks).

## Data

The block fetches nothing and fakes no request: Create validates the draft, then emits `submit` with the values, and the page that owns the request passes back what happened. `FormValidationValues`, `FormValidationSaved` and `FormValidationProps` are exported from `state-form-validation.vue`; the Section variants export `FormValidationOrigin`, `FormValidationService` and `FormValidationSectionProps` from `variants/section-rejected.vue`. `sample.ts` holds the filled entries, the origins and the rejection message the variants pass.

Prop: `loading`, `submitting`, `error`, `takenKey`, `saved`, `defaultValues`, `defaultSubmitted`.

Event: `submit`, `cancel`.

The Section form takes `origins`, `originError`, `reloading` and `submitting`, and emits `submit` `(event, values)`, `cancel` `(event)` and `reload-origins` `(event)`. A chosen origin missing from a new `origins` list is cleared and flagged with Select an origin to continue.

Every prop, event and type, with the go-live code: [state-form-validation/api.md](state-form-validation/api.md#data).

## Do

- Validate on submit, not on every keystroke; after the first submit, a field's message updates as the user fixes it.
- Move focus to the first field in error after a submit, after the lock is released.
- Lock the whole scope while the request is in flight: Create shows `loading`, every field and Cancel are disabled, `aria-busy` is on the form. Release it on success and failure alike.
- Keep every entry after a failed or rejected save, and say so in the copy.
- Clear the form after a success, so the next entry starts clean, and name the new object in the toast.
- On the one-section form, a key already in use raises the danger `Alert` above the fields as well as the `invalid` Key, and focus moves to Key.
- On a long form, put a section-scoped rejection in one danger `Alert` under that section's heading with the recovery on it, scroll the section into view (instant under `prefers-reduced-motion`) and focus the field with `preventScroll` after the lock is released. After the recovery, close the `Alert`, clear the stale value and keep the field `invalid` with a message that says what to pick.

## Don't

- Don't show a validation summary at the top; each field carries its own message.
- Don't write the message into `Field.Description`; the guidance stays and the message is its own `Field.Error`.
- Don't toast a rejection a field owns (a key already in use, a deleted origin). The toast dismisses itself and points nowhere.
- Don't colour a required field before a failed submit; `required` is static and only `invalid` turns the field red.
- Don't disable Create to signal missing values; let submit run and show the messages.
- Don't clear the form or send the user back to the start after a rejection, and don't open more than one `Alert` for one rejection.
- Don't auto-dismiss an `Alert` that names a required action; it stays until the user recovers (see SectionReloaded).

## Copy

In full on the API page: [state-form-validation/api.md](state-form-validation/api.md#copy).

## Accessibility

- The `<form>` is labelled by the heading (`aria-labelledby`), uses `novalidate`, and sets `aria-busy` while loading or submitting.
- Every control has a `Field.Label` bound by `for`; the description and the `Field.Error` are wired to the control by `Field` (`aria-describedby`), and `invalid` sets `aria-invalid`.
- The loading region is `role="status"` with an accessible name (`Loading the form`).
- On opening, focus lands in Key once the form has loaded, except on a touch screen, where it would open the on-screen keyboard (the first field in error when it opens submitted), and `Esc` cancels the task, as on every full-page create task (`rules/azion-ui-keyboard.md`); `Esc` does nothing while the form loads or submits.
- Focus moves to the first field in error, only after the lock is released, since a disabled control cannot take focus.
- Toasts are announced by the app's `Toaster` region; the error toast keeps its Try again reachable by keyboard.
- A section `Alert` sits in reading order before the fields it governs; its action is a real button reachable by keyboard.
- In SectionRejected focus moves to the refused field with `preventScroll`, so the scroll to the section heading is the only movement; the reloading `Skeleton` has an accessible name.
- In Section rejected, `⌘ S` (`Ctrl S` off Apple) submits the form, the same as Save, and stops the browser's own save; it does nothing while the form submits or a section reloads. Save carries `aria-keyshortcuts` and a `Kbd` keycap.
- ⌘ Enter (`Ctrl Enter` off Apple) submits the form from any field, the Description textarea included, the same as Create; it does nothing while loading or saving. Create carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: no prop set; the empty Create variable form, idle.
- ValidationErrors: `defaultValues` with a malformed key and `defaultSubmitted`, as after Create pressed with gaps; empty Value and Environment and the malformed Key take `invalid`, each with its own `Field.Error` under the kept description, and focus moves to Key.
- Submitting: `submitting`, the request is in flight; Create shows `loading`, the fields and Cancel are disabled.
- ServerError: `error`, the request failed and no field owns it; an error toast with Try again, the lock released, every entry kept.
- Conflict: `takenKey`, the key is already in use; the danger `Alert` opens above the fields, Key takes `invalid` with its reason and focus, and nothing toasts.
- Saved: `saved`, the save went through; a success toast names the variable and where it is available, and the form is cleared.
- Loading: `loading`, the form data is still arriving; `Skeleton` rows hold the layout and Create is disabled.
- SectionRejected: `originError` on the long Create service form, another user deleted the origin and Save was pressed; the page scrolls to Origin, the danger `Alert` opens under its heading with Reload origins, and focus lands on the Origin select, which reads This origin no longer exists.
- SectionReloading: `reloading`, Reload origins in flight; its button loads, the select gives way to a `Skeleton`, Save is disabled.
- SectionReloaded: `origins` without the deleted origin and an empty `originError`; the `Alert` closes, the select is cleared and stays invalid with Select an origin to continue.

## Related

- `state/state-async-submit`: the long-running counterpart: use it when the action runs long enough that the user leaves (build, deploy, import) and the result must reach them later.
- `skills/azion-ui-errors`: where every error renders, row by row.
- `create/create-page`: the sectioned create page these states apply to.
- `auth/auth-sign-in`: the signed-out version, where every outcome lands in one card `Alert` and nothing toasts.
- `settings/settings-form`: the same field states on an existing object.
- `Field`: the label, description, error and state every field here uses.

## Variants

- `Default` — primary (the files below)
- `ValidationErrors` — Create pressed with gaps. The empty Value and Environment and the malformed key take the invalid state, each shows its own Field.Error under the kept description, and focus moves to Key.
- `Submitting` — The request is in flight. Create shows its loading state, and the fields and Cancel are disabled so the entries cannot change mid-save.
- `ServerError` — The request failed and no field owns the failure. An error Toast says what failed and carries Try again, the lock is released, and every entry stays as typed.
- `Conflict` — The server rejected a value one field owns: the key is already in use. A danger Alert above the fields says so and that the entries are kept, Key takes the invalid state with its reason and the focus, and nothing toasts.
- `Saved` — The save went through. A success Toast names the new variable and where it is available, and the form is cleared for the next entry.
- `Loading` — The form while its data loads, such as the environments it offers or the record an edit form opens with. Skeleton rows hold the layout, and Create stays disabled until the fields arrive.
- `SectionRejected` — A long Create service form whose linked origin another user deleted, after Save: the page scrolls to the Origin section, the danger Alert opens under its heading with Reload origins, and focus lands on the Origin select, which reads This origin no longer exists.
- `SectionReloading` — Reload origins in flight: its button shows the loading state, the Origin select gives way to a Skeleton, and Save is disabled until the list is back.
- `SectionReloaded` — The list is reloaded without the deleted origin: the Alert closes, the select is cleared and stays invalid with Select an origin to continue.

Each variant is the same screen in another state: `get_block("state/state-form-validation", { variant })`, or the file under `blocks/state/state-form-validation/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add state/state-form-validation`, or read every file on [state-form-validation/code.md](state-form-validation/code.md).

- `blocks/state/state-form-validation/state-form-validation.vue` (`Default`)
- `blocks/state/state-form-validation/form-validation-copy.ts`
