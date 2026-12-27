# ViewRuleList (`view/view-rule-list`)

> Rules that run in order, grouped by phase: people reorder them, turn them on or off, review the changes and save them at once. Use it for the rules of an application or a firewall, or any list where order matters. For lists with no order, use `view/view-table`.

- Surface: app
- Source: `blocks/view/view-rule-list/view-rule-list.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-rule-list")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTableSkeleton`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-leave-guard`, `use-media-query`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-errors`

## Asked as

rules list; rules engine list; reorder rules; rule order; drag and drop reorder; firewall rules; request and response phases; review changes; enable disable rule; lista de regras; ordem das regras; reordenar regras; regras do firewall; fases de requisição e resposta; lista de reglas; reordenar reglas; read-only rules; locked version rules; regras somente leitura

An ordered list of rules grouped by phase: the Rules tab of an application (Request and Response phases) or a firewall (Request only). Order is behavior here, so the list is built to change the order safely: drag, keys, a typed position or Move up and Move down move a rule, every move is announced, and nothing runs in the new order until the user reviews the changes and saves.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- A resource runs an ordered program of rules and the user needs to see it, reorder it and turn rules on or off: application rules engine, firewall rules, routing rules.
- Rules split into phases that never interleave (request and response), each with its own order.
- Changes to the order must be reviewed before they apply to live traffic.

## When not to use

- Records whose order does not matter: use `view/view-table`.
- Writing or editing one rule's criteria and behaviors: use `edit/edit-rule-builder`, which this list opens from Add rule and from a rule's name.
- Fewer than two rules that can move: show the list without the Order controls.

## Building blocks

- A. Header — `PageHeader`, `Button` (required)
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

Prop: `subject`, `rules`, `loading`, `error`, `saving`, `saveError`, `readonly`, `readonlyReason`, `showStatus`, `scrollable`, `defaultEdits`, `defaultSearch`, `defaultReviewOpen`, `labels`.

Event: `edit`, `create`, `retry`, `save`.

### Read-only

Set `readonly` when the user may see the order but not change it (no permission, or a version that is not a draft). Add rule, the Position controls, the grip, the switches and the save bar are gone; the Position column shows the number, a rule's name is plain text (no `edit`), its status is an Active or Inactive `StatusIndicator`, an empty phase has no Add rule, the header description drops the sentences about reordering and turning rules off, and the info notice says why (`readonlyReason`, or "This version is read-only. Its rules keep this order and status, and none can be added or edited."). Never fake read-only with `saving`: that reads "Wait for the save to finish.".

### Inside a tab

