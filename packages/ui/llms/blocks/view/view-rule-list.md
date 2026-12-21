# ViewRuleList (`view/view-rule-list`)

> An ordered list of rules grouped by phase, the Rules tab of an application or a firewall. A `PageHeader` with Documentation and Add rule sits over a `PropertyFilter` (free text, Name, Description, Author and Status) and a flush `Card` holding an `Accordion` with one item per phase (Request, Response), each trigger reading the phase and its rule count and each panel a data-driven `DataTable` (scrolling sideways when narrow) with the grip, Position, Name, Description, Status and Last modified. The table is `reorderable`: its grip drags the row or moves it with the arrow keys, Home and End, and `row-reorderable` pins the locked rule; a Position cell adds a numeric position `Input` (type a position and press Enter to move the rule there; disabled with the lock reason on the locked rule) and Move up and Move down `IconButton`s, folded on a phone into one Move `DropdownMenu` (Move to top, Move up, Move down, Move to bottom) in a Move column pinned to the end edge beside a pinned Status; every move is announced through the page announcer and focus follows the moved rule. A leading locked rule (the default rule) keeps first place and cannot be turned off; a filter turns reordering off and says so in an info `Alert`. The Status cell is a `Switch` that turns a rule on or off without losing its place. Any change raises a `SaveBar` with Discard and Review changes; Review changes opens a `Dialog` listing, per phase, every rule that moves (from and to) and every rule turned on or off, with Cancel and Save, and a danger `Alert` in the dialog when the save fails. A success toast confirms the saved order. `readonly` drops every control that changes the list and shows a Read-only `Tag` and an info `Alert` with `readonlyReason`, `showStatus` false drops the Status column for an API with no active field, and `scrollable` makes the block a `ScrollArea` for a tab of fixed height. Built from `PageHeader`, `Button`, `PropertyFilter`, `Input`, `Alert`, `Card`, `Accordion`, `DataTable`, `IconButton`, `DropdownMenu`, `Tooltip`, `Tag`, `StatusIndicator`, `Switch`, `TableCellTime`, `EmptyState`, `ListState`, `SaveBar`, `Dialog` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main. The unsaved order registers with the app-wide route guard (`useLeaveGuard`), so leaving asks Keep editing or Discard changes.

