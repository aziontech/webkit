# EditRuleBuilder (`edit/edit-rule-builder`)

> A rule builder drawer, the richest form pattern: a large right-side drawer with General, Phase, Criteria, Behaviors and Status sections over a single Save in the footer. Name shows the Required marker from the start and turns invalid only after Save is pressed with it empty. Criteria are an `AttributeEditor` in grouped mode: AND groups of variable, operator and argument rows joined by OR, the variable a `Combobox` of the phase's variables, with Add condition, Add OR group, limits and announcements from the editor, and conditions and groups that reorder by grip, Move up and Move down, or Alt+Arrow keys (`reorderable`); behaviors are a second `AttributeEditor` (list mode, `reorderable`, up to 10) labelled Then, whose argument cell follows the behavior picked from a searchable list filtered by phase; Add behavior waits while the last behavior ends the rule. Every form resets when the drawer opens, so its content stays in place while it closes. A resource’s Rules tab opens it as Add rule or Edit rule. A save that fails keeps the drawer open with a danger `Alert`. `v-model:open` lets a list drive the drawer, and closing it with unsaved changes asks Keep editing or Discard changes through the app-wide leave guard (`useLeaveGuard`). `phases` sets the phases a rule can run in (one is shown locked), `sources` plugs in the select options, variables and network lists (an is-in-list operator picks a network list), `readonly` locks the form with Close as the only button, `trigger` drops the trigger, and Delete rule emits `delete`. Built from `SettingsGroup`, `SettingsRow`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `FieldDescription`, `Select`, `AttributeEditor`, `Combobox`, `RadioGroup` choice cards (`variant="card"`), `Card`, `Item`, `Switch`, `Alert`, `ConfirmDialog` and `Button`.

- Surface: app
- Source: `blocks/edit/edit-rule-builder/edit-rule-builder.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-rule-builder")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [Field](../../components/field.md), `FieldDescription`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [RadioGroup](../../components/radio-group.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), `use-leave-guard`, `use-shortcuts`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-create-surface`

## Asked as

rules engine; rule form; add rule; criteria and behaviors; if then rules; conditional rules; rule builder; motor de regras; criar regra; regras condicionais

A drawer where the user writes one rule of a rules engine: when it runs (the phase), the conditions that decide whether it applies, and the ordered behaviors it performs when they match. The user composes groups of variable, operator and argument rows (every row in a group must match, any group is enough), picks behaviors that fit the phase, puts everything in order and saves, without leaving the resource's Rules tab.

## When to use

- A resource runs an ordered list of rules, each made of conditions and actions (request and response rules, firewall rules, routing).
- Conditions combine with And inside a group and Or across groups, and the order of behaviors matters.
- The rule is edited from a list inside the resource, so the drawer opens as `Add rule` or `Edit rule` and keeps the list in view behind it.

## When not to use

- Free-form pairs of a name and a value: use `edit/edit-variables`.
- A short create form of three fields or fewer: use `create/create-drawer`.
- A resource's own settings: use `edit/edit-resource`.
- Logic the user would rather write as code: use `edit/edit-function`.

## Building blocks

### A. Drawer and trigger — `Drawer`, `DrawerTrigger`, `Button`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody` (required)

A right-side `Drawer` at `size="large"`. The `DrawerTrigger` wraps an outlined medium `Add rule` `Button` that fills the width on a phone; `:trigger="false"` drops it when a list opens the drawer through `v-model:open`. `DrawerContent` holds one `form` named like the title; `PanelHeader` carries the `DrawerTitle` and the drawer's own close button, and `PanelBody` scrolls the five sections. The form resets each time the drawer opens, so content stays in place while it closes. See `skills/azion-ui-create-surface`.

### B. General — `SettingsGroup`, `Field`, `Input` (required)

A `SettingsGroup` with a hint, holding two `Field`s with large `Input`s: Name, which shows "Name is required." only after Save is pressed with it empty, and an optional Description. Fields are disabled while saving.

### C. Phase — `SettingsGroup`, `Card`, `RadioGroup`, `FieldDescription` (optional)

The `phases` prop as choice cards (an application's Request and Response by default): a flush `Card` holding a `RadioGroup` with `variant="card"`, each option with a title and a one-line description. When editing, the phase is locked and a `FieldDescription` explains why. A product with one phase (a firewall) passes one, and the card states it as text instead of a choice.

### D. Criteria — `SettingsGroup`, `AttributeEditor` (grouped), `Combobox`, `Select`, `Input` (required)

An `AttributeEditor` in grouped mode (`v-model:groups`), large, named "Criteria": each group is an AND group of condition rows, groups are joined by an "or" `Separator`, and the editor draws the labels, Add condition under each group, Add OR group at the end, Remove condition per row, the limits (10 conditions per group, 5 groups), focus after add and remove, and the polite "Item n added" and "Item n removed" announcements. Its cells are replaced through `cell-<key>` slots: the variable is a `Combobox` of the variables of the chosen phase that also takes a typed one, the operator a `Select`, and the argument an `Input` that turns into a disabled "No argument" field for exists and does not exist, and into a network-list `Select` (from `sources.networkLists`) for is in network list and is not in network list. `min-items="1"` keeps one condition. A missing variable shows "Enter the variable to compare." under it, only after Save, through the editor's `errors`. `reorderable` lets conditions and whole OR groups move by their grip, with Move up and Move down, or with Alt+Arrow Up and Alt+Arrow Down inside a row; the editor announces each move. Conditions are evaluated in the order shown, so the cheapest or most selective one goes first.

### E. Behaviors — `SettingsGroup`, `Card`, `AttributeEditor`, `Select`, `Input`, `FieldDescription` (required)

A Then list run top to bottom, drawn by a second `AttributeEditor` in list mode (`v-model:items`, large, `reorderable`, `limit` 10, `min-items` 1) named "Behaviors" with Behavior and Argument columns. The `cell-type` slot is a behavior `Select` with its own search `Input`, listing only behaviors valid in the chosen phase; the `cell-argument` slot is the `Input`, `Select` or group of `Input`s that the behavior takes (a disabled "No argument" field when it takes none), with a `FieldDescription` where the argument needs one. The editor owns the grip, Move up and Move down, Alt+Arrow keys, Remove behavior, the limit text, focus and announcements; Add behavior is disabled while the last behavior ends the rule, and the `info` slot says so ("Deliver ends the rule. Nothing after it runs.").

### F. Status — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Switch` (required)

A flush `Card` with an `Item.List` holding one `SettingsRow` titled Active with a `Switch`. The hint says an inactive rule keeps its place in the order and is skipped at runtime.

### G. Footer — `PanelFooter`, `Button`, `Alert` (required)

`PanelFooter` with, when editing, a ghost Delete rule `Button` at the start that emits `delete` (the page confirms with `edit/edit-delete-dialog` and owns the request), then an outlined medium Cancel `Button`, which closes the drawer (asking first when the form changed, see H) and is disabled while saving, then the primary medium Save `Button` at the end (OD-1129-9), which submits the form and shows its loading state. Save emits `submit` with the values. A save that fails (`error` set) keeps the drawer open with every field and a danger `Alert` at the top of `PanelBody` holding that message ("Rule not saved. You are offline; check your connection and save again."); Save retries.

### H. Leaving with changes — `ConfirmDialog`, `Button` (required)

The form registers with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, `enabled` while the drawer is open): Cancel, the close button, Escape, a click outside and any route change (once the app has called `installLeaveGuard(router)`) ask "Unsaved changes" with Keep editing and Discard changes while the form differs from what the drawer opened with. A clean form closes at once; a successful save closes without asking.

