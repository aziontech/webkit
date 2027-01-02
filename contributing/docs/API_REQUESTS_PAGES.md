# What each console page needs from the API

The evidence behind [`API_REQUESTS.md`](./API_REQUESTS.md): every console block, what it needs, what
the API gives today and the request that closes the gap. **This repository holds no pinned v6
contract.**

**Sources of the "API today" column.** "Yes" and every v6 path come from the public v6 specification
([openapi.yaml][s-v6], 6.0.0, experimental, read on 2026-12-31). "No path" means that specification
has none. Other facts link to the public documentation. "Not confirmed" means no public source says
it. A path without a version prefix is a v6 path. The endpoint and field map of each block, written
before this study, is in [`API_V6_GAPS_PAGES.md`](./API_V6_GAPS_PAGES.md).

**What every page shares.** A list needs search, sort and filters on the server, names in place of
IDs and an export (API-8). A page needs to know what the person may do (API-3). A form needs an
error that names its field, and a warning when someone else changed the record (API-15). A delete
needs to know what uses the resource (API-2). The tables name these again only when a page has more
to say.

## Home and dashboards

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `dashboard/dashboard-home` | Usage tiles with the change against the period before | GraphQL only, one query per figure ([consumption][d-gql-consumption]) | API-11 |
| | Latest workloads and applications | Yes. Workloads cannot be sorted by creation date | API-8 |
| | Domains panel, domain check and registration | No list of domains. The check covers names under `azion.run` only ([workloads][d-workloads]). Registration: no path | API-6, API-14 |
| | The person's name | No path | API-3 |
| `dashboard/dashboard-analytics` | Series per metric, filters, period before | GraphQL metrics ([metrics fields][d-gql-metrics]). The block marks errors and duration of functions as figures with no field | API-10 |
| `dashboard/dashboard-configurable`, `dashboard/dashboard-switcher`, `dashboard/dashboard-executive-summary` | Several series and totals at once; a saved layout | GraphQL for the series. A saved layout: no path | None: the app keeps the layout |
| `dashboard/dashboard-breakdown` | Spend per month, category and contributor | GraphQL billing, limited to some accounts ([billing fields][d-gql-billing]). Grouping by contributor: Not confirmed | API-4, API-11 |
| `dashboard/dashboard-security` | Blocked requests by attack, country and IP address; what needs attention | GraphQL has the WAF fields ([metrics fields][d-gql-metrics]). The attention list: no path | API-9, API-11 |
| `dashboard/dashboard-alerts` | Open alerts, level, state, entity at risk | No path | API-11 |
| `dashboard/dashboard-service-monitoring` | p50, p95 and p99 time, error rates, open alerts | Error rates from GraphQL. Percentiles: Not confirmed. Alerts: no path | API-11 |
| `dashboard/dashboard-health-score` | Score per application and place, incidents, page vitals | No v6 path. Whether Edge Pulse data has a public API: Not confirmed | API-11 |
| `dashboard/dashboard-scan-results` | Verdicts and held items | No path | Owner to be found |

## Create and deploy

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `create/create-hub` | Git accounts and repositories, templates | No path. GitHub import and templates are listed as not available on v6 ([v6 changes][d-changes]) | Owner to be found |
| `create/create-deploy-template` | Create a repository, deploy a template, follow the run | No path for the first two | Owner to be found, API-5 |
| `create/create-resource-picker` | A long list, searched and paged | Yes: search and pages of up to 100 | None |
| `create/create-wizard` | Create a network list, then follow each stage | Create: yes, it answers `202`. Stages: only the version state | API-5 |
| `create/create-page` (CreateService, CreateZone, CreateOrganization) | Create a workload, a DNS zone, an organization | Workload: yes. Zone: through `/v4/workspace/dns/zones` ([v6 changes][d-changes]). Organization: no path | API-4 |
| `create/create-page` (CreatePurge) | Send a purge, know when it ends, see the quota | Send: yes, three paths, layer `cache` only. End, history and quota: no path | API-13, API-11 |
| `create/create-drawer` (domain) | Add a domain to an environment, check it, pick or issue a certificate | Domain: a change to the workload's `bindings`. Certificate: request and list, yes. Issuance state: none ([v6 changes][d-changes]) | API-14 |
| `create/create-drawer` (CreateEnvironment, FunctionInstance) | Create each with its settings | Yes | None |
| `create/create-drawer` (AddRecord) | Create a DNS record | v4 path only | None |
| `create/create-deploy-drawer` | Ready versions, targets, the projects and domains reached, what blocks the deploy, the build time | Versions and states: yes, with no state filter. Reach: `/resource_usage` and the workload `bindings`, in several calls | API-2, API-6, API-8 |
| `create/create-release-impact` | The tree a release reaches; the resource that refused and why | A refused build has documented codes; an active release that blocks is named in `meta.blocking_resources` ([deployments][d-deployments]). No check before the deploy | API-2, API-7 |
| `create/create-deploy-progress-dialog` | State per target and the reason of each failure | State: yes, by asking again. Reason of a failed release build: Not confirmed | API-5 |
| `create/create-deploy-success` | The address and what to do next | The domains of the workload: yes | None |
| `state/state-async-submit`, `state/state-project-intake` | Steps, log lines, upload progress | No steps, no log. Folder upload as a project: no path | API-5 |
| `state/state-create-unavailable` | Whether this kind can be created | Learned only from the absence of a path | API-15 |
| `state/state-form-validation` | A taken name named by its field | Many errors carry `source.pointer`; not all ([troubleshooting][d-troubleshooting]) | API-15 |

