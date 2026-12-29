---
type: improved
package: ui
names: DataTable, DataGrid, Resizable, AppLayout, Sidebar, ChartCard, DashboardGrid, BrowserFrame, FlowDiagram, Trace
for: People who cannot drag, or would rather click.
do: Nothing for most apps. A handler of `reorder`, `column-move`, `column-resize`, `move`, `item-move`, `item-resize` or `resize-end` now also gets a click event, so widen the type if you wrote one.
---

A click on any drag handle now opens a small menu with the same steps, such as Wider and Narrower or Move up and Move down. A size step keeps the menu open for the next click. Dragging and the arrow keys work as before. On touch, a resizable table column shows a button for it in its header. With a keyboard, Tab reaches the width button of one column and the arrow keys go to the others.
