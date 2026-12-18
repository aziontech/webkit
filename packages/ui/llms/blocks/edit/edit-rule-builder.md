# EditRuleBuilder (`edit/edit-rule-builder`)

> A rule builder drawer, the richest form pattern: a large right-side drawer with General, Phase, Criteria, Behaviors and Status sections over a single Save in the footer. Name shows the Required marker from the start and turns invalid only after Save is pressed with it empty. Criteria are an `AttributeEditor` in grouped mode with `join-key`, as the Azion Rules Engine: groups of variable, operator and argument rows joined by OR, where every condition after the first joins the one before by its own and or or (switched on its connector, set by the group's And and Or buttons), the variable a `Combobox` of the phase's variables, with Add OR group, limits and announcements from the editor, and conditions and groups that reorder by grip, Move up and Move down, or Alt+Arrow keys (`reorderable`); behaviors are a second `AttributeEditor` (list mode, `reorderable`, up to 10) labelled Then, whose argument cell follows the behavior picked from a searchable list filtered by phase; Add behavior waits while the last behavior ends the rule. Every form resets when the drawer opens, so its content stays in place while it closes. A resource’s Rules tab opens it as Add rule or Edit rule. A save that fails keeps the drawer open with a danger `Alert`. `v-model:open` lets a list drive the drawer, and closing it with unsaved changes asks Keep editing or Discard changes through the app-wide leave guard (`useLeaveGuard`). `phases` sets the phases a rule can run in (one is shown locked), `sources` plugs in the select options, variables and network lists (an is-in-list operator picks a network list), `readonly` locks the form with Close as the only button, `trigger` drops the trigger, and Delete rule emits `delete`. Every string reads from `lib/rule-builder-copy.ts`, replaced key by key through `labels`. Built from `SettingsGroup`, `SettingsRow`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `FieldDescription`, `Select`, `AttributeEditor`, `Combobox`, `RadioGroup` choice cards (`variant="card"`), `Card`, `Item`, `Switch`, `Alert`, `ConfirmDialog` and `Button`.

- Surface: app
- Source: `blocks/edit/edit-rule-builder/edit-rule-builder.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-rule-builder")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [Field](../../components/field.md), `FieldDescription`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [RadioGroup](../../components/radio-group.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), `use-leave-guard`, `use-shortcuts`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-create-surface`

## Asked as

rules engine; rule form; add rule; criteria and behaviors; if then rules; conditional rules; rule builder; motor de regras; criar regra; regras condicionais

A drawer where the user writes one rule of a rules engine: when it runs (the phase), the conditions that decide whether it applies, and the ordered behaviors it performs when they match. The user composes groups of variable, operator and argument rows (each row joins the one before by and or or, any group is enough), picks behaviors that fit the phase, puts everything in order and saves, without leaving the resource's Rules tab.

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

An `AttributeEditor` in grouped mode (`v-model:groups`), large, named "Criteria": with `join-key="join"`, as the Azion Rules Engine builds criteria: the first condition reads "if", every condition after it joins the one before by its own `join` (`and` or `or`, `null` on the first condition of a group, the API's `conditional`), switched on its connector, groups are joined by "or", and the editor draws the labels, an And and an Or button under each group that add a condition with that join, Add OR group at the end, Remove condition per row, the limits (10 conditions per group, 5 groups), focus after add and remove, and the polite "Item n added" and "Item n removed" announcements. Its cells are replaced through `cell-<key>` slots: the variable is a `Combobox` of the variables of the chosen phase that also takes a typed one, the operator a `Select`, and the argument an `Input` that turns into a disabled "No argument" field for exists and does not exist, and into a network-list `Select` (from `sources.networkLists`) for is in network list and is not in network list. `min-items="1"` keeps one condition. A missing variable shows "Enter the variable to compare." under it, only after Save, through the editor's `errors`. `reorderable` lets conditions and whole OR groups move by their grip, with Move up and Move down, or with Alt+Arrow Up and Alt+Arrow Down inside a row; the editor announces each move. Conditions are evaluated in the order shown, so the cheapest or most selective one goes first.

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

The block takes the rule it edits through props and emits the values on Save; it fetches nothing and saves nothing. `RuleBuilderRule`, `RuleBuilderCondition`, `RuleBuilderBehavior` and `RuleBuilderProps` are exported from `edit-rule-builder.vue`, and `sample.ts` holds the sample rule the Composed state edits and the option lists (policies, cache policies, services, network lists) the selects use when `sources` leaves them out.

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
| `labels`       | `RuleBuilderLabels`       | Copy that replaces the English defaults, key by key.                                                                                                                                     |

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
- Read the logic aloud in the layout: each condition's and or or inside a group, or between groups, then the behaviors in order.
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
- Don't bind a `CodeEditor`'s `submit` to Save; the form's ⌘ Enter shortcut already receives the press from Monaco.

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
- A `CodeEditor` added to the form (an argument written as code in your copy) keeps that promise inside Monaco with no wiring: its `submit` press stops Monaco's insert-line binding and hands the press on to the form's shortcut, which runs Save once and adds no line. Do not also bind `@submit` to Save, or the rule is sent twice.

## States

- Default: `rule` left out; Add rule with an empty Name, the Request phase, one empty condition and one empty behavior, Active on.
- Composed: `rule` set to the sample; Edit rule for the seeded Docs rewrite rule, the phase locked with its note, one URI condition and two behaviors.
- Readonly: `readonly` on a rule the user may only read (a deployed version, a role without edit); Close is the only button.
- Single phase: `phases` with one entry; the Phase card states it.
- In a list: `view/view-rule-list#EditRule` drives this drawer without its trigger (`v-model:open` from a rule's name and from Add rule) and writes the saved rule back to its row.

## Related

- `create/create-drawer`: the simpler drawer create this one extends.
- `edit/edit-variables`: a drawer for free key and value pairs; `AttributeEditor` is the component the criteria are built on.
- `view/view-rule-list`: the list of rules by phase this drawer opens from.
- `state/state-form-validation`: when errors appear after Save.
- `edit/edit-resource`: the resource settings that sit beside the Rules tab.
- `Drawer`: the side panel; see `skills/azion-ui-create-surface`.

## Variants

- `Default` — primary (the files below)
- `Composed` — Editing the seeded Docs rewrite rule: the drawer titled Edit rule, the phase locked with its note, one condition on the URI, and two behaviors that rewrite the path and set the Static Assets cache policy.

Each variant is the same screen in another state: `get_block("edit/edit-rule-builder", { variant })`, or the file under `blocks/edit/edit-rule-builder/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add edit/edit-rule-builder`.

- `blocks/edit/edit-rule-builder/edit-rule-builder.vue` (`Default`)
- `blocks/edit/edit-rule-builder/lib/rule-builder-copy.ts`
- `blocks/edit/edit-rule-builder/sample.ts`
- `blocks/edit/edit-rule-builder/lib/rule-behavior-data.ts`
- `blocks/edit/edit-rule-builder/lib/rule-catalog.ts`
- `blocks/edit/edit-rule-builder/lib/rule-form.ts`
- `blocks/edit/edit-rule-builder/parts/rule-behaviors.vue`
- `blocks/edit/edit-rule-builder/parts/rule-criteria.vue`
- `blocks/edit/edit-rule-builder/parts/rule-general.vue`
- `blocks/edit/edit-rule-builder/parts/rule-leave-dialog.vue`
