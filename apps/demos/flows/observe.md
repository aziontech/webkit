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

Pick a period, switch a chart between line and bar, or expand a card. The menu of each card has Copy query and Download CSV.

### /console/real-time-events

Filter the log, drag across the chart to select a span, and open an event to read its fields and its JSON document. Download CSV saves the log.

### /console/real-time-purge

Choose Cache key, URL or Wildcard, list what to evict, one per line, and select Purge. A toast says how many entries it started for.

### /console/observe/dashboards

Switch between the platform, security and business dashboards. Change the period, or the quarter on Executive summary, Spend and Project status.

### /console/observe/analytics

Read requests, data transferred and errors, then filter the Top hosts table by host or service.

### /console/observe/alerts

See what is open, how severe it is and who is involved. Sort or page through the Open alerts table.

### /console/observe/events

Search the same log from the Observe menu, and choose which fields it shows as columns.

### /console/observe/experience

Compare the score of each application and location. Open an incident to go to Real-Time Events.

### /console/observe/service-monitoring

Choose a window of 1h, 6h or 24h to compare latency and error rate. An open alert leads to the Alerts page.

### /console/observe/traffic

Select Edit layout to move and resize the cards, then Done. Reset layout brings the default back.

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

- Every figure is sample data from the `.sample.ts` file beside each block. Pass your own through the block props, such as `kpis` and `hosts` in `src/pages/observe-analytics-page.vue`. Edge Pulse takes no data props: edit `src/blocks/dashboard-health-score-real-user-page.vue` itself.
- On Real-Time Metrics, Analytics, Alerts, Experience score and Executive summary the period or quarter does not change the sample figures. Bind `v-model:period` or `v-model:quarter` and fetch again.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from the Analytics, Alerts and Events pages.
- Saving a stream and starting a purge only wait and show a toast. Send the values of `submit` in `src/pages/data-stream-page.vue` and `src/pages/real-time-purge-page.vue` to your API.
