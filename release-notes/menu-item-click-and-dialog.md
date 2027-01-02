---
type: fixed
package: ui
names: DropdownMenu, ContextMenu, Dialog, ConfirmDialog, Drawer
for: Apps with a click handler on a menu item, or a dialog opened from one.
do: Nothing.
---

A click handler on a menu item now also runs from the keyboard and from its shortcut, and never on a disabled item. A menu item can be the trigger of a dialog or a drawer: it opens it, and focus goes back to the menu button when it closes. Before, that left a button with no name on the page for screen readers.
