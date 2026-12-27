# Console screens to blocks

The blocks are named after jobs (`detail/detail-resource`, `edit/edit-resource`) and their variants
after shapes (`Service`, `Policy`, `DeployableSettings`). The Azion API and the console rail speak of
Workloads, Firewalls, Applications and Deployments. This map is the translation: for each console
screen, the block and the variant to start from. It is a reference file of
[Building a console screen](../SKILL.md), which reads it at stage 2 of its workflow.

It restates no rule of the blocks. After you find the row, read the block's guidelines in full
(`npx @aziontech/ui view <block-id>`, or the MCP `get_block`) and copy it with
`npx @aziontech/ui add <block-id> --variant <Name>`.

## When to read it

- A request names an Azion product, an API resource or a console route.
- A plan lists more than one resource ("all of the API", "every list page"): return the table of
  screens with the block and variant of each, the screens with no block, and the screens that share
  a generic block, **before** any code.
- A detail page is about to be written: each of its tabs has its own row here.
- `npx @aziontech/ui search` returned a block whose name does not say which product it draws.

A screen whose row says no block draws it is a decision for the person, not a screen to invent.

## The map

Variant names are the `--variant` value of `add`. "Names the product" says whether the block's own
summary or guidelines name that Azion product (yes), or the block fits by shape and speaks of a
generic service, policy or resource (by shape). A row marked by shape is still the block to start
from; say so in the report, since the block's copy and sample data then need the product's words.
Each block and variant lists in `block.json` the official `products` it draws, so `search`
and `search_blocks` with a product name return the block and point at the variant; a variant
named by shape also answers to the product (`--variant Workload` is `Service`, `Firewall` is
`Policy`, `WorkloadSettings` is `DeployableSettings`, `FirewallSettings` is `PolicySettings`).

### Signed out, shell and Home

| Console screen                       | Block and variant                                                                                                  | Names the product |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | ----------------- |
| Sign in with a personal token        | `auth/auth-sign-in` `PersonalToken`; its `error` answers `rejected` and `no-access`; `SessionExpired`              | yes               |
| Sign in with e-mail, sign up, MFA    | `auth/auth-sign-in` (the primary), `SignUp`, `MfaSetup`, `MfaCode` and its error variants                          | yes               |
| The console shell (rail, header, ⌘K) | `shell/shell-console`; `DetailPage` for the trail of a resource page, `AccountSwitch`, `Notifications`, `PageHelp` | yes               |
| The bar of a create flow (no rail)   | `top-bar/top-bar-creation`                                                                                         | yes               |
| Home                                 | `dashboard/dashboard-home`; `Empty` is the first-access Home, `Loading`, `Error`                                   | yes               |

### The four generic screens

Any first-level resource without a row of its own below takes these four.

| Console screen                               | Block and variant                                                                                                                                      | Names the product |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- |
| A first-level list                           | `view/view-table` with `Loading`, `Error`, `Forbidden`, `NoMatch`, `Empty`, `Server` for a list the API pages; cards instead of rows: `view/view-card` | generic           |
| The same list before the first resource      | `state/state-first-use`                                                                                                                                | generic           |
| A create page                                | `create/create-page`, headed by `top-bar/top-bar-creation`, outside the console layout                                                                 | generic           |
| A resource page with tabs                    | `detail/detail-resource` for the Overview tab                                                                                                          | generic           |
| The settings of a resource                   | `edit/edit-resource` `ResourceSettings`, with `UnsavedChanges`, `StaleRecord`, and `loading` for a save                                                | generic           |
| Deleting a resource                          | `edit/edit-delete-dialog`, opened from the row menu or from the danger zone of `edit/edit-resource`                                                    | generic           |
| An item created inside a resource (a drawer) | `create/create-drawer`, with `SaveError`; `NestedDrawer` when its form needs another missing item                                                      | generic           |

### Build

