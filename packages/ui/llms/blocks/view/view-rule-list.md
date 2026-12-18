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

### A. Header — `PageHeader`, `Button` (required)

`PageHeader` at `size="small"` titled Rules, with a one-sentence description that says order is behavior and that an inactive rule keeps its place. Actions: outlined Documentation, then outlined Add rule on the outer edge.

### B. Filter — `PropertyFilter`, `Alert` (required)

A `PropertyFilter` named "Filter rules", in its own `flex min-w-0 grow` wrapper above the phases: free text matches name, description and author, and the Name, Description, Author and Status properties narrow by one field (`/` focuses it). While it holds a token, an info `Alert` says reordering is off and how to turn it back on; phases with matches open, and each trigger reads "n of total".

### C. Phases — `Card`, `Accordion`, `Skeleton` (required)

A flush `Card` holding an `Accordion` with `type="multiple"`, `size="large"`, the arrow on the start side, one item per phase, all open by default. Each trigger is an `h2` reading "Request phase" with the rule count in muted tabular figures. While the rules load, a small `Skeleton` stands in for the count. A resource with a single phase keeps the same anatomy with one item.

### D. Rules table — `DataTable`, `Tag`, `StatusIndicator`, `Field`, `Switch`, `TableCellTime` (required)

A data-driven `DataTable` per phase (`row-key="id"`, no sorting: order is the data's, `reorderable` with `:row-reorderable` and `@update:data`; no `stackable`: on a phone it switches to the narrow column set below): the table's own grip column (Order), Position (168 px), Name (principal, a link that opens the rule in the rule builder, with a secondary "Default" `Tag` on a locked rule), Description (muted, truncated), Status (a `Switch` named "Run <rule>" beside a visible Active or Inactive, inside a 40 px label) and Last modified (`TableCellTime` with the instant and its `author`: the relative time and who changed it; the data holds a `Date` or an ISO string, never typed text). The table draws the drag: the grip, the dragged row's dashed outline, the 2 px drop line and its own polite announcement ("Moved Docs rewrite to position 4 of 5."); the block only writes the new order back to its phase on `update:data`.

### E. Order controls — `Input`, `IconButton`, `Tooltip`, `DropdownMenu` (required)

The grip comes from `Table` `reorderable`: drag it, or focus it and press Arrow Up, Arrow Down, Home or End. `row-reorderable` returns false for a locked rule, while a filter narrows the list and while saving, so those grips are disabled and no row can be dropped on or moved past a pinned rule. The Position cell starts with a small numeric `Input` showing the rule's position: type a number and press Enter (or leave the field) to move the rule there, clamped below the pinned rules and to the end of the phase; Escape or a value that is not a number keeps the rule in place, and after Enter focus stays in the field on the moved rule. On a locked rule, while filtering and while saving the field is disabled and its name and `Tooltip` carry the reason ("Position 1 of Default rule in the Request phase. The default rule runs first and stays first."). Then the cell holds Move up and Move down `IconButton`s, the single-pointer way to reorder (WCAG 2.5.7), revealed when the row is hovered or a control in the cell has focus (always shown on a coarse pointer), so a row at rest shows the grip and the position field, not four reorder controls; each is named after its rule and, when disabled, carries the reason ("Move Default rule down. The default rule runs first and stays first."), which its `Tooltip` repeats. After a move with them, focus returns to the same button on the moved rule (the other one, or the grip, when that one is now disabled) and the page announcer says "Docs rewrite moved to position 3 of 5 in the Request phase."

Below 48rem of the viewport every phase table shows the same narrow column set: Name, filling the row, then the `Switch` (its Active or Inactive text kept for screen readers only) and a Move column pinned to the end edge (`frozen: 'end'`, 64 px and 56 px). Description and Last modified are left to the wide layout and the rule builder, so no phase table lets a cut column peek out between Name and Status; the Position cell folds into one medium ghost `IconButton` named "Move Docs rewrite, position 5 of 5" that opens a `DropdownMenu` with Move to top, Move up, Move down and Move to bottom, each disabled when the rule cannot go that way; the typed position and the drag grip are left to the wide layout (the table is not `reorderable` there), so a phone row carries one reorder control. Focus returns to the menu button on the moved rule.

### F. Save bar, review and leaving — `SaveBar`, `Button`, `ConfirmDialog`, `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Alert` (required)

Any move or status change raises the default floating `SaveBar`, in a `Transition` and shown while there are changes or a save is in flight, counting the changes, with Discard (outlined, restores the saved order and announces it) and Review changes (primary). Review changes opens a medium `Dialog` titled "Review changes": a description of what saving does, then one section per phase with an `h3` and a list of lines such as "Docs rewrite moves from position 5 to 3." and "Maintenance page is turned on." The footer has Cancel and Save; Save emits `save` with every rule in its new order, shows its loading state while `saving` is set, and the dialog cannot be dismissed while saving. On success (`saving` turns off with no `saveError`) the dialog closes, focus moves to the rules region (the Review changes button is gone) and a success toast says "Rule order saved." On failure (`saveError` set) the dialog stays open with a danger `Alert` at the top saying the rules still run in the saved order, and Save becomes Save again. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

The unsaved order registers with the app-wide route guard through `useLeaveGuard` (enabled unless `readonly` or saving): with `installLeaveGuard(router)` in the app entry, leaving the page or switching to another tab of a page asks Keep editing or Discard changes in a `ConfirmDialog`, and Discard changes puts the saved order back before the route changes. The sample renders only when `rules` is left out; an app that passes `rules` (an empty list for none) never sees it.

### G. States — `EmptyState`, `ListState`, `Alert` (required)

Loading: triggers read Loading, the filter and Add rule are disabled and each `DataTable` shows as many skeleton rows as the phase had when it last loaded, or three, never a full page of ten (a `DataTableSkeleton` in the table's `loading` slot sets the count), so the page does not jump when the rules land (`loading`). Load failure: the heading and the disabled filter stay and a danger `Alert`, "Couldn't load the rules. Check your connection and retry.", with Retry takes the phases' place. Empty phase: a small `EmptyState` ("No request rules yet") with an outlined Add rule. No match in a phase: a `ListState` (`size="medium"`) in the table's `empty` slot, "No request rule matches these filters", with a secondary Clear filters.

Read-only (`readonly`): the rules of a version that cannot change (a version that serves traffic, or one locked by its parent). The header keeps Documentation, drops Add rule and shows a small `Tag` "Read-only" with a lock beside the title; an info `Alert` with the lock icon says why, from `readonlyReason` ("Version 4 serves production traffic, so its rules can't change. Create a new version to edit them."), or a generic line. The Position column shows the plain number, with no field, grip or Move menu; each name is plain text, not a link; each status is a `StatusIndicator` (Active or Inactive) instead of a `Switch`; an empty phase says "No request rules in this version" with no Add rule. Nothing can raise the save bar, `defaultEdits` is ignored and ⌘ S does nothing. The filter still narrows the list, with no reordering notice. Do not disable the controls instead: a page of disabled switches and grips reads as broken, while the tag and the notice say once, plainly, that the version cannot change.

In a tab (`scrollable`): the list sits in a tab or a panel of fixed height and scrolls in a `ScrollArea` that fills it. Leaving the page, or closing the rule builder, with unsaved changes asks first in the shared leave dialog (`useLeaveGuard`): Keep editing, Discard, or Save where a save is possible.

A rule's name is a `Button variant="link"` named "Edit <rule>" that emits `edit` with the event and the rule; the page opens `edit/edit-rule-builder` from it, as EditRule shows.

Each phase renders every rule, unpaged: paging an ordered list would hide the neighbours a move lands between. A phase is sized for the tens of rules people manage by hand; past about 200 rules, split them across phases or rule sets rather than paging one phase.

### H. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### I. Scroll container — `ScrollArea` (optional)

With `scrollable`, the block's root is a `ScrollArea` named Rules, with fading edges, that fills its parent: the list scrolls on its own inside a tab or a panel of fixed height instead of scrolling the page.

## Data

The block takes its rules through props and emits every action; it fetches nothing. `RuleListRule`, `RuleListEdit` and `RuleListProps` are exported from `view-rule-list.vue`, and `sample.ts` holds the sample application and firewall rules the block renders when `rules` is left out (and never while `loading` or `error` is set). Moves and switches stay a local draft until Save. A new `rules` list (a rule edited or added elsewhere) updates the rows and keeps the unsaved moves and switches on top of it; a rule that was not there before lands where the list puts it and opens its phase.

| Prop                | Type                          | What it does                                                                                                 |
| ------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `subject`           | `'application' \| 'firewall'` | What runs the rules: an application has Request and Response phases, a firewall only Request. Sets the copy. |
| `rules`             | `RuleListRule[]`              | The saved rules, each phase in run order. Pass `[]` for none.                                                |
| `loading`           | `boolean`                     | The rules are loading: each phase reads Loading and shows skeleton rows; the filter and Add rule disable.    |
| `error`             | `string`                      | Why the rules failed to load, shown in the danger `Alert` with Retry that replaces the phases.               |
| `saving`            | `boolean`                     | The save is in flight. When it turns off with no `saveError`, the draft becomes the saved order.             |
| `saveError`         | `string`                      | Why the save failed, shown at the top of the review dialog; Save reads Save again.                           |
| `readonly`          | `boolean`                     | The rules belong to a version that cannot change: Read-only tag and notice, no reorder, switch, edit or add. |
| `readonlyReason`    | `string`                      | Why the rules cannot change, shown in the read-only notice. Empty uses a generic line.                       |
| `showStatus`        | `boolean`                     | Whether the rules carry a status the user can switch (default `true`); `false` drops the Status column.      |
| `scrollable`        | `boolean`                     | The list sits in a tab or a panel of fixed height and scrolls in a `ScrollArea` that fills it.               |
| `defaultEdits`      | `RuleListEdit[]`              | Unsaved moves and switches the list opens with.                                                              |
| `defaultSearch`     | `string`                      | The free-text filter the list opens with.                                                                    |
| `defaultReviewOpen` | `boolean`                     | Opens the Review changes dialog.                                                                             |

| Event    | Payload           | When                                                            |
| -------- | ----------------- | --------------------------------------------------------------- |
| `edit`   | `(event, rule)`   | A rule's name.                                                  |
| `create` | `(event, phase?)` | Add rule in the heading, or in an empty phase (with its phase). |
| `retry`  | `(event)`         | Retry in the load error alert.                                  |
| `save`   | `(event, rules)`  | Save in the review dialog; every rule of every phase, in order. |

### Read-only

Set `readonly` when the user may see the order but not change it (no permission, or a version that is not a draft). Add rule, the Position controls, the grip, the switches and the save bar are gone; the Position column shows the number, a rule's name is plain text (no `edit`), its status is an Active or Inactive `StatusIndicator`, an empty phase has no Add rule, and the header description ends with "This list is read-only: you can see the order, not change it." Never fake read-only with `saving`: that reads "Wait for the save to finish.".

### Inside a tab

The block is a page body by default and scrolls with the page. In a tab or a panel of fixed height (a detail page's Rules tab), set `scrollable`: the block becomes a `ScrollArea` (named Rules, with fading edges) that fills its parent, so give the parent a height and `min-h-0`, as InTab does.

### Rule builder

`parts/rule-builder-drawer.vue` is the drawer EditRule opens (`v-model:open`). It never saves: Save validates, then emits `submit` with the event and a copy of the form; the app saves it, drives `saving`, sets `error` on failure (a danger `Alert` at the top of the form, the drawer stays open) and closes the drawer through `v-model:open` on success. The form registers with the app's leave guard (`useLeaveGuard`, enabled while the drawer is open and not saving, its baseline taken on every open and after a save): once edited, Cancel, Escape, the overlay or a route change asks Keep editing or Discard changes in `parts/rule-list-leave-dialog.vue`. What the builder offers comes from `sources` (`RuleBuilderSources` in `lib/rule-builder.ts`): `behaviors` (each with its phases and argument), `operators`, `variables`, `phaseVariables`, `policies`, `cacheSettings` and `services`. Each one left out falls back to `sampleRuleSources` from `sample.ts`; pass all of them from the API before going live.

| Drawer prop | Type                          | What it does                                                                    |
| ----------- | ----------------------------- | ------------------------------------------------------------------------------- |
| `open`      | `boolean` (`v-model:open`)    | The drawer is open. The app closes it after a successful save.                  |
| `seed`      | `RuleSeed \| null`            | The rule being edited, or nothing for Add rule.                                 |
| `newPhase`  | `RuleListPhase`               | The phase a new rule starts in.                                                 |
| `saving`    | `boolean`                     | The save is in flight: the form locks and Save spins.                           |
| `error`     | `string`                      | Why the save failed, in a danger `Alert` at the top of the form.                |
| `sources`   | `Partial<RuleBuilderSources>` | The behaviors, operators, variables and argument options; left out, the sample. |

| Drawer event | Payload         | When                                 |
| ------------ | --------------- | ------------------------------------ |
| `submit`     | `(event, form)` | Save (or ⌘ Enter) with a valid form. |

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

This repository holds no pinned API v6 contract. Every mapping below is per the console review;
a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the
API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

API v6 keeps the rules of an application in two lists, request rules and response rules, each
rule with an `order` field and a `last_editor`; a firewall has request rules only. The block keeps
its one page with a phase per list: `azion-rules.ts` merges the two lists into `rules` and hands
the saved order back per list.

| Prop / event | API v6 (per the review)                                        | Method                               |
| ------------ | -------------------------------------------------------------- | ------------------------------------ |
| `rules`      | the request rules list and the response rules list, both paged | `GET` twice, paths not pinned yet    |
| `retry`      | both lists again                                               | `GET`                                |
| `save`       | each moved rule's `order` on the list it belongs to            | write method and path not pinned yet |
| `edit`       | opens the rule's route                                         | none                                 |
| `create`     | opens the create route for the phase                           | none                                 |

| Block field (`RuleListRule`) | v6 field (`AzionRule`)                        | When v6 has no such field                                                             |
| ---------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------- |
| `id`, `name`                 | `id`, `name`                                  | always present                                                                        |
| `phase`                      | which of the two lists the rule came from     | always known                                                                          |
| run order                    | `order`, lower first, sorted per phase        | always present                                                                        |
| `author`                     | `last_editor`                                 | always present                                                                        |
| `description`                | `description`, when the response carries it   | empty; the row shows the name alone                                                   |
| `modified`                   | `last_modified`, when the response carries it | empty; the time cell renders nothing                                                  |
| `active`                     | `active`, when the response carries it        | the adapter reads the rule as running; the copied page drops the Status switch column |
| `locked`                     | none                                          | `false`: no rule is pinned first, so every rule moves                                 |

`toAzionRuleOrder(rules)` returns the rule ids of each phase in run order, so the page writes each
rule's `order` back to the list it came from. A save that reaches one list and fails on the other
keeps the draft: pass `saveError` and the review dialog stays open on Save again.

Reduced states the page handles:

- **No `active` on the response.** Without it the list cannot turn a rule off: pass
  `show-status` as `false`, which drops the Status column and the switch, the sentence about
  turning a rule off and every status line of the review, instead of showing switches that save
  nothing (NoStatus). Pass the same `show-status` to the rule builder drawer, which then drops its
  Status group.
- **A locked rule.** v6 names no lock, so pass every rule with `locked: false`: nothing is pinned
  first and every rule moves; the Default rule still leads the request phase because its `order`
  is lowest (NoStatus).
- **A parent version that cannot change.** Pass `readonly` with a `readonly-reason` that names
  the version and what to do instead (Readonly). Which versions cannot change is the app's
  call: the v6 version states have no single "locked" flag (`API_V6_GAPS.md` in the Azion UI
  repository).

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
- **Read-only:** the description ends with "This list is read-only: you can see the order, not change it."; an empty phase says "This application runs no rule in the Request phase."
- **Announcements:** "Docs rewrite moved to position 3 of 5 in the Request phase.", "Changes discarded. The rules are back in their saved order."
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
- Searching: `defaultSearch` "cache": a free-text token: reordering off with its `Alert`, phases reading "n of total".
- Empty: `subject="firewall"` and `rules` `[]`: the Request phase shows its `EmptyState`.
- Loading: `loading`: skeleton rows in each phase, the filter and Add rule disabled.
- LoadError: `error` set: a danger `Alert` with Retry replaces the phases.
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

- `Application` — primary (the files below)
- `Firewall` — A firewall's rules: one Request phase, five rules and no locked rule, so every rule moves; the page says rules run until one refuses the request.
- `ReviewChanges` — After two moves and one rule turned on: the SaveBar counts the changes and the Review changes dialog is open, listing Docs rewrite moving from 5 to 3 (and the rules it pushed down), Maintenance page turned on, and Security headers moving to the top of the Response phase.
- `SaveError` — The same changes after a failed save: the dialog stays open with a danger Alert saying the rules still run in the saved order, and Save reads Save again; pressing it emits `save` once more, and when `saving` turns off with no `saveError` the dialog closes with the success toast.
- `Searching` — A free-text filter for cache narrows both phases to their matches, the counts read n of total, an info Alert says reordering is off while filtering, and every Order control is disabled with the reason in its name and tooltip.
- `NoMatch` — A filter that matches no rule: both phases keep their header, each table says no rule in that phase matches these filters with Clear filters, and the info Alert still says reordering is off.
- `Empty` — A firewall with no rules: the Request phase panel shows a small EmptyState with Add rule instead of the table.
- `Loading` — While the rules load: both phases read Loading, the filter is disabled, and each table shows three skeleton rows shaped like the columns.
- `LoadError` — The rules could not load: the heading and the disabled filter stay, Add rule is disabled, and a danger Alert with Retry takes the phases' place.
- `InTab` — `scrollable` inside a fixed-height parent, as in a detail page's Rules tab: the block is a `ScrollArea` named Rules that fills the parent and scrolls on its own.
- `EditRule` — The list composed with `edit/edit-rule-builder`: a rule's name opens the large edit-rule-builder `Drawer` as Edit rule, seeded with that rule's criteria and behaviors and its phase locked; Add rule in the header (or in an empty phase) opens it as Add rule in that phase. Save emits `submit` with the form; the variant saves it after a short delay (`saving` spins Save), closes the drawer through `v-model:open`, then an edit updates the row in place and confirms it in a toast; a new rule lands last in its phase, the phase opens, and the toast offers Edit. Neither changes the run order, so the SaveBar only counts moves and status switches.
- `Readonly` — The rules of a version that cannot change: a Read-only `Tag` beside the title and an info `Alert` with a lock that says why, no Add rule, no Position column, grip or Move menu, each name as plain text and each status as a `StatusIndicator` (Active or Inactive) instead of a `Switch`, so nothing raises the save bar. Search still narrows the list.
- `NoStatus` — An API with no `active` field and no locked rule: `show-status` is false and every rule is unlocked, so the tables have no Status column or switch, the description drops the sentence about turning a rule off, no rule carries the Default tag, and every rule moves, the first one included. Moves still raise the SaveBar and the review lists only moves.

Each variant is the same screen in another state: `get_block("view/view-rule-list", { variant })`, or the file under `blocks/view/view-rule-list/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-rule-list`.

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
