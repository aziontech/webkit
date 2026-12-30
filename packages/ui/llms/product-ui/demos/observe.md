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

- Install: `npx @aziontech/ui add flow/observe` (261 files)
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

1. **Data Stream**, `/console/data-stream`. Change what a stream collects, its template or its destination. Save checks the fields, and Discard puts the saved values back. Page: `src/pages/data-stream-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`edit/edit-resource`](../../blocks/edit/edit-resource.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **Edge Pulse**, `/console/edge-pulse`. Read the real-user timings and their ratings. Pick another period to change every figure. Page: `src/pages/edge-pulse-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-health-score`](../../blocks/dashboard/dashboard-health-score.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Real-Time Metrics**, `/console/real-time-metrics`. Pick a product and a period. View in Events opens the log on the same source, in a panel on wide screens. Each card's menu has Copy query and Download CSV. Page: `src/pages/real-time-metrics-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-analytics`](../../blocks/dashboard/dashboard-analytics.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Real-Time Events**, `/console/real-time-events`. The log opens on the last 15 minutes. Filter it, drag across the chart to select a span, and open an event to read its fields and its JSON document. The chart button hides the chart, and the console remembers it. Download CSV saves the log. Page: `src/pages/real-time-events-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Create purge**, `/console/real-time-purge`. Choose Cache key, URL or Wildcard, list what to evict, one per line, and select Purge. A toast says how many entries it started for, and the form clears for the next one. Page: `src/pages/real-time-purge-page.vue`. Blocks: [`create/create-page`](../../blocks/create/create-page.md).
6. **Dashboards**, `/console/observe/dashboards`. Switch between the platform, security and business dashboards. Change the period, or the quarter on Executive summary, Spend and Project status. Page: `src/pages/observe-dashboards-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-switcher`](../../blocks/dashboard/dashboard-switcher.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
7. **Analytics**, `/console/observe/analytics`. Read requests, data transferred and errors for a period, expand a card, then filter Top hosts. Page: `src/pages/observe-analytics-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-analytics`](../../blocks/dashboard/dashboard-analytics.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
8. **Alerts**, `/console/observe/alerts`. See what is open, how severe it is and who is involved. Filter, sort or page through Open alerts. Page: `src/pages/observe-alerts-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-alerts`](../../blocks/dashboard/dashboard-alerts.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
9. **Events**, `/console/observe/events`. Keep several investigations of the log in tabs. Each tab holds its own filters and search; add, rename, duplicate or close one. Page: `src/pages/observe-events-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
10. **Experience score**, `/console/observe/experience`. Compare the score of each application and location. Open an incident to read its events in Real-Time Events. Page: `src/pages/observe-experience-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-health-score`](../../blocks/dashboard/dashboard-health-score.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
11. **Service monitoring**, `/console/observe/service-monitoring`. Choose a window of 1h, 6h or 24h to compare services, latency and error rate. An open alert leads to Alerts, filtered to it. Page: `src/pages/observe-service-monitoring-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-service-monitoring`](../../blocks/dashboard/dashboard-service-monitoring.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
12. **Traffic overview**, `/console/observe/traffic`. Select Edit layout to move and resize the cards, then Done. The layout stays while you move around. Reset layout brings the default back. Page: `src/pages/observe-traffic-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-configurable`](../../blocks/dashboard/dashboard-configurable.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
13. **Executive summary**, `/console/observe/executive-summary`. Review the results, goals and notes of a quarter. Export downloads the scorecard and goals as CSV. Page: `src/pages/observe-executive-summary-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-executive-summary`](../../blocks/dashboard/dashboard-executive-summary.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`edit/edit-resource`](../../blocks/edit/edit-resource.md): The settings page of one existing resource, as its Settings tab or as a page of its own: anchored sections of fields and a save bar that appears on the first edit.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`dashboard/dashboard-health-score`](../../blocks/dashboard/dashboard-health-score.md): How well applications perform for people, as one score out of 100: the score over time, rankings per application and location, hourly bands and open incidents.
- [`dashboard/dashboard-analytics`](../../blocks/dashboard/dashboard-analytics.md): Traffic over one period: KPI tiles, time charts, requests by country and a top hosts table, all moved by one Period Select.
- [`create/create-page`](../../blocks/create/create-page.md): The page a first-level resource is created on when its fields fit on one screen: a creation header, stacked sections and a commit card that stays in view.
- [`dashboard/dashboard-switcher`](../../blocks/dashboard/dashboard-switcher.md): One page that switches between the dashboards of an account, grouped in a Select, over a shared period or the quarter of the ones that own it.
- [`dashboard/dashboard-alerts`](../../blocks/dashboard/dashboard-alerts.md): The alerts of a period: open counts, alerts per day by severity, alerts by type, riskiest entities and the open alerts table.
- [`dashboard/dashboard-service-monitoring`](../../blocks/dashboard/dashboard-service-monitoring.md): The live health of each service: a tile with its p95 latency and state, latency and error rate charts over one window, and a rail of open alerts.
- [`dashboard/dashboard-configurable`](../../blocks/dashboard/dashboard-configurable.md): A dashboard the reader arranges: Edit layout turns on dragging, resizing and arrow keys for every chart card, and the page binds the layout to save it.
- [`dashboard/dashboard-executive-summary`](../../blocks/dashboard/dashboard-executive-summary.md): How the quarter went, on one page for a lead: a scorecard, twelve-month trends, goals against their targets and notes from the leads.

## Files

The command writes 261 files: the pages and shared files below, the copies of 19 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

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

- `src/components/assistant-panel.vue`
- `src/components/events-panel.vue`
- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-actions.ts`
- `src/lib/assistant-model.ts`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/data-stream.ts`
- `src/lib/demo-state.ts`
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe-periods.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

