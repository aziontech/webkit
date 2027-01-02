---
type: breaking
package: ui
names: view-events-explorer
for: Apps with the Events page.
do: Copy the block again and pass the field names of the Events API, such as `status`, `requestUri` and `requestTime` (in seconds). Events no longer take `source`, `level` or `message`, and a bar of the chart takes `statuses` in place of `levels`.
---

Events shows only what the Events API returns for a request. Each request is one line: time, status, remote address, method, path and host. On a phone the line slides sideways with time and status in view, and the chart starts hidden. The chart groups requests by status.
