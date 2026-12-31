---
type: new
package: ui
names: ResourceActions, ConfirmDialog
for: Consoles with row menus and deletes.
do: Use ResourceActions for the menus. Bind `loading`, `error` and `warning`, and drop your own alert and close code.
---

One component draws every … menu of a record, with the destructive action last. ConfirmDialog waits for the server and shows why it refused.