### I. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ Enter to submit, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the rule it edits through props and emits the values on Save; it fetches nothing and saves nothing. `RuleBuilderRule`, `RuleBuilderCondition`, `RuleBuilderBehavior` and `RuleBuilderProps` are exported from `edit-rule-builder.vue`, and `sample.ts` holds the sample rule the Composed state edits.

| Prop           | Type                      | What it does                                                                                                                                                                             |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rule`         | `RuleBuilderRule \| null` | The rule to edit: the drawer becomes Edit rule with the phase locked. Left out, the drawer adds a new rule.                                                                              |
| `loading`      | `boolean`                 | The save is in flight: the form locks and Save spins. When it turns off with no `error`, the drawer closes.                                                                              |
| `error`        | `string`                  | Why the save failed, in the danger `Alert` at the top of the drawer; the form is kept so Save retries.                                                                                   |
| `defaultOpen`  | `boolean`                 | The drawer starts open when `v-model:open` is not bound.                                                                                                                                 |
| `v-model:open` | `boolean`                 | Whether the drawer is open; a list opens it from a rule's name or Add rule without the trigger.                                                                                          |
| `phases`       | `RuleBuilderPhase[]`      | The phases a rule can run in (`{ value, label, description }`); one phase is shown locked. Left out, Request and Response.                                                               |
| `sources`      | `RuleBuilderSources`      | The option lists: `options` per select argument source (`cache-settings`, `services`), `policies`, `variables`, `phaseVariables` and `networkLists`. Each left out uses the sample list. |
| `readonly`     | `boolean`                 | Shows the rule without editing: every field locked, no Save or Delete rule, and Cancel reads Close.                                                                                      |
| `trigger`      | `boolean`                 | Renders the Add rule or Edit rule trigger (default `true`).                                                                                                                              |

| Event    | Payload           | When                                                                             |
| -------- | ----------------- | -------------------------------------------------------------------------------- |
| `submit` | `(event, values)` | Save passed validation; `values` is the whole rule, without internal ids.        |
| `delete` | `(event, rule)`   | Delete rule on an edited rule; the page confirms, deletes and closes the drawer. |

To go live, render the block from a page that owns the save request:

```vue
<script setup lang="ts">
  import EditRuleBuilder, { type RuleBuilderRule } from './edit-rule-builder.vue'

  const { rule } = useRule()
  const { pending, error, run } = useSaveRule()
  const save = (_event: Event, values: RuleBuilderRule) => run(values)
</script>

<template>
  <EditRuleBuilder
    :rule="rule"
    :loading="pending"
    :error="error ? 'Rule not saved. Check your connection and save again.' : ''"
    @submit="save"
  />
</template>
```

With no `loading` set during the `submit` handler the block treats the save as done at once and closes the drawer.

## Do

- Show the Name error only after a failed Save, never on first render, and move focus to the first field in error.
- Read the logic aloud in the layout: and inside a group, or between groups, then the behaviors in order.
- Make every argument field follow what was picked before it, so the user never types a value the operator or behavior cannot take.
- Offer both drag and buttons to reorder behaviors and criteria; the buttons are the keyboard path.
- Filter variables and behaviors by phase, and lock the phase on an existing rule.
- Follow `skills/azion-ui-form` for fields and `skills/azion-ui-errors` for error timing.

## Don't

- Don't drop Cancel from the drawer footer or put it after Save; every create and edit drawer has Cancel first and the primary action last.
- Don't nest groups inside groups; one level of Or over And is the whole model.
- Don't draw criteria rows by hand; `AttributeEditor` grouped mode owns their labels, errors, limits and announcements.
- Don't let the user switch an existing rule's phase; tell them to create a rule in the other phase.
- Don't open the drawer in a medium size; condition rows need three columns side by side.
- Don't clear the form while the drawer is closing.

## Copy

- **Drawer title and trigger:** `Add rule` for a new rule, `Edit rule` for an existing one.
- **Section hints:** one sentence saying what the section decides, e.g. "The conditions that decide whether the rule runs."
- **Logic labels:** single words, e.g. "and", "or", "Then".
- **Add buttons:** verb first, e.g. "Add condition", "Add OR group", "Add behavior".
- **Errors:** "Name is required.", "Enter the variable to compare."
- **Reorder controls:** the editor names them with the row number ("Move item 2 up", "Remove behavior 2", "Reorder group 1").
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- Every `Input` and `Select` trigger has a label: a `Field.Label` tied by `for`, or an `aria-label` such as "Behavior"; the criteria cells are `Field`s of the `AttributeEditor`, labelled Variable, Operator and Argument, and groups are `group`s named "Group n".
- The variable `Combobox` is a `combobox` with a `listbox` of `option`s; picking one keeps focus in the field.
- Behaviors and criteria reorder through `AttributeEditor`: a native grip button, Move up and Move down, and Alt+Arrow keys, each move announced.
- Decorative icons carry `aria-hidden="true"`.
- The drawer traps focus while open and returns it to the trigger on close; motion respects reduced motion.
- ⌘ Enter (`Ctrl Enter` off Apple) submits the rule from any field, the same as Save; it does nothing while saving. Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: `rule` left out; Add rule with an empty Name, the Request phase, one empty condition and one empty behavior, Active on.
- Composed: `rule` set to the sample; Edit rule for the seeded Docs rewrite rule, the phase locked with its note, one URI condition and two behaviors.
- Readonly: `readonly` on a rule the user may only read (a deployed version, a role without edit); Close is the only button.
- Single phase: `phases` with one entry; the Phase card states it.
- In a list: `view/view-rule-list#EditRule` drives this drawer without its trigger (`v-model:open` from a rule's name and from Add rule) and writes the saved rule back to its row.

