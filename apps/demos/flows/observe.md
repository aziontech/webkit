---
flow: observe
---

The console's monitoring area. People read traffic, alerts, events and scores here, stream logs to their own platform and purge the cache.

## When to use

- Your app needs pages where people study traffic, errors or service health over a period.
- People move from a figure to the events behind it.
- Different readers need different reports: an engineer, a security analyst, a lead.

## When not to use

- The page is the first screen after sign-in: start from `flow/home`.
- The work is on firewall rules, WAF tuning or scan results: start from `flow/secure`.
- People follow one deployment and its logs: start from `flow/deployments`.

## Steps

### /console/data-stream

Change what a stream collects, its template or its destination. Save checks the fields, and Discard puts the saved values back.

### /console/edge-pulse

Read the real-user timings and their ratings. Pick another period to change every figure.

### /console/real-time-metrics

Pick a product and a period. View in Events opens the log on the same source, in a panel on wide screens. Each card's menu has Copy query and Download CSV.

### /console/real-time-events

The log opens on the last 15 minutes. Filter it, drag across the chart to select a span, and open an event to read its fields and its JSON document. The chart button hides the chart, and the console remembers it. Download CSV saves the log.

### /console/real-time-purge

Choose Cache key, URL or Wildcard, list what to evict, one per line, and select Purge. A toast says how many entries it started for, and the form clears for the next one.

### /console/observe/dashboards

Switch between the platform, security and business dashboards. Change the period, or the quarter on Executive summary, Spend and Project status.

### /console/observe/analytics

Read requests, data transferred and errors for a period, expand a card, then filter Top hosts.

### /console/observe/alerts

See what is open, how severe it is and who is involved. Filter, sort or page through Open alerts.

### /console/observe/events

Keep several investigations of the log in tabs. Each tab holds its own filters and search; add, rename, duplicate or close one.

### /console/observe/experience

Compare the score of each application and location. Open an incident to read its events in Real-Time Events.

### /console/observe/service-monitoring

Choose a window of 1h, 6h or 24h to compare services, latency and error rate. An open alert leads to Alerts, filtered to it.

### /console/observe/traffic

Select Edit layout to move and resize the cards, then Done. The layout stays while you move around. Reset layout brings the default back.

### /console/observe/executive-summary

Review the results, goals and notes of a quarter. Export downloads the scorecard and goals as CSV.

## States

- `/console/observe/analytics?state=loading`: Analytics loading. Every tile, chart and table shows a placeholder.
- `/console/observe/analytics?state=empty`: No traffic. The tiles show a dash and each chart says No traffic yet.
- `/console/observe/analytics?state=error`: Analytics failed. One alert explains why. Try again brings the data back.
- `/console/observe/alerts?state=loading`: Alerts loading. Every card shows a placeholder.
- `/console/observe/alerts?state=empty`: No alerts. One message takes the place of the cards, with a button for a longer period.
- `/console/observe/alerts?state=error`: Alerts failed. Try again brings the cards back.
- `/console/observe/events?state=loading`: Events loading. The chart and the table wait, and Refresh spins.
- `/console/observe/events?state=empty`: No events. The log says No events yet.
- `/console/observe/events?state=error`: Events failed. An alert takes the place of the log. Try again brings it back.

## Adapt it

- Every figure comes from the `.sample.ts` file beside each block. Pass your own through the block props. Edge Pulse takes no data props: edit `src/blocks/dashboard-health-score-real-user-page.vue` itself.
- `src/lib/observe-periods.ts` scales the sample figures to each period or quarter. Fetch again there, or pass `data` to `MetricsPage` on Real-Time Metrics.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from the Analytics, Alerts and Events pages.
- `src/lib/data-stream.ts` keeps the saved stream until the page reloads, and a purge evicts nothing. Send the values of `submit` in `src/pages/data-stream-page.vue` and `src/pages/real-time-purge-page.vue` to your API.
