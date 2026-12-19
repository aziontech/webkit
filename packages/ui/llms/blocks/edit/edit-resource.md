# EditResource (`edit/edit-resource`)

> The settings page of a resource, a page body for ConsoleLayout (the layout's breadcrumb names the resource): a small Settings page heading over stacked `SettingsGroup` bands in the form column, each a heading with an anchor-link button and a hint glyph over a flush `Card` of field rows. The commit band is not there at rest: on the first edit a zero-height sticky strip at the bottom of the scroll region slides up a full-bleed band with a top rule, an info glyph, the unsaved-changes label with an optional muted hint, and Discard beside Save (stacked under the label on small screens), and it leaves once Save lands or Discard restores the record. The account settings pages end with the same band. A resource with a tab bar renders it as its Settings tab, under the five tabs it shares with `detail/detail-resource` (Overview, Versions, Build, Deployments, Settings); a first-level resource with no tabs renders it as its own `/<resource>/:id/settings` page. Variants cover a record changed elsewhere (warning `Alert` with Reload, overwrite confirmation), the Danger zone with a typed-name delete, and the leave guard from `useLeaveGuard` (scoped to the Settings tab) with the dirty mark on the tab. A locked subscription module carries an Upgrade to Pro `Tag` beside its title; `pageTabs` false renders the body alone inside the app's own tabs. Built from `PageHeader`, `PageTabs`, `SettingsGroup`, `SettingsRow`, `SaveBar`, `Tabs`, `Card`, `Item`, `Input`, `Select`, `MultiSelect`, `Switch`, `Textarea`, `RadioGroup` choice cards (`variant="card"`), `DataTable`, `TableCellCategory`, `OutcomeIcon`, `Drawer`, `Tag`, `Tooltip`, `Alert`, `ConfirmDialog`, `FieldDescription` and `Button`, with `useLeaveGuard` and `useAsyncRun`.

- Surface: app
- Source: `blocks/edit/edit-resource/edit-resource.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-resource")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [DataTable](../../components/data-table.md), `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [Field](../../components/field.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [OutcomeIcon](../../components/outcome-icon.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), `TableCellCategory`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-async-run`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-layout`, `azion-ui-ux-heuristics`

On this page: [Asked as](#asked-as) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Building blocks](#building-blocks) · [Data](#data) · [Live on API v6](#live-on-api-v6) · [Do](#do) · [Don't](#dont) · [Copy](#copy) · [Accessibility](#accessibility) · [States](#states) · [Settings that deploy](#settings-that-deploy) · [Related](#related) · [Variants](#variants) · [Files](#files)

## Asked as

settings page; resource settings; settings of one resource; resource settings page; settings tab; application settings; workload settings; firewall settings; edit settings; página de configurações; configurações do recurso; aba de configurações; save bar; unsaved changes bar; sticky save bar; discard and save; commit bar; barra de salvar; alterações não salvas; salvar alterações; edit resource; editar recurso; data stream; data stream settings; log streaming; stream destination; sampling; log template; configurações do data stream; envio de logs; streaming de logs; stale record; changed elsewhere; overwrite changes; conflict on save; danger zone; delete resource; type the name to confirm; zona de perigo; excluir recurso; alterado em outro lugar; leave page guard; unsaved changes dialog; cache settings; cache policy; browser cache; edge cache; tiered cache; configurações de cache; protocol settings; https ports; http/3; tls version; mutual authentication; mtls; autenticação mútua; waf settings; waf rule set; threat sensitivity; configurações do waf

The settings page of one existing resource. The user comes here to change how the resource is named, what it runs with and whether it is active, review the change, and commit it or throw it away. Every field sits in a labeled section of the form column, and one save band appears only once something has changed, so the page reads as the resource's current state until the user edits it. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header with the resource breadcrumb, the ⌘K palette and the `main`; the save band sticks to the bottom of the layout's scrolling region.

## When to use

- Use edit-resource for the Settings tab or settings page of one resource, with anchored sections and a save bar that appears after the first edit.
- A resource has a Settings tab (or, with no tabs, its own `/<resource>/:id/settings` page) with fields grouped into a few sections.
- Changes are reviewed together and committed in one save, with a way to discard them all.
- Some settings are fixed or paid and must be shown locked, with the reason beside them.

## When not to use

- Creating the resource for the first time: use `create/create-page`, which shares this field list.
- Account or organization settings outside one resource (profile, preferences, notifications): use `settings/settings-form`.
- A resource whose content is code or a document: use `edit/edit-function`.
- Deleting the resource: the Danger zone action opens `edit/edit-delete-dialog`.
- A short list of attached records inside a section: use `detail/detail-domains-card` as that section's body.

## Building blocks

- A. Resource tabs — `PageTabs`, `Tabs` (optional)
- B. Page heading — `PageHeader` (required)
- C. Settings sections — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `FieldError`, `Switch` (required)
- D. Locked settings — `Tooltip`, `Switch`, `Tag` (optional)
- E. Save bar — `SaveBar`, `Button` (required)
- F. Conditional fields — `SettingsRow`, `Input`, `FieldError` (optional)
- G. Template editor — `SettingsRow`, `FieldError` (optional)
- H. Section warnings and server errors — `SettingsGroup`, `Button` (optional)
- I. Leave guard — `Tabs`, `SaveBar` (optional)
- J. Changed elsewhere — `Alert`, `ConfirmDialog`, `Button`, `SaveBar` (optional)
- K. Danger zone — `SettingsGroup`, `Card`, `SettingsRow`, `Button`, `Input` (optional)
- L. Shortcut keycap — `Kbd` (optional)

What each part takes: [edit-resource/api.md](edit-resource/api.md#building-blocks).

## Data

ProjectSettings takes the saved settings through props and emits the values on Save; it fetches nothing and saves nothing. `EditResourceProject` and `EditResourceProps` are exported from `edit-resource.vue`, and `sample.ts` holds the sample project the block renders when `resource` is left out. StaleRecord passes `defaultDraft` and `stale`, and DangerZone fills the `sections` slot; the other states are separate screens with their own fields. Those settings pages (`CacheSettingsPage`, `DeployableSettingsPage`, `PolicySettingsPage`, `ProtocolsPage`, `ResourceSettingsPage`, `WafSettingsPage`) keep the same contract: each takes its saved `record` (the `sample.ts` record when left out), `loading` and `error`, and emits `submit` (`event`, `values`) on Save; it saves nothing itself. The form becomes the new baseline when `loading` turns off with no `error`, and keeps the edits when `error` is set. `DeployableSettingsPage` carries the domains inside `record` (`record.domains`), so an added or removed domain makes the form dirty and goes out with `submit`; it also takes `deleting` and `pageTabs`, and emits `delete` (`event`). The deploys of CacheSettings and Protocols report through the package run store (`useAsyncRun`), so their toast outlives the page. The variant files stand in for the requests.

Prop: `resource`, `defaultDraft`, `stale`, `loading`, `error`, `pageTabs`, `labels`, `v-model:tab`.

Event: `submit`, `discard`.

Slot: `sections`.

Every prop, event and type, with the go-live code: [edit-resource/api.md](edit-resource/api.md#data).

## Live on API v6

In full on the API page: [edit-resource/api.md](edit-resource/api.md#live-on-api-v6).

## Do

- Show the save bar only while the form differs from the saved record.
- Hold every field read-only while saving, not disabled: the values stay readable at full contrast and no field can change under the save.
- Give every section a short hint that says what it controls, and an anchor so a link can land on it.
- Keep locked settings visible, disabled, with the reason and the way to unlock them.
- Put destructive actions in a Danger zone section at the end, never in the save bar.
- Check every field when Save is pressed and show errors only then; see `skills/azion-ui-errors`.
- Put the choice that decides other fields first, and show only the fields that choice needs.
- Show a preset document read-only, with Copy, beside the way to make it editable.
- Mark the tab that holds unsaved changes with `dirty`, and ask before leaving it while dirty.
- Offer Save changes in the leave dialog when the form can be saved from there; the user keeps their work without going back.
- Say when the record changed elsewhere as soon as it is known, and ask before Save overwrites it.
- Keep the edits on screen after a reload with an Undo, so a stale form never loses work silently.
- Ask for the resource name before a delete, through `ConfirmDialog` `confirmation-phrase`.
- In the Domains section, show each certificate as a small `OutcomeIcon` beside its name: the `success` check when the domain has one, the `neutral` dash and "No certificate" when it has none, the way `detail/detail-domains-card` does; show the environment as a `TableCellCategory`, and leave the cell empty for a domain not in an environment yet.
- Add a domain in a `Drawer` (`DeployableAddDomainDrawer`): a host name, checked for its shape and for a domain the resource already answers on. Editing and creating happen in a drawer; a dialog is only for a confirmation.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't place a permanent Save button at the top or bottom of the page; the save bar appears on demand.
- Don't save on each toggle; changes wait for Save.
- Don't hide fields the user cannot change; lock them and say why.
- Don't use `size="medium"` or larger for the Settings heading; the tab bar or breadcrumb already names the resource.
- Don't add a Cancel button that leaves the page; Discard restores the record in place.
- Don't report a rejected destination or credential in a toast; it belongs above the section it concerns.
- Don't echo a saved secret back into its field.
- Don't rely on the dot alone: the dirty tab also says "Unsaved changes" to screen readers.
- Don't overwrite a record that changed elsewhere without the overwrite confirmation.
- Don't put Delete in the save bar, the page heading or a menu of the form; it lives in the Danger zone.
- Don't enable the delete confirm button before the typed name matches.
- Don't show a certificate as a `Tag`, or a missing one as `danger`; a domain waiting for a certificate is not a failure.
- Don't put a form (Add domain) in a `Dialog`; it goes in a `Drawer`.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/resource-copy.ts`; pass `labels` with any key (`{ projectChanged: 'Configurações do projeto alteradas.' }`) to replace it.
- **Heading:** "Settings", with one sentence ending in a period, e.g. "Core configuration for this project."
- **Section titles:** short nouns, e.g. "General", "Modules", "Subscription modules", "Status".
- **Row descriptions:** one sentence that says what the setting does, e.g. "When disabled, the project stops serving traffic."
- **Save bar:** state what changed and when it applies, e.g. "Project settings changed." with the hint "Saving publishes them on the next deployment."; buttons "Discard" and "Save".
- **Locked reason:** one sentence with the way out, e.g. "Upgrade to Pro to activate this module.", and the `Tag` "Upgrade to Pro" beside the title.
- **Server error on a section:** what happened, then what was kept, e.g. "The endpoint did not answer the test record, so the stream was not saved. Your other changes are still here."; the field reason is one line, e.g. "The endpoint did not answer within 10 seconds."
- **Leave dialog:** "Unsaved changes", "This page has changes you haven't saved. If you leave now, they're discarded." (with Save: "Save them before you leave, or discard them and continue."); buttons "Keep editing", "Discard changes", "Save changes". These are the built-in `unsavedChanges` messages in en, pt-BR and es.
- **Changed elsewhere:** "Changed elsewhere." + "This project was saved by someone else after you opened it. …"; button "Reload"; dialog "Overwrite changes made elsewhere?" with "Go back" and "Overwrite and save"; after a reload "Edits discarded." with "Undo".
- **Danger zone:** section "Danger zone" with "Actions that cannot be undone."; row "Delete this project"; dialog "Delete project", "Once confirmed, this action can't be reversed.", "Type <name> to confirm."; buttons "Cancel" and "Delete <name>" (the trigger reads "Delete project", so the two names differ). The noun and the sentence come from the catalog (`projectNoun`, `deleteAction(noun)`, `deleteConsequence(noun)`), so a translation writes each noun form once.
- **Domains:** row action "Remove"; its confirmation "Delete domain" with "<domain> is removed from the form. Save to stop the resource answering on it."; the drawer "Add domain", "The resource answers on it once you save and deploy.", errors "Enter a domain.", "Enter a domain such as www.example.com.", "This resource already answers on this domain."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The form has an `aria-label` and its `fieldset` a visually hidden `legend` with the same words, e.g. "Main settings".
- Every `Input` and `Switch` has an `aria-label` matching its row title.
- A disabled `Switch` keeps its `Tooltip`, so keyboard and pointer users can still read why it is locked.
- External links open in a new tab with `rel="noopener noreferrer"` and an icon marked `aria-hidden="true"`.
- The save bar enters after the form in reading order and its motion respects reduced motion.
- An invalid field points at its `FieldError` through `aria-describedby`; on Save the first invalid field takes the focus.
- A section `Alert` is announced by `Alert` itself; its recovery `Button` is a real button inside it.
- The `CodeEditor` and the read-only `CodeBlock` are named after their row (`Data set`, `Copy the data set as JSON`).
- The dirty tab mark is `aria-hidden`; a visually hidden "Unsaved changes" joins the tab's accessible name, and under forced colors the dot paints in `CanvasText`.
- The leave dialog is a `ConfirmDialog`: focus moves into it, Escape and the close button count as Keep editing, and focus returns to the control that asked to leave.
- The changed-elsewhere notice is announced through the page announcer (`useAnnouncer`) when it appears and takes focus after Reload so the change of values is announced; both its actions are real buttons.
- The delete confirmation `Input` is labelled by the "Type … to confirm." sentence (`aria-labelledby`) and takes focus when the dialog opens.
- `⌘ S` (`Ctrl S` off Apple) saves while the `SaveBar` shows unsaved changes, the same as Save, and stops the browser's own save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap. Every variant with a `SaveBar` answers it the same way.
- ⌘ Enter (`Ctrl Enter` off Apple) submits the Upload certificate drawer from any field, the PEM textarea included, the same as Upload; Upload carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- ProjectSettings: a project's Settings tab, under the resource's five tabs, with General, Modules and Subscription modules from `resource` (the sample when left out); the save bar is hidden until an edit. Save emits `submit`; `loading` holds the fields read-only and spins Save, and `error` set when it ends raises the error toast with Retry.
- DeployableSettings: a deployable resource's Settings tab with General, Domains, collapsed Advanced settings and the Danger zone, whose Delete resource opens the type-to-confirm `ConfirmDialog` of `edit/edit-delete-dialog`. The domains are part of the form: Add domain opens a `Drawer` (a host name, checked for its shape and for a domain the resource already answers on) and adds a row with no environment yet; Remove on a row asks, then drops it from the form. Either makes the form dirty, and both go out with the save.
- PolicySettings: a security policy's Settings tab with General, Modules with one locked on, Debug rules and Status.
- WafSettings: a WAF rule set's Main settings tab with General, Status (Active and the Blocking or Learning Mode `Select`) and Threats, one row per threat family with a Sensitivity `Select` beside its `Switch`; the Sensitivity is disabled while its threat is off, and Save confirms in a toast.
- ResourceSettings: a first-level resource with no tabs at its own settings route; Save checks every field before it commits.
- UnsavedChanges: after one edit; the save bar is up with Discard and Save.
- Saving: while the request is in flight; every field is read-only, so none can change under the save, Save is loading and Discard is disabled.
- DataStream: a data stream at its own settings route with General, Source, Sampling, Template and Destination; the destination fields follow the connector, Custom headers are `AttributeEditor` rows of Name and Value (up to 5) whose value turns into a masked `PasswordInput` when the name reads as a credential (Authorization, Cookie, a token, key, secret or password), Save checks every field and emits `submit` with the stream; the app sends one test record and passes `loading` while it runs and `error` when the destination refuses it, which raises the section `Alert` of the state-form-validation rule.
- DestinationError: the destination refused the test record (`error`); the danger Alert with Send test record sits above Destination, the URL is invalid with the reason, and every other edit stays.
- StaleRecord: the form holds edits and the record changed elsewhere; the warning notice with Reload is up, Save asks before overwriting, Reload turns the notice into Edits discarded with Undo.
- DangerZone: the settings end with the Danger zone; Delete project opens the typed-name confirmation, enabled only on a match, loading while the delete runs.
- CacheSettings: one cache setting of an application; General, Browser cache, Edge cache and the collapsed Advanced cache key. Rows that only apply under a switch or an override sit one level in (`SettingsRow` `level`). An edge TTL under 60 seconds and an empty allowlist or denylist are field errors with their reason, focused on Save. Save deploys and reports through the state-async-submit toast with Edit and Redeploy.
- Protocols: the protocol settings of a workload; ports per protocol, TLS version and cipher suite, then Mutual authentication. Mutual authentication stays off, with a helper line saying why, until HTTPS is on; once on it shows the mode as `Field` choice cards, the trusted CA picker (search, expiry beside each certificate, Upload certificate in its action row opening a `Drawer`) and the revocation lists. Save checks a port per protocol and a CA, then deploys through the state-async-submit toast with Edit and Redeploy.
- UnsavedChanges (leave guard): the Settings tab carries the dirty dot, and switching tabs while dirty opens the Unsaved changes dialog.

## Settings that deploy

Some settings only take effect once the resource is deployed (cache settings of an application, protocols of a workload). For those:

- Say so in the save bar hint, e.g. "Saving deploys storefront to Production."
- On Save, validate first (field errors per the state-form-validation rule), then run the deploy on its own in the package run store (`@aziontech/ui/use-async-run`, see `use-deploy-on-save.ts`): a loading toast while it runs, then the state-async-submit toast with **Edit** (back to the form, focus on its first field) and **Redeploy**, or the failure toast with Redeploy when the app ends the save with `error`. The run keeps reporting after the page unmounts. Never offer View deployments.
- Keep the form usable while it runs; the baseline moves to the saved values only when the deploy succeeds.
- Keep switches that depend on each other consistent in both directions, e.g. HTTP/3 turns HTTPS on and HTTPS off turns HTTP/3 and mutual authentication off.

## Related

- `shell/shell-console`: the `ConsoleLayout` this page body renders in; a crumb that is a control (DeployableSettings' environment) is set by the page with `ConsoleLayout.Breadcrumb` (the module and the resource as `items`, a `Select` with `variant="ghost"` and `size="small"` in its slot).
- `create/create-page`: the create page that shares this field list.
- `detail/detail-domains-card`: the Domains section body in DeployableSettings.
- `edit/edit-delete-dialog`: the dialog behind the Danger zone action.
- `settings/settings-form`: account settings that end with the same save band.
- `SaveBar`: the unsaved-changes band; see `skills/azion-ui-form`.
- `state/state-form-validation` (SectionRejected): the section-scoped server error DataStream and the changed-elsewhere notice follow.
- `dashboard/dashboard-analytics` (Metrics): where the records a stream sends are counted.
- `useLeaveGuard`: the dirty baseline and leave guard behind the save bar, the tab mark and the leave dialog.

## Variants

- `ProjectSettings` — primary (the files below)
- `DeployableSettings` — A deployable resource’s Settings tab, under the environment switcher the page sets as its control crumb with `ConsoleLayout.Breadcrumb` and the Deploy action in the tab bar: General, the Domains table with the environment, policy and certificate of each domain, part of the form (Add domain in a `Drawer` and Remove make it dirty and go out with the save), the collapsed Advanced settings band holding Deployment Settings, Protocol settings and Mutual authentication, and the Danger zone. The bar sits under the page here, outside the tab’s own scroll region.
- `PolicySettings` — A security policy’s Settings tab, with the Documentation action in the heading: General, Modules with DDoS Protection locked on, Debug rules and Status.
- `WafSettings` — A WAF rule set's Main settings tab: General with the Name, Status with Active and a Mode Select (Blocking or Learning), and a Threats section with one row per threat family, each a Sensitivity Select beside a Switch; turning a threat off disables its Sensitivity. Any change raises the SaveBar, and Save confirms in a toast.
- `ResourceSettings` — The settings page of a first-level resource with no tabs, drawn from the same field list as its create page: here an access list at /access-lists/:id/settings, with its name under General and the type and entries under List settings. The entries field follows the selected type, and Save checks every field before it commits.
- `UnsavedChanges` — The policy Settings tab after Debug rules was switched on: the bar is up and the Settings tab carries the unsaved-changes dot. Discard restores the record and the bar leaves, Save holds its loading state and then leaves. Switching tabs while dirty asks first, through `useLeaveGuard`: Keep editing, Discard changes, or Save changes and go.
- `Saving` — While the save request is in flight: Save shows its loading state and Discard is disabled.
- `DataStream` — The settings page of a data stream at /data-stream/:id/settings: General, Source (data source and the workloads it collects from), Sampling with its rate and the warning that sampling turns off the account's other streams, Template (a preset shown read-only in a CodeBlock, or a custom data set edited as JSON in a CodeEditor and checked on Save) and Destination, whose fields follow the connector (HTTP POST, Kafka, S3-compatible storage, log analytics). Save checks every field, then emits `submit` with the stream; the app sends one test record and saves, passing `loading` while the request runs and `error` when the destination refuses the record.
- `DestinationError` — The data stream page after the destination refused the test record (`error`): a danger Alert above Destination says the stream was not saved and that the other changes are still here, with Send test record to try again, and the Destination URL turns invalid with the reason. After a Save the URL takes the focus; every other change stays.
- `StaleRecord` — The record was saved by someone else after the form opened, and the form holds edits: a warning `Alert` above the sections says it changed elsewhere, with Reload. Save asks before it overwrites (Go back / Overwrite and save); Reload replaces the edits with the saved values and the notice turns into Edits discarded with Undo.
- `DangerZone` — The settings page ending with the Danger zone band: a flush card row for Delete this project with a danger button. The confirmation dialog warns that it cannot be undone, links to the docs, reads Delete project on the title and the confirm button, and enables Delete only when the typed name matches exactly (`ConfirmDialog` `confirmation-phrase`), and Delete holds its loading state while the request runs.
- `CacheSettings` — One cache setting of an application at /applications/:id/cache-settings/:name: General (the name rules pick it by), Browser cache and Edge cache (behavior `Select`, the maximum TTL `NumberInput` only while overriding, stale cache, large file optimization with its fragment size, tiered cache with its topology) and the collapsed Advanced cache key band (HTTP methods in a `MultiSelect`, query string and cookie behavior with their allowlist or denylist). Each dependent row is indented under its switch or behavior. An edge TTL under 60 seconds or an empty list marks the field invalid with its reason; Save deploys the application and reports through the state-async-submit toast with Edit and Redeploy.
- `Protocols` — The protocol settings of a workload: Protocols (HTTP ports, HTTPS support with its ports, HTTP/3 support with its ports, minimum TLS version and cipher suite) and Mutual authentication (off and explained until HTTPS is on; then the Enforce or Permissive mode as `Field` choice cards, the trusted CA certificate picker, a searchable `Select` with expiry beside each certificate and Upload certificate at its foot, which opens a `Drawer` that validates the name and the PEM and picks the new certificate, and the revocation lists). HTTP/3 turns HTTPS on, turning HTTPS off turns HTTP/3 and mutual authentication off. Save checks that each protocol has a port and that mutual authentication has a CA, then deploys through the state-async-submit toast with Edit and Redeploy.

Each variant is the same screen in another state: `get_block("edit/edit-resource", { variant })`, or the file under `blocks/edit/edit-resource/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add edit/edit-resource`, or read every file on [edit-resource/code.md](edit-resource/code.md).

- `blocks/edit/edit-resource/edit-resource.vue` (`ProjectSettings`)
- `blocks/edit/edit-resource/sample.ts`
- `blocks/edit/edit-resource/use-settings-draft.ts`
- `blocks/edit/edit-resource/use-deploy-on-save.ts`
- `blocks/edit/edit-resource/parts/settings-save-bar.vue`
- `blocks/edit/edit-resource/parts/settings-tab-page.vue`
- `blocks/edit/edit-resource/parts/policy-groups.vue`
- `blocks/edit/edit-resource/parts/policy-settings-page.vue`
- `blocks/edit/edit-resource/parts/project-subscription-group.vue`
- `blocks/edit/edit-resource/lib/data-stream-checks.ts`
- `blocks/edit/edit-resource/lib/resource-copy.ts`
- `blocks/edit/edit-resource/lib/option-label.ts`
- `blocks/edit/edit-resource/lib/ttl-duration.ts`
- `blocks/edit/edit-resource/parts/cache-key-group.vue`
- `blocks/edit/edit-resource/parts/cache-settings-page.vue`
- `blocks/edit/edit-resource/parts/data-stream-destination-group.vue`
- `blocks/edit/edit-resource/parts/data-stream-input-row.vue`
- `blocks/edit/edit-resource/parts/data-stream-page.vue`
- `blocks/edit/edit-resource/parts/data-stream-sampling-group.vue`
- `blocks/edit/edit-resource/parts/data-stream-source-group.vue`
- `blocks/edit/edit-resource/parts/data-stream-template-group.vue`
- `blocks/edit/edit-resource/parts/deployable-add-domain-drawer.vue`
- `blocks/edit/edit-resource/parts/deployable-advanced-group.vue`
- `blocks/edit/edit-resource/parts/deployable-domains-group.vue`
- `blocks/edit/edit-resource/parts/deployable-environment-switcher.vue`
- `blocks/edit/edit-resource/parts/deployable-mtls-group.vue`
- `blocks/edit/edit-resource/parts/deployable-protocol-group.vue`
- `blocks/edit/edit-resource/parts/deployable-settings-page.vue`
- `blocks/edit/edit-resource/parts/protocols-mtls-group.vue`
- `blocks/edit/edit-resource/parts/protocols-page.vue`
- `blocks/edit/edit-resource/parts/protocols-upload-drawer.vue`
- `blocks/edit/edit-resource/parts/resource-settings-page.vue`
- `blocks/edit/edit-resource/parts/waf-settings-page.vue`
- `blocks/edit/edit-resource/use-cache-settings.ts`
- `blocks/edit/edit-resource/use-data-stream.ts`
- `blocks/edit/edit-resource/azion-data-stream.ts`
- `blocks/edit/edit-resource/use-deployable-settings.ts`
- `blocks/edit/edit-resource/use-protocols-settings.ts`
- `blocks/edit/edit-resource/parts/settings-leave-dialog.vue`
