# EditRuleBuilder (`edit/edit-rule-builder`)

> The drawer that adds or edits one rule: its phase, the conditions that decide whether it applies and the behaviors it runs in order. Use it from the rules list of an application or a firewall. For a plain name and value list use edit/edit-variables; for logic better written as code use edit/edit-function.

- Surface: app
- Source: `blocks/edit/edit-rule-builder/edit-rule-builder.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-rule-builder")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [Field](../../components/field.md), `FieldDescription`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [RadioGroup](../../components/radio-group.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), `use-leave-guard`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-create-surface`

## Asked as

rules engine; rule form; add rule; criteria and behaviors; if then rules; conditional rules; rule builder; motor de regras; criar regra; regras condicionais

A drawer where the user writes one rule of a rules engine: when it runs (the phase), the conditions that decide whether it applies, and the ordered behaviors it performs when they match. The user composes groups of variable, operator and argument rows (each row joins the one before by and or or, and every group must match), picks behaviors that fit the phase, puts everything in order and saves, without leaving the resource's Rules tab.

## When to use

- A resource runs an ordered list of rules, each made of conditions and actions (request and response rules, firewall rules, routing).
- Conditions combine with And and Or inside a group, every group must match, and the order of behaviors matters.
- The rule is edited from a list inside the resource, so the drawer opens as `Add rule` or `Edit rule` and keeps the list in view behind it.

## When not to use

- Free-form pairs of a name and a value: use `edit/edit-variables`.
- A short create form of three fields or fewer: use `create/create-drawer`.
- A resource's own settings: use `edit/edit-resource`.
- Logic the user would rather write as code: use `edit/edit-function`.

## Building blocks

- A. Drawer and trigger — `Drawer`, `DrawerTrigger`, `Button`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody` (required)
- B. General — `SettingsGroup`, `Field`, `Input` (required)
- C. Phase — `SettingsGroup`, `Card`, `RadioGroup`, `FieldDescription` (optional)
- D. Criteria — `SettingsGroup`, `AttributeEditor` (grouped), `Combobox`, `Select`, `Input` (required)
- E. Behaviors — `SettingsGroup`, `Card`, `AttributeEditor`, `Select`, `Input`, `FieldDescription` (required)
- F. Status — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Switch` (optional)
- G. Footer — `PanelFooter`, `Button`, `Alert` (required)
- H. Leaving with changes — `ConfirmDialog`, `Button` (required)
- I. Shortcut keycap — `Kbd` (optional)

