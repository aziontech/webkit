# EditRuleBuilder (`edit/edit-rule-builder`)

> A rule builder drawer, the richest form pattern: a large right-side drawer with General, Phase, Criteria, Behaviors and Status sections over a single Save in the footer. Name shows the Required marker from the start and turns invalid only after Save is pressed with it empty. Criteria are an `AttributeEditor` in grouped mode: AND groups of variable, operator and argument rows joined by OR, the variable a `Combobox` of the phase's variables, with Add condition, Add OR group, limits and announcements from the editor, and conditions and groups that reorder by grip, Move up and Move down, or Alt+Arrow keys (`reorderable`); behaviors are a second `AttributeEditor` (list mode, `reorderable`, up to 10) labelled Then, whose argument cell follows the behavior picked from a searchable list filtered by phase; Add behavior waits while the last behavior ends the rule. Every form resets when the drawer opens, so its content stays in place while it closes. A resource’s Rules tab opens it as Add rule or Edit rule. A save that fails keeps the drawer open with a danger `Alert`. Built from `SettingsGroup`, `SettingsRow`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `FieldDescription`, `Select`, `AttributeEditor`, `Combobox`, `RadioGroup` choice cards (`variant="card"`), `Card`, `Item`, `Switch`, `Alert` and `Button`.

- Surface: app
- Source: `blocks/edit/edit-rule-builder/edit-rule-builder.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-rule-builder")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [Field](../../components/field.md), `FieldDescription`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [RadioGroup](../../components/radio-group.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), `use-shortcuts`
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

A right-side `Drawer` at `size="large"`. The `DrawerTrigger` wraps an outlined medium `Add rule` `Button` that fills the width on a phone. `DrawerContent` holds one `form` named like the title; `PanelHeader` carries the `DrawerTitle` and the drawer's own close button, and `PanelBody` scrolls the five sections. The form resets each time the drawer opens, so content stays in place while it closes. See `skills/azion-ui-create-surface`.

### B. General — `SettingsGroup`, `Field`, `Input` (required)

A `SettingsGroup` with a hint, holding two `Field`s with large `Input`s: Name, which shows "Name is required." only after Save is pressed with it empty, and an optional Description. Fields are disabled while saving.

### C. Phase — `SettingsGroup`, `Card`, `RadioGroup`, `FieldDescription` (optional)

Request and Response as choice cards: a flush `Card` holding a `RadioGroup` with `variant="card"`, each option with a title and a one-line description. When editing, the phase is locked and a `FieldDescription` explains why.

### D. Criteria — `SettingsGroup`, `AttributeEditor` (grouped), `Combobox`, `Select`, `Input` (required)

An `AttributeEditor` in grouped mode (`v-model:groups`), large, named "Criteria": each group is an AND group of condition rows, groups are joined by an "or" `Separator`, and the editor draws the labels, Add condition under each group, Add OR group at the end, Remove condition per row, the limits (10 conditions per group, 5 groups), focus after add and remove, and the polite "Item n added" and "Item n removed" announcements. Its cells are replaced through `cell-<key>` slots: the variable is a `Combobox` of the variables of the chosen phase that also takes a typed one, the operator a `Select`, and the argument an `Input` that turns into a disabled "No argument" field for exists and does not exist. `min-items="1"` keeps one condition. A missing variable shows "Enter the variable to compare." under it, only after Save, through the editor's `errors`. `reorderable` lets conditions and whole OR groups move by their grip, with Move up and Move down, or with Alt+Arrow Up and Alt+Arrow Down inside a row; the editor announces each move. Conditions are evaluated in the order shown, so the cheapest or most selective one goes first.

### E. Behaviors — `SettingsGroup`, `Card`, `AttributeEditor`, `Select`, `Input`, `FieldDescription` (required)

A Then list run top to bottom, drawn by a second `AttributeEditor` in list mode (`v-model:items`, large, `reorderable`, `limit` 10, `min-items` 1) named "Behaviors" with Behavior and Argument columns. The `cell-type` slot is a behavior `Select` with its own search `Input`, listing only behaviors valid in the chosen phase; the `cell-argument` slot is the `Input`, `Select` or group of `Input`s that the behavior takes (a disabled "No argument" field when it takes none), with a `FieldDescription` where the argument needs one. The editor owns the grip, Move up and Move down, Alt+Arrow keys, Remove behavior, the limit text, focus and announcements; Add behavior is disabled while the last behavior ends the rule, and the `info` slot says so ("Deliver ends the rule. Nothing after it runs.").

### F. Status — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Switch` (required)

