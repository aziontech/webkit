# Azion UI blocks

> Every block of `@aziontech/ui` with what it is for, by group. A block is a reviewed screen you copy with `npx @aziontech/ui add <id>`; start every screen from one.

## Account

- [account/account-activity-history](blocks/account/account-activity-history.md): The account's audit log.
- [account/account-billing](blocks/account/account-billing.md): What the account pays, what it paid and which card it is charged to.
- [account/account-change-plan-drawer](blocks/account/account-change-plan-drawer.md): The drawer the Billing page opens from its Subscription Plan card.
- [account/account-deployment-settings](blocks/account/account-deployment-settings.md): How every deploy in the account routes.
- [account/account-hierarchy](blocks/account/account-hierarchy.md): Where an account admin arranges the account's hierarchy.
- [account/account-mfa-settings](blocks/account/account-mfa-settings.md): Multi-factor authentication for a whole account.
- [account/account-onboarding-form](blocks/account/account-onboarding-form.md): The `/signup/onboarding` screen, frame included.
- [account/account-payment-method-card](blocks/account/account-payment-method-card.md): The Payment method card of the Upgrade to Pro drawer.
- [account/account-personal-tokens](blocks/account/account-personal-tokens.md): The Personal Tokens page of the account settings.
- [account/account-sso-settings](blocks/account/account-sso-settings.md): Preview. Single sign-on for a whole account.
- [account/account-team-permissions](blocks/account/account-team-permissions.md): Who can do what in the account.
- [account/account-usage](blocks/account/account-usage.md): Preview. The Usage page of an organization: what its plan includes each month and how much the current billing cycle used, one amount per row.
- [account/account-user-profile](blocks/account/account-user-profile.md): Preview. One page for an Azion user's profile and every personal setting: their platform activity and how their account is set up.
- [account/account-users](blocks/account/account-users.md): Who can sign in to the account, with which role and through which teams.

## Ai

- [ai/ai-action-approval](blocks/ai/ai-action-approval.md): Preview. The moment an assistant needs permission.
- [ai/ai-chat](blocks/ai/ai-chat.md): Preview. A full page where a person talks with the generative AI assistant about their account.
- [ai/ai-chat-drawer](blocks/ai/ai-chat-drawer.md): Preview. The generative AI assistant beside the work: the reader is on a resource page and opens the assistant in a drawer to ask about what they see, without losing the page.

## Auth

- [auth/auth-sign-in](blocks/auth/auth-sign-in.md): Sign in, sign up, reset password and check your inbox share one card: every step (`email`, `password`, `reset`, `sent`, `new-password`) swaps its contents in place.

## Create

- [create/create-deploy-drawer](blocks/create/create-deploy-drawer.md): The drawer a platform deploys from, opened by Deploy on a service or a project.
- [create/create-deploy-progress-dialog](blocks/create/create-deploy-progress-dialog.md): The modal progress of one deploy that sends several Deployment Settings live, each on its own, and the drop-to-deploy confirm that starts it.
- [create/create-deploy-success](blocks/create/create-deploy-success.md): The screen a create flow ends on.
- [create/create-deploy-template](blocks/create/create-deploy-template.md): A focused page, outside the console shell, where the user turns a template into a running project.
- [create/create-drawer](blocks/create/create-drawer.md): The right-side drawer that adds or edits something that only exists inside another resource: a domain, a DNS record, an environment, a variable, a rule.
- [create/create-hub](blocks/create/create-hub.md): The Creation Center, the first screen of every new project.
- [create/create-page](blocks/create/create-page.md): The page a first-level resource is created on when everything it needs fits on one screen.
- [create/create-release-impact](blocks/create/create-release-impact.md): The Review and deploy page of a release that carries several resources at once.
- [create/create-resource-picker](blocks/create/create-resource-picker.md): The band a create flow uses when the resource being created needs another resource that may already exist.
- [create/create-ticket](blocks/create/create-ticket.md): Preview. The page a support agent opens a ticket on, on behalf of a customer who called, chatted or wrote in.
- [create/create-wizard](blocks/create/create-wizard.md): The page a first-level resource is created on one step at a time.

## Dashboard