## Related

- `create/create-drawer` — the simpler drawer create this one extends.
- `edit/edit-variables` — a drawer for free key and value pairs; `AttributeEditor` is the component the criteria are built on.
- `view/view-rule-list` — the list of rules by phase this drawer opens from.
- `state/state-form-validation` — when errors appear after Save.
- `edit/edit-resource` — the resource settings that sit beside the Rules tab.
- `Drawer` — the side panel; see `skills/azion-ui-create-surface`.

## Variants

- `Default` — primary (the code below)
- `Composed` — Editing the seeded Docs rewrite rule: the drawer titled Edit rule, the phase locked with its note, one condition on the URI, and two behaviors that rewrite the path and set the Static Assets cache policy.

Each variant is the same screen in another state: `get_block("edit/edit-rule-builder", { variant })`, or the file under `blocks/edit/edit-rule-builder/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import type { SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { PHASES } from './lib/rule-behavior-data'
  import { behaviorAllowedIn, behaviorArgument, createCatalog } from './lib/rule-catalog'
  import { createIds, criteriaErrorsOf, isValid, valuesOf } from './lib/rule-form'
  import RuleBehaviors from './parts/rule-behaviors.vue'
  import RuleCriteria from './parts/rule-criteria.vue'
  import RuleGeneral from './parts/rule-general.vue'
  import RuleLeaveDialog from './parts/rule-leave-dialog.vue'

  /** One condition: a variable compared with an argument. */
  export interface RuleBuilderCondition {
    /** The variable to compare, such as the request URI. */
    variable: string
    /** The comparison, such as is-equal or matches. */
    operator: string
    /** The value compared with; empty for exists and does-not-exist. */
    argument: string
  }

  /** One behavior: its type and the argument fields that type takes. */
  export interface RuleBuilderBehavior {
    /** The behavior, such as rewrite-request or set-cache-policy. */
    type: string
    /** The argument fields, such as target or cacheId. */
    [field: string]: string
  }

  /** A rule as the drawer opens on it, and the values Save sends. */
  export interface RuleBuilderRule {
    /** Names the rule in the list. */
    name: string
    /** A note for whoever reads the rule next. */
    description: string
    /** The phase the rule runs in, one of `phases`. */
    phase: string
    /** Groups of conditions: every condition in a group must match, any one group is enough. */
    criteria: RuleBuilderCondition[][]
    /** What the rule does, top to bottom. */
    behaviors: RuleBuilderBehavior[]
    /** Whether the rule runs. */
    active: boolean
  }

  /** A phase a rule can run in, such as an application's request and response or a firewall's single phase. */
  export interface RuleBuilderPhase {
    /** Sent as the rule's `phase`. */
    value: string
    /** The choice card title, e.g. Request phase. */
    label: string
    /** One sentence on what rules in this phase act on. */
    description: string
  }

  /** A policy a policy behavior can pick; `scope: 'any'` also runs in the response phase. */
  export interface RuleBuilderPolicy {
    /** The policy id. */
    value: string
    /** The policy name. */
    label: string
    /** request, or any. */
    scope: string
  }

  /** The option lists the select arguments read; each left out uses the sample list. */
  export interface RuleBuilderSources {
    /** Options per select argument source, keyed by source (`cache-settings`, `services`). */
    options?: Record<string, SelectOptionItem[]>
    /** The policies a policy behavior picks from. */
    policies?: RuleBuilderPolicy[]
    /** The variables every phase offers to a condition. */
    variables?: string[]
    /** The variables only one phase offers, keyed by phase. */
    phaseVariables?: Record<string, string[]>
    /** The network lists an is-in-list or is-not-in-list condition picks from. */
    networkLists?: SelectOptionItem[]
  }

  export interface RuleBuilderProps {
    /** The rule to edit: the drawer becomes Edit rule with the phase locked. Left out, it adds a new rule. */
    rule?: RuleBuilderRule | null
    /** The save is in flight: the form locks and Save spins; when it ends with no error the drawer closes. */
    loading?: boolean
    /** Why the save failed, shown in the danger alert at the top of the drawer; the form is kept. */
    error?: string
    /** The drawer starts open when `v-model:open` is not bound. */
    defaultOpen?: boolean
    /** The phases a rule can run in; one phase shows it locked. Left out, an application's request and response. */
    phases?: RuleBuilderPhase[]
    /** The option lists for select arguments, variables and network lists. */
    sources?: RuleBuilderSources
    /** Shows the rule without editing: every field is locked, Save and Delete rule are gone and Cancel reads Close. */
    readonly?: boolean
    /** Renders the Add rule or Edit rule trigger; false when the app opens the drawer through `v-model:open`. */
    trigger?: boolean
  }

  const props = withDefaults(defineProps<RuleBuilderProps>(), {
    rule: null,
    loading: false,
    error: '',
    defaultOpen: false,
    phases: () => PHASES,
    sources: () => ({}),
    readonly: false,
    trigger: true
  })

  const emit = defineEmits<{
    submit: [event: Event, values: RuleBuilderRule]
    delete: [event: Event, rule: RuleBuilderRule]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  if (props.defaultOpen && !open.value) open.value = true
  const editing = computed(() => props.rule !== null)

  const { newCondition, newBehavior, blankForm, formFor } = createIds()

  const form = reactive(blankForm(props.phases[0]?.value ?? ''))
  const catalog = createCatalog(() => props.sources)
  const submitted = ref(false)
  const submitting = computed(() => props.loading)
  const locked = computed(() => submitting.value || props.readonly)
  const pending = ref(false)
  const saveError = ref('')
  const nameError = computed(() => submitted.value && !form.name.trim())
  const criteriaErrors = computed(() => (submitted.value ? criteriaErrorsOf(form) : []))
  const leaveGuard = useLeaveGuard(() => form, {
    enabled: () => open.value && !locked.value,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
  const close = () => {
    leaveGuard.commit()
    open.value = false
  }
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (await leaveGuard.confirmLeave()) open.value = false
  }

  watch(
    open,
    (isOpen) => {
      if (!isOpen) return
      Object.assign(form, formFor(props.rule, props.phases[0]?.value ?? ''))
      leaveGuard.commit()
      submitted.value = false
      pending.value = false
      saveError.value = ''
    },
    { immediate: true }
  )

  const title = computed(() => {
    if (props.readonly) return 'Rule'
    return editing.value ? 'Edit rule' : 'Add rule'
  })

  watch(
    () => form.phase,
    (phase) => {
      form.behaviors.forEach((behavior, index) => {
        if (!behaviorAllowedIn(behavior.type, phase)) {
          form.behaviors[index] = { type: 'deliver', id: behavior.id }
          return
        }
        const argument = behaviorArgument(behavior.type)
        if (argument?.kind !== 'select') return
        const stillOffered = catalog
          .behaviorOptions(argument.source, phase)
          .some((option) => option.value === behavior[argument.field])
        if (!stillOffered) behavior[argument.field] = ''
      })
    }
  )
  const formEl = ref<HTMLFormElement | null>(null)

  watch(
    () => props.error,
    (message) => {
      if (open.value) saveError.value = message
    }
  )

  watch(
    () => props.loading,
    (now, was) => {
      if (!was || now || !pending.value) return
      pending.value = false
      if (props.error) {
        saveError.value = props.error
        return
      }
      close()
    }
  )
  const remove = (event: Event) => {
    if (props.rule) emit('delete', event, props.rule)
  }

  const submit = async (event: Event) => {
    submitted.value = true
    if (locked.value) return
    if (!isValid(form)) {
      nextTick(() =>
        formEl.value
          ?.querySelector<HTMLElement>(
            ':is(input, textarea, button)[aria-invalid="true"], :is(input, textarea, button)[aria-required="true"]'
          )
          ?.focus()
      )
      return
    }
    saveError.value = ''
    emit('submit', event, valuesOf(form))
    await nextTick()
    if (props.loading) {
      pending.value = true
      return
    }
    if (props.error) {
      saveError.value = props.error
      return
    }
    close()
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: 'Save rule',
    group: 'Drawer',
    element: formEl,
    when: () => open.value && !locked.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerTrigger v-if="trigger">
      <Button
        v-if="editing"
        label="Edit rule"
        icon="az az-pencil"
        variant="outline"
        size="medium"
      />
      <div
        v-else
        class="w-full md:w-fit"
      >
        <Button
          label="Add rule"
          icon="az az-plus"
          variant="outline"
          size="medium"
          class="w-full"
        />
      </div>
    </DrawerTrigger>
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              Choose when this rule runs and what it does.
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <div
            v-if="saveError"
            class="mb-(--spacing-md)"
          >
            <Alert
              severity="danger"
              :label="saveError"
              data-testid="rule-builder-save-error"
            />
          </div>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="locked"
          >
            <legend class="sr-only">{{ title }}</legend>
            <RuleGeneral
              v-model:name="form.name"
              v-model:description="form.description"
              :phase="form.phase"
              @update:phase="(value: string) => (form.phase = value)"
              :phases="phases"
              :editing="editing"
              :disabled="locked"
              :name-error="nameError"
            />

            <RuleCriteria
              v-model:criteria="form.criteria"
              :phase="form.phase"
              :disabled="locked"
              :errors="criteriaErrors"
              :new-item="newCondition"
              :catalog="catalog"
            />

            <RuleBehaviors
              v-model:behaviors="form.behaviors"
              :phase="form.phase"
              :disabled="locked"
              :submitted="submitted"
              :new-item="newBehavior"
              :catalog="catalog"
            />

            <SettingsGroup
              label="Status"
              hint="An inactive rule stays in the list and in its place in the order, but is skipped at runtime."
            >
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      title="Active"
                      description="Turn the rule on right after it is created."
                      variant="compact"
                    >
                      <Switch
                        v-model="form.active"
                        aria-label="Active"
                        :disabled="locked"
                      />
                    </SettingsRow>
                  </Item.List>
                </template>
              </Card>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              v-if="editing && !readonly"
              type="button"
              label="Delete rule"
              variant="ghost"
              size="medium"
              icon="az az-trash"
              class="me-auto"
              :disabled="submitting"
              @click="remove"
            />
            <Button
              type="button"
              :label="readonly ? 'Close' : 'Cancel'"
              variant="outline"
              size="medium"
              :disabled="submitting"
              @click="requestOpen(false)"
            />
            <Button
              key="button-2"
              v-if="!readonly"
              variant="primary"
              size="medium"
              :loading="submitting"
              type="submit"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              Save
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <RuleLeaveDialog :guard="leaveGuard" />
</template>
```