## Workloads, applications, environments and versions

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `view/view-table` (Workloads, resources) | State, domains, editor, date; search, sort, filters | Name, editor, date and `bindings`: yes. Filter by environment: no. On or off: the field was removed ([v6 changes][d-changes]) | API-6, API-8 |
| `view/view-table` (Deployments) | State, resource, environment, who and when; promote and deploy again | Releases with state and `traffic_role`: yes; promote: yes. Environment on a release: no. Search on the releases of one deployment: no | API-6, API-8 |
| `view/view-card` (Applications) | Name, state, domain, region, requests in 24 hours, owner, framework | Name, editor and date. Domain through the workload; requests from GraphQL. Region and framework: no field | API-6, API-11 |
| `detail/detail-resource` | Address, deployment, environment, state, framework, who created it | An application has none of these. The first four come through workload and deployment. Creator and framework: no field | API-6 |
| `detail/detail-version` | Versions with state, author, comment; the live one; build, cancel, archive, delete, revert; what changed | Versions and actions: yes. No search, sort or state filter. Live: derived. Difference: `snapshot` only ([versions][d-versions]) | API-5, API-6, API-7, API-8 |
| `detail/detail-environment` | Settings, deployments and domains of this environment, why it cannot be deleted | Settings: yes. The robots value is `respect_origin`, not `preserve_origin`. The two lists take no environment filter. A refused delete does not name the workload ([environments][d-environments]) | API-2, API-6 |
| `detail/detail-deployment-logs` | Steps, state of each, log lines, duration | A release has a state and times. No steps, no lines | API-5 |
| `detail/detail-domains-card` | Domain, environment, policy, certificate | Read from the workload `bindings`. No list for the account. No DNS check state | API-6, API-14 |
| `detail/detail-production-checklist` | Is a domain added, is TLS valid, is a firewall attached | Domain and firewall: can be read. A failed issuance: no | API-14 |
| `detail/detail-source` | Files of a deploy and the difference | No path | Owner to be found, API-7 |
| `detail/detail-get-started` | A command with the resource name | Yes | None |
| `account/account-deployment-settings` | Settings, the environments that use each, clone, delete, change the binding | Deployments, environments and `bindings`: yes, joined by the app. Clone: no path | API-2, API-15 |
| `edit/edit-resource` (ResourceSettings, DeployableSettings, Protocols, CacheSettings) | Read, save, warn on another person's change | Read and save: yes. No `ETag` or `If-Match` | API-15 |
| `edit/edit-variables` | List by scope, create many, secret values, clone | Yes: up to 100 in one all-or-nothing call; `scope` and `secret` filters | API-8 |
| `edit/edit-delete-dialog` | What uses the resource, before the confirmation | Only what an active release uses. Refusals differ by kind | API-2 |