A flush `Card` with an `Item.List` holding one `SettingsRow` titled Active with a `Switch`. The hint says an inactive rule keeps its place in the order and is skipped at runtime.

### G. Footer — `PanelFooter`, `Button`, `Alert` (required)

`PanelFooter` with an outlined medium Cancel `Button`, which closes the drawer and is disabled while saving, then the primary medium Save `Button` at the end (OD-1129-9), which submits the form and shows its loading state. Save emits `submit` with the values. A save that fails (`error` set) keeps the drawer open with every field and a danger `Alert` at the top of `PanelBody` holding that message ("Rule not saved. You are offline; check your connection and save again."); Save retries.

### H. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ Enter to submit, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the rule it edits through props and emits the values on Save; it fetches nothing and saves nothing. `RuleBuilderRule`, `RuleBuilderCondition`, `RuleBuilderBehavior` and `RuleBuilderProps` are exported from `edit-rule-builder.vue`, and `sample.ts` holds the sample rule the Composed state edits.

| Prop          | Type                      | What it does                                                                                                |
| ------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `rule`        | `RuleBuilderRule \| null` | The rule to edit: the drawer becomes Edit rule with the phase locked. Left out, the drawer adds a new rule. |
| `loading`     | `boolean`                 | The save is in flight: the form locks and Save spins. When it turns off with no `error`, the drawer closes. |
| `error`       | `string`                  | Why the save failed, in the danger `Alert` at the top of the drawer; the form is kept so Save retries.      |
| `defaultOpen` | `boolean`                 | The drawer starts open.                                                                                     |

| Event    | Payload           | When                                                                      |
| -------- | ----------------- | ------------------------------------------------------------------------- |
| `submit` | `(event, values)` | Save passed validation; `values` is the whole rule, without internal ids. |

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