## `sample.ts`

```ts
import type { RuleBuilderRule } from './edit-rule-builder.vue'

export const sampleRule: RuleBuilderRule = {
  name: 'Docs rewrite',
  description: 'Rewrites the docs path and caches it as a static asset.',
  phase: 'request',
  criteria: [[{ variable: '${uri}', operator: 'matches', argument: '/docs/*' }]],
  behaviors: [
    { type: 'rewrite-request', target: '/documentation${uri}' },
    { type: 'set-cache-policy', cacheId: 'cs-static' }
  ],
  active: true
}
```

## `lib/rule-behavior-data.ts`

```ts
import type { SelectOptionItem } from '@aziontech/ui/select'

type ArgumentInput = { field: string; placeholder: string; label: string }
export type BehaviorArgument =
  | ({ kind: 'text' } & ArgumentInput)
  | { kind: 'select'; field: string; source: string; label: string }
  | { kind: 'group'; fields: ArgumentInput[] }
type BehaviorDefinition = {
  value: string
  label: string
  phases: string[]
  argument: BehaviorArgument | null
}
export type Condition = { variable: string; id: string; operator: string; argument: string }
export type RuleBehavior = { type: string; id: string; [field: string]: string }

export const PHASES = [
  {
    value: 'request',
    label: 'Request phase',
    description: 'Configure the requests the service receives.'
  },
  {
    value: 'response',
    label: 'Response phase',
    description: 'Configure the responses sent back to clients.'
  }
]
export const OPERATORS = [
  { value: 'is-equal', label: 'is equal' },
  { value: 'is-not-equal', label: 'is not equal' },
  { value: 'starts-with', label: 'starts with' },
  { value: 'does-not-start-with', label: 'does not start with' },
  { value: 'matches', label: 'matches' },
  { value: 'does-not-match', label: 'does not match' },
  { value: 'exists', label: 'exists' },
  { value: 'does-not-exist', label: 'does not exist' },
  { value: 'is-in-list', label: 'is in network list' },
  { value: 'is-not-in-list', label: 'is not in network list' }
]
export const LIST_OPERATORS = ['is-in-list', 'is-not-in-list']
export const networkLists: SelectOptionItem[] = [
  { value: '3301', label: 'office-ips' },
  { value: '3302', label: 'blocked-countries' },
  { value: '3303', label: 'partner-asns' }
]
export const catalog: BehaviorDefinition[] = [
  {
    value: 'add-request-cookie',
    label: 'Add Request Cookie',
    phases: ['request'],
    argument: { kind: 'text', field: 'target', placeholder: 'cookie-name=value', label: 'Cookie' }
  },
  {
    value: 'add-request-header',
    label: 'Add Request Header',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'header-name: value',
      label: 'Header'
    }
  },
  {
    value: 'add-response-cookie',
    label: 'Add Response Cookie',
    phases: ['response'],
    argument: { kind: 'text', field: 'target', placeholder: 'cookie-name=value', label: 'Cookie' }
  },
  {
    value: 'add-response-header',
    label: 'Add Response Header',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'header-name: value',
      label: 'Header'
    }
  },
  {
    value: 'apply-policy',
    label: 'Apply Policy',
    phases: ['request', 'response'],
    argument: { kind: 'select', field: 'policyId', source: 'policies', label: 'Policy' }
  },
  {
    value: 'bypass-cache',
    label: 'Bypass Cache',
    phases: ['request'],
    argument: null
  },
  {
    value: 'capture-match-groups',
    label: 'Capture Match Groups',
    phases: ['request', 'response'],
    argument: {
      kind: 'group',
      fields: [
        {
          field: 'capturedArray',
          placeholder: 'Captured array name',
          label: 'Captured array'
        },
        { field: 'subject', placeholder: 'Subject', label: 'Subject' },
        { field: 'regex', placeholder: 'Regex', label: 'Regex' }
      ]
    }
  },
  {
    value: 'deliver',
    label: 'Deliver',
    phases: ['request', 'response'],
    argument: null
  },
  {
    value: 'deny',
    label: 'Deny (403 Forbidden)',
    phases: ['request'],
    argument: null
  },
  {
    value: 'enable-gzip',
    label: 'Enable Gzip',
    phases: ['request', 'response'],
    argument: null
  },
  {
    value: 'filter-request-cookie',
    label: 'Filter Request Cookie',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'cookie-name or cookie-name=cookie-value',
      label: 'Cookie'
    }
  },
  {
    value: 'filter-request-header',
    label: 'Filter Request Header',
    phases: ['request'],
    argument: { kind: 'text', field: 'target', placeholder: 'header-name', label: 'Header' }
  },
  {
    value: 'filter-response-cookie',
    label: 'Filter Response Cookie',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'cookie-name or cookie-name=cookie-value',
      label: 'Cookie'
    }
  },
  {
    value: 'filter-response-header',
    label: 'Filter Response Header',
    phases: ['response'],
    argument: { kind: 'text', field: 'target', placeholder: 'header-name', label: 'Header' }
  },
  {
    value: 'forward-cookies',
    label: 'Forward Cookies',
    phases: ['request'],
    argument: null
  },
  {
    value: 'no-content',
    label: 'No Content (204)',
    phases: ['request'],
    argument: null
  },
  {
    value: 'optimize-images',
    label: 'Optimize Images',
    phases: ['request'],
    argument: null
  },
  {
    value: 'redirect-http-to-https',
    label: 'Redirect HTTP to HTTPS',
    phases: ['request'],
    argument: null
  },
  {
    value: 'redirect-301',
    label: 'Redirect To (301 Moved Permanently)',
    phases: ['request', 'response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'https://example.com${uri}',
      label: 'Location'
    }
  },
  {
    value: 'redirect-302',
    label: 'Redirect To (302 Found)',
    phases: ['request', 'response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholder: 'https://example.com${uri}',
      label: 'Location'
    }
  },
  {
    value: 'rewrite-request',
    label: 'Rewrite Request',
    phases: ['request'],
    argument: { kind: 'text', field: 'target', placeholder: 'URL-path', label: 'Path' }
  },
  {
    value: 'route-to-service',
    label: 'Route to Service',
    phases: ['request'],
    argument: { kind: 'select', field: 'serviceId', source: 'services', label: 'Service' }
  },
  {
    value: 'set-cache-policy',
    label: 'Set Cache Policy',
    phases: ['request'],
    argument: {
      kind: 'select',
      field: 'cacheId',
      source: 'cache-settings',
      label: 'Cache policy'
    }
  }
]
export const variables = [
  '${arg_}',
  '${args}',
  '${cookie_}',
  '${domain}',
  '${geoip_city}',
  '${geoip_city_continent_code}',
  '${geoip_city_country_code}',
  '${geoip_city_country_name}',
  '${geoip_continent_code}',
  '${geoip_country_code}',
  '${geoip_country_name}',
  '${geoip_region}',
  '${geoip_region_name}',
  '${host}',
  '${http_}',
  '${remote_addr}',
  '${remote_port}',
  '${remote_user}',
  '${request}',
  '${request_body}',
  '${request_method}',
  '${request_uri}',
  '${scheme}',
  '${uri}'
]
export const phaseVariables: Record<string, string[]> = {
  request: ['${server_addr}', '${server_port}'],
  response: [
    '${sent_http_name}',
    '${status}',
    '${tcpinfo_rtt}',
    '${upstream_addr}',
    '${upstream_cookie_}',
    '${upstream_http_}',
    '${upstream_status}'
  ]
}
export const policies = [
  { value: '4021884', label: 'auth-check', scope: 'request' },
  { value: '4021885', label: 'rate-limit', scope: 'request' },
  { value: '4021886', label: 'geo-routing', scope: 'request' },
  { value: '4021887', label: 'ab-test-split', scope: 'request' },
  { value: '4021890', label: 'security-headers', scope: 'any' }
]
export const sources: Record<string, SelectOptionItem[]> = {
  'cache-settings': [
    { value: 'cs-default', label: 'Default Cache' },
    { value: 'cs-static', label: 'Static Assets' }
  ],
  services: [
    { value: '7710021', label: 'api-primary' },
    { value: '7710022', label: 'static-assets' },
    { value: '7710023', label: 'api-failover' },
    { value: '7710024', label: 'uploads' },
    { value: '7710025', label: 'live-events' },
    { value: '7710026', label: 'legacy-cms' },
    { value: '7710027', label: 'docs-static' }
  ]
}
```

