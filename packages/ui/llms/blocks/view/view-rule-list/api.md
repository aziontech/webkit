# ViewRuleList API (`view/view-rule-list`)

> The sections of [ViewRuleList](../view-rule-list.md) this page holds in full: Data, Live on API v6.

## Data

The block takes its rules through props and emits every action; it fetches nothing. `RuleListRule`, `RuleListEdit` and `RuleListProps` are exported from `view-rule-list.vue`, and `sample.ts` holds the sample application and firewall rules the block renders when `rules` is left out (and never while `loading` or `error` is set). Moves and switches stay a local draft until Save. A new `rules` list (a rule edited or added elsewhere) updates the rows and keeps the unsaved moves and switches on top of it; a rule that was not there before lands where the list puts it and opens its phase.

| Prop | Type | What it does |
| --- | --- | --- |
| `subject` | `'application' \| 'firewall'` | What runs the rules: an application has Request and Response phases, a firewall only Request. Sets the copy. |
| `rules` | `RuleListRule[]` | The saved rules, each phase in run order. Pass `[]` for none. |
| `loading` | `boolean` | The rules are loading: each phase reads Loading and shows skeleton rows; the filter and Add rule disable. |
| `error` | `string` | Why the rules failed to load, shown in the danger `Alert` with Retry that replaces the phases. |
| `saving` | `boolean` | The save is in flight. When it turns off with no `saveError`, the draft becomes the saved order. |
| `saveError` | `string` | Why the save failed, shown at the top of the review dialog; Save reads Save again. |
| `readonly` | `boolean` | The rules belong to a version that cannot change: Read-only tag and notice, no reorder, switch, edit or add. |
| `readonlyReason` | `string` | Why the rules cannot change, shown in the read-only notice. Empty uses a generic line. |
| `showStatus` | `boolean` | Whether the rules carry a status the user can switch (default `true`); `false` drops the Status column. |
| `scrollable` | `boolean` | The list sits in a tab or a panel of fixed height and scrolls in a `ScrollArea` that fills it. |
| `defaultEdits` | `RuleListEdit[]` | Unsaved moves and switches the list opens with. |
| `defaultSearch` | `string` | The free-text filter the list opens with. |
| `defaultReviewOpen` | `boolean` | Opens the Review changes dialog. |

| Event | Payload | When |
| --- | --- | --- |
| `edit` | `(event, rule)` | A rule's name. |
| `create` | `(event, phase?)` | Add rule in the heading, or in an empty phase (with its phase). |
| `retry` | `(event)` | Retry in the load error alert. |
| `save` | `(event, rules)` | Save in the review dialog; every rule of every phase, in order. |

### Read-only

Set `readonly` when the user may see the order but not change it (no permission, or a version that is not a draft). Add rule, the Position controls, the grip, the switches and the save bar are gone; the Position column shows the number, a rule's name is plain text (no `edit`), its status is an Active or Inactive `StatusIndicator`, an empty phase has no Add rule, and the header description ends with "This list is read-only: you can see the order, not change it." Never fake read-only with `saving`: that reads "Wait for the save to finish.".

### Inside a tab

The block is a page body by default and scrolls with the page. In a tab or a panel of fixed height (a detail page's Rules tab), set `scrollable`: the block becomes a `ScrollArea` (named Rules, with fading edges) that fills its parent, so give the parent a height and `min-h-0`, as InTab does.

### Rule builder

`parts/rule-builder-drawer.vue` is the drawer EditRule opens (`v-model:open`). It never saves: Save validates, then emits `submit` with the event and a copy of the form; the app saves it, drives `saving`, sets `error` on failure (a danger `Alert` at the top of the form, the drawer stays open) and closes the drawer through `v-model:open` on success. The form registers with the app's leave guard (`useLeaveGuard`, enabled while the drawer is open and not saving, its baseline taken on every open and after a save): once edited, Cancel, Escape, the overlay or a route change asks Keep editing or Discard changes in `parts/rule-list-leave-dialog.vue`. What the builder offers comes from `sources` (`RuleBuilderSources` in `lib/rule-builder.ts`): `behaviors` (each with its phases and argument), `operators`, `variables`, `phaseVariables`, `policies`, `cacheSettings` and `services`. Each one left out falls back to `sampleRuleSources` from `sample.ts`; pass all of them from the API before going live.

| Drawer prop | Type | What it does |
| --- | --- | --- |
| `open` | `boolean` (`v-model:open`) | The drawer is open. The app closes it after a successful save. |
| `seed` | `RuleSeed \| null` | The rule being edited, or nothing for Add rule. |
| `newPhase` | `RuleListPhase` | The phase a new rule starts in. |
| `saving` | `boolean` | The save is in flight: the form locks and Save spins. |
| `error` | `string` | Why the save failed, in a danger `Alert` at the top of the form. |
| `sources` | `Partial<RuleBuilderSources>` | The behaviors, operators, variables and argument options; left out, the sample. |

| Drawer event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, form)` | Save (or ⌘ Enter) with a valid form. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import ViewRuleList, { type RuleListRule } from './view-rule-list.vue'

  const { data, pending, error, refresh } = useRules()
  const { run: saveOrder, pending: saving, error: saveFailed } = useSaveRuleOrder()
  const save = (_event: MouseEvent, rules: RuleListRule[]) => saveOrder(rules)
</script>

<template>
  <ViewRuleList
    :rules="data ?? []"
    :loading="pending"
    :error="error ? 'Couldn\'t load the rules. Check your connection and retry.' : ''"
    :saving="saving"
    :save-error="
      saveFailed
        ? 'The new order wasn\'t saved. The rules still run in the saved order; save again to apply it.'
        : ''
    "
    @retry="refresh"
    @save="save"
  />
</template>
```

