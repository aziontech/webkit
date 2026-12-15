# EditDeleteDialog (`edit/edit-delete-dialog`)

> The destructive confirmation a resource list uses for Delete: a warning `Alert`, a sentence naming what goes with the resource (`consequence`) and, when `docsHref` is set, a Help Center link, then the typed confirmation `ConfirmDialog` draws from `confirmation-phrase`: the resource name in code type and an input the user must match exactly (case-sensitive) before Delete enables. Every resource list, a folder of files and a table of records open it from the row Delete action; the title and Delete read Delete plus `noun`, the resource kind as written, and a container that holds other items passes its own consequence sentence. Delete shows its loading state while the request runs (Cancel and the input are locked, the dialog cannot be dismissed), then closes with a success toast (`:notify="false"` leaves the toast to the page); a refused delete keeps the dialog and the typed name and swaps the warning for a danger `Alert` saying why (Error). The typed confirmation resets each time the dialog opens, so the content stays put while it closes. Built from `ConfirmDialog` (the body in its default slot, `confirmation-phrase` for the typed name, its own Cancel and Delete buttons with `loading`), `Alert` and `Button`; closed by default behind a visible danger trigger. The SettingsRow variant is the settings-page delete: an outlined `Item` row renders the block itself, passing its own trash-icon trigger in the `#trigger` slot, so it opens the same `ConfirmDialog` with the same typed name.

- Surface: app
- Source: `blocks/edit/edit-delete-dialog/edit-delete-dialog.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-delete-dialog")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [ConfirmDialog](../../components/confirm-dialog.md), [Item](../../components/item.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [Toast](../../components/toast.md)
- Skills: `azion-ui-ux-heuristics`, `azion-ui-microcopy`, `azion-ui-form`, `azion-ui-errors`

## Asked as

delete; delete dialog; delete confirmation; delete resource; type to confirm; destructive confirmation; remove resource; excluir; confirmar exclusão; excluir recurso; apagar; delete with confirmation; excluir com confirmação; form in modal; dialog form; modal form; blocking decision; type name to delete; confirm in dialog; formulário em modal; formulário no diálogo; modal com formulário; type the name to delete; confirm deletion by name

The last stop before a resource is gone for good. The user chose Delete from a row menu or a settings page and now has to see what goes with the resource, take one deliberate step to prove they mean this one, and either confirm or back out. The dialog makes the irreversible action slow on purpose: Delete stays disabled until the typed name matches. SettingsRow draws the page it is opened from as a page body for `ConsoleLayout` (the layout owns the rail, the header and the `main`).

## When to use

- Use edit-delete-dialog when the user deletes a resource from the UI and must type its name.
- Any permanent delete of a resource, a folder of files or a record, opened from the row Delete action of `view/view-table`, `view/view-file-browser` or `detail/detail-dns-zone`.
- The resource takes other things with it (settings, instances, files) and the user must read that before confirming.
- A delete that lives in a settings page as its own row (the danger zone): use the SettingsRow variant, a labelled field inside the same small `ConfirmDialog` opened from an outlined `Item`.

## When not to use

- Detaching a reference while the object survives: that is Remove, a plain action with an undo toast, not this dialog.
- A reversible change such as disabling or archiving: save it through `settings/settings-form` or `edit/edit-resource`.
- A plain yes-or-no decision with nothing to type: use `ConfirmDialog` with its actions only, without the typed name.
- A long-running delete that reports back later (a purge, a teardown): the submit lifecycle is `state/state-async-submit`.

## Building blocks

### A. Dialog and trigger — `ConfirmDialog`, `Button` (required)

`ConfirmDialog` at its default `small` width (never widened for the alert or the sentence), bound with `v-model:open`, closed by default. Its `#trigger` slot holds the visible `Button variant="danger"` that opens it, and the block's own `#trigger` slot replaces that button (the SettingsRow variant passes one with a trash icon); in a list the trigger is the row menu's Delete option instead. The title reads Delete plus `noun`, the resource kind as it reads mid-sentence (`WAF rule`), the same string as the trigger and the confirm button. The body goes in the default slot; the dialog's own Cancel and Delete buttons take `confirm-label`, `cancel-label`, `:confirmation-phrase` and `:loading`.

### B. Consequence — `Alert`, `Link` (required)

