# ViewRuleList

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

The grip comes from `DataTable` `reorderable`: drag it, or focus it and press Arrow Up, Arrow Down, Home or End. `row-reorderable` returns false for a locked rule, while a filter narrows the list and while saving, so those grips are disabled and no row can be dropped on or moved past a pinned rule. The Position cell starts with a small numeric `Input` showing the rule's position: type a number and press Enter (or leave the field) to move the rule there, clamped below the pinned rules and to the end of the phase; Escape or a value that is not a number keeps the rule in place, and after Enter focus stays in the field on the moved rule. On a locked rule, while filtering and while saving the field is disabled and its name and `Tooltip` carry the reason ("Position 1 of Default rule in the Request phase. The default rule runs first and stays first."). Then the cell holds Move up and Move down `IconButton`s, the single-pointer way to reorder (WCAG 2.5.7), revealed when the row is hovered or a control in the cell has focus (always shown on a coarse pointer), so a row at rest shows the grip and the position field, not four reorder controls; each is named after its rule and, when disabled, carries the reason ("Move Default rule down. The default rule runs first and stays first."), which its `Tooltip` repeats. After a move with them, focus returns to the same button on the moved rule (the other one, or the grip, when that one is now disabled) and the page announcer says "Docs rewrite moved to position 3 of 5 in the Request phase."

Below 48rem of the viewport every phase table shows the same narrow column set: Name, filling the row, then the `Switch` (its Active or Inactive text kept for screen readers only) and a Move column pinned to the end edge (`frozen: 'end'`, 64 px and 72 px). Description and Last modified are left to the wide layout and the rule builder, so no phase table lets a cut column peek out between Name and Status; the Position cell folds into one medium ghost `IconButton` named "Move Docs rewrite, position 5 of 5" that opens a `DropdownMenu` with Move to top, Move up, Move down and Move to bottom, each disabled when the rule cannot go that way; the typed position and the drag grip are left to the wide layout (the table is not `reorderable` there), so a phone row carries one reorder control. Focus returns to the menu button on the moved rule.

### F. Save bar, review and leaving — `SaveBar`, `Button`, `ConfirmDialog`, `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Alert` (required)

Any move or status change raises the default floating `SaveBar`, in a `Transition` and shown while there are changes or a save is in flight, counting the changes, with Discard (outlined, restores the saved order and announces it) and Review changes (primary). Review changes opens a medium `Dialog` titled "Review changes": a description of what saving does, then one section per phase with an `h3` and a list of lines such as "Docs rewrite moves from position 5 to 3." and "Maintenance page is turned on." The footer has Cancel and Save; Save emits `save` with every rule in its new order, shows its loading state while `saving` is set, and the dialog cannot be dismissed while saving. On success (`saving` turns off with no `saveError`) the dialog closes, focus moves to the rules region (the Review changes button is gone) and a success toast says "Rule order saved." On failure (`saveError` set) the dialog stays open with a danger `Alert` at the top saying the rules still run in the saved order, and Save becomes Save again. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

The unsaved order registers with the app-wide route guard through `useLeaveGuard` (enabled unless `readonly` or saving): with `installLeaveGuard(router)` in the app entry, leaving the page or switching to another tab of a page asks Keep editing or Discard changes in a `ConfirmDialog`, and Discard changes puts the saved order back before the route changes.

### G. States — `EmptyState`, `ListState`, `Alert` (required)