What each part takes: [edit-rule-builder/api.md](edit-rule-builder/api.md#building-blocks).

## Data

The block takes the rule it edits through props and emits the values on Save; it fetches nothing and saves nothing. `RuleBuilderRule`, `RuleBuilderCondition`, `RuleBuilderBehavior` and `RuleBuilderProps` are exported from `edit-rule-builder.vue`, and `sample.ts` holds the rules and the option lists the variants pass. The account's lists (policies, cache policies, services, network lists) come from `sources`; one left out shows an empty select, never a sample, and a value the rule already holds is kept: a behavior, or a picked record, the lists no longer hold shows its id.

| Prop | Type | What it does |
| --- | --- | --- |
| `rule` | `RuleBuilderRule \| null` | The rule to edit: the drawer becomes Edit rule with the phase locked. Left out, the drawer adds a new rule. |
| `loading` | `boolean` | The save is in flight: the form locks and Save spins. When it turns off with no `error`, the drawer closes. |
| `error` | `string` | Why the save failed, in the danger `Alert` at the top of the drawer; the form is kept so Save retries. |
| `defaultOpen` | `boolean` | The drawer starts open when `v-model:open` is not bound. |
| `v-model:open` | `boolean` | Whether the drawer is open; a list opens it from a rule's name or Add rule without the trigger. |
| `phases` | `RuleBuilderPhase[]` | The phases a rule can run in (`{ value, label, description }`); one phase is shown locked. `value` is `request` or `response`: it picks the behaviors and variables the phase offers. Left out, Request and Response. |
| `defaultPhase` | `string` | The phase a new rule starts in, one of `phases`, such as the phase whose Add rule was pressed. Left out, the first one. |
| `showStatus` | `boolean` | Default `true`; `false` drops the Status group, for an API with no active field. Pass the same value as the list's own. |
| `sources` | `RuleBuilderSources` | What the resource offers: `behaviors`, `variables` (each with the operators and values it takes), and the option lists: `options` per select argument source (`cache-settings`, `services`), `policies`, `variables`, `phaseVariables` and `networkLists`. An account list left out is empty; the variables left out are the ones of the Rules Engine. |
| `readonly` | `boolean` | Shows the rule without editing: every field locked, no Save or Delete rule, and Cancel reads Close. |
| `trigger` | `boolean` | Renders the Add rule or Edit rule trigger (default `true`). |
| `labels` | `RuleBuilderLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save passed validation; `values` is the whole rule, without internal ids. |
| `delete` | `(event, rule)` | Delete rule on an edited rule; the page confirms, deletes and closes the drawer. |

For a firewall, only the data changes: `:phases="[]"` and `:sources="{ ...FIREWALL_RULE_SOURCES, networkLists, options }"`, where `options` holds the account's `wafs` and `function-instances`.

To go live, render the block from a page that owns the save request:

```vue
<script setup lang="ts">
  import { useRule, useSaveRule } from '@/api'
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
- Read the logic aloud in the layout: each condition's and or or inside a group, and between groups, then the behaviors in order.
- Make every argument field follow what was picked before it, so the user never types a value the operator or behavior cannot take.
- Offer both drag and buttons to reorder behaviors and criteria; the buttons are the keyboard path.
- Filter variables and behaviors by phase, and lock the phase on an existing rule.
- Follow `skills/azion-ui-form` for fields and `skills/azion-ui-errors` for error timing.

## Don't

- Don't drop Cancel from the drawer footer or put it after Save; every create and edit drawer has Cancel first and the primary action last.
- Don't nest groups inside groups; groups joined by And, each with its own And and Or, are the whole model.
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
- **Add buttons:** verb first, e.g. "Add condition", "Add AND group", "Add behavior".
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
- Composed: `rule` set to the sample; Edit rule for the seeded Docs rewrite rule, the phase locked with its note, two groups (one URI or the other, and the GET method) and two behaviors.
- SaveError: `error` set; the danger `Alert` with the reason sits at the top of the drawer over the kept form, and Save retries. An `error` already set when the drawer mounts open shows at once; one left from an earlier save does not show when the drawer opens again.
- Readonly: `readonly` on a rule the user may only read (a deployed version, a role without edit); Close is the only button.
- SinglePhase: a firewall rule. `phases` is empty, so no Phase section shows, and `FIREWALL_RULE_SOURCES` of `lib/firewall-rules-copy.ts` gives the behaviors and variables of a firewall: a condition on `${network}` picks one of the account's network lists, and Set Rate Limit and Set WAF show their fields.
- In a list: `view/view-rule-list` opens this drawer, for an application and for a firewall, without its trigger: `v-model:open` from a rule's name and from Add rule, `defaultPhase` from the phase whose Add rule was pressed. The page writes the saved rule back to its row; see Rule builder in that block's guidelines.
- While saving (`loading`): the form locks, the drawer's close button leaves, and Escape, a click outside and Cancel do nothing until the save ends.

## Related

- `create/create-drawer`: the simpler drawer create this one extends.
- `edit/edit-variables`: a drawer for free key and value pairs; `AttributeEditor` is the component the criteria are built on.
- `view/view-rule-list`: the list of rules by phase this drawer opens from.
- `state/state-form-validation`: when errors appear after Save.
- `edit/edit-resource`: the resource settings that sit beside the Rules tab.
- `Drawer`: the side panel; see `skills/azion-ui-create-surface`.

## Variants

- `Default` — primary (the files below)
- `Composed` — Use to edit a rule: pass `rule`, and the phase is locked.
- `SinglePhase` — Use for a firewall: pass an empty `phases` and `FIREWALL_RULE_SOURCES` in `sources`, and only the lists change.
- `SaveError` — Use when the save failed: pass `error`, and the form is kept.
- `Readonly` — Use for a rule the reader may not edit: pass `readonly`, and Close is the only button.

Each variant is the same screen in another state: `get_block("edit/edit-rule-builder", { variant })`, or the file under `blocks/edit/edit-rule-builder/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add edit/edit-rule-builder`, or read every file on [edit-rule-builder/code.md](edit-rule-builder/code.md).

- `blocks/edit/edit-rule-builder/edit-rule-builder.vue` (`Default`)
- `blocks/edit/edit-rule-builder/lib/firewall-rules-copy.ts`
- `blocks/edit/edit-rule-builder/lib/rule-builder-copy.ts`
- `blocks/edit/edit-rule-builder/sample.ts`
- `blocks/edit/edit-rule-builder/lib/rule-behavior-data.ts`
- `blocks/edit/edit-rule-builder/lib/rule-catalog.ts`
- `blocks/edit/edit-rule-builder/lib/rule-form.ts`
- `blocks/edit/edit-rule-builder/parts/rule-behavior-field.vue`
- `blocks/edit/edit-rule-builder/parts/rule-behaviors.vue`
- `blocks/edit/edit-rule-builder/parts/rule-criteria.vue`
- `blocks/edit/edit-rule-builder/parts/rule-general.vue`
- `blocks/edit/edit-rule-builder/parts/rule-leave-dialog.vue`