- [dashboard/dashboard-alerts](blocks/dashboard/dashboard-alerts.md): The page a security or operations lead opens to triage: what is open, how severe it is, what kind of alert it is and which entities are involved.
- [dashboard/dashboard-analytics](blocks/dashboard/dashboard-analytics.md): The page a developer or operator opens to see how much traffic their services handled and how well they handled it.
- [dashboard/dashboard-breakdown](blocks/dashboard/dashboard-breakdown.md): The page that answers "what is this total made of, and how did the mix move?".
- [dashboard/dashboard-configurable](blocks/dashboard/dashboard-configurable.md): A dashboard the reader arranges: they move cards, change how many columns a card spans and how tall it is, and keep that layout.
- [dashboard/dashboard-executive-summary](blocks/dashboard/dashboard-executive-summary.md): The one page a lead reads to see how the quarter went.
- [dashboard/dashboard-health-score](blocks/dashboard/dashboard-health-score.md): The page that answers "how well does this work for the people who use it, and where is it worst?".
- [dashboard/dashboard-home](blocks/dashboard/dashboard-home.md): The Console's Home page: the first screen a signed-in user lands on.
- [dashboard/dashboard-scan-results](blocks/dashboard/dashboard-scan-results.md): The page for a pipeline that sends items (files, attachments, packages) for analysis and gives each a verdict.
- [dashboard/dashboard-security](blocks/dashboard/dashboard-security.md): The page a reader opens to see what their security rules are doing.
- [dashboard/dashboard-service-monitoring](blocks/dashboard/dashboard-service-monitoring.md): The page an on-call engineer keeps open: is every service up, how fast is it answering, how many requests fail, and which alerts are open right now.
- [dashboard/dashboard-switcher](blocks/dashboard/dashboard-switcher.md): The dashboards hub.

## Detail

- [detail/detail-customer](blocks/detail/detail-customer.md): Preview. The page a support agent opens to learn who is asking.
- [detail/detail-deployment-logs](blocks/detail/detail-deployment-logs.md): The user started a deployment and wants to know where it is, whether it went live and, when it did not, exactly which step failed and why.
- [detail/detail-dns-zone](blocks/detail/detail-dns-zone.md): The detail page of a resource that owns a long list of records, here a DNS zone.
- [detail/detail-domains-card](blocks/detail/detail-domains-card.md): A short list of the things one resource is attached to, shown in place inside its Settings tab.
- [detail/detail-environment](blocks/detail/detail-environment.md): Preview. The page of one environment of a service (staging, production, a preview).
- [detail/detail-get-started](blocks/detail/detail-get-started.md): The first thing a user reads about a resource they created from the CLI and have not deployed yet.
- [detail/detail-invocations](blocks/detail/detail-invocations.md): The page a user opens to understand one run of a function: did it work, how long did it take, where did the time go, and what did the code print.
- [detail/detail-production-checklist](blocks/detail/detail-production-checklist.md): A service that is live on its generated hostname is not yet ready for real traffic.
- [detail/detail-resource](blocks/detail/detail-resource.md): The second-level page of one resource, opened from a list row or a deploy flow, answering where it lives, whether it is serving, what it is made of and what to do next.
- [detail/detail-source](blocks/detail/detail-source.md): Preview. The source files of a version or a deployment, laid out like a code host.
- [detail/detail-ticket](blocks/detail/detail-ticket.md): Preview. The support agent's view of one ticket.
- [detail/detail-version](blocks/detail/detail-version.md): One version of a resource, opened from its Versions tab, to change a draft and ship it, or to read a built version and redeploy it or branch a new version from it.

## Edit

- [edit/edit-delete-dialog](blocks/edit/edit-delete-dialog.md): The last stop before a resource is gone for good.
- [edit/edit-function](blocks/edit/edit-function.md): The editing page of a service whose behavior lives in source code.
- [edit/edit-resource](blocks/edit/edit-resource.md): The settings page of one existing resource.
- [edit/edit-rule-builder](blocks/edit/edit-rule-builder.md): A drawer where the user writes one rule of a rules engine.
- [edit/edit-schema](blocks/edit/edit-schema.md): The table schema of a SQL database: the definition of one table and the drawers that change it, with one dialog to confirm emptying it.
- [edit/edit-variables](blocks/edit/edit-variables.md): A list of key and value pairs and the drawer that edits them, here environment variables.

## Page

- [page/page-blog](blocks/page/page-blog.md): The blog list: the featured articles, the full index with filters, and the newsletter.
- [page/page-contact](blocks/page/page-contact.md): The contact page: the sales form, the other channels and the questions before getting in touch.
- [page/page-home](blocks/page/page-home.md): The site's home page: what Azion is, the solutions, proof and the closing call to action.
- [page/page-pricing](blocks/page/page-pricing.md): The pricing page: the plans, how they compare, and the billing questions.
- [page/page-product](blocks/page/page-product.md): A product page, in the eight-band product pattern of rule `azion-ui-site-pages` (SD-22).