| Console screen                               | Block and variant                                                                                                                                                   | Names the product |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Workload: page and Overview                  | `detail/detail-resource` `Service`, `ServiceOverview`                                                                                                               | by shape          |
| Workload: Settings tab                       | `edit/edit-resource` `DeployableSettings` (General, the Domains table, Advanced)                                                                                    | by shape          |
| Workload: protocols and mutual TLS           | `edit/edit-resource` `Protocols`                                                                                                                                    | yes               |
| Workload: the domains of a settings tab      | `detail/detail-domains-card`                                                                                                                                        | by shape          |
| Application: page, Overview, Topology        | `detail/detail-resource` `Application` (`ApplicationBuild` with a Build tab, `FirstDeploy`)                                                                         | yes               |
| Application: Versions tab                    | `detail/detail-resource` `ResourceVersions`                                                                                                                         | by shape          |
| Application: one version                     | `detail/detail-version`, with `Deployed`, `Revert` (the history open), `Creating`, `NotFound`                                                                       | by shape          |
| Application: device groups of a version      | `detail/detail-version` with `tab="device-groups"`                                                                                                                  | yes               |
| Application: cache settings of a version     | `detail/detail-version` `CacheSettings`; one cache setting as a page: `edit/edit-resource` `CacheSettings`                                                          | yes               |
| Application: function instances of a version | `detail/detail-version` with `tab="functions-instances"`; the add or edit drawer: `create/create-drawer` `FunctionInstance`                                         | yes               |
| Application: rules (request and response)    | `view/view-rule-list` (both phases on one list), `EditRule`, `ReviewChanges`; the rule form: `edit/edit-rule-builder`                                               | yes               |
| Function: code, arguments, settings          | `edit/edit-function` with `Arguments`, `NoArguments`, `Settings`, `TestRun`, `Saving`                                                                               | yes               |
| Function: one invocation                     | `detail/detail-invocations`                                                                                                                                         | yes               |
| Variables                                    | `edit/edit-variables`, `Create`, `PasteEnv` (the list and its drawer; variables have no create page)                                                                | yes               |
| Deploy from a workload or an application     | `create/create-deploy-drawer`; the run: `create/create-deploy-progress-dialog`, `detail/detail-deployment-logs`                                                     | by shape          |
| A release of several resources               | `create/create-release-impact`                                                                                                                                      | by shape          |
| Connectors list                              | `view/view-connectors` with `Loading`, `Error`, `Empty`, `NoMatch`                                                                                                  | yes               |
| A connector: create and settings             | `view/view-connectors` `Create`, `Settings`, `StorageSettings`, `SettingsLoading`, `SaveError`                                                                      | yes               |
| Custom Pages list                            | `view/view-custom-pages` with `Loading`, `Error`, `Empty`, `NoMatch`                                                                                                | yes               |
| A custom page: create and settings           | `view/view-custom-pages` `Create`, `Settings`, `SettingsLoading`, `SaveError`                                                                                       | yes               |
| Deployments list                             | `view/view-table` `Deployments`                                                                                                                                     | yes               |
| One deployment                               | `detail/detail-deployment-logs` `DeploymentDetail`, `DeploymentError`, `DeploymentQueued`                                                                           | yes               |
| Deployment Settings (the account defaults)   | `account/account-deployment-settings`, whose drawer also creates and edits one                                                                                      | yes               |
| An environment                               | `detail/detail-environment` (Overview, `Settings`); create: `create/create-drawer` `CreateEnvironment`; from the environment menu, the same block's Add domain form | yes               |
| A new project from a template or Git         | `create/create-hub`, `create/create-deploy-template`, `view/view-template-browser`                                                                                  | yes               |

### Secure

| Console screen               | Block and variant                                                                                                 | Names the product |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------- |
| Firewall: page and Overview  | `detail/detail-resource` `Policy`                                                                                 | by shape          |
| Firewall: Settings tab       | `edit/edit-resource` `PolicySettings`                                                                             | by shape          |
| Firewall: rules              | `view/view-rule-list` `Firewall`, with `edit/edit-rule-builder`                                                   | yes               |
| WAF: Main settings           | `edit/edit-resource` `WafSettings`                                                                                | yes               |
| WAF: Tuning                  | `view/view-waf-tuning`                                                                                            | yes               |
| Network Lists                | `edit/edit-variables` `NetworkList` (the list and its drawer)                                                     | yes               |
| A certificate                | `create/create-drawer` `Certificate`; the list is `view/view-table`                                               | yes               |
| Certificate Revocation Lists | `view/view-revocation-lists`; one list: its `Detail` variant                                                      | yes               |
| DNS zone                     | `detail/detail-dns-zone`; create: `create/create-page` `CreateZone`; a record: `create/create-drawer` `AddRecord` | yes               |

### Store and Observe

| Console screen           | Block and variant                                                                                                    | Names the product |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Object Storage: a bucket | `view/view-file-browser` with `InsideAFolder`, `Uploading`, `MoveObject` (the bucket opens on its files)             | yes               |
| SQL Database: a database | `view/view-query-editor` (`Schema`, `Query`, `Templates`, `CreateDatabase`); a table: `edit/edit-schema`             | yes               |
| Data Stream              | `edit/edit-resource` `DataStream`, `DestinationError` (templates and data sources are pickers inside it)             | yes               |
| Real-Time Purge          | `create/create-page` `CreatePurge`                                                                                   | yes               |
| Metrics                  | `dashboard/dashboard-analytics`; a Metrics or Events query: [Query explorer](../../azion-ui-query-explorer/SKILL.md) | yes               |
| Events                   | `view/view-events-explorer`                                                                                          | yes               |
| Marketplace              | `view/view-marketplace`                                                                                              | yes               |