Loading: triggers read Loading, the filter and Add rule are disabled and each `DataTable` shows as many skeleton rows as the phase had when it last loaded, or three, never a full page of ten (a `DataTableSkeleton` in the table's `loading` slot sets the count), so the page does not jump when the rules land (`loading`). Load failure: the heading and the disabled filter stay and a danger `Alert`, "Could not load the rules. Check your connection and retry.", with Try again takes the phases' place. Empty phase: a small `EmptyState` ("No request rules yet") with an outlined Add rule. No match in a phase: a `ListState` (`size="medium"`) in the table's `empty` slot, "No request rule matches these filters", with a secondary Clear filters.

Read-only (`readonly`): the rules of a version that cannot change (a version that serves traffic, or one locked by its parent). The header keeps Documentation, drops Add rule and shows a small `Tag` "Read-only" with a lock beside the title; an info `Alert` with the lock icon says why, from `readonlyReason` ("Version 4 serves production traffic, so its rules can't change. Create a new version to edit them."), or a generic line. The Position column shows the plain number, with no field, grip or Move menu; each name is plain text, not a link; each status is a `StatusIndicator` (Active or Inactive) instead of a `Switch`; an empty phase says "No request rules in this version" with no Add rule. Nothing can raise the save bar, `defaultEdits` is ignored and ⌘ S does nothing. The filter still narrows the list, with no reordering notice. Do not disable the controls instead: a page of disabled switches and grips reads as broken, while the tag and the notice say once, plainly, that the version cannot change.

In a tab (`scrollable`): the list sits in a tab or a panel of fixed height and scrolls in a `ScrollArea` that fills it. Leaving the page, or closing the rule builder, with unsaved changes asks first in the shared leave dialog (`useLeaveGuard`): Keep editing, Discard, or Save where a save is possible.

A rule's name is a `Button variant="link"` named "Edit <rule>" that emits `edit` with the event and the rule; the page opens `edit/edit-rule-builder` from it, as EditRule shows.

Each phase renders every rule, unpaged: paging an ordered list would hide the neighbours a move lands between. A phase is sized for the tens of rules people manage by hand; past about 200 rules, split them across phases or rule sets rather than paging one phase.

### H. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### I. Scroll container — `ScrollArea` (optional)

With `scrollable`, the block's root is a `ScrollArea` named Rules, with fading edges, that fills its parent: the list scrolls on its own inside a tab or a panel of fixed height instead of scrolling the page.

## Data

The block takes its rules through props and emits every action; it fetches nothing. `RuleListRule`, `RuleListEdit` and `RuleListProps` are exported from `view-rule-list.vue`, and `sample.ts` holds the application and firewall rules the preview and the variants pass. With `rules` left out each phase says it has no rules. Moves and switches stay a local draft until Save. A new `rules` list (a rule edited or added elsewhere) updates the rows and keeps the unsaved moves and switches on top of it; a rule that was not there before lands where the list puts it and opens its phase.

| Prop                | Type                          | What it does                                                                                                 |
| ------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `subject`           | `'application' \| 'firewall'` | What runs the rules: an application has Request and Response phases, a firewall only Request. Sets the copy. |
| `rules`             | `RuleListRule[]`              | The saved rules, each phase in run order. Pass `[]` for none.                                                |
| `loading`           | `boolean`                     | The rules are loading: each phase reads Loading and shows skeleton rows; the filter and Add rule disable.    |
| `error`             | `string`                      | Why the rules failed to load, shown in the danger `Alert` with Try again that replaces the phases.           |
| `saving`            | `boolean`                     | The save is in flight. When it turns off with no `saveError`, the draft becomes the saved order.             |
| `saveError`         | `string`                      | Why the save failed, shown at the top of the review dialog; Save reads Save again.                           |
| `readonly`          | `boolean`                     | The rules belong to a version that cannot change: Read-only tag and notice, no reorder, switch, edit or add. |
| `readonlyReason`    | `string`                      | Why the rules cannot change, shown in the read-only notice. Empty uses a generic line.                       |
| `showStatus`        | `boolean`                     | Whether the rules carry a status the user can switch (default `true`); `false` drops the Status column.      |
| `scrollable`        | `boolean`                     | The list sits in a tab or a panel of fixed height and scrolls in a `ScrollArea` that fills it.               |
| `defaultEdits`      | `RuleListEdit[]`              | Unsaved moves and switches the list opens with.                                                              |
| `defaultSearch`     | `string`                      | The free-text filter the list opens with.                                                                    |
| `defaultReviewOpen` | `boolean`                     | Opens the Review changes dialog.                                                                             |
| `labels`            | `Partial<RuleListCopy>`       | Copy that replaces the English defaults, key by key.                                                         |

| Event    | Payload           | When                                                            |
| -------- | ----------------- | --------------------------------------------------------------- |
| `edit`   | `(event, rule)`   | A rule's name.                                                  |
| `create` | `(event, phase?)` | Add rule in the heading, or in an empty phase (with its phase). |
| `retry`  | `(event)`         | Try again in the load error alert.                              |
| `save`   | `(event, rules)`  | Save in the review dialog; every rule of every phase, in order. |

### Read-only

Set `readonly` when the user may see the order but not change it (no permission, or a version that is not a draft). Add rule, the Position controls, the grip, the switches and the save bar are gone; the Position column shows the number, a rule's name is plain text (no `edit`), its status is an Active or Inactive `StatusIndicator`, an empty phase has no Add rule, the header description drops the sentences about reordering and turning rules off, and the info notice says why (`readonlyReason`, or "This version is read-only. Its rules keep this order and status, and none can be added or edited."). Never fake read-only with `saving`: that reads "Wait for the save to finish.".

### Inside a tab

The block is a page body by default and scrolls with the page. In a tab or a panel of fixed height (a detail page's Rules tab), set `scrollable`: the block becomes a `ScrollArea` (named Rules, with fading edges) that fills its parent, so give the parent a height and `min-h-0`, as InTab does.

### Rule builder

`parts/rule-builder-drawer.vue` is the drawer EditRule opens (`v-model:open`). It sends no request: Save validates (focus goes to the first invalid field), then emits `apply` with the event and the form. The app saves it and drives `saving`; the drawer closes itself when `saving` ends with no `saveError`, or at once when the `apply` handler sets no `saving`. While `saving` is set the form locks, the close button leaves, and Cancel, Escape and the overlay do nothing. A `saveError` shows in a danger `Alert` at the top of the form and the drawer stays open with its values. The form registers with the app's leave guard (`useLeaveGuard`, enabled while the drawer is open and not saving, its baseline taken on every open and after a save): once edited, Cancel, Escape, the overlay or a route change asks Keep editing or Discard changes in `parts/rule-list-leave-dialog.vue`.

What the builder offers comes from `catalog` (`RuleBuilderCatalog` in `lib/rule-builder.ts`): `behaviors` (each with its phases and argument), `variables`, `phaseVariables`, `policies` and `optionSources` (the cache settings and services the other selects pick from). Left out, `RULE_CATALOG` from `lib/rule-catalog-copy.ts` gives the behaviors and the variables of the platform, with no policy, cache setting or service to pick; pass the whole catalog from the API before going live. The phase names and descriptions and the operator labels come from the copy catalog.

The props and the event of `parts/rule-builder-drawer.vue`:

| Prop         | Type                       | What it does                                                                                                                                                                              |
| ------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`       | `boolean` (`v-model:open`) | The drawer is open. It closes itself after a successful save.                                                                                                                             |
| `seed`       | `RuleSeed \| null`         | The rule being edited, or nothing for Add rule.                                                                                                                                           |
| `newPhase`   | `RuleListPhase`            | The phase a new rule starts in.                                                                                                                                                           |
| `saving`     | `boolean`                  | The save is in flight: the form locks, the drawer cannot be closed and Save spins.                                                                                                        |
| `saveError`  | `string`                   | Why the save was refused, in a danger `Alert` at the top of the form.                                                                                                                     |
| `catalog`    | `RuleBuilderCatalog`       | The behaviors, variables, policies, cache settings and services the form offers; left out, the behaviors and variables of `lib/rule-catalog-copy.ts` with nothing of the account to pick. |
| `showStatus` | `boolean`                  | Default `true`; `false` drops the Status group with its switch. Pass the same value as the list's own.                                                                                    |
| `labels`     | `Partial<RuleListCopy>`    | Copy that replaces the English defaults, key by key.                                                                                                                                      |

| Event   | Payload         | When                                 |
| ------- | --------------- | ------------------------------------ |
| `apply` | `(event, form)` | Save (or ⌘ Enter) with a valid form. |

The EditRule variant plays the app: it holds the rule for a moment, then updates the row and says so in a toast. `composables/use-rule-editing.ts` keeps the rules and the rule open in the builder for a page that composes the two (`useRuleEditing(copy, rules, details)`, the details being each rule's criteria and behaviors by rule id); it sends no request and runs no timer: the app saves, then calls `commitOrder` with the saved order and `applyRule` with the saved rule (its criteria and behaviors are kept, so opening the rule again shows them), and passes its own `saving` to the list and the drawer.

To go live, render the block from a page that owns the requests and pass what they return:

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

## Live on API v6

The paths below come from a review of the API v6, not from a pinned contract: check each one
against the API reference before you wire it. A path marked not pinned yet has no confirmed endpoint.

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
  call: the v6 version states have no single "locked" flag.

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