- **Translate or reword through `labels`:** every string lives in `lib/rule-builder-copy.ts`; pass `labels` with any key (`{ addRule: 'Adicionar regra' }`) to replace it.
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
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from './lib/rule-builder-copy'
  import {
    behaviorAllowedIn,
    behaviorArgument,
    behaviorOptions,
    phaseOptions
  } from './lib/rule-catalog'
  import { createIds, criteriaErrorsOf, isValid, valuesOf } from './lib/rule-form'
  import RuleBehaviors from './parts/rule-behaviors.vue'
  import RuleCriteria from './parts/rule-criteria.vue'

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
    /** request or response. */
    phase: string
    /** Groups of conditions: every condition in a group must match, any one group is enough. */
    criteria: RuleBuilderCondition[][]
    /** What the rule does, top to bottom. */
    behaviors: RuleBuilderBehavior[]
    /** Whether the rule runs. */
    active: boolean
  }

  export interface RuleBuilderProps {
    /** The rule to edit: the drawer becomes Edit rule with the phase locked. Left out, it adds a new rule. */
    rule?: RuleBuilderRule | null
    /** The save is in flight: the form locks and Save spins; when it ends with no error the drawer closes. */
    loading?: boolean
    /** Why the save failed, shown in the danger alert at the top of the drawer; the form is kept. */
    error?: string
    /** The drawer starts open. */
    defaultOpen?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: RuleBuilderLabels
  }

  /** The drawer's own copy; any key replaces the English default. */
  export type RuleBuilderLabels = Partial<RuleBuilderCopy>

  const props = withDefaults(defineProps<RuleBuilderProps>(), {
    rule: null,
    loading: false,
    error: '',
    defaultOpen: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: RuleBuilderRule]
  }>()

  const copy = computed<RuleBuilderCopy>(() => ({ ...RULE_BUILDER_COPY, ...props.labels }))
  const phases = computed(() => phaseOptions(copy.value))
  const open = ref(props.defaultOpen)
  const editing = computed(() => props.rule !== null)

  const { newCondition, newBehavior, blankForm, formFor } = createIds()

  const form = reactive(blankForm())
  const submitted = ref(false)
  const submitting = computed(() => props.loading)
  const pending = ref(false)
  const saveError = ref('')
  const nameError = computed(() => submitted.value && !form.name.trim())
  const criteriaErrors = computed(() => (submitted.value ? criteriaErrorsOf(form, copy.value) : []))

  watch(
    open,
    (isOpen) => {
      if (!isOpen) return
      Object.assign(form, formFor(props.rule))
      submitted.value = false
      pending.value = false
      saveError.value = ''
    },
    { immediate: true }
  )

  const title = computed(() => (editing.value ? copy.value.editRule : copy.value.addRule))
  const lockedPhase = computed(() => phases.value.find((phase) => phase.value === form.phase))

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
        const stillOffered = behaviorOptions(argument.source, phase).some(
          (option) => option.value === behavior[argument.field]
        )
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
      open.value = false
    }
  )
  const submit = async (event: Event) => {
    submitted.value = true
    if (submitting.value) return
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
    open.value = false
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.saveShortcut,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !submitting.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerTrigger>
      <Button
        v-if="editing"
        :label="copy.editRule"
        icon="az az-pencil"
        variant="outline"
        size="medium"
      />
      <div
        v-else
        class="w-full md:w-fit"
      >
        <Button
          :label="copy.addRule"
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
            <p class="text-body-sm text-(--text-muted)">{{ copy.intro }}</p>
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
            :disabled="submitting"
          >
            <legend class="sr-only">{{ title }}</legend>
            <SettingsGroup
              :label="copy.generalLabel"
              :hint="copy.generalHint"
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  :disabled="submitting"
                  required
                  :invalid="nameError"
                >
                  <Field.Label for="rule-name">{{ copy.nameLabel }}</Field.Label>
                  <Input
                    id="rule-name"
                    v-model="form.name"
                    size="large"
                    :placeholder="copy.namePlaceholder"
                  />
                  <Field.Error v-if="nameError">{{ copy.nameRequired }}</Field.Error>
                </Field>

                <Field :disabled="submitting">
                  <Field.Label for="rule-description">{{ copy.descriptionLabel }}</Field.Label>
                  <Input
                    id="rule-description"
                    v-model="form.description"
                    size="large"
                    :placeholder="copy.descriptionPlaceholder"
                  />
                  <Field.Description>{{ copy.descriptionHelp }}</Field.Description>
                </Field>
              </div>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.phaseLabel"
              :hint="copy.phaseHint"
            >
              <Card :padded="false">
                <template #default>
                  <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
                    <div class="flex flex-col gap-(--spacing-xs)">
                      <Item
                        v-if="editing"
                        data-testid="edit-rule-builder__phase"
                      >
                        <Item.Content>
                          <Item.Title>{{ lockedPhase?.label }}</Item.Title>
                          <Item.Description>{{ lockedPhase?.description }}</Item.Description>
                        </Item.Content>
                      </Item>
                      <RadioGroup
                        v-else
                        v-model="form.phase"
                        variant="card"
                        name="rule-phase"
                        :aria-label="copy.phaseLabel"
                        :disabled="submitting"
                      >
                        <RadioGroup.Item
                          v-for="phase in phases"
                          :key="phase.value"
                          :value="phase.value"
                          :description="phase.description"
                          >{{ phase.label }}</RadioGroup.Item
                        >
                      </RadioGroup>
                      <FieldDescription v-if="editing">{{ copy.phaseLocked }}</FieldDescription>
                    </div>
                  </div>
                </template>
              </Card>
            </SettingsGroup>

            <RuleCriteria
              v-model:criteria="form.criteria"
              :phase="form.phase"
              :disabled="submitting"
              :errors="criteriaErrors"
              :new-item="newCondition"
              :labels="labels"
            />

            <RuleBehaviors
              v-model:behaviors="form.behaviors"
              :phase="form.phase"
              :disabled="submitting"
              :submitted="submitted"
              :new-item="newBehavior"
              :labels="labels"
            />

            <SettingsGroup
              :label="copy.statusLabel"
              :hint="copy.statusHint"
            >
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      :title="copy.activeTitle"
                      :description="copy.activeDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.active"
                        :aria-label="copy.activeTitle"
                        :disabled="submitting"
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
              type="button"
              :label="copy.cancel"
              variant="outline"
              size="medium"
              :disabled="submitting"
              @click="open = false"
            />
            <Button
              variant="primary"
              size="medium"
              :loading="submitting"
              type="submit"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ copy.save }}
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
</template>
```

## `lib/rule-builder-copy.ts`

```ts
export const RULE_BUILDER_COPY = {
  addRule: 'Add rule',
  editRule: 'Edit rule',
  intro: 'Choose when this rule runs and what it does.',
  saveShortcut: 'Save rule',
  shortcutGroup: 'Drawer',
  cancel: 'Cancel',
  save: 'Save',

  generalLabel: 'General',
  generalHint: 'Names the rule in the list and in the deployment log.',
  nameLabel: 'Name',
  namePlaceholder: 'My rule',
  nameRequired: 'Name is required.',
  descriptionLabel: 'Description',
  descriptionPlaceholder: 'Optional',
  descriptionHelp: 'For whoever reads this rule next. It never affects what the rule does.',

  phaseLabel: 'Phase',
  phaseHint:
    'When the rule runs. Request rules act on what arrives at the service; response rules act on what leaves it. The two are separate programs and never interleave.',
  phaseLocked:
    'A rule’s phase is set when it is created. Create a rule in the other phase to run these behaviors there.',
  phaseRequest: 'Request phase',
  phaseRequestDescription: 'Configure the requests the service receives.',
  phaseResponse: 'Response phase',
  phaseResponseDescription: 'Configure the responses sent back to clients.',

  criteriaLabel: 'Criteria',
  criteriaHint:
    'The conditions that decide whether the rule runs. Every condition in a group must match, and any one group is enough. A variable reads a request value, for example ${uri}.',
  addCondition: 'Add condition',
  addOrGroup: 'Add OR group',
  removeCondition: 'Remove condition',
  variableColumn: 'Variable',
  operatorColumn: 'Operator',
  argumentColumn: 'Argument',
  variablePlaceholder: 'Search variables',
  variableNoMatch: 'No variable matches. Type the one you need.',
  variableRequired: 'Enter the variable to compare.',
  noArgument: 'No argument',

  operatorIsEqual: 'is equal',
  operatorIsNotEqual: 'is not equal',
  operatorStartsWith: 'starts with',
  operatorDoesNotStartWith: 'does not start with',
  operatorMatches: 'matches',
  operatorDoesNotMatch: 'does not match',
  operatorExists: 'exists',
  operatorDoesNotExist: 'does not exist',

  behaviorsLabel: 'Behaviors',
  behaviorsHint: 'What the rule does when its criteria are met, run top to bottom in this order.',
  then: 'Then',
  behaviorColumn: 'Behavior',
  addBehavior: 'Add behavior',
  removeBehavior: 'Remove behavior',
  searchBehaviors: 'Search behaviors',
  behaviorNoMatch: (query: string) => `No behavior matches “${query}”.`,
  selectArgument: (label: string) => `Select a ${label.toLowerCase()}`,
  endsRule: (behavior: string) => `${behavior} ends the rule. Nothing after it runs.`,
  responsePoliciesNote: 'Only policies scoped to any phase run in the response phase.',

  behaviorAddRequestCookie: 'Add Request Cookie',
  behaviorAddRequestHeader: 'Add Request Header',
  behaviorAddResponseCookie: 'Add Response Cookie',
  behaviorAddResponseHeader: 'Add Response Header',
  behaviorApplyPolicy: 'Apply Policy',
  behaviorBypassCache: 'Bypass Cache',
  behaviorCaptureMatchGroups: 'Capture Match Groups',
  behaviorDeliver: 'Deliver',
  behaviorDeny: 'Deny (403 Forbidden)',
  behaviorEnableGzip: 'Enable Gzip',
  behaviorFilterRequestCookie: 'Filter Request Cookie',
  behaviorFilterRequestHeader: 'Filter Request Header',
  behaviorFilterResponseCookie: 'Filter Response Cookie',
  behaviorFilterResponseHeader: 'Filter Response Header',
  behaviorForwardCookies: 'Forward Cookies',
  behaviorNoContent: 'No Content (204)',
  behaviorOptimizeImages: 'Optimize Images',
  behaviorRedirectHttpToHttps: 'Redirect HTTP to HTTPS',
  behaviorRedirect301: 'Redirect To (301 Moved Permanently)',
  behaviorRedirect302: 'Redirect To (302 Found)',
  behaviorRewriteRequest: 'Rewrite Request',
  behaviorRouteToService: 'Route to Service',
  behaviorSetCachePolicy: 'Set Cache Policy',

  argumentCookie: 'Cookie',
  argumentHeader: 'Header',
  argumentPolicy: 'Policy',
  argumentCapturedArray: 'Captured array',
  argumentSubject: 'Subject',
  argumentRegex: 'Regex',
  argumentLocation: 'Location',
  argumentPath: 'Path',
  argumentService: 'Service',
  argumentCachePolicy: 'Cache policy',
  placeholderCookie: 'cookie-name=value',
  placeholderHeader: 'header-name: value',
  placeholderCookieFilter: 'cookie-name or cookie-name=cookie-value',
  placeholderHeaderFilter: 'header-name',
  placeholderCapturedArray: 'Captured array name',
  placeholderSubject: 'Subject',
  placeholderRegex: 'Regex',
  placeholderLocation: 'https://example.com${uri}',
  placeholderPath: 'URL-path',

  statusLabel: 'Status',
  statusHint:
    'An inactive rule stays in the list and in its place in the order, but is skipped at runtime.',
  activeTitle: 'Active',
  activeDescription: 'Turn the rule on right after it is created.'
}

