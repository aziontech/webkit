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

- Install: `npx @aziontech/ui add flow/settings` (341 files)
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

1. **General**, `/console/settings`. Change the organization name, language, time zone and date format, then press Save. The theme changes at once. Page: `src/pages/settings-general-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`settings/settings-general`](../../blocks/settings/settings-general.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **Build and deployment**, `/console/settings/build-deployment`. Create, edit, clone or delete a deployment setting, and pick the one each service environment uses. Page: `src/pages/settings-build-deployment-page.vue`. Blocks: [`account/account-deployment-settings`](../../blocks/account/account-deployment-settings.md), [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Environments**, `/console/settings/environments`. Read the domains and deployments of one environment, or open its Settings tab to change its policies or delete it. Page: `src/pages/settings-environments-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`detail/detail-environment`](../../blocks/detail/detail-environment.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Users management**, `/console/settings/users`. Invite a person, change their role and teams, deactivate them, or remove them from the account. Page: `src/pages/settings-users-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-users`](../../blocks/account/account-users.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Teams and permissions**, `/console/settings/teams`. See the teams and what each one may do. Open, duplicate or delete a team. Page: `src/pages/settings-teams-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-team-permissions`](../../blocks/account/account-team-permissions.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
6. **Create team**, `/console/settings/teams/new`. Name the team, pick its permissions and press Create. The new team opens. Page: `src/pages/settings-team-create-page.vue`. Blocks: [`account/account-team-permissions`](../../blocks/account/account-team-permissions.md).
7. **Edit a team**, `/console/settings/teams/:id`. Change a team's name, members, permissions and status, or delete it. Page: `src/pages/settings-team-page.vue`. Blocks: [`account/account-team-permissions`](../../blocks/account/account-team-permissions.md), [`state/state-error-page`](../../blocks/state/state-error-page.md).
8. **Personal Tokens**, `/console/settings/tokens`. Create a personal token and copy it from the dialog that shows it once. Revoke or delete a token from its row menu. Page: `src/pages/settings-tokens-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-personal-tokens`](../../blocks/account/account-personal-tokens.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
9. **Credentials**, `/console/settings/credentials`. Add, replace, test or remove the keys the account uses with other providers. Page: `src/pages/settings-api-key-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`settings/settings-api-key`](../../blocks/settings/settings-api-key.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
10. **Multi-factor auth**, `/console/settings/mfa`. Require MFA for everyone, reset a person's MFA or send a setup reminder. Page: `src/pages/settings-mfa-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-mfa-settings`](../../blocks/account/account-mfa-settings.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
11. **Single sign-on**, `/console/settings/sso`. Connect an identity provider, prove the email domain and test the sign-in, then require it for everyone. Page: `src/pages/settings-sso-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-sso-settings`](../../blocks/account/account-sso-settings.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
12. **Sign-in history**, `/console/settings/sessions`. Look through the sign-in history of the account. Page: `src/pages/settings-sessions-page.vue`. Blocks: [`account/account-activity-history`](../../blocks/account/account-activity-history.md), [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
13. **Activity history**, `/console/settings/activity`. Find who changed what: filter the events, change the period and download them as CSV. Page: `src/pages/settings-activity-page.vue`. Blocks: [`account/account-activity-history`](../../blocks/account/account-activity-history.md), [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
14. **Billing and plan**, `/console/settings/billing`. Change the plan, download invoices, add or remove a card and update the billing address. Page: `src/pages/settings-billing-page.vue`. Blocks: [`account/account-billing`](../../blocks/account/account-billing.md), [`account/account-change-plan-drawer`](../../blocks/account/account-change-plan-drawer.md), [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
15. **Usage**, `/console/settings/usage`. Compare what the account used with what its plan includes. Page: `src/pages/settings-usage-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-usage`](../../blocks/account/account-usage.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
16. **Cost breakdown**, `/console/settings/billing/costs`. See the spend by category and the services that cost the most, and download the figures. Page: `src/pages/account-cost-breakdown-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`dashboard/dashboard-breakdown`](../../blocks/dashboard/dashboard-breakdown.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
17. **Manage resources**, `/console/settings/organization`. Open a workspace or resource to see its details, then move it, label it or delete it. Resources pending deletion restores what you deleted. Page: `src/pages/account-organization-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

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

- `src/lib/account.ts` holds the records of these pages, `src/lib/profile.ts` the tokens and `src/lib/workspaces.ts` the workspaces. Changes last until you reload. Replace them with your API.
- In `src/pages/settings-users-page.vue`, each handler updates the list and shows a toast. Send the event to your API first, and update the list when it answers.
- Set `loading` and `error` from your requests and fetch again on `retry`. Then remove the `useDemoState` lines, which only open the states above.
- Usage and costs draw the sample data of their blocks. Pass your own figures as props in `src/pages/settings-usage-page.vue` and `src/pages/account-cost-breakdown-page.vue`.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`settings/settings-general`](../../blocks/settings/settings-general.md): The first page of an organization's settings, saved as one unit: name, ID, website, accent color, language, time zone and dates, plus the theme and shortcuts of this browser, which apply at once.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.
- [`account/account-deployment-settings`](../../blocks/account/account-deployment-settings.md): How every deploy in the account routes, on three tabs: the Deployment Settings, the environments of each service with the setting they publish with, and the defaults of the next service.
- [`detail/detail-environment`](../../blocks/detail/detail-environment.md): One environment of a service, such as production or staging: what serves there now, who can reach it, how it gets new versions and which domains point at it, with a Settings tab to change or delete it.
- [`account/account-users`](../../blocks/account/account-users.md): The people who can sign in to an account, in one table with their role, teams, status and last activity, and the drawers that invite a person or change a role.
- [`account/account-team-permissions`](../../blocks/account/account-team-permissions.md): The teams of an account and what each one can reach.
- [`state/state-error-page`](../../blocks/state/state-error-page.md): The error page of Azion's own console, site and docs: the code, a plain title, one sentence, up to two buttons and the reference to quote to support.
- [`account/account-personal-tokens`](../../blocks/account/account-personal-tokens.md): The Personal Tokens page of the account settings.
- [`settings/settings-api-key`](../../blocks/settings/settings-api-key.md): The page where a workspace connects external services with its own API keys: one row per provider with the status of its key and only the masked tail, and a drawer that adds or replaces it.
- [`account/account-mfa-settings`](../../blocks/account/account-mfa-settings.md): Multi-factor authentication across an account.
- [`account/account-sso-settings`](../../blocks/account/account-sso-settings.md): Single sign-on for an account.
- [`account/account-activity-history`](../../blocks/account/account-activity-history.md): The account's audit log: who did what, from which address, and when, newest first.
- [`account/account-billing`](../../blocks/account/account-billing.md): The Billing page of the account, on three tabs: the current plan with its next charge and usage, the invoice history, and the payment information with the cards on file.
- [`account/account-change-plan-drawer`](../../blocks/account/account-change-plan-drawer.md): The drawer that changes a signed-in account's plan without leaving Billing: it compares the plans, monthly or yearly, then opens the upgrade on top with the charge, the card and the billing address.
- [`account/account-usage`](../../blocks/account/account-usage.md): The Usage page of the organization settings: what the plan includes each month and how much this billing cycle used, one bar per amount, grouped by product family.
- [`dashboard/dashboard-breakdown`](../../blocks/dashboard/dashboard-breakdown.md): How a total splits into parts and how the mix moved: the total and its largest categories, a stacked chart, this month's donut and the top contributors.

## Files

The command writes 341 files: the pages and shared files below, the copies of 28 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/account-cost-breakdown-page.vue`
- `src/pages/account-organization-page.vue`
- `src/pages/ai-chat-name-dialog.vue`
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
- `src/pages/settings-sso-page.vue`
- `src/pages/settings-team-create-page.vue`
- `src/pages/settings-team-page.vue`
- `src/pages/settings-teams-page.vue`
- `src/pages/settings-tokens-page.vue`
- `src/pages/settings-usage-page.vue`
- `src/pages/settings-users-page.vue`

### Shared files

- `src/components/assistant-panel.vue`
- `src/components/events-panel.vue`
- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/account.ts`
- `src/lib/assistant-actions.ts`
- `src/lib/assistant-model.ts`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/download.ts`
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/profile.ts`
- `src/lib/settings.ts`
- `src/lib/sso.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

