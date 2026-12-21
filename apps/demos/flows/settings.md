---
flow: settings
---

The settings of an account: how it looks, who can use it, how it deploys and what it costs. Every page has its own address, so a link can point at one setting.

## When to use

- Your app has accounts with several people, teams and a plan.
- Admins need to manage access, credentials and sign-in rules in one place.
- You need one of these pages alone, such as Users or Billing.

## When not to use

- The settings belong to one person: start from `flow/profile`.
- The settings belong to one resource: start from `flow/resources`.

## Steps

### /console/settings

Change the organization name, language, time zone and date format, then press Save. The theme changes at once.

### /console/settings/build-deployment

Create, edit, clone or delete a deployment setting, and pick the one each service environment uses.

### /console/settings/environments

Read the domains and deployments of one environment, or open its Settings tab to change its policies or delete it.

### /console/settings/users

Invite a person, change their role and teams, or remove them from the account.

### /console/settings/teams

See the teams and what each one may do. Open, duplicate or delete a team.

### /console/settings/teams/new

Name the team, pick its permissions and press Create. The new team opens.

### /console/settings/teams/:id

Change a team's name, members, permissions and status, or delete it.

### /console/settings/tokens

Create a personal token and copy it from the dialog that shows it once. Revoke or delete a token from its row menu.

### /console/settings/credentials

Add, replace, test or remove the keys the account uses with other providers.

### /console/settings/mfa

Require MFA for everyone, reset a person's MFA or send a setup reminder.

### /console/settings/sessions

Look through the sign-in history of the account.

### /console/settings/activity

Find who changed what: filter the events, change the period and download them as CSV.

### /console/settings/billing

Change the plan, download invoices, and set the default card.

### /console/settings/usage

Compare what the account used with what its plan includes.

### /console/settings/billing/costs

See the spend by category and the services that cost the most, and download the figures.

### /console/settings/organization

Open a workspace or resource to see its details, then move it, label it or delete it.

## States

- `/console/settings/users?state=loading`: Users loading. The table shows placeholder rows.
- `/console/settings/users?state=empty`: Only the owner. The page says You are the only user and offers Invite user.
- `/console/settings/users?state=error`: Users failed. Try again brings the list back.
- `/console/settings/activity?state=loading`: Activity loading. The filter and the period stay in place.
- `/console/settings/activity?state=empty`: No activity. A button widens the period.
- `/console/settings/activity?state=error`: Activity failed. Try again brings the events back.
- `/console/settings/billing?state=loading`: Billing loading. The plan shows placeholders.
- `/console/settings/billing?state=empty`: No plan yet. Choose a plan opens the plans. The Invoices tab is empty too.
- `/console/settings/billing?state=error`: Billing failed. The message covers every tab, with Try again.
- `/console/settings/teams/unknown`: Team not found. A link leads back to the teams.
- `/console/settings/credentials?provider=openai`: Key drawer open. A link can open the drawer of one provider.

## Adapt it

- `src/lib/account.ts` holds the teams, `src/lib/workspaces.ts` the workspaces and `src/lib/settings.ts` the theme and locale. Replace the first two with your API.
- The other pages keep sample records in memory, so changes last until you leave the page. In `src/pages/settings-users-page.vue`, load `users` and `teams` from your API and send `invite`, `role-change`, `teams-change` and `remove` to it.
- Set `loading` and `error` from your requests and fetch again on `retry`. Then remove the `useDemoState` lines, which only open the states above.
- Usage and costs draw the sample data of their blocks. Pass your own figures as props in `src/pages/settings-usage-page.vue` and `src/pages/account-cost-breakdown-page.vue`.
