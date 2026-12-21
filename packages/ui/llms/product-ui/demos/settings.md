---
title: "Account settings"
description: "The settings of an account: how it looks, who can use it, how it deploys and what it costs."
install: "npx @aziontech/ui add flow/settings"
url: "https://design.azion.run/product-ui/demos/settings"
md_url: "https://design.azion.run/product-ui/demos/settings.md"
demo_url: "https://design.azion.run/demos/console/settings"
---

# Account settings

> The settings of an account: how it looks, who can use it, how it deploys and what it costs. Every page has its own address, so a link can point at one setting.

- Install: `npx @aziontech/ui add flow/settings` (243 files)
- Open: https://design.azion.run/demos/console/settings
- MCP: `search_demos("account settings")`

## When to use

- Your app has accounts with several people, teams and a plan.
- Admins need to manage access, credentials and sign-in rules in one place.
- You need one of these pages alone, such as Users or Billing.

## When not to use

- The settings belong to one person: start from `flow/profile`.
- The settings belong to one resource: start from `flow/resources`.

## Steps

1. **General**, `/console/settings`. Change the organization name, language, time zone and date format, then press Save. The theme changes at once. Page: `src/pages/settings-general-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`settings/settings-general`](../../blocks/settings/settings-general.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
2. **Build and deployment**, `/console/settings/build-deployment`. Create, edit, clone or delete a deployment setting, and pick the one each service environment uses. Page: `src/pages/settings-build-deployment-page.vue`. Blocks: [`account/account-deployment-settings`](../../blocks/account/account-deployment-settings.md), [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
3. **Environments**, `/console/settings/environments`. Read the domains and deployments of one environment, or open its Settings tab to change its policies or delete it. Page: `src/pages/settings-environments-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`detail/detail-environment`](../../blocks/detail/detail-environment.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
4. **Users management**, `/console/settings/users`. Invite a person, change their role and teams, or remove them from the account. Page: `src/pages/settings-users-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-users`](../../blocks/account/account-users.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
5. **Teams and permissions**, `/console/settings/teams`. See the teams and what each one may do. Open, duplicate or delete a team. Page: `src/pages/settings-teams-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-team-permissions`](../../blocks/account/account-team-permissions.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
6. **Create team**, `/console/settings/teams/new`. Name the team, pick its permissions and press Create. The new team opens. Page: `src/pages/settings-team-create-page.vue`. Blocks: [`account/account-team-permissions`](../../blocks/account/account-team-permissions.md).
7. **Edit a team**, `/console/settings/teams/:id`. Change a team's name, members, permissions and status, or delete it. Page: `src/pages/settings-team-page.vue`. Blocks: [`account/account-team-permissions`](../../blocks/account/account-team-permissions.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
8. **Personal tokens**, `/console/settings/tokens`. Create a personal token and copy it from the dialog that shows it once. Revoke or delete a token from its row menu. Page: `src/pages/settings-tokens-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-personal-tokens`](../../blocks/account/account-personal-tokens.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
9. **Credentials**, `/console/settings/credentials`. Add, replace, test or remove the keys the account uses with other providers. Page: `src/pages/settings-api-key-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`settings/settings-api-key`](../../blocks/settings/settings-api-key.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
10. **Multi-factor auth**, `/console/settings/mfa`. Require MFA for everyone, reset a person's MFA or send a setup reminder. Page: `src/pages/settings-mfa-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-mfa-settings`](../../blocks/account/account-mfa-settings.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
11. **Sign-in history**, `/console/settings/sessions`. Look through the sign-in history of the account. Page: `src/pages/settings-sessions-page.vue`. Blocks: [`account/account-activity-history`](../../blocks/account/account-activity-history.md), [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
12. **Activity history**, `/console/settings/activity`. Find who changed what: filter the events, change the period and download them as CSV. Page: `src/pages/settings-activity-page.vue`. Blocks: [`account/account-activity-history`](../../blocks/account/account-activity-history.md), [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
13. **Billing and plan**, `/console/settings/billing`. Change the plan, download invoices, and set the default card. Page: `src/pages/settings-billing-page.vue`. Blocks: [`account/account-billing`](../../blocks/account/account-billing.md), [`account/account-change-plan-drawer`](../../blocks/account/account-change-plan-drawer.md), [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-payment-method-card`](../../blocks/account/account-payment-method-card.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
14. **Usage**, `/console/settings/usage`. Compare what the account used with what its plan includes. Page: `src/pages/settings-usage-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-usage`](../../blocks/account/account-usage.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
15. **Cost breakdown**, `/console/settings/billing/costs`. See the spend by category and the services that cost the most, and download the figures. Page: `src/pages/account-cost-breakdown-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`dashboard/dashboard-breakdown`](../../blocks/dashboard/dashboard-breakdown.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).
16. **Manage resources**, `/console/settings/organization`. Open a workspace or resource to see its details, then move it, label it or delete it. Page: `src/pages/account-organization-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`shell/shell-console`](../../blocks/shell/shell-console.md).

