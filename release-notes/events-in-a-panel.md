---
type: new
package: ui
names: view-events-explorer
for: Apps that show the events of a workload, an application or another resource.
do: Copy the block again. For the panel, render `parts/events-panel.vue` in the `docked-panels` slot of `ConsoleLayout`, set `contained` on the explorer inside it and pass it the `chartOpen` of the slot. Store `chart-open` to remember the chart.
---

The events explorer can open in a panel at the bottom or at the side of the console, filtered to the resource on screen, and keeps its filter when the page changes. A button hides the chart, and the panel at the bottom grows and shrinks with it. On a phone the log scrolls as one page with one column per event. The log opens on the last 15 minutes.
