# DetailEnvironment (`detail/detail-environment`)

> The page of one environment of a service, such as production or staging: a visually hidden page heading with its name over sticky `PageTabs` (Overview, Settings; Settings carries the unsaved-changes dot while the form holds edits, and the edits survive switching tabs). Overview opens on a summary `Card`: the name, its description and a `StatusIndicator` (Serving the current version, or No deployment, with a second Deploying indicator and a spinner while a run builds), then a three-column `KeyValueList` with the service as a `TableCellLink` to its page, the deployment policy and the robots policy each with its one-line meaning, Access (Public, or the IP allowlist with its entries), Branch tracking, the Deployment Setting as a `TableCellLink`, the ID with copy and Created. Under it, Deployments (a `Subheader` with View all over a `DataTable` of the latest runs: version with a Current `Tag`, status with the duration, author and time) and Domains (a `Subheader` with Add domain over a `DataTable`: domain link, certificate, `TableCellStatus`), each with its own empty card and action. Settings edits the same fields in `SettingsGroup` bands of `SettingsRow`s: Name and Description; deployment policy and robots policy `Select`s with a warning `Alert` when the policy changes; an IP allowlist `Switch` that reveals a monospace `Textarea` checked for IPv4 addresses and CIDR ranges; a Branch tracking `Switch` that reveals the branch match and its pattern. A floating `SaveBar` with Discard and Save (⌘ S) appears while the form is dirty, a failed save keeps the edits with a danger Alert, and leaving with edits asks first through the shared leave guard (`useLeaveGuard`), or the exposed `confirmLeave()`. The Danger zone deletes the environment behind a `ConfirmDialog` with its name as the typed phrase and the domains that stop resolving, raises the deleted toast when it lands (`notify`), or explains with `disabledReason` why it cannot. Loading shows skeletons under the tabs, a failed load a danger Alert with Retry, and an unknown ID an Environment not found page. A page body for the default slot of ConsoleLayout.

- Surface: app
- Source: `blocks/detail/detail-environment/detail-environment.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-environment")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), `DataTableSkeleton`, [EmptyState](../../components/empty-state.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [PageTabs](../../components/page-tabs.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-navigation`, `azion-ui-form`, `azion-ui-states`, `azion-ui-tables`

## Asked as

environment page; environment overview; environment settings; environment detail; one environment; staging environment; production environment; deployment environment; edit environment; delete environment; ip allowlist; branch tracking; robots policy; página do ambiente; visão geral do ambiente; configurações do ambiente; excluir ambiente; página del entorno; resumen del entorno; configuración del entorno; eliminar entorno

The page of one environment of a service (staging, production, a preview). The person lands here from the service's environment switch or a deployment to answer three questions: what is serving here now, who can reach it and how it gets new versions, and which addresses point at it. Overview answers them on one screen; Settings changes them; the Danger zone removes the environment. It is the page the create-drawer's Create environment leads to once the environment exists.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The service page (`detail/detail-resource`) links each environment here at `/workloads/:service/environments/:id`.

## When to use

- The page of one environment, opened from a service, a deployment or a domain.
- Changing an environment's deployment policy, robots policy, IP allowlist or branch tracking after it was created.
- Deleting an environment, with the domains that stop resolving named first.

## When not to use

- Creating an environment: use the `CreateEnvironment` state of `create/create-drawer`.
- The service with all its environments, versions and topology: use `detail/detail-resource`.
- The full deployment history with filters: use the `Deployments` state of `view/view-table`.
- The build and deploy settings shared by environments: use `account/account-deployment-settings`.

## Building blocks

### A. Page heading and tabs — `PageTabs`, `Tabs` (required)

A visually hidden `h1` with the environment name, then `parts/environment-tab-bar.vue`: sticky `PageTabs` with Overview and Settings, bound to the `tab` model so the app can keep it in the URL. The Settings trigger is `dirty` while the form holds edits, which survive switching tabs.

### B. Failed load — `Alert` (required)

When `error` is set, a danger `Alert` with the message and Retry takes the body under the tabs.

### C. Summary card — `Card`, `KeyValueList`, `StatusIndicator`, `TableCellLink`, `CopyText`, `Skeleton` (required)

`parts/environment-summary-card.vue`, a flush `Card`. Its top band holds the name, the description and the status: a `StatusIndicator` with Serving and the current version (success), or No deployment (neutral), and beside it a second one, Deploying and the version with a spinner (info), while a run builds; what serves never hides behind the run. Under it a three-column `KeyValueList`: Service as a `TableCellLink` to the service page (`/services/:id`, destination Services), Deployment policy and Robots policy, each with its meaning in muted text; Access (Public, or "IP allowlist, 2 entries" with the entries in monospace); Branch tracking ("Branch is develop", or Off); Deployment Setting as a `TableCellLink` to the build and deployment settings (`/settings/build-deployment`), or None; ID in a `CopyText`; Created with the relative time and the author. While loading, the name is a `Skeleton` and the list shows its skeleton values.

