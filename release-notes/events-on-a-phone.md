---
type: improved
package: ui
names: view-events-explorer
for: Apps that show an events log.
do: Copy the block again. To remember whether the chart shows, bind `v-model:chart-open` and store it.
---

On a phone the events log scrolls as one page and each event folds into one column, so nothing slides sideways. A button hides the chart at any size and gives its height to the log, the period lines up with the filter, and the log opens on the last 15 minutes.
