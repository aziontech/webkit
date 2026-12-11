# EditDeleteDialog (`edit/edit-delete-dialog`)

> The destructive confirmation a resource list uses for Delete: a warning `Alert`, a sentence naming what goes with the resource (`consequence`) and, when `docsHref` is set, a Help Center link, then the typed confirmation `ConfirmDialog` draws from `confirmation-phrase`: the resource name in code type and an input the user must match exactly (case-sensitive) before Delete enables. Every resource list, a folder of files and a table of records open it from the row Delete action; the title and Delete read Delete plus `noun`, the resource kind as written, and a container that holds other items passes its own consequence sentence. Delete shows its loading state while the request runs (Cancel and the input are locked, the dialog cannot be dismissed), then closes with a success toast (`:notify="false"` leaves the toast to the page); a refused delete keeps the dialog and the typed name and swaps the warning for a danger `Alert` saying why (Error). The typed confirmation resets each time the dialog opens, so the content stays put while it closes. Built from `ConfirmDialog` (the body in its default slot, `confirmation-phrase` for the typed name, its own Cancel and Delete buttons with `loading`), `Alert` and `Button`; closed by default behind a visible danger trigger. The SettingsRow variant is the settings-page delete: an outlined `Item` row opens the same `ConfirmDialog` with the same typed name.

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

`ConfirmDialog` at its default `small` width (never widened for the alert or the sentence), bound with `v-model:open`, closed by default. Its `#trigger` slot holds the visible `Button variant="danger"` that opens it; in a list the trigger is the row menu's Delete option instead. The title reads Delete plus the resource kind, the same string as the trigger. The body goes in the default slot; the dialog's own Cancel and Delete buttons take `confirm-label`, `cancel-label`, `:confirmation-phrase` and `:loading`.

### B. Consequence — `Alert`, `Link` (required)

A `severity="warning"` `Alert` first in the body states that the action cannot be reversed. Below it, one muted sentence names what goes with the resource (`consequence`) and, when `docsHref` is set, links the Help Center with a `Link inline`. When the server refuses the delete, the same slot shows a `severity="danger"` `Alert` that says what blocks it and how to fix it. A container that holds other items (a folder, a database) passes its own consequence sentence instead of the generic one.

### C. Typed confirmation — `ConfirmDialog` `confirmation-phrase` (required)

Pass the resource name as `confirmation-phrase`; never hand-write the field. `ConfirmDialog` renders the prompt "Type `resource-01` to confirm." with the name in a `CopyText`, so the reader copies it in one click, and a full-width `Input` named by that sentence, moves focus into the field on open, and keeps Delete disabled until the typed text matches the name exactly (case-sensitive, the ends trimmed). Enter in the field confirms only when it matches. The field empties each time the dialog opens, never as it closes, so the content stays put during the exit motion. Every typed confirmation in Azion UI follows this one rule.

### D. Trigger — `Button` (required)

The visible `variant="danger"` trigger in `#trigger`. The dialog's own footer carries Cancel and `variant="danger"` Delete resource (the title repeated), `:disabled` until the typed name matches and `:loading` while the request runs; while it loads Cancel and the input are disabled and the dialog cannot be dismissed. On success the dialog closes and a toast says `resource-01 deleted.`

## Data

The block takes the resource name and the request state through props and emits the delete; it fetches nothing. `DeleteDialogProps` is exported from `edit-delete-dialog.vue`, and `sample.ts` holds the sample name the block shows when `name` is left out.