## `lib/rule-catalog.ts`

```ts
import type { SelectOptionItem } from '@aziontech/ui/select'

import type { RuleBuilderSources } from '../edit-rule-builder.vue'
import {
  catalog,
  LIST_OPERATORS,
  networkLists,
  OPERATORS,
  phaseVariables,
  policies,
  sources as sampleOptions,
  variables
} from './rule-behavior-data'

const byValue = Object.fromEntries(catalog.map((behavior) => [behavior.value, behavior]))

export const operatorLabel = (value: string) =>
  OPERATORS.find((o) => o.value === value)?.label ?? ''
export const takesArgument = (operator: string) =>
  operator !== 'exists' && operator !== 'does-not-exist'
export const takesNetworkList = (operator: string) => LIST_OPERATORS.includes(operator)
export const behaviorLabel = (value: string) => byValue[value]?.label ?? ''
export const behaviorArgument = (value: string) => byValue[value]?.argument ?? null
export const behaviorsFor = (phase: string) =>
  catalog.filter((behavior) => behavior.phases.includes(phase))
export const behaviorAllowedIn = (value: string, phase: string) =>
  Boolean(byValue[value]?.phases.includes(phase))
export const isTerminalBehavior = (value: string | undefined) =>
  ['deliver', 'deny', 'no-content', 'redirect-301', 'redirect-302'].includes(value ?? '')
export const behaviorArgumentNote = (source: string, phase: string) =>
  source === 'policies' && phase === 'response'
    ? 'Only policies scoped to any phase run in the response phase.'
    : ''

export type RuleCatalog = ReturnType<typeof createCatalog>

export const createCatalog = (read: () => RuleBuilderSources) => {
  const behaviorOptions = (source: string, phase: string): SelectOptionItem[] => {
    if (source === 'policies') {
      return (read().policies ?? policies)
        .filter((policy) => phase !== 'response' || policy.scope === 'any')
        .map(({ value, label }) => ({ value, label }))
    }
    return read().options?.[source] ?? sampleOptions[source] ?? []
  }
  const variablesFor = (phase: string) =>
    [
      ...(read().variables ?? variables),
      ...((read().phaseVariables ?? phaseVariables)[phase] ?? [])
    ]
      .sort((a, b) => a.localeCompare(b))
      .map((value) => ({ value }))
  const networkListOptions = () => read().networkLists ?? networkLists
  return { behaviorOptions, variablesFor, networkListOptions }
}
```

