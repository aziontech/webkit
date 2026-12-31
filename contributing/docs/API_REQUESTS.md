# What the console asks of the API v6

This is one list of requests to take to the API team, built from every console block in
`packages/ui/blocks`. **This repository holds no pinned v6 contract.** The facts about the API come
from the public v6 specification (version 6.0.0, marked experimental) and the public Azion
documentation, both read on 2026-12-31. No request was sent with an account, so a behavior that only
an answer can show is marked "Not confirmed". Fifteen requests follow: six are P1, eight are P2 and
one is P3. The page-by-page tables that lead to them are in
[`API_REQUESTS_PAGES.md`](./API_REQUESTS_PAGES.md).

**How to read it.** Take the priority list to the API team. Open the pages file to see where a
request comes from. A screen renders what the API gives until a request lands (A12-API-1); how each
gap looks on screen today is in [`API_V6_GAPS.md`](./API_V6_GAPS.md) (a).

| Priority | Meaning |
| --- | --- |
| P1 | Without it a screen cannot be correct, or has nothing to show |
| P2 | The screen works; the experience is clearly worse |
| P3 | Nice to have |

## The list in one view

| ID | Request | Priority | Theme |
| --- | --- | --- | --- |
| [API-1](#api-1-rule-limits-as-data) | The limits of a rule, as data | P1 | Before the save |
| [API-2](#api-2-used-by-and-a-check-without-saving) | Who uses a resource, and a check that does not save | P2 | Before the save |
| [API-3](#api-3-who-am-i-and-what-may-i-do) | The signed-in person and what they may do | P1 | People and account |
| [API-4](#api-4-the-account-screens) | Users, teams, tokens, MFA, SSO and billing | P1 | People and account |
| [API-5](#api-5-progress-and-log-of-a-build-or-a-release) | Steps and log of a build or a release | P1 | Deploy |
| [API-6](#api-6-what-an-environment-serves) | What an environment serves now | P2 | Deploy |
| [API-7](#api-7-the-difference-between-two-versions) | The difference between two versions | P2 | Deploy |
| [API-8](#api-8-lists-that-search-sort-filter-and-export) | Search, sort, filter, names and export on every list | P2 | Lists |
| [API-9](#api-9-waf-matches-grouped-by-rule) | WAF matches grouped by rule | P1 | Observe and secure |
| [API-10](#api-10-function-test-runs-and-invocations) | Function test runs and invocations | P2 | Observe and secure |
| [API-11](#api-11-usage-limits-and-alerts) | Usage, limits and alerts | P2 | Observe and secure |
| [API-12](#api-12-storage-and-sql-facts) | Bucket facts, bulk object actions, database tables | P2 | Data |
| [API-13](#api-13-purge-status-and-history) | Purge status and history | P3 | Data |
| [API-14](#api-14-certificate-issuance-domain-checks-and-crl-entries) | Certificate issuance, domain checks, CRL entries | P1 | Domains and TLS |
| [API-15](#api-15-errors-conflicts-labels-and-bugs) | Error detail, edit conflicts, labels, small bugs | P2 | The contract itself |

## Before the save

### API-1. Rule limits as data

**P1.** Screens: `edit/edit-rule-builder`, `view/view-rule-list`.

**Request.** Publish, in the schema or in one endpoint per resource (application request,
application response, firewall), for each behavior: once per rule or not, final or not, the
behaviors it cannot sit beside, and the module it needs. For each variable: the operators it takes,
its fixed values and the module it needs. Say for the resource at hand which modules are on.

**What the API gives today.** The rules exist only as prose and as refusals. On a firewall only Set
WAF and Run Function can have a behavior after them, and each fits once in a rule ([firewall
rules][d-fw-rules]). The refusals are `25010` (a behavior after a final one), `25011` (a repeated
behavior, such as a second [Run Function][d-fw-functions] or a second Set WAF), `25012` (two
behaviors that do not go together) and `25047` (a module that is off). Applications have the same
codes ([application rules][d-app-rules]); whether an application rule refuses a second Run Function
is **Not confirmed**.

**Why it matters.** A person can add Set WAF twice, fill both, press Save and only then learn that
the rule was never possible.

**Until then.** The builder offers every behavior it is given, does not block a repeat, and shows
the refusal in an alert at the top of the drawer. The form is kept. Its lists of behaviors and
operators are written by hand and can go out of date.

### API-2. Used by, and a check without saving

**P2.** Screens: `edit/edit-delete-dialog` and every list with Delete, `view/view-revocation-lists`,
`view/view-network-lists`, `view/view-connectors`, `create/create-release-impact`,
`create/create-deploy-drawer`, `detail/detail-environment`.

**Request.** One "used by" answer for every kind of resource: the kind, ID and name of each thing
that uses it, drafts included and marked. The same list in every refused delete. And a way to send a
create, an update, a delete or a release as a check: the same errors, nothing saved.

**What the API gives today.** `/resource_usage` lists the Deployments whose active Releases use a
resource ([deployments][d-deployments]); it does not answer for drafts, or for a resource used by
another one. A refused delete answers in many shapes: a connector gives the rule IDs in
`meta.references`, with no names ([connectors][d-connectors]), a WAF names the firewall and the rule
as text ([WAF][d-waf]), an environment in use answers `42006` without naming the workload
([environments][d-environments]) and a CRL answers `16008` without naming it either
([certificates][d-certificates]). The specification has no check without saving.

**Why it matters.** The person types the name, confirms, is refused, and must then hunt for what
uses the resource.

**Until then.** The delete dialog shows the refusal, and links to the user of the resource only when
the app can name it (`usedBy`).

## People and account

### API-3. Who am I, and what may I do

**P1.** Screens: every page; first `account/account-user-profile`, `edit/edit-delete-dialog`,
`view/view-table`, `ai/ai-action-approval`, `state/state-error-page`.

**Request.** One `GET` with the signed-in person (name, email, account, teams) and the actions they
may do, per kind of resource. A `403` that names the missing permission.

**What the API gives today.** The v6 specification has sign-in, tokens and MFA devices, and no
identity or permission path ([specification][s-v6]). A `403` says "You do not have permission to
perform this action." with code `10003` and no permission name
([troubleshooting][d-troubleshooting]). The permissions themselves are a documented list ([teams
permissions][d-teams]).

**Why it matters.** A person fills a long form and learns at the end that they could only read.

**Until then.** Nothing is hidden on a guess. A `403` shows the permission state in the page, or an
alert on the one action.

### API-4. The account screens

**P1.** Screens: `account/account-users`, `account/account-team-permissions`,
`account/account-personal-tokens`, `account/account-mfa-settings`, `account/account-sso-settings`,
`account/account-billing`, `account/account-change-plan-drawer`,
`account/account-payment-method-card`, `account/account-hierarchy`,
`account/account-onboarding-form`, `account/account-activity-history`, `settings/settings-general`,
`auth/auth-sign-in`.

**Request.** Say which public paths serve these screens for a v6 account, and add the ones that do
not exist: users (list, invite, resend, change role and teams, deactivate, remove), teams and their
permissions, personal tokens (list, create, revoke, delete), MFA (who has it, require it, reset it,
recovery codes), SSO (connection, test, domain check, require), organizations and workspaces (list,
create, move), plan, invoices and cards, and the REST form of the activity log.

**What the API gives today.** None of these is in the v6 specification ([specification][s-v6]).
`GET /v4/iam/users` answers for a v6 account ([v6 changes][d-changes]). Guides use `/v4` paths for
identity providers, SCIM and account policies ([user provisioning][d-scim], [session
policy][d-session]); whether they answer for a v6 account is **Not confirmed**. GraphQL gives the
activity log and, for some accounts, billing facts ([events fields][d-gql-events], [billing
fields][d-gql-billing]); none of them writes.

**Why it matters.** These are the pages an administrator opens to let a person in, lock a person out
or pay.

**Until then.** The screens exist in the kit and the demos on sample data. A real console needs
another source for each, or leaves the page out.

## Deploy

### API-5. Progress and log of a build or a release

**P1.** Screens: `detail/detail-deployment-logs`, `create/create-deploy-progress-dialog`,
`state/state-async-submit`, `create/create-deploy-drawer`, `detail/detail-version`.

**Request.** For each build and each release: the ordered steps with a state, a start and an end;
the log lines of each step; and a stream or a webhook, so a page need not ask again and again. A
typed `last_error` on a version (code, message, the resource and field at fault), and the same on a
release when a build or an activation fails.

**What the API gives today.** A version has a state (such as `queued`, `building`, `ready`,
`error`), times, a `trace_id` and a `last_error` with the details of the last failed build
([versions][d-versions]); the specification gives that object no fields. A release has a state and a
`last_error` whose only operation in the specification is `archive` ([releases][d-releases]). No
path gives steps, log lines or a stream. Whether a failed release build fills `last_error` is **Not
confirmed**.

**Why it matters.** A deploy is the moment of most worry. "Building" for a minute, then "Error",
says neither what happened nor what to fix.

**Until then.** The app asks for the state on a timer and shows one step. The log page has no
source.

### API-6. What an environment serves

**P2.** Screens: `detail/detail-version`, `detail/detail-environment`, `detail/detail-resource`,
`view/view-table` (Deployments), `detail/detail-domains-card`,
`account/account-deployment-settings`.

**Request.** On an environment, or for a resource in an environment: the version it serves now, the
release and since when. An `environment_id` filter on workloads, deployments and releases. One list
of the domains of the account, with workload, environment, deployment and certificate.

**What the API gives today.** Environments are a full resource ([environments][d-environments]). A
workload ties an environment to a deployment and its domains in `bindings`, and
`/deployments/{id}/resource_hierarchy` gives the resources of the active release
([deployments][d-deployments]). So the live version can be found, in three or more calls. No list
filters by environment, and domains have no list ([specification][s-v6]).

**Why it matters.** "Is my change live?" is the first question after a deploy, and Revert is safe
only when the page knows what is live.

**Until then.** The app makes the calls, or passes `liveUnknownReason`: the page then calls no
version Deployed and offers no Revert.

### API-7. The difference between two versions

**P2.** Screens: `detail/detail-version` (Revert), `create/create-release-impact`,
`create/create-deploy-drawer`.

**Request.** Compare two versions of a resource, or a version with its draft: each field that
changed, its path, the value before and the value after; rules matched by ID, moves included.

**What the API gives today.** A version read in full carries a `snapshot` of its data
([versions][d-versions]), so the browser can compare two snapshots. No path compares them.

**Why it matters.** People approve a deploy or a revert better when they see what changes.

**Until then.** The app compares the snapshots itself, or the revert dialog says the changes cannot
be listed.

## Lists

### API-8. Lists that search, sort, filter and export

**P2.** Screens: `view/view-table`, `view/view-card`, `view/view-connectors`,
`view/view-custom-pages`, `view/view-network-lists`, `view/view-rule-list`,
`view/view-file-browser`, `detail/detail-version`, `edit/edit-variables`.

**Request.**

- `id__in` on every list, so one call turns a page of IDs into names.
- `search`, `ordering` and a state filter on every list of versions.
- A filter for every field the list returns, and the list of sortable and filterable fields in the
  schema.
- A form of "or" between filters.
- An export of the whole result.
- The number of items in each row of the network lists.

**What the API gives today.** Of 53 paged lists, 39 take `search`, 41 take `ordering` and 2 take
`id__in` (deployments and environments). The version lists of applications, firewalls, functions,
WAFs, network lists, connectors, custom pages, workloads, certificates and CRLs take neither
`search` nor `ordering`. A page holds at most 100 rows. No list has an "or" or an export. The WAF
list has no editor or date filter, and a network list row carries no items and no count
([specification][s-v6]).

**Why it matters.** A person with 400 resources finds one by typing. With no server search the page
can search only the rows it holds.

**Until then.** The table offers only what the endpoint does (`filterableKeys`, no Match any), and
Download CSV walks every page (`exportAll`) or says it holds this page only.

## Observe and secure

### API-9. WAF matches grouped by rule

**P1.** Screens: `view/view-waf-tuning`, `edit/edit-resource` (WafSettings),
`dashboard/dashboard-security`.

**Request.** For one WAF and a time range: each rule that matched, with its hits, paths, IP
addresses and countries, and whether it blocked. A reason field on an exception.

**What the API gives today.** The v4 list of attacks has no v6 path ([v6 changes][d-changes]).
GraphQL has raw requests with `wafMatch`, a text such as `0:1402:HEADERS:cookie` that holds the rule
ID ([events fields][d-gql-events]). Creating an exception works in v6, with no reason field
([specification][s-v6]). A GraphQL query that groups by rule is **Not confirmed**.

**Why it matters.** A false positive blocks a real customer. The person needs to find the rule and
allow it in one minute.

**Until then.** The app reads raw events, splits the text and counts in the browser, which is
incomplete on a busy site (a query returns at most 10,000 rows). The reason typed in the dialog has
nowhere to go.

### API-10. Function test runs and invocations

**P2.** Screens: `edit/edit-function` (TestRun), `detail/detail-invocations`.

**Request.** Run a draft with a sample request and get back the response, the time and the logs.
List the invocations of a function with status, trigger, place, time, logs and trace, joined by one
request ID.

**What the API gives today.** v6 has no test run ([specification][s-v6]). GraphQL has function
events with times and, apart, console lines; the first has no request ID, no status and no trigger
([events fields][d-gql-events]).

**Why it matters.** Today the first test of a new function is real traffic.

**Until then.** The test pane and the invocations page say the source is not available, never sample
data.

### API-11. Usage, limits and alerts

**P2.** Screens: `dashboard/dashboard-home`, `account/account-usage`, `account/account-billing`
(usage strip), `dashboard/dashboard-breakdown`, `dashboard/dashboard-alerts`,
`dashboard/dashboard-service-monitoring`, `dashboard/dashboard-health-score`, `create/create-page`
(CreatePurge).

**Request.** One usage answer per account (this period, the one before, each metric). One list of
limits: the maximum, how many are used, and when it resets. Alerts and incidents as a resource
(level, state, since when, what it is about).

**What the API gives today.** Metrics and consumption come from GraphQL, one query per figure
([consumption fields][d-gql-consumption]). Limits are written in the documentation and appear in a
refusal, such as `14002` with the maximum number of databases ([SQL limits][d-sql-limits]). No path
lists limits, and no alerts resource exists in the v6 specification ([specification][s-v6]).

**Why it matters.** People should see "48 of 50" before they fill the form, not after.

**Until then.** A tile with no figure reads as a dash, and a limit shows only when the API refuses.

## Data

### API-12. Storage and SQL facts

**P2.** Screens: `view/view-file-browser` (and its Buckets list), `view/view-query-editor`,
`edit/edit-schema`.

**Request.** For a bucket: size, number of objects, region and creation date. For a folder: move,
rename and delete in one call, with progress. For objects: search, sort and a total. For a database:
its tables with columns, types, keys and row counts, and its size.

**What the API gives today.** A bucket has a name, access, editor and last change. Objects are
listed with a continuation token, with no total, search or order. One object can be copied, renamed
or deleted per call. A database runs statements through `POST …/query`, and no path lists its tables
([specification][s-v6]).

**Why it matters.** Deleting a folder of 5,000 files is 5,000 calls that stop when the tab closes.

**Until then.** Size, region and Created have no source, folder actions run file by file, and the
tables come from a statement against the schema catalog.

### API-13. Purge status and history

**P3.** Screens: `create/create-page` (CreatePurge).

**Request.** An ID and a state for each purge, and a list of past purges: what, who, when and the
result.

**What the API gives today.** A purge answers `201` and repeats the items, with no ID and no state
([specification][s-v6]). The documentation says a history of purge requests is kept ([application
limits][d-app-limits]); v6 has no path for it.

**Why it matters.** After an urgent purge, people ask "did it finish?" and "who purged this?".

**Until then.** The page reports the request it sent and shows no history.

## Domains and TLS

### API-14. Certificate issuance, domain checks and CRL entries

**P1** for issuance and the state of a domain, P2 for the rest. Screens: `create/create-drawer`
(domain and certificate), `detail/detail-domains-card`, `detail/detail-production-checklist`,
`create/create-page`, `view/view-revocation-lists`.

**Request.** On a certificate: the state of its issuance (waiting, issued, failed), why it failed,
the DNS record to add and the next try. On a domain: whether its DNS points to Azion, the record it
needs, and when it was last checked. An availability check for any domain. On a CRL: its number, the
number of revoked certificates and the entries.

**What the API gives today.** Neither `version_state` nor `last_error` reports a pending or failed
Let's Encrypt issuance ([v6 changes][d-changes]). The availability check covers only names under the
Azion domain ([workload settings][d-workloads]). A CRL gives its issuer, dates and PEM text, and no
entries ([specification][s-v6]).

**Why it matters.** A certificate can read as ready while the site shows a security warning to every
visitor.

**Until then.** The domains list shows no certificate when none is issued and cannot say why. The
CRL page reads the entries from the PEM text in the browser.

## The contract itself

### API-15. Errors, conflicts, labels and bugs

**P2.** Screens: every form, first `edit/edit-resource`, `edit/edit-rule-builder`,
`state/state-form-validation`, `state/state-error-page`.

**Request.**

- `source.pointer` on every error a field causes, and a request ID on every error.
- A version tag on a read (`ETag`) that a write must match, so one person cannot erase the work of
  another.
- A short label and one sentence for each enum value, as data.
- A way to turn a rule, a firewall or a network list off without deleting it, or the word that v6
  will not have one.
- A clone of any resource, or the promise that a create accepts what a read returns.
- A list of the kinds of resource an account can create.
- Fixes, if still true: CORS answers "PATH" in place of "PATCH", and `data_sources` ignores
  `search`. The 2026-12-05 review found both; whether they remain is **Not confirmed**. The
  specification says the `traffic_role` filter ignores case; the documentation says `ACTIVE` returns
  an empty list ([releases][d-releases]). Which one is true is **Not confirmed**.

**What the API gives today.** Errors have a code, a title, a detail and often a pointer; a request
ID is documented only for deployments, environments and resource usage
([troubleshooting][d-troubleshooting]). A repeated WAF threat answers `500` and names no field ([WAF
guide][d-waf-threat]). The specification has no `ETag` or `If-Match`. Enum meanings are prose.
Rules, firewalls and network lists no longer have an `active` field, and no resource has a clone
path ([v6 changes][d-changes]).

**Why it matters.** A message beside the field is fixed in seconds. A message at the top of a long
form is a search.

**Until then.** The message shows at the top of the form or the save bar. `edit/edit-resource` can
warn that the record changed (`stale`), when the app reads it again before saving.
`edit/edit-rule-builder` hides its status switch (`showStatus`). Labels are kept by hand.

## Answers wanted from the owner of each service

These screens need data that is in neither the v6 specification nor the requests above. First find
who owns it; then it may become a request. All are **Not confirmed** as public APIs.

| Screens | Data |
| --- | --- |
| `create/create-hub`, `create/create-deploy-template`, `view/view-template-browser`, `detail/detail-source` | Git connections, repositories, templates, source of a build |
| `view/view-marketplace` | Catalog, install, configuration. The v6 Go SDK has marketplace models; the specification has no path |
| `create/create-ticket`, `detail/detail-ticket`, `view/view-ticket-inbox`, `detail/detail-customer`, `settings/settings-canned-responses` | Support tickets, customers, saved replies |
| `ai/ai-chat`, `ai/ai-chat-drawer`, `ai/ai-action-approval` | Conversations, history, models |
| `settings/settings-api-key` | Keys of other providers, and their test |
| `dashboard/dashboard-scan-results` | Results of scans |

## Work on our side

- `edit/edit-rule-builder` takes one `error` string. When API-1 or API-15 lands it must also take an
  error per behavior and per condition.
- The robots choice of `detail/detail-environment` sends `preserve_origin`; v6 names it
  `respect_origin`. An adapter maps it.
- Pin the contract (ROADMAP row 96), then check this study against it.

## What changed since the 2026-12-05 review

The public specification answers part of the older requests: environments and CRLs are resources, an
object can be renamed, and `id` is an integer in most schemas (that the answers agree is **Not
confirmed**). The old numbers and their new IDs are in [`API_V6_GAPS.md`](./API_V6_GAPS.md) (b).

[s-v6]: https://api.azion.com/v6/openapi/openapi.yaml
[d-changes]: https://www.azion.com/en/documentation/fundamentals/api-v6-changes/
[d-troubleshooting]: https://www.azion.com/en/documentation/devtools/api/troubleshooting/v6/
[d-versions]: https://www.azion.com/en/documentation/fundamentals/versions/
[d-releases]: https://www.azion.com/en/documentation/fundamentals/releases/
[d-deployments]: https://www.azion.com/en/documentation/fundamentals/deployments/
[d-environments]: https://www.azion.com/en/documentation/fundamentals/environments/
[d-workloads]: https://www.azion.com/en/documentation/platform/workloads/settings/v6/
[d-app-rules]: https://www.azion.com/en/documentation/platform/applications/rules-engine/v6/
[d-app-limits]: https://www.azion.com/en/documentation/platform/applications/limits/
[d-fw-rules]: https://www.azion.com/en/documentation/platform/firewall/rules-engine/
[d-fw-functions]: https://www.azion.com/en/documentation/platform/firewall/functions-instances/
[d-waf]: https://www.azion.com/en/documentation/platform/firewall/waf/rules-set/v6/
[d-waf-threat]: https://www.azion.com/en/documentation/guides/application-security/firewall-and-waf/raise-one-threat-family/
[d-connectors]: https://www.azion.com/en/documentation/platform/connectors/troubleshooting/v6/
[d-certificates]: https://www.azion.com/en/documentation/platform/certificate-manager/certificates/v6/
[d-sql-limits]: https://www.azion.com/en/documentation/platform/sql-database/limits/
[d-gql-events]: https://www.azion.com/en/documentation/devtools/graphql/gql-real-time-events-fields/
[d-gql-billing]: https://www.azion.com/en/documentation/devtools/graphql/gql-billing-fields/
[d-gql-consumption]: https://www.azion.com/en/documentation/devtools/graphql/gql-consumption-fields/
[d-scim]: https://www.azion.com/en/documentation/guides/application-security/access-and-compliance/microsoft-entra-automated-user-provisioning/
[d-session]: https://www.azion.com/en/documentation/guides/application-security/access-and-compliance/configure-user-session-timeout/
[d-teams]: https://www.azion.com/en/documentation/fundamentals/teams-permissions/