A `severity="warning"` `Alert` first in the body states that the action cannot be reversed. Below it, one muted sentence names what goes with the resource (`consequence`, or the catalog sentence built from `noun`) and, when `docs-href` is set, a second sentence links the Help Center with a `Link inline`. That sentence is one catalog string, `docs`, with a `{link}` placeholder where the link sits, so a translation can move the link anywhere in it. When the server refuses the delete, the same slot shows a `severity="danger"` `Alert` that says what blocks it and how to fix it. A container that holds other items (a folder, a database) passes its own consequence sentence instead of the generic one.

### C. Typed confirmation — `ConfirmDialog` `confirmation-phrase` (required)

Pass the resource name as `confirmation-phrase`; never hand-write the field. `ConfirmDialog` renders the prompt "Type `resource-01` to confirm." with the name in a `CopyText`, so the reader copies it in one click, and a full-width `Input` named by that sentence, moves focus into the field on open, and keeps Delete disabled until the typed text matches the name exactly (case-sensitive, the ends trimmed). Enter in the field confirms only when it matches. The field empties each time the dialog opens, never as it closes, so the content stays put during the exit motion. Every typed confirmation in Azion UI follows this one rule.

### D. Trigger — `Button` (required)

The visible `variant="danger"` trigger in `#trigger`. The dialog's own footer carries Cancel and `variant="danger"` Delete plus the noun (the title repeated), `:disabled` until the typed name matches and `:loading` while the request runs; while it loads Cancel and the input are disabled and the dialog cannot be dismissed. On success the dialog closes and a toast says `resource-01 deleted.`; a page that raises its own toast passes `:notify="false"`.

## Data

The block takes the resource name and the request state through props and emits the delete; it fetches nothing. `DeleteDialogProps` is exported from `edit-delete-dialog.vue`, and `sample.ts` holds the sample name the block shows when `name` is left out.

