# ViewRuleList API (`view/view-rule-list`)

> The sections of [ViewRuleList](../view-rule-list.md) this page holds in full: Building blocks, Copy, Variants.

## Building blocks

### A. Header — `PageHeader`, `Button` (required)

`PageHeader` at `size="small"` titled Rules, with a one-sentence description that says order is behavior and that an inactive rule keeps its place. Actions: outlined Documentation, then outlined Add rule on the outer edge.

### B. Filter — `PropertyFilter`, `Alert` (required)

A `PropertyFilter` named "Filter rules", in its own `flex min-w-0 grow` wrapper above the phases: free text matches name, description and author, and the Name, Description, Author and Status properties narrow by one field (`/` focuses it). While it holds a token, an info `Alert` says reordering is off and how to turn it back on; phases with matches open, and each trigger reads "n of total".

### C. Phases — `Card`, `Accordion`, `Skeleton` (required)

A flush `Card` holding an `Accordion` with `type="multiple"`, `size="large"`, the arrow on the start side, one item per phase, all open by default. Each trigger is an `h2` reading "Request phase" with the rule count in muted tabular figures. While the rules load, a small `Skeleton` stands in for the count. A firewall has no phases: the `Card` holds one table (`parts/rule-phase-body.vue`) with no accordion, and no name, message or announcement says "phase".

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

In a tab (`scrollable`): the list sits in a tab or a panel of fixed height and scrolls in a `ScrollArea` that fills it. Leaving the page with unsaved changes asks first in the shared leave dialog (`useLeaveGuard`): Keep editing, Discard, or Save where a save is possible.

A rule's name is a `Button variant="link"` named "Edit <rule>" that emits `edit` with the event and the rule; the page opens `edit/edit-rule-builder` from it (see Rule builder below).

Each phase renders every rule, unpaged: paging an ordered list would hide the neighbours a move lands between. A phase is sized for the tens of rules people manage by hand; past about 200 rules, split them across phases or rule sets rather than paging one phase.

### H. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to review and save, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### I. Scroll container — `ScrollArea` (optional)

With `scrollable`, the block's root is a `ScrollArea` named Rules, with fading edges, that fills its parent: the list scrolls on its own inside a tab or a panel of fixed height instead of scrolling the page.

## Copy

- **Phase triggers:** "Request phase", "Response phase", with "5 rules" or "2 of 5" beside.
- **Order control names:** "Reorder Docs rewrite, position 5 of 5" (the table's grip, described by its drag-or-arrow hint), "Position of Docs rewrite in the Request phase. Type a number from 2 to 5 to move it.", "Move Docs rewrite up", and when disabled "Move Default rule down. The default rule runs first and stays first."
- **Disabled reasons:** "The default rule runs first and stays first.", "Clear the filters to change the order rules run in.", "There is no other rule in this phase to move it past.", "Wait for the save to finish." (only while saving), "This list is read-only."
- **Read-only:** the description is "Rules run top to bottom within each phase, so their order is their behavior." (a firewall: "Rules run top to bottom on every request this firewall sees, until one of them refuses it."); without a `readonlyReason` the notice says "This version is read-only. Its rules keep this order and status, and none can be added or edited."; an empty phase says "No request rules in this version" with "This version runs no rule on a request, and it can't change."
- **Firewall:** the same strings without the phase, from `FIREWALL_RULE_LIST_COPY` in `lib/rule-list-copy.ts`: "No rules yet", "Protect login moved to position 2 of 5.", "Position of Protect login. Type a number from 1 to 5 to move it." `labels` still replaces any of them.
- **Announcements:** "Docs rewrite moved to position 3 of 5 in the Request phase.", "Changes discarded. The rules are back in their saved order."
- **Save bar:** "3 changes to the rules, not saved yet." with Discard and Review changes.
- **Translate or reword through `labels`:** every string lives in `lib/rule-list-copy.ts`; pass `labels` with any key (`{ addRule: 'Adicionar regra' }`) to replace it.
- **Review lines:** "<Rule> moves from position 5 to 3.", "<Rule> is turned on."
- **Failure:** "The new order wasn't saved. The rules still run in the saved order; save again to apply it."
- **Success toast:** "Rule order saved." with "The application runs its rules in the new order."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Variants

- `Application` — primary (the files of the block page)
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