### D. Deployments — `Subheader`, `DataTable`, `TableCellLink`, `Tag`, `TableCellTime`, `EmptyState`, `Button` (required)

`parts/environment-deployments.vue`: a `Subheader` "Deployments" with an outlined View all that opens the deployments list filtered by this environment's ID, over a flush card holding a `DataTable` of the latest runs: Version as a `TableCellLink` with a Current `Tag` on the run that serves, Status as a `StatusIndicator` (a spinner while `running`) with the duration, its word read from the catalog by `deploymentStatusLabel` (the keys `success`, `running`, `pending`, `error`, `canceled` read Ready, Building, Queued, Failed, Canceled), and Deployed as `TableCellTime` with the author. Clicking a row, or Enter on it, emits `deployment-click`. While loading, a `DataTableSkeleton` in the table's `loading` slot draws five skeleton rows (three in Domains), so the bands keep their height. With no run, the card holds a medium `EmptyState`, "Nothing deployed to staging yet", with the primary Deploy, and View all leaves the band header, since there is nothing to list.

### E. Domains — `TableCellStatus` (required)

`parts/environment-domains.vue`: a `Subheader` "Domains" with an outlined Add domain (the `add-domain` event; the app opens the create-drawer's Add domain), over a `DataTable`: Domain as an external `TableCellLink` with copy, Certificate, and Status as `TableCellStatus` (the keys `active`, `pending`, `error`, read Active, Pending validation, Failed from the catalog by `domainStatusLabel`, so `labels` translates them). With none, an `EmptyState` holds an outlined Add domain and the band header drops its own, so the action shows once and Deploy stays the page's one primary.

### F. Settings form — `SettingsGroup`, `SettingsRow`, `Item`, `Input`, `Textarea`, `Select`, `Switch`, `FieldError` (required)

`parts/environment-settings.vue`, one `form` of `SettingsGroup` bands, each a flush `Card` with an `Item.List` of `SettingsRow`s, run by `composables/use-environment-draft.ts`:

- **General:** Name (required, unique among the service's environments) and Description.
- **Settings:** Deployment policy and Robots policy as `Select`s whose row description is the chosen option's meaning, in the words of the create drawer's Create environment. Changing the policy shows a warning `Alert`: the next deployment uses a Deployment Setting set to the new policy, the current Setting no longer serves it, and the current version keeps serving until then.
- **Protection:** an IP allowlist `Switch`; on, a nested row with a monospace `Textarea`, one IPv4 address or CIDR range per line.
- **Branch tracking:** a Branch tracking `Switch`; on, a nested Branch match row with the mode `Select` (Branch is, starts with, ends with) and the pattern `Input`, which starts at `main`.

Errors show after the first Save, under their field with `FieldError` tied by `aria-describedby`, and focus moves to the first one. The form locks (`readonly`) while `saving`; a failed save keeps the edits and shows `saveError` in a danger `Alert` at the top.

### G. Save bar — `SaveBar`, `Kbd`, `ConfirmDialog` (required)

`parts/environment-save-bar.vue`: a floating `SaveBar` with "You have unsaved changes.", Discard and Save with ⌘ S as a `Kbd`, up while the form is dirty or saving. Reloading or closing the tab with edits gets the browser's prompt. The draft registers with the shared leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`), so an app that ran `installLeaveGuard(router)` once asks with the unsaved-changes `ConfirmDialog` on any route change; an app without it calls the page's exposed `confirmLeave()` from its own guard (see Data). A save that ends with no `saveError` makes the edits the new baseline and the bar leaves; a refetched `environment` moves the baseline and keeps the edits in progress. ⌘ S from the Overview tab opens Settings before it checks the form. Save does nothing while the form holds no edits.

### H. Danger zone — `ConfirmDialog` (required)

`parts/environment-danger-zone.vue`: a "Danger zone" band whose row has the danger Delete environment. When the app passes `deleteDisabledReason` (the service's only environment, or the one production serves from), the button stays focusable and says why. Delete opens a medium `ConfirmDialog`: a warning `Alert`, the consequence naming the domains that stop resolving, and the environment's name as the typed phrase. It spins while `deleting`, closes when it ends with no `deleteError` and raises the success toast "staging deleted." (pass `:notify="false"` when the app raises its own after routing away), and shows a refusal in a danger `Alert`.

### I. Not found — `EmptyState` (required)

`parts/environment-not-found.vue`, rendered when `notFound` is set: a centred `EmptyState` whose title is the page's `h1`, "Environment not found", the ID it looked for, and Back to workloads.

## Data

The block takes its records through props and emits every action; it calls no API. Every type is exported from `detail-environment.vue`; `sample.ts` holds the sample environment (staging of acme-store), its runs, its domains and the service's environment names. A left-out `environment` renders the sample; a given `environment` with no `deployments` or `domains` shows their empty cards.

| Prop                      | Type                           | What it does                                                                   |
| ------------------------- | ------------------------------ | ------------------------------------------------------------------------------ |
| `environment`             | `DetailEnvironmentRecord`      | The environment and its settings.                                              |
| `deployments`             | `EnvironmentDeployment[]`      | The latest runs to it, newest first; five is plenty, View all opens the rest.  |
| `domains`                 | `EnvironmentDomain[]`          | The domains that route to it.                                                  |
| `environmentNames`        | `string[]`                     | Every environment name of the service, so a rename stays unique.               |
| `loading`                 | `boolean`                      | The environment is loading.                                                    |
| `error`                   | `string`                       | Why the load failed.                                                           |
| `notFound`                | `boolean`                      | No environment has the ID; `environmentId` names it.                           |
| `draft`                   | `Partial<EnvironmentSettings>` | Edits the form opens with, such as a draft kept across a reload; applied once. |
| `saving`, `saveError`     | `boolean`, `string`            | The save in flight and why it failed.                                          |
| `deleteDisabledReason`    | `string`                       | Why the environment cannot be deleted; empty when it can.                      |
| `deleting`, `deleteError` | `boolean`, `string`            | The delete in flight and why it was refused.                                   |
| `notify`                  | `boolean`                      | Raises the deleted toast when the delete lands (default `true`).               |

| Model                | Type                       | What it holds                    |
| -------------------- | -------------------------- | -------------------------------- |
| `v-model:tab`        | `'overview' \| 'settings'` | The open tab.                    |
| `v-model:deleteOpen` | `boolean`                  | The delete confirmation is open. |

| Event              | Payload                | When                                                              |
| ------------------ | ---------------------- | ----------------------------------------------------------------- |
| `save`             | `(event, values)`      | Save or ⌘ S with a valid form; `values` is `EnvironmentSettings`. |
| `delete`           | `(event, environment)` | The delete confirmation was confirmed.                            |
| `retry`            | `(event)`              | Retry in the error alert.                                         |
| `deploy`           | `(event)`              | Deploy in the empty Deployments card.                             |
| `add-domain`       | `(event)`              | Add domain, in the band or its empty card.                        |
| `deployment-click` | `(event, deployment)`  | A deployment row was clicked or opened with Enter.                |

The settings draft registers with the shared leave guard: install it once with `installLeaveGuard(router)` and every route change asks while the settings hold edits. The page also exposes `confirmLeave()`, which asks with the same dialog and resolves `true` when the page may be left, for an app that runs its own guard: `onBeforeRouteLeave(() => pageEl.value?.confirmLeave())`.

## Live on API v6

Not pinned yet: the console review names no environment path in the v6 contract, so no request here is tied to an endpoint. When one is pinned, map it like this and keep the page as it is:

| Block                                                               | API v6         | When the API has no such field                                                                                                                                     |
| ------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `environment`                                                       | not pinned yet | Required; render `notFound` on a 404.                                                                                                                              |
| `deploymentPolicy`, `robotsPolicy`, `ipAllowlist`, `branchTracking` | not pinned yet | Use the create-drawer's values (`single_version`, `versioned_urls`; `preserve_origin`, `index`, `noindex`; `branch_is`, `branch_starts_with`, `branch_ends_with`). |
| `deploymentSetting`                                                 | not pinned yet | Pass `null` and the summary says None.                                                                                                                             |
| `deployments`                                                       | not pinned yet | Query the deployments list filtered by environment; the block takes the result as is.                                                                              |
| `domains`                                                           | not pinned yet | Query the domains filtered by environment, or by the workload's routes to it.                                                                                      |
| `save`, `delete`                                                    | not pinned yet | Send `values` as one update; send the delete by ID.                                                                                                                |

The gaps (no environment path, no environment filter on deployments and domains) are recorded as decision F12-BC-3 in `contributing/docs/DECISIONS.md`; the page keeps every band because of them.

## Do

- Show what serves now in the first band, with its version, before any setting.
- Say what each policy means where it is chosen and where it is shown.
- Keep the edits when the person switches tabs, and mark the Settings tab while they are unsaved.
- Check the allowlist on save and name the first wrong entry.
- Name the domains that stop resolving before a delete, and explain with `disabledReason` why one is not possible.

## Don't

- Don't open a drawer for these settings; the environment has its own Settings tab.
- Don't save on change or without the SaveBar; the person decides when the policy changes.
- Don't hide Deployments or Domains when the API needs another call for them; fetch them and pass them.
- Don't disable Delete without a reason, and don't delete without the typed name.
- Don't put the environment name in a visible `h1` above the tabs; the summary card names it.

## Copy

- **Tabs:** "Overview", "Settings".
- **Status:** "Serving AZ4K2MNB", "Deploying AZ4K9QPL", "No deployment".
- **Bands:** "Deployments" ("The latest runs to staging."), "Domains" ("The addresses that route to staging."), "General", "Settings", "Protection", "Branch tracking", "Danger zone".
- **Empty:** "Nothing deployed to staging yet"; "No domains route to staging".
- **Errors:** "Enter a name for the environment.", "The service already has an environment named production.", "192.0.2.300 is not an IPv4 address or CIDR range, such as 203.0.113.0/24.", "Enter the branch to track, such as main."
- **Delete:** "Delete environment" on the button, the dialog title and its confirm; the toast "staging deleted."
- **Not found:** "Environment not found", "No environment has the ID 4417299. It may have been deleted, or it belongs to another account."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.
- **Translate or reword through `labels`:** every string lives in `lib/environment-copy.ts`; pass `labels` with any key (`{ tabOverview: 'Summary' }`) to replace it.

## Accessibility

- The layout owns `main`; the hidden `h1` names the environment, and the not-found title is the `h1` there.
- The tabs are `PageTabs`: arrow keys move between them, and the dirty dot has a text equivalent.
- Every control in a `SettingsRow` takes the row title as its `aria-label` (the Branch match row names its pattern field "Branch match pattern"); Name is `required` on the control; errors are tied with `aria-describedby` and focus moves to the first one on Save.
- ⌘ S saves only while keyboard shortcuts are on; the Save button carries `aria-keyshortcuts` then.
- The delete dialog traps focus, is named by its title and labels its input by the prompt; a disabled Delete stays focusable and reads its reason.
- Statuses are words, never colour alone.

## States

- Default: the Overview of staging: Serving the current version with Deploying beside it for the run that builds, the allowlist, branch tracking, the deployments and the domains.
- Settings: the Settings tab with every band and the Danger zone.
- SaveError: the Settings tab with unsaved edits, the policy warning, the SaveBar up and the save error at the top.
- NoDeployments: a new environment with public access, no branch tracking and both empty cards.
- Loading: skeletons under the tabs.
- Error: a danger `Alert` with Retry under the tabs.
- NotFound: the Environment not found page.
- Delete: the delete confirmation open from the Danger zone.

## Related

- `create/create-drawer`: Create environment and Add domain, opened from this page.
- `detail/detail-resource`: the service the environment belongs to.
- `view/view-table`: its Deployments state is where View all leads.
- `account/account-deployment-settings`: the Deployment Settings an environment builds with.
- `edit/edit-delete-dialog`: the confirmation behind Delete.

## Variants

- `Default` — primary (the files below)
- `Settings` — The Settings tab: General, Settings, Protection and Branch tracking bands, then the Danger zone; editing a field raises the SaveBar and puts the dot on the tab.
- `SaveError` — A save that failed: the edits (a new policy, with its warning, and a new allowlist range) stay, the SaveBar stays up and a danger Alert says why at the top of the form.
- `NoDeployments` — A new environment: No deployment in the summary, Public access, branch tracking Off, and the Deployments and Domains cards each hold an empty state with Deploy and Add domain.
- `Loading` — The tab bar stays; the summary list, the deployments and the domains show skeletons.
- `Error` — The environment could not load: a danger Alert with Retry under the tab bar.
- `NotFound` — No environment has the ID: an Environment not found page with the ID and Back to workloads.
- `Delete` — The delete confirmation open from the Danger zone, naming the domains that stop resolving and asking for the environment's name.

Each variant is the same screen in another state: `get_block("detail/detail-environment", { variant })`, or the file under `blocks/detail/detail-environment/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add detail/detail-environment`.

- `blocks/detail/detail-environment/detail-environment.vue` (`Default`)
- `blocks/detail/detail-environment/composables/use-environment-draft.ts`
- `blocks/detail/detail-environment/lib/environment-copy.ts`
- `blocks/detail/detail-environment/lib/environment-vocabulary.ts`
- `blocks/detail/detail-environment/parts/environment-danger-zone.vue`
- `blocks/detail/detail-environment/parts/environment-deployments.vue`
- `blocks/detail/detail-environment/parts/environment-domains.vue`
- `blocks/detail/detail-environment/parts/environment-not-found.vue`
- `blocks/detail/detail-environment/parts/environment-save-bar.vue`
- `blocks/detail/detail-environment/parts/environment-settings.vue`
- `blocks/detail/detail-environment/parts/environment-summary-card.vue`
- `blocks/detail/detail-environment/parts/environment-tab-bar.vue`
- `blocks/detail/detail-environment/sample.ts`
