# ViewRuleList (`view/view-rule-list`)

> Rules that run in order, grouped by phase: people reorder them, turn them on or off, review the changes and save them at once. Use it for the rules of an application or a firewall, or any list where order matters. For lists with no order, use `view/view-table`.

- Surface: app
- Source: `blocks/view/view-rule-list/view-rule-list.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-rule-list")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTableSkeleton`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [ResourceActions](../../components/resource-actions.md), [SaveBar](../../components/save-bar.md), [ScrollArea](../../components/scroll-area.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-leave-guard`, `use-media-query`, `use-shortcuts`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-errors`

## Asked as

rules list; rules engine list; reorder rules; rule order; drag and drop reorder; firewall rules; request and response phases; review changes; enable disable rule; lista de regras; ordem das regras; reordenar regras; regras do firewall; fases de requisição e resposta; lista de reglas; reordenar reglas; read-only rules; locked version rules; regras somente leitura

An ordered list of rules grouped by phase: the Rules tab of an application (Request and Response phases) or a firewall (one list, no phases). Order is behavior here, so the list is built to change the order safely: drag, keys, a typed position or Move up and Move down move a rule, every move is announced, and nothing runs in the new order until the user reviews the changes and saves.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- A resource runs an ordered program of rules and the user needs to see it, reorder it and turn rules on or off: application rules engine, firewall rules, routing rules.
- Rules split into phases that never interleave (request and response), each with its own order.
- Changes to the order must be reviewed before they apply to live traffic.

## When not to use

- Records whose order does not matter: use `view/view-table`.
- Writing or editing one rule's criteria and behaviors: use `edit/edit-rule-builder`, which this list opens from Add rule and from a rule's name; for a firewall pass it the firewall's behaviors and variables (its SinglePhase state). Never write a second rule form for this list.
- Fewer than two rules that can move: show the list without the Order controls.

## Building blocks

- A. Header — `PageHeader`, `Button`, `ResourceActions` (required)
- B. Filter — `PropertyFilter`, `Alert` (required)
- C. Phases — `Card`, `Accordion`, `Skeleton` (required)
- D. Rules table — `DataTable`, `Tag`, `StatusIndicator`, `Field`, `Switch`, `TableCellTime` (required)
- E. Order controls — `Input`, `IconButton`, `Tooltip`, `DropdownMenu` (required)
- F. Save bar, review and leaving — `SaveBar`, `Button`, `ConfirmDialog`, `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Alert` (required)
- G. States — `EmptyState`, `ListState`, `Alert` (required)
- H. Shortcut keycap — `Kbd` (optional)
- I. Scroll container — `ScrollArea` (optional)

What each part takes: [view-rule-list/api.md](view-rule-list/api.md#building-blocks).

## Data

The block takes its rules through props and emits every action; it fetches nothing. `RuleListRule`, `RuleListEdit` and `RuleListProps` are exported from `view-rule-list.vue`, and `sample.ts` holds the application and firewall rules the preview and the variants pass. With `rules` left out each phase says it has no rules. Moves and switches stay a local draft until Save. A new `rules` list (a rule edited or added elsewhere) updates the rows and keeps the unsaved moves and switches on top of it; a rule that was not there before lands where the list puts it and opens its phase.

| Prop | Type | What it does |
| --- | --- | --- |
| `subject` | `'application' \| 'firewall'` | What runs the rules: an application has Request and Response phases, a firewall one list. Sets the copy. |
| `rules` | `RuleListRule[]` | The saved rules, each phase in run order. Pass `[]` for none. |
| `loading` | `boolean` | The rules are loading: each phase reads Loading and shows skeleton rows; the filter and Add rule disable. |
| `error` | `string` | Why the rules failed to load, shown in the danger `Alert` with Try again that replaces the phases. |
| `saving` | `boolean` | The save is in flight. When it turns off with no `saveError`, the draft becomes the saved order. |
| `saveError` | `string` | Why the save failed, shown at the top of the review dialog; Save reads Save again. |
| `readonly` | `boolean` | The rules belong to a version that cannot change: Read-only tag and notice, no reorder, switch, edit or add. |
| `readonlyReason` | `string` | Why the rules cannot change, shown in the read-only notice. Empty uses a generic line. |
| `logsHref` | `string` | The Events page filtered to this application or firewall; shows View logs in the … menu that ends the heading. With neither this nor `metricsHref`, no menu. |
| `metricsHref` | `string` | The Metrics page filtered to this application; adds View metrics after View logs. Leave it out for a firewall, which Metrics cannot filter by. |
| `showStatus` | `boolean` | Whether the rules carry a status the user can switch (default `true`); `false` drops the Status column. |
| `scrollable` | `boolean` | The list sits in a tab or a panel of fixed height and scrolls in a `ScrollArea` that fills it. |
| `defaultEdits` | `RuleListEdit[]` | Unsaved moves and switches the list opens with. |
| `defaultSearch` | `string` | The free-text filter the list opens with. |
| `defaultReviewOpen` | `boolean` | Opens the Review changes dialog. |
| `labels` | `Partial<RuleListCopy>` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `edit` | `(event, rule)` | A rule's name. |
| `create` | `(event, phase?)` | Add rule in the heading, or in an empty phase (with its phase). |
| `retry` | `(event)` | Try again in the load error alert. |
| `save` | `(event, rules)` | Save in the review dialog; every rule of every phase, in order. |

### Read-only

Set `readonly` when the user may see the order but not change it (no permission, or a version that is not a draft). Add rule, the Position controls, the grip, the switches and the save bar are gone; the Position column shows the number, a rule's name is plain text (no `edit`), its status is an Active or Inactive `StatusIndicator`, an empty phase has no Add rule, the header description drops the sentences about reordering and turning rules off, and the info notice says why (`readonlyReason`, or "This version is read-only. Its rules keep this order and status, and none can be added or edited."). Never fake read-only with `saving`: that reads "Wait for the save to finish.".

### Inside a tab

The block is a page body by default and scrolls with the page. In a tab or a panel of fixed height (a detail page's Rules tab), set `scrollable`: the block becomes a `ScrollArea` (named Rules, with fading edges) that fills its parent, so give the parent a height and `min-h-0`, as InTab does.

### Rule builder

The list holds the order and the status of the rules, never their criteria and behaviors. The drawer that adds and edits one rule is the `edit/edit-rule-builder` block, for an application and for a firewall: add both blocks (`npx @aziontech/ui add view/view-rule-list edit/edit-rule-builder`) and render them side by side in the page.

- `edit` hands over the rule of the pressed name: load its criteria and behaviors, pass the whole rule as the builder's `rule` and open it with `v-model:open`.
- `create` hands over the phase when Add rule was pressed in an empty phase: pass it as the builder's `default-phase`, with `rule` left at `null`.
- The builder's `submit` carries the whole rule. Save it, then update `rules`: an edited rule changes its row, a new one lands last in its phase. Neither is an order change, so the `SaveBar` still counts only moves and switches, and an unsaved move stays.
- The builder's `delete` asks for nothing: confirm it with `edit/edit-delete-dialog`, as the builder's guidelines say.
- For a firewall pass the builder `:phases="[]"` and the firewall's behaviors and variables.
- With `show-status` `false` on the list, pass the same to the builder, which then drops its Status group.

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { fetchRule, useRules, useSaveRule } from '@/api'
  import RuleBuilder, { type RuleBuilderRule } from './edit-rule-builder.vue'
  import ViewRuleList, { type RuleListPhase, type RuleListRule } from './view-rule-list.vue'

  const { data: rules } = useRules()
  const { run: saveRule, pending: saving, error: saveError } = useSaveRule()

  const open = ref(false)
  const id = ref<string>()
  const rule = ref<RuleBuilderRule | null>(null)
  const phase = ref<RuleListPhase>()

  const edit = async (_event: MouseEvent, row: RuleListRule) => {
    rule.value = await fetchRule(row.id)
    id.value = row.id
    open.value = true
  }
  const create = (_event: MouseEvent, startIn?: RuleListPhase) => {
    rule.value = null
    id.value = undefined
    phase.value = startIn
    open.value = true
  }
  const submit = (_event: Event, values: RuleBuilderRule) => saveRule(id.value, values)
</script>

<template>
  <ViewRuleList
    :rules="rules ?? []"
    @edit="edit"
    @create="create"
  />
  <RuleBuilder
    v-model:open="open"
    :rule="rule"
    :default-phase="phase"
    :loading="saving"
    :error="saveError ? 'Rule not saved. Check your connection and save again.' : ''"
    :trigger="false"
    @submit="submit"
  />
</template>
```

To go live, the page also owns the requests of the list, and passes what they return:

```vue
<script setup lang="ts">
  import { useRules, useSaveRuleOrder } from '@/api'
  import ViewRuleList, { type RuleListRule } from './view-rule-list.vue'

  const { data, pending, error, refresh } = useRules()
  const { run: saveOrder, pending: saving, error: saveFailed } = useSaveRuleOrder()
  const save = (_event: MouseEvent, rules: RuleListRule[]) => saveOrder(rules)
</script>

<template>
  <ViewRuleList
    :rules="data ?? []"
    :loading="pending"
    :error="error ? 'Could not load the rules. Check your connection and retry.' : ''"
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

Then you may delete `sample.ts` with the variants: the page imports neither.

### Rules from two lists

The block takes one `rules` list with a `phase` per rule. When the app holds the request rules and the response rules as two lists, `azion-rules.ts` merges them (`toRuleListRules`) and hands the saved order back per list: `toAzionRuleOrder(rules)` returns the rule IDs of each phase in run order. A save that reaches one list and fails on the other keeps the draft: pass `saveError` and the review dialog stays open on Save again.

### When a value is missing

| Block field (`RuleListRule`) | What the row shows |
| --- | --- |
| `description` | the name alone |
| `modified` | an empty time cell |
| `active` | see No on and off below |

- **No on and off.** When the app cannot turn a rule off, pass `show-status` as `false`: it drops the Status column and the switch, the sentence about turning a rule off and every status line of the review, instead of showing switches that save nothing (NoStatus). Pass the same `show-status` to `edit/edit-rule-builder`, which then drops its Status group.
- **No locked rule.** Pass every rule with `locked: false`: nothing is pinned first and every rule moves; the Default rule still leads the request phase because it comes first in the list (NoStatus).
- **A parent version that cannot change.** Pass `readonly` with a `readonly-reason` that names the version and what to do instead (Readonly). Which versions cannot change is the app's call.

## Do

- Keep phases separate: a rule moves only within its phase, and drag ignores drops on another phase.
- Offer every way to move: drag for a pointer, arrow keys, Home and End on the grip, a typed position for long jumps, and Move up and Move down for touch and switch access.
- Say why a control is disabled, in its accessible name and its tooltip.
- Collect changes and apply them only after Review changes and Save; the review lists every rule whose position changes, not only the one the user dragged.
- Let a rule be turned off in place; an inactive rule keeps its position and is skipped at runtime.
- Follow `skills/azion-ui-tables` for the table, `skills/azion-ui-form` for the save bar and `skills/azion-ui-errors` for the failed save.

## Don't

- Don't save on every drop; one wrong drag would reorder live traffic.
- Don't allow reordering while a filter hides rows; positions would be ambiguous.
- Don't let anything move above a locked default rule, or turn it off.
- Don't put the review in a toast or a popover; it is a decision with a list to read.
- Don't offer drag as the only way to reorder.

## Copy

In full on the API page: [view-rule-list/api.md](view-rule-list/api.md#copy).

## Accessibility

- Each phase is a disclosure: the trigger is a button inside an `h2` with `aria-expanded`, and the panel is a region named by it.
- Every Order control has a name that includes the rule and the phase; disabled controls include the reason.
- Keyboard: Tab reaches the grip, the position field, Move up, Move down, the rule link and its switch, in that order; the grip moves the rule with Up, Down, Home and End and Escape cancels a drag. Focus follows the moved rule.
- Moves and discards are announced once through the page announcer (`useAnnouncer`), the one polite region of the page.
- The `Switch` is named "Run <rule>"; its visible Active or Inactive text is hidden from the accessibility tree so the state is read once, from `aria-checked`.
- The review dialog traps focus, returns it to Review changes on close, and is not dismissible while saving; the failure `Alert` is read when it appears.
- Drop targets show a 2 px accent line and the dragged row fades; transitions respect reduced motion.
- `⌘ S` (`Ctrl S` off Apple) opens Review changes while the rules have unsaved changes, the same as the `SaveBar`'s primary button, so the save still goes through the review; with no changes it does nothing. Review changes carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Application: the default `subject`; Request and Response phases, a locked Default rule first in Request, one inactive rule per phase.
- Firewall: `subject="firewall"`; one table with no phase, every rule movable. The sample rules use what `edit/edit-rule-builder` offers a firewall: Set WAF, Set Rate Limit, Drop, Run Function and Deny.
- ReviewChanges: `defaultEdits` (two moves and one status change) and `defaultReviewOpen`: the save bar and the review dialog open.
- SaveError: the same with `saveError` set: the failure `Alert` and Save again.
- Search with matches (any variant): `defaultSearch` "cache", a free-text token; reordering is off with its `Alert`, every Order control is disabled with the reason, and each phase reads "n of total".
- Empty: `subject="firewall"` and `rules` `[]`: one `EmptyState`, "No rules yet", fills the card.
- Loading: `loading`: skeleton rows in each phase, the filter and Add rule disabled.
- LoadError: `error` set: a danger `Alert` with Try again replaces the phases.
- Readonly: `readonly` and `readonlyReason`, the rules of a version that cannot change; the Read-only tag and the info notice, no order controls, names as text and statuses as status dots.
- NoStatus: an API with no `active` field and no locked rule: `show-status` `false` and the application rules with none locked. No Status column or switch, a description without the sentence about turning a rule off, no Default tag, and every rule movable, the first one included.
- In a tab or a panel of fixed height (any variant): `scrollable` inside a parent with a height; the list fills it and scrolls in its own `ScrollArea`, named Rules.
- NoMatch: `defaultSearch` "kubernetes", a free-text filter that matches no rule; each phase keeps its header and says no rule in it matches these filters, with Clear filters.

## Related

- `edit/edit-rule-builder`: the drawer that adds or edits one rule, of an application or a firewall.
- `view/view-table`: lists whose order does not matter.
- `state/state-form-validation` (SectionRejected): the failed-save `Alert` pattern the review dialog follows.
- `view/view-waf-tuning`: the WAF tuning list a firewall's WAF rule links to.

## Variants

- `Application` — primary (the files below)
- `Firewall` — Use for a firewall: set `subject="firewall"`. One list with no phases, and no locked rule.
- `ReviewChanges` — Use to check what saving asks: the dialog lists every rule that moves and every one turned on or off.
- `SaveError` — Use when the save failed: pass the reason in `saveError`. The dialog stays open and Save reads Save again.
- `NoMatch` — Use to check a filter that hides every rule. Reordering is off while a filter is set, and an alert says so.
- `Empty` — Use when there are no rules: pass `[]`. Each phase offers Add rule.
- `Loading` — Use while the rules load: pass `loading`.
- `LoadError` — Use when the rules could not load: pass the message in `error`, and answer `retry`.
- `Readonly` — Use for a version that cannot change: set `readonly` and say why in `readonlyReason`.
- `NoStatus` — Use when the API has no active field: set `showStatus` to false, and only the order can change.

Each variant is the same screen in another state: `get_block("view/view-rule-list", { variant })`, or the file under `blocks/view/view-rule-list/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-rule-list`, or read every file on [view-rule-list/code.md](view-rule-list/code.md).