| Prop           | Type                 | What it does                                                                                                                                              |
| -------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`         | `string`             | The resource to delete; the user types it to confirm.                                                                                                     |
| `loading`      | `boolean`            | The delete is in flight: Delete spins, Cancel and the input lock. When it ends with no error, the dialog closes with the success toast.                   |
| `error`        | `string`             | Why the server refused the delete, shown in the danger `Alert` in place of the warning; the dialog stays open.                                            |
| `usedBy`       | `{ label, href }`    | What still uses the resource; with `error`, the `Alert` links there and Delete stays disabled with no typed name until it is free.                        |
| `noun`         | `string`             | The resource kind as it reads mid-sentence, acronyms kept (`WAF rule`); the title and Delete read `Delete <noun>`. Default: the catalog noun, `resource`. |
| `consequence`  | `string`             | The sentence that says what is lost with the resource; left out, the catalog sentence names the noun.                                                     |
| `docsHref`     | `string`             | Where the Help Center explains the delete; left out, the link sentence is not shown.                                                                      |
| `notify`       | `boolean`            | Raises the success toast when the delete lands (default `true`). Pass `:notify="false"` when the page raises its own toast, so the user doesn't see two.  |
| `labels`       | `DeleteDialogLabels` | Copy that replaces the English defaults, key by key.                                                                                                      |
| `defaultOpen`  | `boolean`            | Whether the dialog starts open when `v-model:open` is not bound.                                                                                          |
| `v-model:open` | `boolean`            | Whether the dialog is open.                                                                                                                               |

| Event    | Payload         | When                                                           |
| -------- | --------------- | -------------------------------------------------------------- |
| `delete` | `(event, name)` | Delete resource, or Enter in the input, once the name matches. |

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import EditDeleteDialog from './edit-delete-dialog.vue'

  const { run, pending, error } = useDeleteResource()
</script>

<template>
  <EditDeleteDialog
    :name="resource.name"
    noun="workload"
    :loading="pending"
    :error="error?.message ?? ''"
    @delete="(event, name) => run(name)"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Name the resource kind in the title and the resource itself in the chip, so the user knows exactly what goes.
- Keep the confirm button disabled until the trimmed value equals the name; that is the prevention, not a toast after the fact.
- Reset the typed value each time the dialog opens.
- Never block paste in the input.
- Put the consequence in the `Alert` and the sentence below it, before the input that asks for the decision.
- Use the SettingsRow variant on a settings page.

## Don't

- Don't delete on the first click, from a row menu or anywhere else.
- Don't enable Delete on a partial or case-insensitive match.
- Don't put the warning in the input's label or placeholder.
- Don't make Delete the only button, or use primary for it; it is `variant="danger"` beside Cancel.
- Don't close the dialog on a refused delete or clear the typed name; show why in the danger `Alert`, and let Delete run again unless `usedBy` says what still holds the resource.
- Don't toast the delete from both the page and the dialog; a page that raises its own toast (for example after it routes to the list) passes `:notify="false"`.
- Don't clear the input as the dialog closes; the field would flash empty during the exit.

## Copy

- **Translate or reword through `labels`:** every string lives in `delete-dialog-copy.ts`; pass `labels` with any key to replace it. `action` and `consequence` are functions of the noun (`{ action: (noun) => `Excluir ${noun}` }`), so a translation can move the noun.
- **Title:** Delete plus the noun, in sentence case, e.g. "Delete workload"; the visible trigger and the confirm button repeat it. Pass `noun` as it reads mid-sentence, acronyms kept (`WAF rule`).
- **Trigger:** verb and object, e.g. "Delete resource" on a visible button; "Delete" in a row menu.
- **Alert:** one fact, e.g. "Once confirmed, this action can't be reversed."
- **Consequence:** one sentence naming what goes with it, e.g. "The selected bucket will be deleted, along with all its files."
- **Toast:** the name and the past participle, e.g. "resource-01 deleted."
- **Prompt:** "Type `name` to confirm.", written by `ConfirmDialog` from the locale catalog; never a position such as "in the box below".
- **Confirm:** the title's verb and object, e.g. "Delete workload"; never "OK", "Confirm" or "Yes".
- **Cancel:** exactly "Cancel".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- `ConfirmDialog` traps focus, closes on Escape and returns focus to the trigger.
- The input is named by the prompt through `aria-labelledby`, so a screen reader hears the name to type, and it takes focus when the dialog opens.
- Enter in the input confirms only when the name matches; otherwise focus moves on to Cancel and Delete in reading order.
- While the delete runs, the confirm button announces its busy state and the dialog stays open.

## States

- Default: the danger trigger is visible (`v-model:open` false); opening it shows the warning, the name chip and the empty input with Delete resource disabled.
- SettingsRow: the settings-page danger zone; an outlined `Item` row opens the small `ConfirmDialog` asking for the name through `confirmation-phrase`, with Delete resource disabled until it matches and loading while it runs.
- Error: `error` set with `defaultOpen` and `usedBy`: the server refuses the delete because the resource is still used by two workloads; the dialog stays open, a danger `Alert` says why with View workloads, and Delete stays disabled with no typed name until the workloads let it go. A refusal with no `usedBy` keeps Delete live (in a live flow the typed name stays in the field).

## Related

- `view/view-table`: the row menu Delete that opens this dialog.
- `view/view-file-browser`: Delete on a file or folder row.
- `detail/detail-dns-zone`: Delete on a record of a resource.
- `settings/settings-form`: where the SettingsRow variant sits.
- `state/state-async-submit`: a long-running request that reports back later.
- `ConfirmDialog`: the dialog this block fills; see `skills/azion-ui-form` for the Dialog form type.

## Variants

- `Default` — primary (the files below)
- `SettingsRow` — The danger-zone delete of a settings page: an outlined `Item` row under the page's `PageHeader` names what the delete removes and holds the danger trigger, and the small `ConfirmDialog` it opens stacks a warning `Alert` (with the Help Center link) over the `confirmation-phrase` field asking for the exact resource name, with Delete disabled until the typed name matches and loading while it runs. The field clears every time the dialog opens. Built from `PageHeader`, `Item`, `ConfirmDialog`, `Alert` and `Button`. The page is a page body for ConsoleLayout.
- `Error` — A delete the server refuses because the resource is still in use (`error` with `usedBy`): the dialog stays open, the warning gives way to a danger `Alert` saying what blocks the delete with a View workloads link, the confirmation field is gone and Delete stays disabled until the workloads let the resource go. A refusal with no `usedBy` keeps the typed name and lets Delete run again.

Each variant is the same screen in another state: `get_block("edit/edit-delete-dialog", { variant })`, or the file under `blocks/edit/edit-delete-dialog/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add edit/edit-delete-dialog`.

- `blocks/edit/edit-delete-dialog/edit-delete-dialog.vue` (`Default`)
- `blocks/edit/edit-delete-dialog/sample.ts`
- `blocks/edit/edit-delete-dialog/delete-dialog-copy.ts`