## Rules, firewall and security

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `edit/edit-rule-builder` (applications) | Behaviors, variables, operators and their limits; an error on the row at fault | Limits: prose and refusals `25010`, `25011`, `25012`, `25047` ([application rules][d-app-rules]). Groups join with "and", as the builder says; the backend: Not confirmed. A second Run Function: Not confirmed. `source.pointer` names the behavior in some errors | API-1, API-15 |
| `edit/edit-rule-builder` (firewall) | The same | A second Set WAF and a second Run Function are refused with `25011` ([rules][d-fw-rules], [functions][d-fw-functions]). `25047` names the module | API-1, API-15 |
| `view/view-rule-list` | Both phases in one list, new order in one save, on and off | Two lists; one order call per phase; `order` is read only in a rule. On and off: the field was removed ([v6 changes][d-changes]) | API-8, API-15 |
| `view/view-waf-tuning` | Rules matched, hits, IP addresses, countries, paths; allow with a reason | Matches: raw GraphQL events only ([events fields][d-gql-events]). Exceptions: create, search and sort, yes. Reason: no field | API-9 |
| `edit/edit-resource` (WafSettings) | Sensitivity per threat | Yes. A repeated threat answers `500` with no field name ([WAF guide][d-waf-threat]) | API-15 |
| `edit/edit-resource` (PolicySettings) | Modules and the firewall on or off, and why one cannot go off | Modules: yes; a module a rule uses is refused on save. The firewall itself: the field was removed ([v6 changes][d-changes]) | API-2, API-15 |
| `view/view-network-lists` | Items or their count per row, type filter, on and off, used by | Type filter: yes. On and off: the field was removed ([v6 changes][d-changes]). The row carries neither items nor a count; one more call per list. Delete in use is refused with `22018` ([network lists][d-network-lists]) | API-2, API-8, API-15 |
| `view/view-revocation-lists` | Issuer, dates, number, revoked count and entries, used by | Issuer, dates and PEM: yes. The rest: read from the PEM. No CRL filter on workloads. In use: `16008` with no name ([certificates][d-certificates]) | API-2, API-14 |
| `view/view-connectors` | Type, addresses, bucket, used by | CRUD and versions: yes. The type filter says `edge_storage` and the answer says `storage`. In use: rule IDs with no names ([connectors][d-connectors]) | API-2, API-15 |
| `view/view-custom-pages` | Pages per code, connector name, used by | CRUD and versions: yes. The connector is an ID | API-8 |

## Functions

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `edit/edit-function` | Code, arguments, save, build | Yes, with `reference_count` | API-15 |
| `edit/edit-function` (TestRun) | Run a draft with a sample request | No path | API-10 |
| `detail/detail-invocations` | Runs with status, trigger, place, logs, trace; replay | GraphQL has times and, apart, console lines with no shared ID ([events fields][d-gql-events]). Replay: no path | API-10 |

## Data and delivery

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `view/view-file-browser` (Buckets) | Size, region, creation date | None of the three. Name, access, editor and date: yes | API-12 |
| `view/view-file-browser` | List a folder, upload, download, move, delete, total | One object per call; copy and rename exist. No total, search or sort | API-12 |
| `view/view-query-editor` | Run SQL, tables with columns and keys, history | Run: yes. A query over 60 seconds answers `504` as an HTML page, with no error body ([SQL limits][d-sql]). Tables: no path. History: the app keeps it | API-12, API-15 |
| `edit/edit-schema` | Change a table; see its rows and keys | Only as SQL statements | API-12 |
| `detail/detail-dns-zone` | Zone, records, DNSSEC, import a zone file | v4 paths answer for a v6 account ([v6 changes][d-changes]). Import: no path in the v4 specification | None: a v6 path is for the API team to plan |
| `edit/edit-resource` (DataStream) | Source, template, destination, and whether the destination accepts data | 11 kinds of output, templates and sources: yes. A test of the destination: no path. Delivery results: GraphQL ([events fields][d-gql-events]) | API-2 |
| `view/view-events-explorer` | Raw events, total, bars by time, trace | GraphQL, up to 10,000 rows per query and no total in the answer ([GraphQL limits][d-gql-limits]). Trace: Not confirmed | API-10 |

## Account and sign-in

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `account/account-users` | List, invite, resend, role, teams, deactivate, remove, last active | `GET /v4/iam/users` answers ([v6 changes][d-changes]). Its writes: Not confirmed | API-4 |
| `account/account-team-permissions` | Teams, permissions, members | No v6 path. The permissions are a documented list ([teams][d-teams]) | API-3, API-4 |
| `account/account-personal-tokens` | List, create with scope and end date, show once, revoke | No path in either specification | API-4 |
| `account/account-mfa-settings` | Who has MFA, require it, reset it, remind | Own devices: yes. Other people and the rule: no path | API-4 |
| `account/account-sso-settings` | Connection, test, domain check, require | A guide uses a `/v4` identity provider path ([provisioning][d-scim]); on a v6 account: Not confirmed. Test and domain check: no path | API-4 |
| `account/account-user-profile` | Profile, picture, password, notices, preferences, activity | Own MFA: yes. The rest: no path | API-3, API-4 |
| `account/account-activity-history` | Who, what, when, from where; filters | GraphQL activity events with author, IP address and resource ([events fields][d-gql-events]) | API-4 |
| `account/account-billing`, `account/account-payment-method-card`, `account/account-change-plan-drawer` | Plan, invoices, cards, change of plan, the price before the change | GraphQL reads some billing facts for some accounts ([billing fields][d-gql-billing]). Every write: no path | API-4 |
| `account/account-usage` | Limits and use in this cycle | Use: GraphQL. Limits: documentation only | API-11 |
| `account/account-hierarchy` | Organizations, groups, workspaces, roles; move, delete | No path | API-4 |
| `account/account-onboarding-form` | Plans, create the organization | No path | API-4 |
| `settings/settings-general` | Organization name, website, color, language, time zone, date format | No path | API-4 |
| `settings/settings-form` | Any settings record | Depends on the page | API-15 |
| `settings/settings-api-key` | Keys of other providers, a test of each | No path | Owner to be found |
| `auth/auth-sign-in` | Password, Google and GitHub, MFA with recovery codes, reset, sign-up, invitation, device sign-in | Sign-in, method of an email, one-time codes, token renewal: yes. Reset, sign-up, invitation, recovery codes and device sign-in: no path | API-4 |

