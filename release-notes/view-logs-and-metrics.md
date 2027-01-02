---
type: new
package: ui
names: ResourceActions, PageTabs, detail-resource, edit-resource, edit-function, detail-dns-zone, detail-deployment-logs, detail-invocations, detail-domains-card, view-table, view-card, view-connectors, view-custom-pages, view-network-lists, view-revocation-lists, view-file-browser, view-query-editor, view-rule-list, view-waf-tuning, dashboard-home, dashboard-analytics
for: Apps with a page or a list of resources.
do: Copy the block again and pass `logs-href` and, where Metrics has the data, `metrics-href`, each with the filter in its query; a list takes a function of the row. Leave one out and its item is not drawn. The menu reports `logs` and `metrics`. Metrics emits `view-logs`.
---

View logs and View metrics are in the … menu of a resource page and its list row, always in the same place. View logs opens the last 15 minutes of the resource in Real-Time Events, and View metrics opens it in Real-Time Metrics. A resource with no metrics of its own, such as a firewall or a bucket, shows View logs alone.
