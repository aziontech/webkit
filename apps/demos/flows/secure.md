---
flow: secure
---

The console's security area. People decide which requests get through, tune the WAF, manage a DNS zone and keep the lists of revoked client certificates up to date.

## When to use

- Your app has ordered rules, where the position of a rule changes what it does.
- People review what a protection matched, then allow the requests that are legitimate.
- A list needs create, replace, download and delete, with a page for each item.

## When not to use

- The page manages lists of IP addresses, countries or networks: start from `flow/network-lists`.
- The page explains traffic, errors or alerts: start from `flow/observe`.

## Steps

### /console/firewall

Add a rule, open one to change its criteria and behaviors or delete it, turn it off or move it. Review changes lists the moves before Save applies them.

### /console/edge-dns

Edit the zone and copy its nameservers. On the Records tab, filter the records, add, edit or delete one, or import a zone file.

### /console/waf-rules

Set Minimum hits, select the rules that matched legitimate requests, and allow them with a reason. The allowed rules leave the table.

### /console/certificate-manager

Create a revocation list from a pasted or uploaded file. The row menu opens, replaces, downloads or deletes a list.

### /console/certificate-revocation-lists/:id

Read when the list expires and which certificates it revokes. Replace list takes a newer file from the same issuer.

### /console/secure/overview

Compare blocked and inspected requests, search the source IPs, and follow a link in Needs attention to WAF Rules.

### /console/secure/waf-tuning

Do the same tuning from the Secure menu. Download CSV saves the matches.

### /console/secure/scans

Read the verdicts and filter the submissions by status, verdict or source. Held deliveries and Early delivery alerts filter them for you.

### /console/secure/rules

Order the request and response rules of an application, or select one to edit it.

### /console/secure/rules/new

Fill in the Add rule drawer: a name, a phase, criteria and behaviors. Save adds the rule at the end of its phase.

### /console/secure/rules/:id/edit

Change the rule in the same drawer, or delete it after a confirmation. Its phase is fixed, and the default rule is read-only.

## States

- `/console/firewall?state=loading`: Rules loading. The list shows placeholder rows and Add rule is off.
- `/console/firewall?state=empty`: No rules. The list offers Add rule, and a saved rule brings the list back.
- `/console/firewall?state=error`: Rules failed. Try again brings them back.
- `/console/secure/overview?state=loading`: Overview loading. Every card holds a placeholder.
- `/console/secure/overview?state=empty`: No protection. One message replaces the charts, with a link to WAF Rules.
- `/console/secure/overview?state=error`: Overview failed. One alert explains it for every card.
- `/console/certificate-manager?state=loading`: Lists loading. The table shows placeholder rows.
- `/console/certificate-manager?state=empty`: No revocation lists. The page asks for the first one.
- `/console/certificate-manager?state=error`: Lists failed. An alert replaces the table.
- `/console/certificate-revocation-lists/unknown`: List not found. An ID that does not exist.

## Adapt it

- Replace the stores in `src/lib` with your API: `certificates.ts`, `dns-zone.ts`, `firewall-rules.ts`, `secure-rules.ts`, `waf-matches.ts` and `security-overview.ts`. The scans page reads the sample beside its block.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from the three pages with states.
- The stores keep changes until the page reloads. The time range and the period scale the sample figures.