## `lib/rule-form.ts`

```ts
import type { RuleBuilderRule } from '../edit-rule-builder.vue'
import type { Condition, RuleBehavior } from './rule-behavior-data'
import { behaviorArgument } from './rule-catalog'

export type RuleForm = {
  name: string
  description: string
  phase: string
  criteria: Condition[][]
  behaviors: RuleBehavior[]
  active: boolean
}

export const criteriaColumns = [
  { key: 'variable', label: 'Variable', required: true },
  { key: 'operator', label: 'Operator' },
  { key: 'argument', label: 'Argument' }
]

export const behaviorColumns = [
  { key: 'type', label: 'Behavior', required: true },
  { key: 'argument', label: 'Argument' }
]

export const createIds = () => {
  let nextId = 0
  const uid = () => String((nextId += 1))
  const newCondition = (): Condition => ({
    variable: '',
    id: uid(),
    operator: 'is-equal',
    argument: ''
  })
  const newBehavior = (): RuleBehavior => ({ type: 'deliver', id: uid() })
  const blankForm = (phase: string): RuleForm => ({
    name: '',
    description: '',
    phase,
    criteria: [[newCondition()]],
    behaviors: [newBehavior()],
    active: true
  })
  const formFor = (seed: RuleBuilderRule | null, phase: string): RuleForm =>
    !seed
      ? blankForm(phase)
      : {
          name: seed.name,
          description: seed.description,
          phase: seed.phase,
          criteria: seed.criteria.map((group) =>
            group.map((condition) => ({ ...condition, id: uid() }))
          ),
          behaviors: seed.behaviors.map((behavior) => ({ ...behavior, id: uid() })),
          active: seed.active
        }
  return { newCondition, newBehavior, blankForm, formFor }
}

export const valuesOf = (form: RuleForm): RuleBuilderRule => ({
  name: form.name.trim(),
  description: form.description,
  phase: form.phase,
  criteria: form.criteria.map((group) =>
    group.map(({ variable, operator, argument }) => ({ variable, operator, argument }))
  ),
  behaviors: form.behaviors.map(({ id: _id, ...behavior }) => behavior),
  active: form.active
})

const behaviorFilled = (behavior: RuleBehavior) => {
  const argument = behaviorArgument(behavior.type)
  if (!argument) return true
  const fields = argument.kind === 'group' ? argument.fields : [argument]
  return fields.every(({ field }) => String(behavior[field] ?? '').trim())
}

export const isValid = (form: RuleForm) =>
  Boolean(form.name.trim()) &&
  form.criteria.every((group) => group.every((condition) => condition.variable.trim())) &&
  form.behaviors.length > 0 &&
  form.behaviors.every(behaviorFilled)

export const criteriaErrorsOf = (form: RuleForm) =>
  form.criteria.map((group) =>
    group.map((condition) =>
      condition.variable.trim() ? {} : { variable: 'Enter the variable to compare.' }
    )
  )
```

## `parts/rule-behaviors.vue`

