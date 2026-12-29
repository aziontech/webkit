---
type: new
package: ui
names: view-events-explorer
for: Apps that show the events of a workload, an application or another resource.
do: Copy the block again, render `parts/events-panel.vue` in the `docked-panels` slot of `ConsoleLayout`, and set `contained` on the explorer inside it.
---

The events explorer can open in a panel at the bottom or at the side of the console, already filtered to the resource on screen. The person can pin it, move it and resize it, and its filter and open event stay when the page changes.