## Marketplace, support and assistant

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `view/view-marketplace`, `view/view-template-browser` | Catalog, install, settings of a solution | No path. The public [v6 Go SDK][s-go] has marketplace models: Not confirmed as an API | Owner to be found |
| `create/create-ticket`, `view/view-ticket-inbox`, `detail/detail-ticket`, `detail/detail-customer`, `settings/settings-canned-responses` | Tickets, messages, files, customers, saved replies | No path | Owner to be found |
| `ai/ai-chat`, `ai/ai-chat-drawer` | Conversations, history, models, feedback | No path | Owner to be found |
| `ai/ai-action-approval` | What an action will change, and whether the person may approve it | The write itself is an API call. No check without saving, no permissions | API-2, API-3 |

## States of a page

| Screen | What it needs | API today | Request |
| --- | --- | --- | --- |
| `state/state-error-page`, `state/state-edge-error-page` | Error code, request ID, time; the missing permission on a `403` | Code: yes. Request ID: documented for deployments, environments and resource usage. Permission: no ([troubleshooting][d-troubleshooting]) | API-3, API-15 |
| `state/state-first-use` | Whether the account ever had one | The total of the list | None |
| `state/state-page-skeleton` | Nothing | Nothing | None |

[s-v6]: https://api.azion.com/v6/openapi/openapi.yaml
[s-go]: https://github.com/aziontech/azionapi-v6-go-sdk
[d-changes]: https://www.azion.com/en/documentation/fundamentals/api-v6-changes/
[d-troubleshooting]: https://www.azion.com/en/documentation/devtools/api/troubleshooting/v6/
[d-versions]: https://www.azion.com/en/documentation/fundamentals/versions/
[d-deployments]: https://www.azion.com/en/documentation/fundamentals/deployments/
[d-environments]: https://www.azion.com/en/documentation/fundamentals/environments/
[d-workloads]: https://www.azion.com/en/documentation/platform/workloads/settings/v6/
[d-app-rules]: https://www.azion.com/en/documentation/platform/applications/rules-engine/v6/
[d-fw-rules]: https://www.azion.com/en/documentation/platform/firewall/rules-engine/
[d-fw-functions]: https://www.azion.com/en/documentation/platform/firewall/functions-instances/
[d-network-lists]: https://www.azion.com/en/documentation/platform/firewall/network-shield/network-lists/v6/
[d-waf-threat]: https://www.azion.com/en/documentation/guides/application-security/firewall-and-waf/raise-one-threat-family/
[d-connectors]: https://www.azion.com/en/documentation/platform/connectors/troubleshooting/v6/
[d-certificates]: https://www.azion.com/en/documentation/platform/certificate-manager/certificates/v6/
[d-sql]: https://www.azion.com/en/documentation/platform/sql-database/limits/
[d-gql-events]: https://www.azion.com/en/documentation/devtools/graphql/gql-real-time-events-fields/
[d-gql-metrics]: https://www.azion.com/en/documentation/devtools/graphql/gql-real-time-metrics-fields/
[d-gql-billing]: https://www.azion.com/en/documentation/devtools/graphql/gql-billing-fields/
[d-gql-consumption]: https://www.azion.com/en/documentation/devtools/graphql/gql-consumption-fields/
[d-gql-limits]: https://www.azion.com/en/documentation/devtools/graphql/limits/
[d-scim]: https://www.azion.com/en/documentation/guides/application-security/access-and-compliance/microsoft-entra-automated-user-provisioning/
[d-teams]: https://www.azion.com/en/documentation/fundamentals/teams-permissions/