```ts
<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Card from '@aziontech/ui/card'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed, reactive } from 'vue'

  import type { RuleBehavior } from '../lib/rule-behavior-data'
  import {
    behaviorArgument,
    behaviorArgumentNote,
    behaviorLabel,
    behaviorsFor,
    isTerminalBehavior,
    type RuleCatalog
  } from '../lib/rule-catalog'
  import { behaviorColumns } from '../lib/rule-form'

  const props = defineProps<{
    phase: string
    disabled: boolean
    submitted: boolean
    newItem: () => RuleBehavior
    catalog: RuleCatalog
  }>()

  const behaviors = defineModel<RuleBehavior[]>('behaviors', { required: true })

  const behaviorsForPhase = computed(() =>
    behaviorsFor(props.phase).map(({ value, label }) => ({ value, label }))
  )
  const behaviorQuery = reactive<Record<string, string>>({})
  const behaviorMatches = (id: string) => {
    const query = (behaviorQuery[id] ?? '').trim().toLowerCase()
    if (!query) return behaviorsForPhase.value
    return behaviorsForPhase.value.filter((option) => option.label.toLowerCase().includes(query))
  }
  const onBehaviorPanel = (id: string, isOpen: boolean) => {
    if (!isOpen) behaviorQuery[id] = ''
  }
  const optionsFor = (source: string) => props.catalog.behaviorOptions(source, props.phase)
  const optionLabelIn = (source: string, value: unknown) =>
    optionsFor(source).find((option) => option.value === value)?.label ?? ''
  const setBehaviorType = (index: number, type: string) => {
    if (behaviors.value[index].type === type) return
    behaviors.value[index] = { type, id: behaviors.value[index].id }
  }
  const argumentMissing = (behavior: RuleBehavior, field: string) =>
    props.submitted && !String(behavior[field] ?? '').trim()
  const lastBehaviorEnds = computed(() =>
    isTerminalBehavior(behaviors.value[behaviors.value.length - 1]?.type)
  )
</script>

<template>
  <SettingsGroup
    label="Behaviors"
    hint="What the rule does when its criteria are met, run top to bottom in this order."
  >
    <Card :padded="false">
      <template #default>
        <div
          class="transition-[height] duration-moderate-02 ease-productive-entrance data-resizing:overflow-hidden motion-reduce:transition-none"
        >
          <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md)">
            <div class="flex items-center gap-(--spacing-xs)">
              <span class="text-overline-sm text-(--text-muted)">Then</span>
              <span class="h-px flex-1 bg-(--border-default)" />
            </div>

            <AttributeEditor
              v-model:items="behaviors"
              :definition="behaviorColumns"
              :new-item="newItem"
              :limit="10"
              :min-items="1"
              :add-disabled="lastBehaviorEnds"
              :disabled="disabled"
              reorderable
              size="large"
              add-button-label="Add behavior"
              remove-button-label="Remove behavior"
              aria-label="Behaviors"
            >
              <template #cell-type="{ item, index }">
                <Select
                  :model-value="item.type"
                  size="large"
                  class="w-full"
                  :disabled="disabled"
                  :display-value="behaviorLabel"
                  @update:model-value="setBehaviorType(index, $event)"
                  @update:open="onBehaviorPanel(item.id, $event)"
                >
                  <Select.Trigger />
                  <Select.Content>
                    <template #search>
                      <Input
                        v-model="behaviorQuery[item.id]"
                        size="medium"
                        class="w-full"
                        placeholder="Search behaviors"
                        aria-label="Search behaviors"
                      >
                        <template #leading>
                          <i
                            class="az az-search"
                            aria-hidden="true"
                          />
                        </template>
                      </Input>
                    </template>
                    <Select.Item
                      v-for="option in behaviorMatches(item.id)"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </Select.Item>
                    <p
                      v-if="!behaviorMatches(item.id).length"
                      class="px-(--spacing-sm) py-(--spacing-xs) text-body-sm text-(--text-muted)"
                    >
                      No behavior matches “{{ behaviorQuery[item.id] }}”.
                    </p>
                  </Select.Content>
                </Select>
              </template>
              <template #cell-argument="{ item, index }">
                <template
                  v-for="argument in [behaviorArgument(item.type)]"
                  :key="item.type"
                >
                  <Input
                    key="input-1"
                    v-if="argument?.kind === 'text'"
                    v-model="behaviors[index][argument.field]"
                    size="large"
                    class="w-full"
                    :aria-label="argument.label"
                    :placeholder="argument.placeholder"
                    :disabled="disabled"
                    required
                    :invalid="argumentMissing(item, argument.field)"
                  />
                  <div
                    v-else-if="argument?.kind === 'select'"
                    class="flex w-full flex-col gap-(--spacing-2xs)"
                  >
                    <Select
                      :options="optionsFor(argument.source)"
                      v-model="behaviors[index][argument.field]"
                      size="large"
                      class="w-full"
                      :disabled="disabled"
                      :placeholder="`Select a ${argument.label.toLowerCase()}`"
                      required
                      :invalid="argumentMissing(item, argument.field)"
                      :display-value="(value) => optionLabelIn(argument.source, value)"
                    >
                      <Select.Trigger :aria-label="argument.label" />
                      <Select.Content />
                    </Select>
                    <FieldDescription v-if="behaviorArgumentNote(argument.source, phase)">
                      {{ behaviorArgumentNote(argument.source, phase) }}
                    </FieldDescription>
                  </div>
                  <div
                    v-else-if="argument?.kind === 'group'"
                    class="flex w-full flex-col gap-(--spacing-xs)"
                  >
                    <Input
                      v-for="part in argument.fields"
                      :key="part.field"
                      v-model="behaviors[index][part.field]"
                      size="large"
                      class="w-full"
                      :aria-label="part.label"
                      :placeholder="part.placeholder"
                      :disabled="disabled"
                      required
                      :invalid="argumentMissing(item, part.field)"
                    />
                  </div>
                  <Input
                    key="input-2"
                    v-else
                    model-value=""
                    size="large"
                    class="w-full"
                    placeholder="No argument"
                    disabled
                  />
                </template>
              </template>
              <template
                v-if="lastBehaviorEnds"
                #info
              >
                {{ behaviorLabel(behaviors[behaviors.length - 1].type) }} ends the rule. Nothing
                after it runs.
              </template>
            </AttributeEditor>
          </div>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/rule-criteria.vue`