## Settings

- [settings/settings-api-key](blocks/settings/settings-api-key.md): The place a reader connects the external services the workspace uses with their own API keys.
- [settings/settings-canned-responses](blocks/settings/settings-canned-responses.md): Preview. The admin page for the saved replies support agents insert into a ticket.
- [settings/settings-form](blocks/settings/settings-form.md): The place the user goes to change how an account or a project behaves.
- [settings/settings-general](blocks/settings/settings-general.md): Preview. The general settings page of an organization: what it is called, how the console looks for the person reading it, and how times and dates read.

## Shell

- [shell/shell-ai-chat](blocks/shell/shell-ai-chat.md): Preview. The frame of a product whose main surface is a conversation with an assistant.
- [shell/shell-console](blocks/shell/shell-console.md): The application shell every signed-in page renders inside.
- [shell/shell-docs](blocks/shell/shell-docs.md): The documentation shell.
- [shell/shell-site](blocks/shell/shell-site.md): The marketing shell: one continuous frame.

## State

- [state/state-async-submit](blocks/state/state-async-submit.md): The async-action pattern, and the standard for every build and deploy screen.
- [state/state-create-unavailable](blocks/state/state-create-unavailable.md): Preview. What a create route shows when the resource cannot be created there: the app has no form for the kind yet, or the API has no create endpoint.
- [state/state-edge-error-page](blocks/state/state-edge-error-page.md): The page Azion serves to a visitor of a customer's site when the request fails.
- [state/state-error-page](blocks/state/state-error-page.md): The page Azion's own surfaces render when they cannot show what the user asked for.
- [state/state-first-use](blocks/state/state-first-use.md): What a first-level list shows before the account owns any resource of that kind.
- [state/state-form-validation](blocks/state/state-form-validation.md): Every state a submit can land in, on one create form.
- [state/state-page-skeleton](blocks/state/state-page-skeleton.md): The skeleton wires an app paints while a page is still arriving.
- [state/state-project-intake](blocks/state/state-project-intake.md): The surfaces a project passes through when the user drops it on the page.

## Top Bar

- [top-bar/top-bar-auth](blocks/top-bar/top-bar-auth.md): The top bar of every signed-out and first-run screen: sign in, sign up, password recovery and the onboarding steps.
- [top-bar/top-bar-creation](blocks/top-bar/top-bar-creation.md): The top bar of the focused creation shell: create, import and deploy-template flows that run without the navigation rail.

## View

- [view/view-card](blocks/view/view-card.md): The first-level index of one resource type, as a list or as cards: the list by default, the cards one choice away in the preferences.
- [view/view-connectors](blocks/view/view-connectors.md): Preview. The Connectors screens of the console: the list of connectors and the page that creates or edits one.
- [view/view-custom-pages](blocks/view/view-custom-pages.md): Preview. The Custom Pages screens of the console: the list of custom pages and the page that creates or edits one.
- [view/view-events-explorer](blocks/view/view-events-explorer.md): The events explorer.
- [view/view-file-browser](blocks/view/view-file-browser.md): The contents of one storage resource.
- [view/view-marketplace](blocks/view/view-marketplace.md): The page where people find something made by Azion or a partner and add it to what they run.
- [view/view-network-lists](blocks/view/view-network-lists.md): Preview. The network lists an account keeps for its firewall rules, and the page of one list.
- [view/view-query-editor](blocks/view/view-query-editor.md): The workspace of one SQL database.
- [view/view-revocation-lists](blocks/view/view-revocation-lists.md): Preview. The list of certificate revocation lists (CRLs) an account has uploaded, and the page of one list.
- [view/view-rule-list](blocks/view/view-rule-list.md): An ordered list of rules grouped by phase: the Rules tab of an application (Request and Response phases) or a firewall (one list, no phases).
- [view/view-table](blocks/view/view-table.md): The list page of one resource type, in rows.
- [view/view-template-browser](blocks/view/view-template-browser.md): The catalog of templates a person starts a project from.
- [view/view-ticket-inbox](blocks/view/view-ticket-inbox.md): Preview. The support agent's inbox.
- [view/view-waf-tuning](blocks/view/view-waf-tuning.md): The Tuning tab of a WAF rule set.
