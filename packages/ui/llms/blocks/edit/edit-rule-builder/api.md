# EditRuleBuilder API (`edit/edit-rule-builder`)

> The sections of [EditRuleBuilder](../edit-rule-builder.md) this page holds in full: Building blocks.

## Building blocks

### A. Drawer and trigger — `Drawer`, `DrawerTrigger`, `Button`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody` (required)

A right-side `Drawer` at `size="large"`. The `DrawerTrigger` wraps an outlined medium `Add rule` `Button` that fills the width on a phone; `:trigger="false"` drops it when a list opens the drawer through `v-model:open`. `DrawerContent` holds one `form` named like the title; `PanelHeader` carries the `DrawerTitle` and the drawer's own close button, and `PanelBody` scrolls the five sections. The form resets each time the drawer opens, so content stays in place while it closes. See `skills/azion-ui-create-surface`.

### B. General — `SettingsGroup`, `Field`, `Input` (required)

A `SettingsGroup` with a hint, holding two `Field`s with large `Input`s: Name, which shows "Name is required." only after Save is pressed with it empty, and an optional Description. Fields are disabled while saving.

### C. Phase — `SettingsGroup`, `Card`, `RadioGroup`, `FieldDescription` (optional)

The `phases` prop as choice cards (an application's Request and Response by default): a flush `Card` holding a `RadioGroup` with `variant="card"`, each option with a title and a one-line description. When editing, the phase is locked and a `FieldDescription` explains why. A product with one phase passes one, and the card states it as text instead of a choice. A product with none (a firewall) passes an empty list, and the section is gone.

### D. Criteria — `SettingsGroup`, `AttributeEditor` (grouped), `Combobox`, `Select`, `Input` (required)

An `AttributeEditor` in grouped mode (`v-model:groups`), large, named "Criteria": with `join-key="join"`, as the Azion Rules Engine builds criteria: the first condition reads "if", every condition after it joins the one before by its own `join` (`and` or `or`, `null` on the first condition of a group, the API's `conditional`), switched on its connector, groups are joined by "and", so a request must match every group, and the editor draws the labels, an And and an Or button under each group that add a condition with that join, Add AND group at the end, Remove condition per row, the limits (10 conditions per group, 5 groups), focus after add and remove, and the polite "Item n added" and "Item n removed" announcements. Its cells are replaced through `cell-<key>` slots: the variable is a `Combobox` of the variables of the chosen phase that also takes a typed one, the operator a `Select`, and the argument an `Input` that turns into a disabled "No argument" field for exists and does not exist, and into a network-list `Select` (from `sources.networkLists`) for is in network list and is not in network list. `min-items="1"` keeps one condition. A missing variable shows "Enter the variable to compare." under it, only after Save, through the editor's `errors`, and a network-list condition with no list picked shows "Select the network list to compare with.". Changing the operator keeps the argument between text comparisons and clears it when the kind of argument changes. `reorderable` lets conditions and whole groups move by their grip, with Move up and Move down, or with Alt+Arrow Up and Alt+Arrow Down inside a row; the editor announces each move. Inside a group `and` is read before `or`: a rule that needs A or B, and also C, puts A or B in one group and C in a second one.

### E. Behaviors — `SettingsGroup`, `Card`, `AttributeEditor`, `Select`, `Input`, `FieldDescription` (required)

A Then list run top to bottom, drawn by a second `AttributeEditor` in list mode (`v-model:items`, large, `reorderable`, `limit` 10, `min-items` 1) named "Behaviors" with Behavior and Argument columns. The `cell-type` slot is a behavior `Select` with its own search `Input`, listing only behaviors valid in the chosen phase; the `cell-argument` slot is the `Input`, `Select` or group of `Input`s that the behavior takes (a disabled "No argument" field when it takes none), with a `FieldDescription` where the argument needs one. The editor owns the grip, Move up and Move down, Alt+Arrow keys, Remove behavior, the limit text, focus and announcements; Add behavior is disabled while the last behavior ends the rule, and the `info` slot says so ("Deliver ends the rule. Nothing after it runs.").

A behavior with more than one field (Set Rate Limit, Set WAF) keeps the first in the row and shows the others, each with its label, under it (the `row-details` slot of `AttributeEditor`, two to a row where they fit); a field shows only when another field asks for it: Maximum burst size goes away on requests per minute.

### F. Status — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Switch` (optional)

A flush `Card` with an `Item.List` holding one `SettingsRow` titled Active with a `Switch`. The hint says an inactive rule keeps its place in the order and is skipped at runtime. `:show-status="false"` drops the group.

### G. Footer — `PanelFooter`, `Button`, `Alert` (required)

`PanelFooter` with, when editing, a ghost Delete rule `Button` at the start that emits `delete` (the page confirms with `edit/edit-delete-dialog` and owns the request), then an outlined medium Cancel `Button`, which closes the drawer (asking first when the form changed, see H) and is disabled while saving, then the primary medium Save `Button` at the end, which submits the form and shows its loading state. Save emits `submit` with the values. A save that fails (`error` set) keeps the drawer open with every field and a danger `Alert` at the top of `PanelBody` holding that message ("Rule not saved. You are offline; check your connection and save again."); Save retries.

### H. Leaving with changes — `ConfirmDialog`, `Button` (required)

The form registers with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, `enabled` while the drawer is open): Cancel, the close button, Escape, a click outside and any route change (once the app has called `installLeaveGuard(router)`) ask "Unsaved changes" with Keep editing and Discard changes while the form differs from what the drawer opened with. A clean form closes at once; a successful save closes without asking.

### I. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ Enter to submit, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.