```ts
<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Combobox from '@aziontech/ui/combobox'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import { type Condition, OPERATORS } from '../lib/rule-behavior-data'
  import {
    operatorLabel,
    type RuleCatalog,
    takesArgument,
    takesNetworkList
  } from '../lib/rule-catalog'
  import { criteriaColumns } from '../lib/rule-form'

  const props = defineProps<{
    phase: string
    disabled: boolean
    errors: Record<string, string | undefined>[][]
    newItem: () => Condition
    catalog: RuleCatalog
  }>()

  const criteria = defineModel<Condition[][]>('criteria', { required: true })

  const variablesForPhase = computed(() => props.catalog.variablesFor(props.phase))
  const networkListLabel = (value: unknown) =>
    props.catalog.networkListOptions().find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <SettingsGroup
    label="Criteria"
    hint="The conditions that decide whether the rule runs. Every condition in a group must match, and any one group is enough. A variable reads a request value, for example ${uri}."
  >
    <AttributeEditor
      v-model:groups="criteria"
      :definition="criteriaColumns"
      :new-item="newItem"
      :errors="errors"
      :limit="10"
      :group-limit="5"
      :min-items="1"
      :disabled="disabled"
      reorderable
      size="large"
      add-button-label="Add condition"
      add-group-label="Add OR group"
      remove-button-label="Remove condition"
      aria-label="Criteria"
    >
      <template #cell-variable="{ value, update, invalid }">
        <div class="contents">
          <Combobox
            :model-value="value"
            :options="variablesForPhase"
            size="large"
            placeholder="Search variables"
            no-match="No variable matches. Type the one you need."
            required
            :invalid="invalid"
            :disabled="disabled"
            @update:model-value="update"
          />
        </div>
      </template>
      <template #cell-operator="{ value, update }">
        <Select
          :options="OPERATORS"
          :model-value="value"
          size="large"
          class="w-full"
          :disabled="disabled"
          :display-value="operatorLabel"
          @update:model-value="update"
        >
          <Select.Trigger />
          <Select.Content />
        </Select>
      </template>
      <template #cell-argument="{ item, value, update }">
        <Select
          v-if="takesNetworkList(item.operator)"
          key="network-list"
          :options="catalog.networkListOptions()"
          :model-value="value"
          size="large"
          class="w-full"
          placeholder="Select a network list"
          :disabled="disabled"
          :display-value="networkListLabel"
          @update:model-value="update"
        >
          <Select.Trigger aria-label="Network list" />
          <Select.Content />
        </Select>
        <Input
          v-else-if="takesArgument(item.operator)"
          key="argument"
          :model-value="value"
          size="large"
          class="w-full"
          autocomplete="off"
          :spellcheck="false"
          :disabled="disabled"
          @update:model-value="update"
        />
        <Input
          v-else
          key="no-argument"
          model-value=""
          size="large"
          class="w-full"
          placeholder="No argument"
          disabled
        />
      </template>
    </AttributeEditor>
  </SettingsGroup>
</template>
```

## `parts/rule-general.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import type { RuleBuilderPhase } from '../edit-rule-builder.vue'

  const props = defineProps<{
    phases: RuleBuilderPhase[]
    editing: boolean
    disabled: boolean
    nameError: boolean
  }>()

  const name = defineModel<string>('name', { required: true })
  const description = defineModel<string>('description', { required: true })
  const phase = defineModel<string>('phase', { required: true })

  const lockedPhase = computed(() =>
    props.editing || props.phases.length < 2
      ? (props.phases.find((option) => option.value === phase.value) ?? props.phases[0])
      : null
  )
</script>

<template>
  <SettingsGroup
    label="General"
    hint="Names the rule in the list and in the deployment log."
  >
    <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <Field
        :disabled="disabled"
        required
        :invalid="nameError"
      >
        <Field.Label for="rule-name">Name</Field.Label>
        <Input
          id="rule-name"
          v-model="name"
          size="large"
          placeholder="My rule"
        />
        <Field.Error v-if="nameError">Name is required.</Field.Error>
      </Field>

      <Field :disabled="disabled">
        <Field.Label for="rule-description">Description</Field.Label>
        <Input
          id="rule-description"
          v-model="description"
          size="large"
          placeholder="Optional"
        />
        <Field.Description
          >For whoever reads this rule next. It never affects what the rule does.</Field.Description
        >
      </Field>
    </div>
  </SettingsGroup>

  <SettingsGroup
    label="Phase"
    hint="When the rule runs. Each phase is a separate program, and rules in different phases never interleave."
  >
    <Card :padded="false">
      <template #default>
        <div class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)">
          <Item
            v-if="lockedPhase"
            data-testid="edit-rule-builder__phase"
          >
            <Item.Content>
              <Item.Title>{{ lockedPhase.label }}</Item.Title>
              <Item.Description>{{ lockedPhase.description }}</Item.Description>
            </Item.Content>
          </Item>
          <RadioGroup
            v-else
            v-model="phase"
            variant="card"
            name="rule-phase"
            aria-label="Phase"
            :disabled="disabled"
          >
            <RadioGroup.Item
              v-for="option in phases"
              :key="option.value"
              :value="option.value"
              :description="option.description"
              >{{ option.label }}</RadioGroup.Item
            >
          </RadioGroup>
          <FieldDescription v-if="editing && phases.length > 1"
            >A rule’s phase is set when it is created. Create a rule in another phase to run these
            behaviors there.</FieldDescription
          >
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/rule-leave-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'

  export interface RuleLeaveDialogProps {
    /** The leave guard of the rule drawer's form. */
    guard: Pick<
      UseUnsavedChangesReturn<unknown>,
      'dialogProps' | 'labels' | 'savable' | 'keepEditing' | 'discardAndLeave' | 'saveAndLeave'
    >
  }

  defineProps<RuleLeaveDialogProps>()
</script>

<template>
  <ConfirmDialog
    v-bind="guard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        :disabled="guard.dialogProps.value.loading"
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="outline"
        size="medium"
        :disabled="guard.dialogProps.value.loading"
        @click="guard.discardAndLeave"
      />
      <Button
        v-if="guard.savable.value"
        :label="guard.labels.value.save"
        variant="primary"
        size="medium"
        :loading="guard.dialogProps.value.loading"
        @click="guard.saveAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
```
