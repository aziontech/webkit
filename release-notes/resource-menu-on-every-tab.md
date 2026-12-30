---
type: new
package: ui
names: PageTabs, detail-resource, edit-resource, edit-function, detail-dns-zone, detail-version, view-query-editor
for: Apps with a resource page that has tabs.
do: Pass the resource's actions to `menu` and `menu-label` of PageTabs and drop your own … button. Copy the blocks again; the summary cards of detail-resource no longer take `events-href` or emit the menu events, the page does.
---

The … menu of a resource ends the tabs line and stays there on every tab, on a phone too, where the other actions move under it. Before, it was only on Overview.