| Prop           | Type              | What it does                                                                                                                                             |
| -------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`         | `string`          | The resource to delete; the user types it to confirm.                                                                                                    |
| `loading`      | `boolean`         | The delete is in flight: Delete spins, Cancel and the input lock. When it ends with no error, the dialog closes with the success toast.                  |
| `error`        | `string`          | Why the server refused the delete, shown in the danger `Alert` in place of the warning; the dialog stays open.                                           |
| `usedBy`       | `{ label, href }` | What still uses the resource; with `error`, the `Alert` links there and Delete stays disabled with no typed name until it is free.                       |
| `notify`       | `boolean`         | Raises the success toast when the delete lands (default `true`). Pass `:notify="false"` when the page raises its own toast, so the user doesn't see two. |
| `defaultOpen`  | `boolean`         | Whether the dialog starts open when `v-model:open` is not bound.                                                                                         |
| `v-model:open` | `boolean`         | Whether the dialog is open.                                                                                                                              |
| `noun`         | `string`          | The resource kind as it reads mid-sentence, acronyms kept (`WAF rule`); the title and Delete read `Delete <noun>`. Default `resource`.                   |
| `consequence`  | `string`          | The sentence that says what is lost with the resource; left out, a generic one names the noun.                                                           |
| `docsHref`     | `string`          | Where the Help Center explains the delete; left out, the link is not shown.                                                                              |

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
- Don't close the dialog on a refused delete or clear the typed name; show why in the danger `Alert` and let Delete run again.
- Don't toast the delete from both the page and the dialog; a page that raises its own toast (for example after it routes to the list) passes `:notify="false"`.
- Don't clear the input as the dialog closes; the field would flash empty during the exit.

## Copy

- **Title:** Delete plus the resource kind, in sentence case, e.g. "Delete workload"; the visible trigger and the confirm button repeat it.
- **Trigger:** verb and object, e.g. "Delete resource" on a visible button; "Delete" in a row menu.
- **Alert:** one fact, e.g. "Once confirmed, this action can't be reversed."
- **Consequence:** one sentence naming what goes with it, e.g. "The selected bucket will be deleted, along with all its files."
- **Prompt:** "Type `name` to confirm.", written by `ConfirmDialog` from the locale catalog; never a position such as "in the box below".
- **Confirm:** the title's verb and object, e.g. "Delete resource"; never "OK", "Confirm" or "Yes".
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

- `Default` — primary (the code below)
- `SettingsRow` — The danger-zone delete of a settings page: an outlined `Item` row under the page's `PageHeader` names what the delete removes and holds the danger trigger, and the medium `ConfirmDialog` it opens stacks a warning `Alert` (with the Help Center link) over the `confirmation-phrase` field asking for the exact resource name, with Delete disabled until the typed name matches and loading while it runs. The field clears every time the dialog opens. Built from `PageHeader`, `Item`, `ConfirmDialog`, `Alert` and `Button`. The page is a page body for ConsoleLayout.
- `Error` — A delete the server refuses (the resource is still in use): the dialog stays open (in a live flow the typed name stays in the field), the warning gives way to a danger `Alert` saying what blocks the delete and how to fix it, and Delete can run again.

Each variant is the same screen in another state: `get_block("edit/edit-delete-dialog", { variant })`, or the file under `blocks/edit/edit-delete-dialog/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Link from '@aziontech/ui/link'
  import { toast } from '@aziontech/ui/toast'
  import { computed, watch } from 'vue'

  import { sampleResourceName } from './sample'

  export interface DeleteDialogProps {
    /** The name of the resource to delete; the user types it to confirm. Left out, the sample renders. */
    name?: string
    /** The delete request is in flight: the dialog locks and Delete spins; when it ends with no error the dialog closes. */
    loading?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning; the dialog stays open. */
    error?: string
    /** Whether the dialog starts open when open is not bound. */
    defaultOpen?: boolean
    /** What still uses the resource when the delete is refused; set, the alert links there and Delete stays disabled until it is free. */
    usedBy?: DeleteDialogUsage
    /** Raises the success toast when the delete lands; pass false when the page raises its own. */
    notify?: boolean
    /** What is deleted, as it reads mid-sentence, acronyms kept, e.g. WAF rule; the title and Delete read Delete <noun>. */
    noun?: string
    /** The sentence that says what is lost with it; left out, a generic one names the noun. */
    consequence?: string
    /** Where the Help Center explains the delete; left out, the link is not shown. */
    docsHref?: string
  }

  /** A place that still uses the resource. */
  export interface DeleteDialogUsage {
    /** The link text, e.g. View workloads. */
    label: string
    /** Where the users of the resource are listed. */
    href: string
  }

  const props = withDefaults(defineProps<DeleteDialogProps>(), {
    name: '',
    loading: false,
    error: '',
    defaultOpen: false,
    usedBy: undefined,
    notify: true,
    noun: 'resource',
    consequence: '',
    docsHref: ''
  })

  const emit = defineEmits<{
    delete: [event: Event, name: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  if (props.defaultOpen) open.value = true

  const name = computed(() => props.name || sampleResourceName)
  const deleting = computed(() => props.loading)
  const deleteError = computed(() => props.error)
  const inUse = computed(() => Boolean(props.error && props.usedBy))
  const action = computed(() => `Delete ${props.noun}`)
  const lost = computed(
    () =>
      props.consequence ||
      `The selected ${props.noun} will be deleted, along with all associated settings or instances.`
  )

  watch(
    () => props.loading,
    (now, before) => {
      if (!before || now || props.error || !open.value) return
      open.value = false
      if (!props.notify) return
      toast.success(`${name.value} deleted.`, { id: 'delete-resource-result' })
    }
  )

  const confirm = (event: Event) => {
    if (deleting.value) return
    emit('delete', event, name.value)
  }
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="action"
    :confirm-label="action"
    cancel-label="Cancel"
    :loading="deleting"
    :disabled="inUse"
    :confirmation-phrase="inUse ? '' : name"
    @confirm="confirm"
  >
    <template #trigger>
      <Button
        :label="action"
        variant="danger"
        size="medium"
      />
    </template>
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="deleteError"
        key="delete-error"
        severity="danger"
        :label="deleteError"
      >
        <template
          v-if="usedBy"
          #actions
        >
          <Button
            :label="usedBy.label"
            :href="usedBy.href"
            variant="outline"
            size="small"
          />
        </template>
      </Alert>
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ lost }}
        <template v-if="docsHref">
          Check the
          <Link
            :href="docsHref"
            inline
            >Help Center</Link
          >
          for more details.
        </template>
      </p>
    </div>
  </ConfirmDialog>
</template>
```

## `sample.ts`

```ts
export const sampleResourceName = 'resource-01'
```
