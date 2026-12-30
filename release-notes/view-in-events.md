---
type: new
package: ui
names: detail-resource, edit-resource, edit-function, detail-dns-zone, detail-deployment-logs, detail-invocations, detail-domains-card, view-table, view-card, view-connectors, view-custom-pages, view-network-lists, view-revocation-lists, view-file-browser, view-query-editor, view-rule-list, view-waf-tuning, dashboard-analytics
for: Apps with a page or a list of workloads, applications, functions, firewalls, zones, buckets or other resources.
do: Copy the block again and pass `events-href`, with the filter and `period=15m` in its query; a list takes a function of the row. On the deployment menu, `events` replaces the values `logs` and `requests`.
---

View in Events is in the … menu of every resource page and of every row of a resource list: same place, same icon, same words. It opens the last 15 minutes of what is on screen.