### Account

| Console screen                   | Block and variant                                                                                      | Names the product |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------- |
| Personal tokens                  | `account/account-personal-tokens`                                                                      | yes               |
| Users, teams and permissions     | `account/account-users`, `account/account-team-permissions`                                            | yes               |
| Profile, security, preferences   | `account/account-user-profile`, `account/account-mfa-settings`                                         | yes               |
| Billing and plan                 | `account/account-billing`, `account/account-change-plan-drawer`, `account/account-payment-method-card` | yes               |
| Activity history                 | `account/account-activity-history`                                                                     | yes               |
| Account or organization settings | `settings/settings-form`                                                                               | generic           |

### Whole-page states

| Console screen                     | Block and variant                                                                                       | Names the product |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------- |
| An unknown route (404)             | `state/state-error-page`                                                                                | generic           |
| A record that does not exist (404) | `state/state-error-page` `ResourceNotFound`; a missing version: `detail/detail-version` `NotFound`      | generic           |
| 401, 403, 429, 500, 503            | `state/state-error-page` `SessionExpired`, `Forbidden`, `RateLimited`, `ServerError`, `Maintenance`     | generic           |
| A page that is still arriving      | `state/state-page-skeleton` (`Session`, `SessionDetail`, `SessionForm`, `SessionHome`, `VersionDetail`) | generic           |

[Loading, empty and error states](../../azion-ui-states/SKILL.md) says which answer leads to which of
these.

## A detail page is several blocks, one per tab

A detail page is several blocks, one per tab. Search each tab. `detail/detail-resource` draws the
tab bar and the Overview; every other tab is the body of another block, found by what the tab holds:

| The tab holds                                 | Its block                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| The summary of the resource                   | `detail/detail-resource` (Overview, the first tab)                        |
| A list of items that live inside the resource | the list recipe of `view/view-table`, with `create/create-drawer`         |
| An ordered list of rules                      | `view/view-rule-list` with `edit/edit-rule-builder`                       |
| Versions                                      | `detail/detail-resource` `ResourceVersions`, then `detail/detail-version` |
| Code                                          | `edit/edit-function`                                                      |
| Files                                         | `view/view-file-browser`                                                  |
| Settings                                      | `edit/edit-resource` (the last tab, ending on its Danger zone)            |

A resource page whose first tab is a settings form skipped the Overview: start again from
`detail/detail-resource`.

## Products no block draws yet

No block names these. Use the generic four above and tell the person the screen has no designed
block, so they can accept the generic shape or ask Azion UI for one:

- **Data Stream templates and data sources as pages of their own**: the Data Stream block treats
  them as pickers inside the stream form.

A region no block draws is reported as a block for Azion UI to add
([Building a console screen](../SKILL.md), stage 2); it is not composed
from primitives and not filled with a generated form.

## One engine, many resources

A console with dozens of similar resources builds a shared engine, and every screen still starts from a
block: the engine owns the data, the copied blocks own the screens, and a person writes what each
resource needs. Read [One engine, many resources](one-engine.md) before planning more than one
resource, or when the API lacks a field a block draws.

## Hard rules

- Every console screen names its block and variant before code; the report lists them per screen.
- A detail page is several blocks, one per tab.
- A product with no block is reported and takes the generic four; it is not designed on the spot.
- A shared engine parameterizes the copied blocks; it does not replace them with a generated page.
- A resource that has a block of its own is not rendered by the generic screens.

## Review output

```
✗ app/pages/[resource]/[id]/index.vue
  screen: Firewall page
  block:  detail/detail-resource Policy (Overview), edit/edit-resource PolicySettings (Settings, last)
  found:  one generic settings form as the first tab, no Overview
  fix:    start from the two blocks; rules tab from view/view-rule-list Firewall

✗ app/pages/[resource]/new.vue
  screen: Create function instance
  block:  create/create-drawer FunctionInstance (a drawer over the instances tab, not a page)
  found:  a generated form with the arguments in a JSON textarea
```

Close with `Every screen has its block` or `N screens off their block`.

## How to check it works

- Each screen in the plan has a row of the map, or is listed as having no block.
- `azion-ui.blocks.json` records every block the map names for the screens built, and
  `npx @aziontech/ui diff <block-id>` shows content changes only.
- Each tab of a detail page starts from its own block; Overview is first and Settings is last.
- No screen with a block of its own is served by a generic page.
- The report names the screens that fit a block by shape, and the screens with no block.
