# DetailEnvironment API (`detail/detail-environment`)

> The sections of [DetailEnvironment](../detail-environment.md) this page holds in full: Building blocks.

## Building blocks

### A. Page heading and tabs — `PageTabs`, `Tabs` (required)

A visually hidden `h1` with the environment name, then `parts/environment-tab-bar.vue`: sticky `PageTabs` with Overview and Settings, bound to the `tab` model so the app can keep it in the URL. The Settings trigger is `dirty` while the form holds edits, which survive switching tabs.

### B. Failed load — `Alert` (required)

When `error` is set, a danger `Alert` with the message and Try again takes the body under the tabs.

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

`parts/environment-not-found.vue`, rendered when `notFound` is set, or when there is no `environment` and no request in flight: a centred `EmptyState` whose title is the page's `h1`, "Environment not found", the ID it looked for, and Back to services.
