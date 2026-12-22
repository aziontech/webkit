---
title: "Observe"
description: "The console's monitoring area."
install: "npx @aziontech/ui add flow/observe"
url: "https://design.azion.run/product-ui/demos/observe"
md_url: "https://design.azion.run/product-ui/demos/observe.md"
demo_url: "https://design.azion.run/demos/console/data-stream"
---

# Observe

> The console's monitoring area. People read traffic, alerts, events and scores here, stream logs to their own platform and purge the cache.

- Install: `npx @aziontech/ui add flow/observe` (232 files)
- Open: https://design.azion.run/demos/console/data-stream
- MCP: `search_demos("observe")`

## When to use

- Your app needs pages where people study traffic, errors or service health over a period.
- People move from a figure to the events behind it.
- Different readers need different reports: an engineer, a security analyst, a lead.

## When not to use

- The page is the first screen after sign-in: start from `flow/home`.
- The work is on firewall rules, WAF tuning or scan results: start from `flow/secure`.
- People follow one deployment and its logs: start from `flow/deployments`.

## Steps

1. **Data Stream**, `/console/data-stream`. Change what a stream collects, its template or its destination. Save checks the fields, and Discard puts the saved values back. Page: `src/pages/data-stream-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
2. **Edge Pulse**, `/console/edge-pulse`. Read the real-user timings and their ratings. Pick another period to change every figure. Page: `src/pages/edge-pulse-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-health-score`](../../blocks/dashboard/dashboard-health-score.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
3. **Real-Time Metrics**, `/console/real-time-metrics`. Pick a product and a period. View in Events opens the log on the same source, and each card's menu has Copy query and Download CSV. Page: `src/pages/real-time-metrics-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-analytics`](../../blocks/dashboard/dashboard-analytics.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
4. **Real-Time Events**, `/console/real-time-events`. Filter the log, drag across the chart to select a span, and open an event to read its fields and its JSON document. Download CSV saves the log. Page: `src/pages/real-time-events-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Create purge**, `/console/real-time-purge`. Choose Cache key, URL or Wildcard, list what to evict, one per line, and select Purge. A toast says how many entries it started for, and the form clears for the next one. Page: `src/pages/real-time-purge-page.vue`. Blocks: [`create/create-page`](../../blocks/create/create-page.md).
6. **Dashboards**, `/console/observe/dashboards`. Switch between the platform, security and business dashboards. Change the period, or the quarter on Executive summary, Spend and Project status. Page: `src/pages/observe-dashboards-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-switcher`](../../blocks/dashboard/dashboard-switcher.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
7. **Analytics**, `/console/observe/analytics`. Read requests, data transferred and errors for a period, expand a card, then filter Top hosts. Page: `src/pages/observe-analytics-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-analytics`](../../blocks/dashboard/dashboard-analytics.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
8. **Alerts**, `/console/observe/alerts`. See what is open, how severe it is and who is involved. Filter, sort or page through Open alerts. Page: `src/pages/observe-alerts-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-alerts`](../../blocks/dashboard/dashboard-alerts.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
9. **Events**, `/console/observe/events`. Keep several investigations of the log in tabs. Each tab holds its own filters and search; add, rename, duplicate or close one. Page: `src/pages/observe-events-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
10. **Experience score**, `/console/observe/experience`. Compare the score of each application and location. Open an incident to read its events in Real-Time Events. Page: `src/pages/observe-experience-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-health-score`](../../blocks/dashboard/dashboard-health-score.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
11. **Service monitoring**, `/console/observe/service-monitoring`. Choose a window of 1h, 6h or 24h to compare services, latency and error rate. An open alert leads to Alerts, filtered to it. Page: `src/pages/observe-service-monitoring-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-service-monitoring`](../../blocks/dashboard/dashboard-service-monitoring.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
12. **Traffic overview**, `/console/observe/traffic`. Select Edit layout to move and resize the cards, then Done. The layout stays while you move around. Reset layout brings the default back. Page: `src/pages/observe-traffic-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-configurable`](../../blocks/dashboard/dashboard-configurable.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
13. **Executive summary**, `/console/observe/executive-summary`. Review the results, goals and notes of a quarter. Export downloads the scorecard and goals as CSV. Page: `src/pages/observe-executive-summary-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-executive-summary`](../../blocks/dashboard/dashboard-executive-summary.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).

## States

- [Analytics loading](https://design.azion.run/demos/console/observe/analytics?state=loading): Every tile, chart and table shows a placeholder.
- [No traffic](https://design.azion.run/demos/console/observe/analytics?state=empty): The tiles show a dash and each chart says No traffic yet.
- [Analytics failed](https://design.azion.run/demos/console/observe/analytics?state=error): One alert explains why. Try again brings the data back.
- [Alerts loading](https://design.azion.run/demos/console/observe/alerts?state=loading): Every card shows a placeholder.
- [No alerts](https://design.azion.run/demos/console/observe/alerts?state=empty): One message takes the place of the cards, with a button for a longer period.
- [Alerts failed](https://design.azion.run/demos/console/observe/alerts?state=error): Try again brings the cards back.
- [Events loading](https://design.azion.run/demos/console/observe/events?state=loading): The chart and the table wait, and Refresh spins.
- [No events](https://design.azion.run/demos/console/observe/events?state=empty): The log says No events yet.
- [Events failed](https://design.azion.run/demos/console/observe/events?state=error): An alert takes the place of the log. Try again brings it back.

## Adapt it

- Every figure comes from the `.sample.ts` file beside each block. Pass your own through the block props. Edge Pulse takes no data props: edit `src/blocks/dashboard-health-score-real-user-page.vue` itself.
- `src/lib/observe-periods.ts` scales the sample figures to each period or quarter. Fetch again there, or pass `data` to `MetricsPage` on Real-Time Metrics.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from the Analytics, Alerts and Events pages.
- `src/lib/data-stream.ts` keeps the saved stream until the page reloads, and a purge evicts nothing. Send the values of `submit` in `src/pages/data-stream-page.vue` and `src/pages/real-time-purge-page.vue` to your API.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`edit/edit-resource`](../../blocks/edit/edit-resource.md): The settings page of a resource, a page body for ConsoleLayout (the layout's breadcrumb names the resource): a small Settings page heading over stacked `SettingsGroup` bands in the form column, each a heading with an anchor-link button and a hint glyph over a flush `Card` of field rows.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`dashboard/dashboard-health-score`](../../blocks/dashboard/dashboard-health-score.md): A health score dashboard: how well something performs for the people who use it, read as one score out of 100 and its bands.
- [`dashboard/dashboard-analytics`](../../blocks/dashboard/dashboard-analytics.md): The analytics dashboard pattern: KPI tiles, charts and a table that all read the same period, so one change of range moves every region together: the Period Select in the PageHeader actions sets the comparison of every delta and the period in each exported CSV name.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): The events explorer (the app marks its Events navigation entry active): the controls row (a `PropertyFilter` whose tokens are the applied fields, the exclusions and the free-text search, then a bordered Period `Select`, the time zone, Refresh and Download CSV), and the explorer.
- [`create/create-page`](../../blocks/create/create-page.md): The page a first-level resource is created on in one screen: its own creation header with no sidebar, a centred form column opening with a small page heading, then stacked sections, each a heading with a Hint over a flush Card of field rows, and a raised commit card centred at the bottom that the form scrolls under, carrying an optional leading slot plus Cancel and the submit Button.
- [`dashboard/dashboard-switcher`](../../blocks/dashboard/dashboard-switcher.md): The dashboards hub: one page that switches between every dashboard of the account.
- [`dashboard/dashboard-alerts`](../../blocks/dashboard/dashboard-alerts.md): An alerts dashboard: what is open, how severe it is, what kind it is and who is involved.
- [`dashboard/dashboard-service-monitoring`](../../blocks/dashboard/dashboard-service-monitoring.md): The service monitoring dashboard pattern: a PageHeader with the one window ToggleGroup, status tiles with sparklines, multi-series charts and an alert rail.
- [`dashboard/dashboard-configurable`](../../blocks/dashboard/dashboard-configurable.md): A configurable dashboard: the reader arranges the cards.
- [`dashboard/dashboard-executive-summary`](../../blocks/dashboard/dashboard-executive-summary.md): An executive summary dashboard: one page a lead reads to see how the quarter went.

## Files

The command writes 232 files: the pages and shared files below, the copies of 18 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/data-stream-page.vue`
- `src/pages/edge-pulse-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/observe-alerts-page.vue`
- `src/pages/observe-analytics-page.vue`
- `src/pages/observe-dashboards-page.vue`
- `src/pages/observe-events-page.vue`
- `src/pages/observe-executive-summary-page.vue`
- `src/pages/observe-experience-page.vue`
- `src/pages/observe-service-monitoring-page.vue`
- `src/pages/observe-traffic-page.vue`
- `src/pages/real-time-events-page.vue`
- `src/pages/real-time-metrics-page.vue`
- `src/pages/real-time-purge-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/data-stream.ts`
- `src/lib/demo-state.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe-periods.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

