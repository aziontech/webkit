# EditRuleBuilder API (`edit/edit-rule-builder`)

> The sections of [EditRuleBuilder](../edit-rule-builder.md) this page holds in full: Data.

## Data

The block takes the rule it edits through props and emits the values on Save; it fetches nothing and saves nothing. `RuleBuilderRule`, `RuleBuilderCondition`, `RuleBuilderBehavior` and `RuleBuilderProps` are exported from `edit-rule-builder.vue`, and `sample.ts` holds the rules and the option lists the variants pass. The account's lists (policies, cache policies, services, network lists) come from `sources`; one left out shows an empty select, never a sample, and a value the rule already holds is kept.

| Prop | Type | What it does |
| --- | --- | --- |
| `rule` | `RuleBuilderRule \| null` | The rule to edit: the drawer becomes Edit rule with the phase locked. Left out, the drawer adds a new rule. |
| `loading` | `boolean` | The save is in flight: the form locks and Save spins. When it turns off with no `error`, the drawer closes. |
| `error` | `string` | Why the save failed, in the danger `Alert` at the top of the drawer; the form is kept so Save retries. |
| `defaultOpen` | `boolean` | The drawer starts open when `v-model:open` is not bound. |
| `v-model:open` | `boolean` | Whether the drawer is open; a list opens it from a rule's name or Add rule without the trigger. |
| `phases` | `RuleBuilderPhase[]` | The phases a rule can run in (`{ value, label, description }`); one phase is shown locked. `value` is `request` or `response`: it picks the behaviors and variables the phase offers. Left out, Request and Response. |
| `sources` | `RuleBuilderSources` | The option lists: `options` per select argument source (`cache-settings`, `services`), `policies`, `variables`, `phaseVariables` and `networkLists`. An account list left out is empty; the variables left out are the ones of the Rules Engine. |
| `readonly` | `boolean` | Shows the rule without editing: every field locked, no Save or Delete rule, and Cancel reads Close. |
| `trigger` | `boolean` | Renders the Add rule or Edit rule trigger (default `true`). |
| `labels` | `RuleBuilderLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save passed validation; `values` is the whole rule, without internal ids. |
| `delete` | `(event, rule)` | Delete rule on an edited rule; the page confirms, deletes and closes the drawer. |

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
