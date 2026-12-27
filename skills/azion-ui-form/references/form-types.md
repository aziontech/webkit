# Form types and spacing

One spacing scale for every form, and the containers a form lives in with the save model of each. It
is a reference file of [Forms](../SKILL.md), whose tables pick the layout and the block. The rows
inside a card are [Settings rows](settings-rows.md).

## Form layout: the spacing reference

Every form sits on the same **Form Layout**: the shared spacing spec for field rows and columns, the
gutter between columns, the vertical rhythm between rows, and the label-to-control spacing. A form
type only changes the **container** and the **save model**; the two internal layouts (Approach A / B)
compose inside any of them. The spacing itself never changes.

### Field spacing: one rhythm, everywhere

The same spacing applies in **every** container and **both** approaches. Never hand-pick a one-off gap;
if a form seems to need a different rhythm, it's in the wrong container.

| Between | Token | px |
| --- | --- | --- |
| Label → control → FieldDescription (inside one field) | `--spacing-xs` | 8 — already baked into every `Field` |
| Field → field (and row → row) | `--spacing-lg` | 24 |
| Section → section | `--spacing-lg` | 24 |
| Section title → its card (`SettingsGroup`) | `--spacing-md` | 16 — owned by the component |
| Compact modal body (Dialog / Drawer) | `--spacing-md` | 16 — the **only** allowed tightening |

### Hierarchy (top to down, never inverted)

The order, top to bottom: the form title (`text-heading-*`: `PageHeader` on a page, a `Card` title
/ `text-title-sm` in a contained card, `DialogTitle` / `text-title-lg` in a modal), the form
description (`text-body-sm text-(--text-muted)`), the section title (`SettingsGroup`,
`text-heading-2xs`) or sub-heading (`text-heading-xs`), the **field label** (`Field.Label`, which
carries the Required marker), the control, then the **helper** (`Field.Description` guidance, then
`Field.Error` for the invalid feedback). A label is never smaller than its helper; a section title
is never smaller than a field label.

## Form types: container and save model

- **Drawer form.** In-context creation: the user is working inside a resource and adds an item that
  only exists in it (a rule, an origin, a domain, a record) _without leaving the page they're on_. A
  first-level resource started from its own module creates on a page, not here
  ([Create flows](../../azion-ui-create-surface/SKILL.md); variables are the one exception). A `large`
  drawer ([Drawers](../../azion-ui-navigation/references/drawers.md)). One scoped save (the drawer's
  primary action). Approach A for grouped or config-heavy creates (one flush ItemGroup, or several
  `SettingsGroup` bands), Approach B for short ones.

- **Create-in-place drawer.** A form whose field needs a resource or an item that does not exist yet:
  the drawer opens over the form with that resource's own create form and selects the result back. Its
  save is its own and never locks the form under it. `large` over a page, `medium` over a `large`
  drawer (the nested drawer), never a third. Approach A inside each. The rules and the code are in
  [Resource pickers](resource-pickers.md), "Create the missing resource in place".

- **Dialog form.** Small, focused, usually confirmational or destructive, such as removing a resource.
  Zero fields, or the one that types the resource's name, and a single confirm action. A yes-or-no
  decision is `ConfirmDialog` (`@aziontech/ui/confirm-dialog`); a confirmation that needs input of
  another kind puts its field in the default slot and keeps the confirm `disabled` until it is right.
  Approach B (stacked fields). A destructive confirm typically gates its action on a typed phrase
  (error prevention) rather than surfacing a required-error.

- **ItemGroup settings.** Account-level configuration surfaces built from `SettingsRow` rows (Approach
  A). The rows organize **either as multiple Cards** (grouped by topic, such as Billing split into Plan,
  Payment, Invoices; each card titled by a `SettingsGroup`, see
  [Settings rows](settings-rows.md), "Section title") **or as a single flush block** (all rows in one
  container, for shorter or flat settings). Used for Billing, Integrations, Account Settings: "define
  and manage personal account preferences and profile config".
  The read-only cards beside them are components too, never a hand-written `dl` or `ul`: plan
  facts (Plan Price, Billing Period, Next Invoice) are `KeyValueList variant="split"`
  (`@aziontech/ui/key-value-list`, label at the start, value at the end of each row), and
  the perks of an upgrade card are `PlanFeatureList` (`@aziontech/ui/plan-feature-list`, a check per
  included feature, `:columns="2"` in a wide card).

- **Card with independent saves.** Long configuration pages split into multiple `Card` sections
  where **each card owns its own save**, so the user commits changes in parts instead of one giant
  submit. Approach A inside each card.

**Save model follows partitioning, not the container type.** A form that is one logical unit has **one
save**: a Drawer, a Dialog, or an ItemGroup (whether a single flush block **or** several
`SettingsGroup` bands, like Account Settings; the sections group the topic, not the save). A form
deliberately split into independently-committed cards has **one save per card**, each locking off its
own `submitting` flag (the [Loading, empty and error states](../../azion-ui-states/SKILL.md) contract).

The module **create** action for a first-level resource lands on a dedicated **page** (route
`/<module>/new`), not a modal, so it is linkable and back-button-safe, however short the form; a
drawer creates only an item inside a resource (and variables, the one exception in
[Create flows](../../azion-ui-create-surface/SKILL.md)).