export type RuleBuilderCopy = typeof RULE_BUILDER_COPY

export type RuleBuilderTextKey = {
  [K in keyof RuleBuilderCopy]: RuleBuilderCopy[K] extends string ? K : never
}[keyof RuleBuilderCopy]
```

## `sample.ts`

```ts
import type { SelectOptionItem } from '@aziontech/ui/select'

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

export const samplePolicies = [
  { value: '4021884', label: 'auth-check', scope: 'request' },
  { value: '4021885', label: 'rate-limit', scope: 'request' },
  { value: '4021886', label: 'geo-routing', scope: 'request' },
  { value: '4021887', label: 'ab-test-split', scope: 'request' },
  { value: '4021890', label: 'security-headers', scope: 'any' }
]

export const sampleSources: Record<string, SelectOptionItem[]> = {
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

## `lib/rule-behavior-data.ts`

```ts
import type { RuleBuilderTextKey } from './rule-builder-copy'

type ArgumentInput = {
  field: string
  placeholderKey: RuleBuilderTextKey
  labelKey: RuleBuilderTextKey
}
export type BehaviorArgument =
  | ({ kind: 'text' } & ArgumentInput)
  | { kind: 'select'; field: string; source: string; labelKey: RuleBuilderTextKey }
  | { kind: 'group'; fields: ArgumentInput[] }
type BehaviorDefinition = {
  value: string
  labelKey: RuleBuilderTextKey
  phases: string[]
  argument: BehaviorArgument | null
}
export type Condition = { variable: string; id: string; operator: string; argument: string }
export type RuleBehavior = { type: string; id: string; [field: string]: string }

export const PHASES: {
  value: string
  labelKey: RuleBuilderTextKey
  descriptionKey: RuleBuilderTextKey
}[] = [
  { value: 'request', labelKey: 'phaseRequest', descriptionKey: 'phaseRequestDescription' },
  { value: 'response', labelKey: 'phaseResponse', descriptionKey: 'phaseResponseDescription' }
]
export const OPERATORS: { value: string; labelKey: RuleBuilderTextKey }[] = [
  { value: 'is-equal', labelKey: 'operatorIsEqual' },
  { value: 'is-not-equal', labelKey: 'operatorIsNotEqual' },
  { value: 'starts-with', labelKey: 'operatorStartsWith' },
  { value: 'does-not-start-with', labelKey: 'operatorDoesNotStartWith' },
  { value: 'matches', labelKey: 'operatorMatches' },
  { value: 'does-not-match', labelKey: 'operatorDoesNotMatch' },
  { value: 'exists', labelKey: 'operatorExists' },
  { value: 'does-not-exist', labelKey: 'operatorDoesNotExist' }
]
export const catalog: BehaviorDefinition[] = [
  {
    value: 'add-request-cookie',
    labelKey: 'behaviorAddRequestCookie',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderCookie',
      labelKey: 'argumentCookie'
    }
  },
  {
    value: 'add-request-header',
    labelKey: 'behaviorAddRequestHeader',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderHeader',
      labelKey: 'argumentHeader'
    }
  },
  {
    value: 'add-response-cookie',
    labelKey: 'behaviorAddResponseCookie',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderCookie',
      labelKey: 'argumentCookie'
    }
  },
  {
    value: 'add-response-header',
    labelKey: 'behaviorAddResponseHeader',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderHeader',
      labelKey: 'argumentHeader'
    }
  },
  {
    value: 'apply-policy',
    labelKey: 'behaviorApplyPolicy',
    phases: ['request', 'response'],
    argument: { kind: 'select', field: 'policyId', source: 'policies', labelKey: 'argumentPolicy' }
  },
  {
    value: 'bypass-cache',
    labelKey: 'behaviorBypassCache',
    phases: ['request'],
    argument: null
  },
  {
    value: 'capture-match-groups',
    labelKey: 'behaviorCaptureMatchGroups',
    phases: ['request', 'response'],
    argument: {
      kind: 'group',
      fields: [
        {
          field: 'capturedArray',
          placeholderKey: 'placeholderCapturedArray',
          labelKey: 'argumentCapturedArray'
        },
        { field: 'subject', placeholderKey: 'placeholderSubject', labelKey: 'argumentSubject' },
        { field: 'regex', placeholderKey: 'placeholderRegex', labelKey: 'argumentRegex' }
      ]
    }
  },
  {
    value: 'deliver',
    labelKey: 'behaviorDeliver',
    phases: ['request', 'response'],
    argument: null
  },
  {
    value: 'deny',
    labelKey: 'behaviorDeny',
    phases: ['request'],
    argument: null
  },
  {
    value: 'enable-gzip',
    labelKey: 'behaviorEnableGzip',
    phases: ['request', 'response'],
    argument: null
  },
  {
    value: 'filter-request-cookie',
    labelKey: 'behaviorFilterRequestCookie',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderCookieFilter',
      labelKey: 'argumentCookie'
    }
  },
  {
    value: 'filter-request-header',
    labelKey: 'behaviorFilterRequestHeader',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderHeaderFilter',
      labelKey: 'argumentHeader'
    }
  },
  {
    value: 'filter-response-cookie',
    labelKey: 'behaviorFilterResponseCookie',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderCookieFilter',
      labelKey: 'argumentCookie'
    }
  },
  {
    value: 'filter-response-header',
    labelKey: 'behaviorFilterResponseHeader',
    phases: ['response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderHeaderFilter',
      labelKey: 'argumentHeader'
    }
  },
  {
    value: 'forward-cookies',
    labelKey: 'behaviorForwardCookies',
    phases: ['request'],
    argument: null
  },
  {
    value: 'no-content',
    labelKey: 'behaviorNoContent',
    phases: ['request'],
    argument: null
  },
  {
    value: 'optimize-images',
    labelKey: 'behaviorOptimizeImages',
    phases: ['request'],
    argument: null
  },
  {
    value: 'redirect-http-to-https',
    labelKey: 'behaviorRedirectHttpToHttps',
    phases: ['request'],
    argument: null
  },
  {
    value: 'redirect-301',
    labelKey: 'behaviorRedirect301',
    phases: ['request', 'response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderLocation',
      labelKey: 'argumentLocation'
    }
  },
  {
    value: 'redirect-302',
    labelKey: 'behaviorRedirect302',
    phases: ['request', 'response'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderLocation',
      labelKey: 'argumentLocation'
    }
  },
  {
    value: 'rewrite-request',
    labelKey: 'behaviorRewriteRequest',
    phases: ['request'],
    argument: {
      kind: 'text',
      field: 'target',
      placeholderKey: 'placeholderPath',
      labelKey: 'argumentPath'
    }
  },
  {
    value: 'route-to-service',
    labelKey: 'behaviorRouteToService',
    phases: ['request'],
    argument: {
      kind: 'select',
      field: 'serviceId',
      source: 'services',
      labelKey: 'argumentService'
    }
  },
  {
    value: 'set-cache-policy',
    labelKey: 'behaviorSetCachePolicy',
    phases: ['request'],
    argument: {
      kind: 'select',
      field: 'cacheId',
      source: 'cache-settings',
      labelKey: 'argumentCachePolicy'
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
```

## `lib/rule-catalog.ts`

```ts
import type { SelectOptionItem } from '@aziontech/ui/select'

import { samplePolicies, sampleSources } from '../sample'
import { catalog, OPERATORS, PHASES, phaseVariables, variables } from './rule-behavior-data'
import type { RuleBuilderCopy, RuleBuilderTextKey } from './rule-builder-copy'

const byValue = Object.fromEntries(catalog.map((behavior) => [behavior.value, behavior]))

export const phaseOptions = (copy: RuleBuilderCopy) =>
  PHASES.map(({ value, labelKey, descriptionKey }) => ({
    value,
    label: copy[labelKey],
    description: copy[descriptionKey]
  }))
export const operatorOptions = (copy: RuleBuilderCopy): SelectOptionItem[] =>
  OPERATORS.map(({ value, labelKey }) => ({ value, label: copy[labelKey] }))
export const operatorLabel = (copy: RuleBuilderCopy, value: string) => {
  const operator = OPERATORS.find((o) => o.value === value)
  return operator ? copy[operator.labelKey] : ''
}
export const takesArgument = (operator: string) =>
  operator !== 'exists' && operator !== 'does-not-exist'
export const behaviorLabel = (copy: RuleBuilderCopy, value: string) => {
  const behavior = byValue[value]
  return behavior ? copy[behavior.labelKey] : ''
}
export const behaviorArgument = (value: string) => byValue[value]?.argument ?? null
export const behaviorArgumentText = (copy: RuleBuilderCopy, value: string) => {
  const argument = behaviorArgument(value)
  if (!argument) return null
  if (argument.kind === 'select') {
    return {
      kind: argument.kind,
      field: argument.field,
      source: argument.source,
      label: copy[argument.labelKey]
    }
  }
  const resolve = (part: {
    field: string
    placeholderKey: RuleBuilderTextKey
    labelKey: RuleBuilderTextKey
  }) => ({ field: part.field, label: copy[part.labelKey], placeholder: copy[part.placeholderKey] })
  if (argument.kind === 'group')
    return { kind: argument.kind, fields: argument.fields.map(resolve) }
  return { kind: argument.kind, ...resolve(argument) }
}
export const behaviorsFor = (copy: RuleBuilderCopy, phase: string) =>
  catalog
    .filter((behavior) => behavior.phases.includes(phase))
    .map(({ value, labelKey }) => ({ value, label: copy[labelKey] }))
export const behaviorAllowedIn = (value: string, phase: string) =>
  Boolean(byValue[value]?.phases.includes(phase))
export const isTerminalBehavior = (value: string | undefined) =>
  ['deliver', 'deny', 'no-content', 'redirect-301', 'redirect-302'].includes(value ?? '')
export const behaviorOptions = (source: string, phase: string): SelectOptionItem[] => {
  if (source === 'policies') {
    return samplePolicies
      .filter((policy) => phase !== 'response' || policy.scope === 'any')
      .map(({ value, label }) => ({ value, label }))
  }
  return sampleSources[source] ?? []
}
export const behaviorArgumentNote = (copy: RuleBuilderCopy, source: string, phase: string) =>
  source === 'policies' && phase === 'response' ? copy.responsePoliciesNote : ''
export const variablesFor = (phase: string) =>
  [...variables, ...phaseVariables[phase]]
    .sort((a, b) => a.localeCompare(b))
    .map((value) => ({ value }))
```

## `lib/rule-form.ts`

```ts
import type { RuleBuilderRule } from '../edit-rule-builder.vue'
import { type Condition, PHASES, type RuleBehavior } from './rule-behavior-data'
import type { RuleBuilderCopy } from './rule-builder-copy'
import { behaviorArgument } from './rule-catalog'

export type RuleForm = {
  name: string
  description: string
  phase: string
  criteria: Condition[][]
  behaviors: RuleBehavior[]
  active: boolean
}

export const criteriaColumns = (copy: RuleBuilderCopy) => [
  { key: 'variable', label: copy.variableColumn, required: true },
  { key: 'operator', label: copy.operatorColumn },
  { key: 'argument', label: copy.argumentColumn }
]

export const behaviorColumns = (copy: RuleBuilderCopy) => [
  { key: 'type', label: copy.behaviorColumn, required: true },
  { key: 'argument', label: copy.argumentColumn }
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
  const blankForm = (): RuleForm => ({
    name: '',
    description: '',
    phase: PHASES[0].value,
    criteria: [[newCondition()]],
    behaviors: [newBehavior()],
    active: true
  })
  const formFor = (seed: RuleBuilderRule | null): RuleForm =>
    !seed
      ? blankForm()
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

export const criteriaErrorsOf = (form: RuleForm, copy: RuleBuilderCopy) =>
  form.criteria.map((group) =>
    group.map((condition) => (condition.variable.trim() ? {} : { variable: copy.variableRequired }))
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
  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from '../lib/rule-builder-copy'
  import {
    behaviorArgumentNote,
    behaviorArgumentText,
    behaviorLabel,
    behaviorOptions,
    behaviorsFor,
    isTerminalBehavior
  } from '../lib/rule-catalog'
  import { behaviorColumns } from '../lib/rule-form'

  const props = withDefaults(
    defineProps<{
      phase: string
      disabled: boolean
      submitted: boolean
      newItem: () => RuleBehavior
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<RuleBuilderCopy>
    }>(),
    { labels: () => ({}) }
  )

  const behaviors = defineModel<RuleBehavior[]>('behaviors', { required: true })

  const copy = computed<RuleBuilderCopy>(() => ({ ...RULE_BUILDER_COPY, ...props.labels }))
  const columns = computed(() => behaviorColumns(copy.value))
  const behaviorsForPhase = computed(() => behaviorsFor(copy.value, props.phase))
  const behaviorQuery = reactive<Record<string, string>>({})
  const behaviorMatches = (id: string) => {
    const query = (behaviorQuery[id] ?? '').trim().toLowerCase()
    if (!query) return behaviorsForPhase.value
    return behaviorsForPhase.value.filter((option) => option.label.toLowerCase().includes(query))
  }
  const onBehaviorPanel = (id: string, isOpen: boolean) => {
    if (!isOpen) behaviorQuery[id] = ''
  }
  const optionsFor = (source: string) => behaviorOptions(source, props.phase)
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
    :label="copy.behaviorsLabel"
    :hint="copy.behaviorsHint"
  >
    <Card :padded="false">
      <template #default>
        <div
          class="transition-[height] duration-moderate-02 ease-productive-entrance data-resizing:overflow-hidden motion-reduce:transition-none"
        >
          <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md)">
            <div class="flex items-center gap-(--spacing-xs)">
              <span class="text-overline-sm text-(--text-muted)">{{ copy.then }}</span>
              <span class="h-px flex-1 bg-(--border-default)" />
            </div>

            <AttributeEditor
              v-model:items="behaviors"
              :definition="columns"
              :new-item="newItem"
              :limit="10"
              :min-items="1"
              :add-disabled="lastBehaviorEnds"
              :disabled="disabled"
              reorderable
              size="large"
              :add-button-label="copy.addBehavior"
              :remove-button-label="copy.removeBehavior"
              :aria-label="copy.behaviorsLabel"
            >
              <template #cell-type="{ item, index }">
                <Select
                  :model-value="item.type"
                  size="large"
                  class="w-full"
                  :disabled="disabled"
                  :display-value="(value) => behaviorLabel(copy, String(value))"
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
                        :placeholder="copy.searchBehaviors"
                        :aria-label="copy.searchBehaviors"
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
                      {{ copy.behaviorNoMatch(behaviorQuery[item.id] ?? '') }}
                    </p>
                  </Select.Content>
                </Select>
              </template>
              <template #cell-argument="{ item, index }">
                <template
                  v-for="argument in [behaviorArgumentText(copy, item.type)]"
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
                      :placeholder="copy.selectArgument(argument.label)"
                      required
                      :invalid="argumentMissing(item, argument.field)"
                      :display-value="(value) => optionLabelIn(argument.source, value)"
                    >
                      <Select.Trigger :aria-label="argument.label" />
                      <Select.Content />
                    </Select>
                    <FieldDescription v-if="behaviorArgumentNote(copy, argument.source, phase)">
                      {{ behaviorArgumentNote(copy, argument.source, phase) }}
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
                    :placeholder="copy.noArgument"
                    disabled
                  />
                </template>
              </template>
              <template
                v-if="lastBehaviorEnds"
                #info
              >
                {{ copy.endsRule(behaviorLabel(copy, behaviors[behaviors.length - 1].type)) }}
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

  import type { Condition } from '../lib/rule-behavior-data'
  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from '../lib/rule-builder-copy'
  import { operatorLabel, operatorOptions, takesArgument, variablesFor } from '../lib/rule-catalog'
  import { criteriaColumns } from '../lib/rule-form'

  const props = withDefaults(
    defineProps<{
      phase: string
      disabled: boolean
      errors: Record<string, string | undefined>[][]
      newItem: () => Condition
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<RuleBuilderCopy>
    }>(),
    { labels: () => ({}) }
  )

  const criteria = defineModel<Condition[][]>('criteria', { required: true })

  const copy = computed<RuleBuilderCopy>(() => ({ ...RULE_BUILDER_COPY, ...props.labels }))
  const operators = computed(() => operatorOptions(copy.value))
  const columns = computed(() => criteriaColumns(copy.value))
  const variablesForPhase = computed(() => variablesFor(props.phase))
</script>

<template>
  <SettingsGroup
    :label="copy.criteriaLabel"
    :hint="copy.criteriaHint"
  >
    <AttributeEditor
      v-model:groups="criteria"
      :definition="columns"
      :new-item="newItem"
      :errors="errors"
      :limit="10"
      :group-limit="5"
      :min-items="1"
      :disabled="disabled"
      reorderable
      size="large"
      :add-button-label="copy.addCondition"
      :add-group-label="copy.addOrGroup"
      :remove-button-label="copy.removeCondition"
      :aria-label="copy.criteriaLabel"
    >
      <template #cell-variable="{ value, update, invalid }">
        <div class="contents">
          <Combobox
            :model-value="value"
            :options="variablesForPhase"
            size="large"
            :placeholder="copy.variablePlaceholder"
            :no-match="copy.variableNoMatch"
            required
            :invalid="invalid"
            :disabled="disabled"
            @update:model-value="update"
          />
        </div>
      </template>
      <template #cell-operator="{ value, update }">
        <Select
          :options="operators"
          :model-value="value"
          size="large"
          class="w-full"
          :disabled="disabled"
          :display-value="(value) => operatorLabel(copy, String(value))"
          @update:model-value="update"
        >
          <Select.Trigger />
          <Select.Content />
        </Select>
      </template>
      <template #cell-argument="{ item, value, update }">
        <Input
          v-if="takesArgument(item.operator)"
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
          :placeholder="copy.noArgument"
          disabled
        />
      </template>
    </AttributeEditor>
  </SettingsGroup>
</template>
```
