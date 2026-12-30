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

- Install: `npx @aziontech/ui add flow/secure` (284 files)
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

1. **Firewall**, `/console/firewall`. Add a rule, open one to change its criteria and behaviors or delete it, turn it off or move it. Review changes lists the moves before Save applies them. Page: `src/pages/firewall-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md), [`edit/edit-rule-builder`](../../blocks/edit/edit-rule-builder.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-rule-list`](../../blocks/view/view-rule-list.md).
2. **Edge DNS**, `/console/edge-dns`. Edit the zone and copy its nameservers. On the Records tab, filter the records, add, edit or delete one, or import a zone file. Page: `src/pages/edge-dns-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`create/create-drawer`](../../blocks/create/create-drawer.md), [`detail/detail-dns-zone`](../../blocks/detail/detail-dns-zone.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **WAF Rules**, `/console/waf-rules`. Set Minimum hits, select the rules that matched legitimate requests, and allow them with a reason. The allowed rules leave the table. Page: `src/pages/waf-rules-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-waf-tuning`](../../blocks/view/view-waf-tuning.md).
4. **Certificate Manager**, `/console/certificate-manager`. Create a revocation list from a pasted or uploaded file. The row menu opens, replaces, downloads or deletes a list. Page: `src/pages/certificate-manager-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-revocation-lists`](../../blocks/view/view-revocation-lists.md).
5. **Revocation list**, `/console/certificate-revocation-lists/:id`. Read when the list expires and which certificates it revokes. Replace list takes a newer file from the same issuer. Page: `src/pages/certificate-revocation-list-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`state/state-error-page`](../../blocks/state/state-error-page.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-revocation-lists`](../../blocks/view/view-revocation-lists.md).
6. **Security overview**, `/console/secure/overview`. Compare blocked and inspected requests, search the source IPs, and follow a link in Needs attention to WAF Rules. Page: `src/pages/secure-overview-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-security`](../../blocks/dashboard/dashboard-security.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
7. **WAF tuning**, `/console/secure/waf-tuning`. Do the same tuning from the Secure menu. Download CSV saves the matches. Page: `src/pages/secure-waf-tuning-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-waf-tuning`](../../blocks/view/view-waf-tuning.md).
8. **Scan results**, `/console/secure/scans`. Read the verdicts and filter the submissions by status, verdict or source. Held deliveries and Early delivery alerts filter them for you. Page: `src/pages/secure-scans-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-scan-results`](../../blocks/dashboard/dashboard-scan-results.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
9. **Rules**, `/console/secure/rules`. Order the request and response rules of an application, or select one to edit it. Page: `src/pages/secure-rules-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-rule-list`](../../blocks/view/view-rule-list.md).
10. **Add rule**, `/console/secure/rules/new`. Fill in the Add rule drawer: a name, a phase, criteria and behaviors. Save adds the rule at the end of its phase. Page: `src/pages/secure-rule-builder-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md), [`edit/edit-rule-builder`](../../blocks/edit/edit-rule-builder.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-rule-list`](../../blocks/view/view-rule-list.md).
11. **Edit rule**, `/console/secure/rules/:id/edit`. Change the rule in the same drawer, or delete it after a confirmation. Its phase is fixed, and the default rule is read-only. Page: `src/pages/secure-rule-builder-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md), [`edit/edit-rule-builder`](../../blocks/edit/edit-rule-builder.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md), [`view/view-rule-list`](../../blocks/view/view-rule-list.md).

## States

- [Rules loading](https://design.azion.run/demos/console/firewall?state=loading): The list shows placeholder rows and Add rule is off.
- [No rules](https://design.azion.run/demos/console/firewall?state=empty): The list offers Add rule, and a saved rule brings the list back.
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

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`edit/edit-delete-dialog`](../../blocks/edit/edit-delete-dialog.md): The dialog that confirms a permanent delete: what goes with the resource, then its name typed to enable Delete.
- [`edit/edit-rule-builder`](../../blocks/edit/edit-rule-builder.md): The drawer that adds or edits one rule: its phase, the conditions that decide whether it applies and the behaviors it runs in order.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`view/view-rule-list`](../../blocks/view/view-rule-list.md): Rules that run in order, grouped by phase: people reorder them, turn them on or off, review the changes and save them at once.
- [`create/create-drawer`](../../blocks/create/create-drawer.md): The side drawer that adds or edits an item inside another resource, such as a domain, a record or an environment.
- [`detail/detail-dns-zone`](../../blocks/detail/detail-dns-zone.md): One DNS zone with its own settings and a long list of records, on two tabs: a settings form with nameservers and DNSSEC values to copy, and a records table with filters, paging and zone file import.
- [`view/view-waf-tuning`](../../blocks/view/view-waf-tuning.md): The requests a WAF rule set matched, grouped by rule, so people can allow the legitimate ones.
- [`view/view-revocation-lists`](../../blocks/view/view-revocation-lists.md): The certificate revocation lists of an account and the page of one list: what each one revokes, when it expires and which workloads use it.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`dashboard/dashboard-security`](../../blocks/dashboard/dashboard-security.md): What the security rules blocked: requests blocked and inspected, attacks by category and country, top source IPs and a list that needs attention.
- [`dashboard/dashboard-scan-results`](../../blocks/dashboard/dashboard-scan-results.md): The items sent for analysis: how many, their verdicts, where they came from, deliveries held for a verdict and a table of every submission.

## Files

The command writes 284 files: the pages and shared files below, the copies of 22 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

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
- `src/lib/certificates.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/dns-zone.ts`
- `src/lib/download.ts`
- `src/lib/fake-model.ts`
- `src/lib/firewall-rules.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/secure-rules.ts`
- `src/lib/security-overview.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/waf-matches.ts`
- `src/lib/workspaces.ts`