- Surface: app
- Source: `blocks/view/view-rule-list/view-rule-list.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-rule-list")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTableSkeleton`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-leave-guard`, `use-media-query`, `use-shortcuts`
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

The block takes its rules through props and emits every action; it fetches nothing. `RuleListRule`, `RuleListEdit` and `RuleListProps` are exported from `view-rule-list.vue`, and `sample.ts` holds the sample application and firewall rules the block renders when `rules` is left out (and never while `loading` or `error` is set). Moves and switches stay a local draft until Save. A new `rules` list (a rule edited or added elsewhere) updates the rows and keeps the unsaved moves and switches on top of it; a rule that was not there before lands where the list puts it and opens its phase.

Prop: `subject`, `rules`, `loading`, `error`, `saving`, `saveError`, `readonly`, `readonlyReason`, `showStatus`, `scrollable`, `defaultEdits`, `defaultSearch`, `defaultReviewOpen`.

Event: `edit`, `create`, `retry`, `save`.

### Read-only

Set `readonly` when the user may see the order but not change it (no permission, or a version that is not a draft). Add rule, the Position controls, the grip, the switches and the save bar are gone; the Position column shows the number, a rule's name is plain text (no `edit`), its status is an Active or Inactive `StatusIndicator`, an empty phase has no Add rule, and the header description ends with "This list is read-only: you can see the order, not change it." Never fake read-only with `saving`: that reads "Wait for the save to finish.".

### Inside a tab

The block is a page body by default and scrolls with the page. In a tab or a panel of fixed height (a detail page's Rules tab), set `scrollable`: the block becomes a `ScrollArea` (named Rules, with fading edges) that fills its parent, so give the parent a height and `min-h-0`, as InTab does.

### Rule builder

`parts/rule-builder-drawer.vue` is the drawer EditRule opens (`v-model:open`). It never saves: Save validates, then emits `submit` with the event and a copy of the form; the app saves it, drives `saving`, sets `error` on failure (a danger `Alert` at the top of the form, the drawer stays open) and closes the drawer through `v-model:open` on success. The form registers with the app's leave guard (`useLeaveGuard`, enabled while the drawer is open and not saving, its baseline taken on every open and after a save): once edited, Cancel, Escape, the overlay or a route change asks Keep editing or Discard changes in `parts/rule-list-leave-dialog.vue`. What the builder offers comes from `sources` (`RuleBuilderSources` in `lib/rule-builder.ts`): `behaviors` (each with its phases and argument), `operators`, `variables`, `phaseVariables`, `policies`, `cacheSettings` and `services`. Each one left out falls back to `sampleRuleSources` from `sample.ts`; pass all of them from the API before going live.

Drawer prop: `open`, `seed`, `newPhase`, `saving`, `error`, `sources`.

Drawer event: `submit`.

The rule builder drawer (`parts/rule-builder-drawer.vue`) follows the same contract. It takes `catalog` (`RuleBuilderCatalog`: the behaviors with their phases and arguments, the variables, the policies, cache settings and services the selects pick from; left out, `sampleRuleCatalog` renders), `saving` and `saveError`, and `showStatus` (default `true`; `false` drops the Status group with its switch, to pass with the list's own `show-status`), and emits `apply` with the event and the form once it is valid; it closes when `saving` ends with no `saveError`, or at once when the `apply` handler sets no `saving`. The phase names and descriptions and the operator labels come from the copy catalog. The EditRule variant plays the app: it holds the rule for a moment, then updates the row and says so in a toast. `composables/use-rule-editing.ts` keeps the rules and the rule open in the builder for a page that composes the two; it sends no request and runs no timer: the app saves, then calls `commitOrder` with the saved order and `applyRule` with the saved rule (its criteria and behaviors are kept, so opening the rule again shows them), and passes its own `saving` to the list and the drawer.

Once every prop above comes from the app, `sample.ts` only feeds the defaults of the props left out.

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
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the rule builder drawer from any field, the same as Save, and does nothing while saving; Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Application: the default `subject`; Request and Response phases, a locked Default rule first in Request, one inactive rule per phase.
- Firewall: `subject="firewall"`; one Request phase, every rule movable.
- ReviewChanges: `defaultEdits` (two moves and one status change) and `defaultReviewOpen`: the save bar and the review dialog open.
- SaveError: the same with `saveError` set: the failure `Alert` and Save again.
- Searching: `defaultSearch` "cache": a free-text token: reordering off with its `Alert`, phases reading "n of total".
- Empty: `subject="firewall"` and `rules` `[]`: the Request phase shows its `EmptyState`.
- Loading: `loading`: skeleton rows in each phase, the filter and Add rule disabled.
- LoadError: `error` set: a danger `Alert` with Try again replaces the phases.
- EditRule: the list composed with `edit/edit-rule-builder`, opening on the builder for Docs rewrite. A rule's name is a button ("Edit Docs rewrite") that opens the builder `Drawer` as Edit rule, seeded with the rule; its phase reads as plain text (Request phase) with the note that a phase is set when a rule is created, and the two phase radio cards appear only for Add rule; the drawer's subtitle says what it is for, Choose when this rule runs and what it does; Add rule in the header or in an empty phase opens it as Add rule in that phase. Saving an edit updates the row and says so in a toast; a new rule lands last in its phase with a toast that offers Edit. Neither is an order change, so the `SaveBar` still counts only moves and switches. Product pages (an application's or a firewall's Rules tab) compose the two the same way.
- Readonly: `readonly` and `readonlyReason`, the rules of a version that cannot change; the Read-only tag and the info notice, no order controls, names as text and statuses as status dots.
- NoStatus: an API with no `active` field and no locked rule: `show-status` `false` and the application rules with none locked. No Status column or switch, a description without the sentence about turning a rule off, no Default tag, and every rule movable, the first one included.
- InTab: `scrollable` inside a fixed-height parent: the list scrolls in its own `ScrollArea`.
- NoMatch: `defaultSearch` "kubernetes", a free-text filter that matches no rule; each phase keeps its header and says no rule in it matches these filters, with Clear filters.

## Related

- `edit/edit-rule-builder`: the drawer that adds or edits one rule.
- `view/view-table`: lists whose order does not matter.
- `state/state-form-validation` (SectionRejected): the failed-save `Alert` pattern the review dialog follows.
- `view/view-waf-tuning`: the WAF tuning list a firewall's WAF rule links to.

## Variants

`Application` (primary) · `Firewall` · `ReviewChanges` · `SaveError` · `Searching` · `NoMatch` · `Empty` · `Loading` · `LoadError` · `InTab` · `EditRule` · `Readonly` · `NoStatus`. What each one shows: [view-rule-list/api.md](view-rule-list/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-rule-list`, or read every file on [view-rule-list/code.md](view-rule-list/code.md).
