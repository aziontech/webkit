---
title: "Secure"
description: "The console's security area."
install: "npx @aziontech/ui add flow/secure"
url: "https://design.azion.run/product-ui/demos/secure"
md_url: "https://design.azion.run/product-ui/demos/secure.md"
demo_url: "https://design.azion.run/demos/console/firewall"
---

# Secure

> The console's security area. People decide which requests get through, tune the WAF, manage a DNS zone and keep the lists of revoked client certificates up to date.

- Install: `npx @aziontech/ui add flow/secure` (212 files)
- Open: https://design.azion.run/demos/console/firewall
- MCP: `search_demos("secure")`

## When to use

- Your app has ordered rules, where the position of a rule changes what it does.
- People review what a protection matched, then allow the requests that are legitimate.
- A list needs create, replace, download and delete, with a page for each item.

## When not to use

- The page manages lists of IP addresses, countries or networks: start from `flow/network-lists`.
- The page explains traffic, errors or alerts: start from `flow/observe`.

## Steps

1. **Firewall**, `/console/firewall`. Add a rule, open one to edit it, turn it off or move it. Review changes lists the moves before Save applies them. Page: `src/pages/firewall-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-rule-list`](../../blocks/view/view-rule-list.md).
2. **Edge DNS**, `/console/edge-dns`. Edit the zone and copy its nameservers. On the Records tab, filter the records, add, edit or delete one, or import a zone file. Page: `src/pages/edge-dns-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`create/create-drawer`](../../blocks/create/create-drawer.md), [`detail/detail-dns-zone`](../../blocks/detail/detail-dns-zone.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
3. **WAF Rules**, `/console/waf-rules`. Set Minimum hits, select the rules that matched legitimate requests, and allow them with a reason. The allowed rules leave the table. Page: `src/pages/waf-rules-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-waf-tuning`](../../blocks/view/view-waf-tuning.md).
4. **Certificate Manager**, `/console/certificate-manager`. Create a revocation list from a pasted or uploaded file. The row menu opens, replaces, downloads or deletes a list. Page: `src/pages/certificate-manager-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-revocation-lists`](../../blocks/view/view-revocation-lists.md).
5. **Revocation list**, `/console/certificate-revocation-lists/:id`. Read when the list expires and which certificates it revokes. Replace list takes a newer file from the same issuer. Page: `src/pages/certificate-revocation-list-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-revocation-lists`](../../blocks/view/view-revocation-lists.md).
6. **Security overview**, `/console/secure/overview`. Compare blocked and inspected requests, search the source IPs, and follow a link in Needs attention to WAF Rules. Page: `src/pages/secure-overview-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-security`](../../blocks/dashboard/dashboard-security.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
7. **WAF tuning**, `/console/secure/waf-tuning`. Do the same tuning from the Secure menu. Download CSV saves the matches. Page: `src/pages/secure-waf-tuning-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-waf-tuning`](../../blocks/view/view-waf-tuning.md).
8. **Scan results**, `/console/secure/scans`. Read the verdicts and filter the submissions by status, verdict or source. Held deliveries and Early delivery alerts filter them for you. Page: `src/pages/secure-scans-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-scan-results`](../../blocks/dashboard/dashboard-scan-results.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
9. **Rules**, `/console/secure/rules`. Order the request and response rules of an application, or select one to edit it. Page: `src/pages/secure-rules-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-rule-list`](../../blocks/view/view-rule-list.md).
10. **Add rule**, `/console/secure/rules/new`. Fill in the Add rule drawer: a name, a phase, criteria and behaviors. Save adds the rule at the end of its phase. Page: `src/pages/secure-rule-builder-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md), [`edit/edit-rule-builder`](../../blocks/edit/edit-rule-builder.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-rule-list`](../../blocks/view/view-rule-list.md).
11. **Edit rule**, `/console/secure/rules/:id/edit`. Change the rule in the same drawer, or delete it after a confirmation. Its phase is fixed, and the default rule is read-only. Page: `src/pages/secure-rule-builder-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md), [`edit/edit-rule-builder`](../../blocks/edit/edit-rule-builder.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-rule-list`](../../blocks/view/view-rule-list.md).

## States

- [Rules loading](https://design.azion.run/demos/console/firewall?state=loading): The phase shows placeholder rows and Add rule is off.
- [No rules](https://design.azion.run/demos/console/firewall?state=empty): The phase offers Add rule, and a saved rule brings the list back.
- [Rules failed](https://design.azion.run/demos/console/firewall?state=error): Try again brings them back.
- [Overview loading](https://design.azion.run/demos/console/secure/overview?state=loading): Every card holds a placeholder.
- [No protection](https://design.azion.run/demos/console/secure/overview?state=empty): One message replaces the charts, with a link to WAF Rules.
- [Overview failed](https://design.azion.run/demos/console/secure/overview?state=error): One alert explains it for every card.
- [Lists loading](https://design.azion.run/demos/console/certificate-manager?state=loading): The table shows placeholder rows.
- [No revocation lists](https://design.azion.run/demos/console/certificate-manager?state=empty): The page asks for the first one.
- [Lists failed](https://design.azion.run/demos/console/certificate-manager?state=error): An alert replaces the table.
- [List not found](https://design.azion.run/demos/console/certificate-revocation-lists/unknown): An ID that does not exist.

## Adapt it

- Replace the stores in `src/lib` with your API: `certificates.ts`, `dns-zone.ts`, `firewall-rules.ts`, `secure-rules.ts`, `waf-matches.ts` and `security-overview.ts`. The scans page reads the sample beside its block.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from the three pages with states.
- The stores keep changes until the page reloads. The time range and the period scale the sample figures.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`view/view-rule-list`](../../blocks/view/view-rule-list.md): An ordered list of rules grouped by phase, the Rules tab of an application or a firewall.
- [`create/create-drawer`](../../blocks/create/create-drawer.md): The right-side form drawer every item created or edited inside a resource opens, such as a domain, a record, an environment, a variable or a rule: a panel header with the title, a muted one-line description and the close button; a disabled-while-saving fieldset of `SettingsGroup` bands, each a heading with a hint glyph over its stacked `Field` components; and one submit button in the footer that reads Add, or Save when the drawer edits, so it never repeats the name of the trigger that opened it; required fields carry the Required marker from the start, an empty submit marks them invalid with a `Field.Error` under each, the button shows its loading state while the save is in flight, a successful save closes the drawer with a toast naming the item, and a failed save keeps the values with a danger Alert and Try again above the footer.
- [`detail/detail-dns-zone`](../../blocks/detail/detail-dns-zone.md): A DNS zone detail page, opened from its index: a full-bleed tab bar with Main settings and Records over a scrolling tab panel.
- [`view/view-waf-tuning`](../../blocks/view/view-waf-tuning.md): The Tuning tab of a WAF rule set: the requests it matched, grouped by rule, so the user can allow the legitimate ones.
- [`view/view-revocation-lists`](../../blocks/view/view-revocation-lists.md): The Certificate Revocation Lists page and its detail page.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.
- [`dashboard/dashboard-security`](../../blocks/dashboard/dashboard-security.md): The security dashboard pattern: blocked and allowed requests over time, breakdowns by attack category and origin, the top sources and an attention list, under a PageHeader whose Period Select sets the comparison of every delta and the period in each exported CSV name.
- [`dashboard/dashboard-scan-results`](../../blocks/dashboard/dashboard-scan-results.md): A scan results dashboard: items sent for analysis, the verdict each one received and what is still waiting.
- [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md): The destructive confirmation a resource list uses for Delete: a warning `Alert`, a sentence naming what goes with the resource (`consequence`) and, when `docsHref` is set, a Help Center link, then the typed confirmation `ConfirmDialog` draws from `confirmation-phrase`: the resource name in code type and an input the user must match exactly (case-sensitive) before Delete enables.
- [`edit/edit-rule-builder`](../../blocks/edit/edit-rule-builder.md): A rule builder drawer, the richest form pattern: a large right-side drawer with General, Phase, Criteria, Behaviors and Status sections over a single Save in the footer.

## Files

The command writes 212 files: the pages and shared files below, the copies of 17 blocks and their parts, and one file of routes.

### Pages

- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/certificate-manager-page.vue`
- `src/pages/certificate-revocation-list-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/edge-dns-page.vue`
- `src/pages/firewall-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/secure-overview-page.vue`
- `src/pages/secure-rule-builder-page.vue`
- `src/pages/secure-rules-page.vue`
- `src/pages/secure-scans-page.vue`
- `src/pages/secure-waf-tuning-page.vue`
- `src/pages/waf-rules-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/certificates.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/dns-zone.ts`
- `src/lib/download.ts`
- `src/lib/firewall-rules.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/secure-rules.ts`
- `src/lib/security-overview.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/waf-matches.ts`
- `src/lib/workspaces.ts`