The block is a page body by default and scrolls with the page. In a tab or a panel of fixed height (a detail page's Rules tab), set `scrollable`: the block becomes a `ScrollArea` (named Rules, with fading edges) that fills its parent, so give the parent a height and `min-h-0`, as InTab does.

### Rule builder

`parts/rule-builder-drawer.vue` is the drawer EditRule opens (`v-model:open`). It sends no request: Save validates (focus goes to the first invalid field), then emits `apply` with the event and the form. The app saves it and drives `saving`; the drawer closes itself when `saving` ends with no `saveError`, or at once when the `apply` handler sets no `saving`. While `saving` is set the form locks, the close button leaves, and Cancel, Escape and the overlay do nothing. A `saveError` shows in a danger `Alert` at the top of the form and the drawer stays open with its values. The form registers with the app's leave guard (`useLeaveGuard`, enabled while the drawer is open and not saving, its baseline taken on every open and after a save): once edited, Cancel, Escape, the overlay or a route change asks Keep editing or Discard changes in `parts/rule-list-leave-dialog.vue`.

What the builder offers comes from `catalog` (`RuleBuilderCatalog` in `lib/rule-builder.ts`): `behaviors` (each with its phases and argument), `variables`, `phaseVariables`, `policies` and `optionSources` (the cache settings and services the other selects pick from). Left out, `RULE_CATALOG` from `lib/rule-catalog-copy.ts` gives the behaviors and the variables of the platform, with no policy, cache setting or service to pick; pass the whole catalog from the API before going live. The phase names and descriptions and the operator labels come from the copy catalog.

The props and the event of `parts/rule-builder-drawer.vue`:

Prop: `open`, `seed`, `newPhase`, `saving`, `saveError`, `catalog`, `showStatus`, `labels`.

Event: `apply`.

The EditRule variant plays the app: it holds the rule for a moment, then updates the row and says so in a toast. `composables/use-rule-editing.ts` keeps the rules and the rule open in the builder for a page that composes the two (`useRuleEditing(copy, rules, details)`, the details being each rule's criteria and behaviors by rule id); it sends no request and runs no timer: the app saves, then calls `commitOrder` with the saved order and `applyRule` with the saved rule (its criteria and behaviors are kept, so opening the rule again shows them), and passes its own `saving` to the list and the drawer.

Every prop, event and type, with the go-live code: [view-rule-list/api.md](view-rule-list/api.md#data).

## Live on API v6

In full on the API page: [view-rule-list/api.md](view-rule-list/api.md#live-on-api-v6).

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

- **Phase triggers:** "Request phase", "Response phase", with "5 rules" or "2 of 5" beside.
- **Order control names:** "Reorder Docs rewrite, position 5 of 5" (the table's grip, described by its drag-or-arrow hint), "Position of Docs rewrite in the Request phase. Type a number from 2 to 5 to move it.", "Move Docs rewrite up", and when disabled "Move Default rule down. The default rule runs first and stays first."
- **Disabled reasons:** "The default rule runs first and stays first.", "Clear the filters to change the order rules run in.", "There is no other rule in this phase to move it past.", "Wait for the save to finish." (only while saving), "This list is read-only."
- **Read-only:** the description is "Rules run top to bottom within each phase, so their order is their behavior." (a firewall: "Rules run top to bottom on every request this firewall sees, until one of them refuses it."); without a `readonlyReason` the notice says "This version is read-only. Its rules keep this order and status, and none can be added or edited."; an empty phase says "No request rules in this version" with "This version runs no rule on a request, and it can't change."
- **Announcements:** "Docs rewrite moved to position 3 of 5 in the Request phase.", "Deliver moved to position 1 of 2.", "Changes discarded. The rules are back in their saved order."
- **Save bar:** "3 changes to the rules, not saved yet." with Discard and Review changes.
- **Translate or reword through `labels`:** every string lives in `lib/rule-list-copy.ts`; pass `labels` with any key (`{ addRule: 'Adicionar regra' }`) to replace it.
- **Review lines:** "<Rule> moves from position 5 to 3.", "<Rule> is turned on."
- **Failure:** "The new order wasn't saved. The rules still run in the saved order; save again to apply it."
- **Success toast:** "Rule order saved." with "The application runs its rules in the new order."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- Each phase is a disclosure: the trigger is a button inside an `h2` with `aria-expanded`, and the panel is a region named by it.
- Every Order control has a name that includes the rule and the phase; disabled controls include the reason.
- Keyboard: Tab reaches the grip, the position field, Move up, Move down, the rule link and its switch, in that order; the grip moves the rule with Up, Down, Home and End and Escape cancels a drag. Focus follows the moved rule.
- Moves and discards are announced once through the page announcer (`useAnnouncer`), the one polite region of the page.
- The `Switch` is named "Run <rule>"; its visible Active or Inactive text is hidden from the accessibility tree so the state is read once, from `aria-checked`.
- The review dialog traps focus, returns it to Review changes on close, and is not dismissible while saving; the failure `Alert` is read when it appears.
- Drop targets show a 2 px accent line and the dragged row fades; transitions respect reduced motion.
- `⌘ S` (`Ctrl S` off Apple) opens Review changes while the rules have unsaved changes, the same as the `SaveBar`'s primary button, so the save still goes through the review; with no changes it does nothing. Review changes carries `aria-keyshortcuts` and a `Kbd` keycap.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the rule builder drawer from any field, the same as Save, and does nothing while saving; Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Application: the default `subject`; Request and Response phases, a locked Default rule first in Request, one inactive rule per phase.
- Firewall: `subject="firewall"`; one Request phase, every rule movable.
- ReviewChanges: `defaultEdits` (two moves and one status change) and `defaultReviewOpen`: the save bar and the review dialog open.
- SaveError: the same with `saveError` set: the failure `Alert` and Save again.
- Search with matches (any variant): `defaultSearch` "cache", a free-text token; reordering is off with its `Alert`, every Order control is disabled with the reason, and each phase reads "n of total".
- Empty: `subject="firewall"` and `rules` `[]`: the Request phase shows its `EmptyState`.
- Loading: `loading`: skeleton rows in each phase, the filter and Add rule disabled.
- LoadError: `error` set: a danger `Alert` with Try again replaces the phases.
- EditRule: the list composed with `edit/edit-rule-builder`, opening on the builder for Docs rewrite. A rule's name is a button ("Edit Docs rewrite") that opens the builder `Drawer` as Edit rule, seeded with the rule; its phase reads as plain text (Request phase) with the note that a phase is set when a rule is created, and the two phase radio cards appear only for Add rule; the drawer's subtitle says what it is for, Choose when this rule runs and what it does; Add rule in the header or in an empty phase opens it as Add rule in that phase. Saving an edit updates the row and says so in a toast; a new rule lands last in its phase with a toast that offers Edit. Neither is an order change, so the `SaveBar` still counts only moves and switches. Product pages (an application's or a firewall's Rules tab) compose the two the same way.
- Readonly: `readonly` and `readonlyReason`, the rules of a version that cannot change; the Read-only tag and the info notice, no order controls, names as text and statuses as status dots.
- NoStatus: an API with no `active` field and no locked rule: `show-status` `false` and the application rules with none locked. No Status column or switch, a description without the sentence about turning a rule off, no Default tag, and every rule movable, the first one included.
- In a tab or a panel of fixed height (any variant): `scrollable` inside a parent with a height; the list fills it and scrolls in its own `ScrollArea`, named Rules.
- NoMatch: `defaultSearch` "kubernetes", a free-text filter that matches no rule; each phase keeps its header and says no rule in it matches these filters, with Clear filters.

## Related

- `edit/edit-rule-builder`: the drawer that adds or edits one rule.
- `view/view-table`: lists whose order does not matter.
- `state/state-form-validation` (SectionRejected): the failed-save `Alert` pattern the review dialog follows.
- `view/view-waf-tuning`: the WAF tuning list a firewall's WAF rule links to.

## Variants

- `Application` — primary (the files below)
- `Firewall` — Use for a firewall: set `subject="firewall"`. One phase, and no locked rule.
- `ReviewChanges` — Use to check what saving asks: the dialog lists every rule that moves and every one turned on or off.
- `SaveError` — Use when the save failed: pass the reason in `saveError`. The dialog stays open and Save reads Save again.
- `NoMatch` — Use to check a filter that hides every rule. Reordering is off while a filter is set, and an alert says so.
- `Empty` — Use when there are no rules: pass `[]`. Each phase offers Add rule.
- `Loading` — Use while the rules load: pass `loading`.
- `LoadError` — Use when the rules could not load: pass the message in `error`, and answer `retry`.
- `EditRule` — Use to add and edit rules in place: the list with the rule builder drawer.
- `Readonly` — Use for a version that cannot change: set `readonly` and say why in `readonlyReason`.
- `NoStatus` — Use when the API has no active field: set `showStatus` to false, and only the order can change.

Each variant is the same screen in another state: `get_block("view/view-rule-list", { variant })`, or the file under `blocks/view/view-rule-list/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-rule-list`, or read every file on [view-rule-list/code.md](view-rule-list/code.md).

- `blocks/view/view-rule-list/view-rule-list.vue` (`Application`)
- `blocks/view/view-rule-list/sample.ts`
- `blocks/view/view-rule-list/azion-rules.ts`
- `blocks/view/view-rule-list/composables/use-behavior-drag.ts`
- `blocks/view/view-rule-list/composables/use-rule-behaviors.ts`
- `blocks/view/view-rule-list/composables/use-rule-builder-form.ts`
- `blocks/view/view-rule-list/composables/use-rule-editing.ts`
- `blocks/view/view-rule-list/composables/use-rule-list-announcement.ts`
- `blocks/view/view-rule-list/composables/use-rule-list-draft.ts`
- `blocks/view/view-rule-list/composables/use-rule-list-filter.ts`
- `blocks/view/view-rule-list/composables/use-rule-list-position.ts`
- `blocks/view/view-rule-list/composables/use-rule-list-reorder.ts`
- `blocks/view/view-rule-list/lib/rule-builder.ts`
- `blocks/view/view-rule-list/lib/rule-list.ts`
- `blocks/view/view-rule-list/lib/rule-list-copy.ts`
- `blocks/view/view-rule-list/parts/rule-behaviors-card.vue`
- `blocks/view/view-rule-list/parts/rule-builder-drawer.vue`
- `blocks/view/view-rule-list/parts/rule-criteria-editor.vue`
- `blocks/view/view-rule-list/parts/rule-list-leave-dialog.vue`
- `blocks/view/view-rule-list/parts/rule-list-save-bar.vue`
- `blocks/view/view-rule-list/parts/rule-move-cell.vue`
- `blocks/view/view-rule-list/parts/rule-phase-table.vue`
- `blocks/view/view-rule-list/parts/rule-review-dialog.vue`
- `blocks/view/view-rule-list/parts/rule-phases-card.vue`
- `blocks/view/view-rule-list/lib/rule-catalog-copy.ts`