## States

- [Users loading](https://design.azion.run/demos/console/settings/users?state=loading): The table shows placeholder rows.
- [Only the owner](https://design.azion.run/demos/console/settings/users?state=empty): The page says You are the only user and offers Invite user.
- [Users failed](https://design.azion.run/demos/console/settings/users?state=error): Try again brings the list back.
- [Activity loading](https://design.azion.run/demos/console/settings/activity?state=loading): The filter and the period stay in place.
- [No activity](https://design.azion.run/demos/console/settings/activity?state=empty): A button widens the period.
- [Activity failed](https://design.azion.run/demos/console/settings/activity?state=error): Try again brings the events back.
- [Billing loading](https://design.azion.run/demos/console/settings/billing?state=loading): The plan shows placeholders.
- [No plan yet](https://design.azion.run/demos/console/settings/billing?state=empty): Choose a plan opens the plans. The Invoices tab is empty too.
- [Billing failed](https://design.azion.run/demos/console/settings/billing?state=error): The message covers every tab, with Try again.
- [Team not found](https://design.azion.run/demos/console/settings/teams/unknown): A link leads back to the teams.
- [Key drawer open](https://design.azion.run/demos/console/settings/credentials?provider=openai): A link can open the drawer of one provider.

## Adapt it

- `src/lib/account.ts` holds the teams, `src/lib/workspaces.ts` the workspaces and `src/lib/settings.ts` the theme and locale. Replace the first two with your API.
- The other pages keep sample records in memory, so changes last until you leave the page. In `src/pages/settings-users-page.vue`, load `users` and `teams` from your API and send `invite`, `role-change`, `teams-change` and `remove` to it.
- Set `loading` and `error` from your requests and fetch again on `retry`. Then remove the `useDemoState` lines, which only open the states above.
- Usage and costs draw the sample data of their blocks. Pass your own figures as props in `src/pages/settings-usage-page.vue` and `src/pages/account-cost-breakdown-page.vue`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection.
- [`settings/settings-general`](../../blocks/settings/settings-general.md): The general settings page of an organization, saved as one unit: a small page heading, then three `SettingsGroup`s of flush `Card`s of rows.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body.
- [`account/account-deployment-settings`](../../blocks/account/account-deployment-settings.md): The account's Build and deployment settings.
- [`detail/detail-environment`](../../blocks/detail/detail-environment.md): The page of one environment of a service, such as production or staging: a visually hidden page heading with its name over sticky `PageTabs` (Overview, Settings; Settings carries the unsaved-changes dot while the form holds edits, and the edits survive switching tabs).
- [`account/account-users`](../../blocks/account/account-users.md): The people who can sign in to an account.
- [`account/account-team-permissions`](../../blocks/account/account-team-permissions.md): Teams and their permissions.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own surfaces (Console, the site, the docs) when a page cannot show what the user asked for.
- [`account/account-personal-tokens`](../../blocks/account/account-personal-tokens.md): The Personal tokens page of the account settings: a `PageHeader` with Documentation and Create personal token, the view-table `CollectionControls` row (its filter over name, description and status, Refresh, Download CSV and the preferences) over a `DataTable` of tokens (name, description, `TableCellStatus` for Active, Expires in N days, Expired or Revoked, the expiry date, `TableCellTime` for last use and creation, `TableCellActions` with Revoke or Delete), all on one `useCollection`.
- [`settings/settings-api-key`](../../blocks/settings/settings-api-key.md): Integration API key management: every supported provider (AI model providers, source control, observability) is a row, grouped in sections by what it does.
- [`account/account-mfa-settings`](../../blocks/account/account-mfa-settings.md): Multi-factor authentication across an account.
- [`account/account-activity-history`](../../blocks/account/account-activity-history.md): The account's audit log: a `PageHeader` with Documentation over one controls row (`PropertyFilter` on event, category, user and IP address; a `DateRangePicker` for the period, last 30 days by default; Refresh, Download CSV and `CollectionPreferences`) and a `DataTable` of events, newest first: Event, Date as `TableCellTime`, Category as a `TableCellCategory`, User, and IP address with a `CopyButton`.
- [`account/account-billing`](../../blocks/account/account-billing.md): The Billing page of the account settings: a `PageHeader` with the last update, Refresh and Documentation over full-width `PageTabs` (Plan, Invoices, Payment methods).
- [`account/account-change-plan-drawer`](../../blocks/account/account-change-plan-drawer.md): The Change plan drawer the Billing page opens from its Subscription Plan card: a Monthly or Yearly switch over the Free, Pro and Enterprise plan `Card`s stacked one to a row, each headed by its plan name with the price in tabular figures, its feature list and one action (none on the current plan, which carries the Current plan tag), on an account that is on Free.
- [`account/account-payment-method-card`](../../blocks/account/account-payment-method-card.md): The Payment method card of the Upgrade to Pro drawer: the card on file as one bordered row with the Visa plate, the last four digits and a Change action, which swaps the row for the card form until Cancel or Update.
- [`account/account-usage`](../../blocks/account/account-usage.md): The Usage page of the organization settings, its own item in the settings menu beside Billing, laid out like the general settings page: a small `PageHeader` (Usage, the plan as a `Tag`, Change plan emitting `change-plan`) in the form column, then one `SettingsGroup` per product family (Build, Secure, Store, Observe) over a flush `Card` of `SettingsRow`s.
- [`dashboard/dashboard-breakdown`](../../blocks/dashboard/dashboard-breakdown.md): A composition dashboard: how a total breaks down into its parts and how that mix moved over time, here the organization’s monthly spend by category.

## Files

The command writes 243 files: the pages and shared files below, the copies of 22 blocks and their parts, and one file of routes.

### Pages

- `src/pages/account-cost-breakdown-page.vue`
- `src/pages/account-organization-page.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`
- `src/pages/settings-activity-page.vue`
- `src/pages/settings-api-key-page.vue`
- `src/pages/settings-billing-page.vue`
- `src/pages/settings-build-deployment-page.vue`
- `src/pages/settings-environments-page.vue`
- `src/pages/settings-general-page.vue`
- `src/pages/settings-mfa-page.vue`
- `src/pages/settings-sessions-page.vue`
- `src/pages/settings-team-create-page.vue`
- `src/pages/settings-team-page.vue`
- `src/pages/settings-teams-page.vue`
- `src/pages/settings-tokens-page.vue`
- `src/pages/settings-usage-page.vue`
- `src/pages/settings-users-page.vue`

### Shared files

- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/account.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/in-app-links.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/organization-marks.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