## Example: card with its own save

A self-contained settings card (one of possibly several on the page, each committing independently): the
card's name is the `Card` **`title`** (it renders in the card header), then a short description at the
top of the body, the fields, an optional inline note, and the card's **own save in the footer**.
`Card`'s footer aligns its content to the end, so a full-width `justify-between` child puts a "Learn
more" link at the start and Save at the end. The whole variant is `settings/settings-form`,
`SavePerCard`.

```vue toolbar-card.vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Link from '@aziontech/ui/link'
  import Select from '@aziontech/ui/select'
  import type { SelectOptionItem } from '@aziontech/ui/select'
  import { toast } from '@aziontech/ui/toast'
  import { reactive, ref } from 'vue'

  type ToolbarMode = 'default' | 'enabled' | 'disabled'
  type ToolbarSettings = { preprod: ToolbarMode; prod: ToolbarMode }

  const props = defineProps<{ saveToolbar: (settings: ToolbarSettings) => Promise<void> }>()

  const form = reactive<ToolbarSettings>({ preprod: 'default', prod: 'default' })
  const options: SelectOptionItem<ToolbarMode>[] = [
    { label: 'Default (controlled at the team level)', value: 'default' },
    { label: 'Enabled', value: 'enabled' },
    { label: 'Disabled', value: 'disabled' }
  ]
  const submitting = ref(false)

  const save = async () => {
    if (submitting.value) return
    submitting.value = true
    try {
      await props.saveToolbar({ ...form })
      toast.success('Toolbar settings saved.')
    } catch {
      toast.error('Could not save the toolbar settings.', {
        action: { label: 'Try again', onClick: save }
      })
    } finally {
      submitting.value = false
    }
  }
</script>

<template>
  <form
    novalidate
    @submit.prevent="save"
  >
    <Card
      title="Azion Toolbar"
      class="w-full"
    >
      <template #default>
        <div class="flex flex-col gap-(--spacing-lg)">
          <p class="text-body-sm text-(--text-muted)">
            Enable the Azion Toolbar on your Deployments.
          </p>

          <div class="grid grid-cols-1 gap-(--spacing-lg) sm:grid-cols-2">
            <Field :disabled="submitting">
              <Field.Label>Pre-Production Deployments</Field.Label>
              <Select
                v-model="form.preprod"
                :options="options"
                size="large"
              >
                <Select.Trigger />
                <Select.Content />
              </Select>
            </Field>
            <Field :disabled="submitting">
              <Field.Label>Production Deployments</Field.Label>
              <Select
                v-model="form.prod"
                :options="options"
                size="large"
              >
                <Select.Trigger />
                <Select.Content />
              </Select>
            </Field>
          </div>

          <Alert severity="info">
            To use the toolbar in production your team members need the Chrome extension, or
            <Link
              inline
              href="/docs/toolbar"
              >enable the toolbar for that domain</Link
            >
            in the toolbar menu.
          </Alert>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full items-center justify-between gap-(--spacing-sm)">
          <Link
            href="/docs/toolbar"
            label="Learn more about the Azion Toolbar"
            size="medium"
          />
          <Button
            type="submit"
            label="Save"
            variant="primary"
            size="medium"
            :loading="submitting"
          />
        </div>
      </template>
    </Card>
  </form>
</template>
```

## Example: dialog form (destructive confirm)

A modal for a short, blocking decision is a `ConfirmDialog`, never a `Dialog` with a hand-written
field. The unsaved-changes guard stays at the default `small` width, three actions included
(`useLeaveGuard` sets it, through `useUnsavedChanges`). A delete whose body holds a warning alert, a
paragraph and the typed name takes `size="medium"`, and so does a body holding a form or code. Pass the
resource name as `confirmation-phrase`: the dialog shows the name in a `CopyText` so it copies in
one click, renders the field, and keeps the destructive action disabled until the text matches:
error prevention, not a toast.

The dialog stays open while the request runs and closes only when it succeeds. A failure replaces the
warning with a danger `Alert` that says why, inside the open dialog (`edit/edit-delete-dialog`, variant
`Error`).

```vue delete-application-dialog.vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { ref } from 'vue'

  const props = defineProps<{ deleteApplication: () => Promise<void> }>()

  const open = ref(false)
  const deleting = ref(false)
  const error = ref('')

  const remove = async () => {
    deleting.value = true
    error.value = ''
    try {
      await props.deleteApplication()
      open.value = false
    } catch {
      error.value = 'Could not delete acme-store. Try again.'
    } finally {
      deleting.value = false
    }
  }
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    title="Delete application"
    size="medium"
    confirm-label="Delete application"
    confirmation-phrase="acme-store"
    :loading="deleting"
    @confirm="remove"
  >
    <template #trigger>
      <Button
        label="Delete application"
        variant="danger"
        size="medium"
      />
    </template>
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        :severity="error ? 'danger' : 'warning'"
        :label="error || `Once confirmed, this action can't be reversed.`"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        The application will be deleted, along with all associated settings or instances.
      </p>
    </div>
  </ConfirmDialog>
</template>
```