The rule builder drawer (`parts/rule-builder-drawer.vue`) follows the same contract. It takes `catalog` (`RuleBuilderCatalog`: the behaviors with their phases and arguments, the variables, the policies, cache settings and services the selects pick from; left out, `sampleRuleCatalog` renders), `saving` and `saveError`, and `showStatus` (default `true`; `false` drops the Status group with its switch, to pass with the list's own `show-status`), and emits `apply` with the event and the form once it is valid; it closes when `saving` ends with no `saveError`, or at once when the `apply` handler sets no `saving`. The phase names and descriptions and the operator labels come from the copy catalog. The EditRule variant plays the app: it holds the rule for a moment, then updates the row and says so in a toast. `composables/use-rule-editing.ts` keeps the rules and the rule open in the builder for a page that composes the two; it sends no request and runs no timer: the app saves, then calls `commitOrder` with the saved order and `applyRule` with the saved rule, and passes its own `saving` to the list and the drawer.

Once every prop above comes from the app, `sample.ts` only feeds the defaults of the props left out.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review; a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

API v6 keeps the rules of an application in two lists, request rules and response rules, each rule with an `order` field and a `last_editor`; a firewall has request rules only. The block keeps its one page with a phase per list: `azion-rules.ts` merges the two lists into `rules` and hands the saved order back per list.

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `rules` | the request rules list and the response rules list, both paged | `GET` twice, paths not pinned yet |
| `retry` | both lists again | `GET` |
| `save` | each moved rule's `order` on the list it belongs to | write method and path not pinned yet |
| `edit` | opens the rule's route | none |
| `create` | opens the create route for the phase | none |

| Block field (`RuleListRule`) | v6 field (`AzionRule`) | When v6 has no such field |
| --- | --- | --- |
| `id`, `name` | `id`, `name` | always present |
| `phase` | which of the two lists the rule came from | always known |
| run order | `order`, lower first, sorted per phase | always present |
| `author` | `last_editor` | always present |
| `description` | `description`, when the response carries it | empty; the row shows the name alone |
| `modified` | `last_modified`, when the response carries it | empty; the time cell renders nothing |
| `active` | `active`, when the response carries it | the adapter reads the rule as running; the copied page drops the Status switch column |
| `locked` | none | `false`: no rule is pinned first, so every rule moves |

`toAzionRuleOrder(rules)` returns the rule ids of each phase in run order, so the page writes each rule's `order` back to the list it came from. A save that reaches one list and fails on the other keeps the draft: pass `saveError` and the review dialog stays open on Save again.

Reduced states the page handles:

- **No `active` on the response.** Without it the list cannot turn a rule off: pass `show-status` as `false`, which drops the Status column and the switch, the sentence about turning a rule off and every status line of the review, instead of showing switches that save nothing (NoStatus). Pass the same `show-status` to the rule builder drawer, which then drops its Status group.
- **A locked rule.** v6 names no lock, so pass every rule with `locked: false`: nothing is pinned first and every rule moves; the Default rule still leads the request phase because its `order` is lowest (NoStatus).
- **A parent version that cannot change.** Pass `readonly` with a `readonly-reason` that names the version and what to do instead (Readonly). Which versions cannot change is the app's call: the v6 version states have no single "locked" flag (`API_V6_GAPS.md` in the Azion UI repository).
