---
type: breaking
package: ui
names: TableCellActions, ResourceActions
for: Apps that tried the preview of 6.0 and draw a row menu with TableCellActions.
do: Import ResourceActions from `@aziontech/ui/resource-actions` and pass the row's `name` and its actions as `items`. For checkable items or a sub-menu, compose DropdownMenu.
---

TableCellActions is gone. A row menu is now written one way, with ResourceActions, which also adds View in Events and keeps the destructive action last.
