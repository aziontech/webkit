# EditResource (`edit/edit-resource`)

> The settings page of one existing resource, as its Settings tab or as a page of its own: anchored sections of fields and a save bar that appears on the first edit. Use it when changes are reviewed together and saved at once. To create the resource use create/create-page; for account settings use settings/settings-form.

- Surface: app
- Source: `blocks/edit/edit-resource/edit-resource.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-resource")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [DataTable](../../components/data-table.md), `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [OutcomeIcon](../../components/outcome-icon.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), `TableCellCategory`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-async-run`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-layout`, `azion-ui-ux-heuristics`

On this page: [Asked as](#asked-as) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Building blocks](#building-blocks) · [Data](#data) · [Do](#do) · [Don't](#dont) · [Copy](#copy) · [Accessibility](#accessibility) · [States](#states) · [Settings that deploy](#settings-that-deploy) · [Related](#related) · [Variants](#variants) · [Files](#files)

## Asked as

60 request phrases: [edit-resource/api.md](edit-resource/api.md#asked-as).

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
- M. Nothing to edit — `EmptyState` (required)

What each part takes: [edit-resource/api.md](edit-resource/api.md#building-blocks).

## Data

ProjectSettings takes the saved settings through props and emits the values on Save; it fetches nothing and saves nothing. `EditResourceProject` and `EditResourceProps` are exported from `edit-resource.vue`, and `sample.ts` holds the project the preview passes. With `resource` left out, an empty state takes the form's place ("No project to edit"), never a sample. StaleRecord passes `defaultDraft` and `stale`; a Danger zone goes in the `sections` slot; the other states are separate screens with their own fields. Those settings pages (`CacheSettingsPage`, `DeployableSettingsPage`, `PolicySettingsPage`, `ProtocolsPage`, `ResourceSettingsPage`, `WafSettingsPage`) keep the same contract: each takes its saved `record` (an empty state when left out), `loading` and `error`, and emits `submit` (`event`, `values`) on Save; it saves nothing itself. A new `record` resets the form, so a record that arrives late or a refetch after the save shows as it was saved. The form becomes the new baseline when `loading` turns off with no `error`; with an `error` it keeps the edits and raises a `toast` error, "The settings weren't saved.", with the reason and Try again. `ProtocolsPage` also takes the account's `trustedCas` and `revocationLists` (both empty when left out) and emits `upload-certificate` (`event`, `{ name, pem }`) from the Upload certificate drawer: the app stores the certificate, which stays picked and listed by its name until `trustedCas` holds it. `DeployableSettingsPage` carries the domains inside `record` (`record.domains`), so an added or removed domain makes the form dirty and goes out with `submit`; it also takes `deleting`, `pageTabs` and `showBreadcrumb` (false when the page that owns the tabs sets the breadcrumb and its environment), the account's `trustedCas` and `revocationLists`, the `linkedEnvironments` of the Deployment Settings table, and `environments` with `v-model:environment` for the switcher, which is hidden with no environments. It emits `delete`, `deploy`, `manage-deployment-settings` and `add-environment` (each `event`). `PolicySettingsPage` takes `projectName`, the project the policy belongs to; its row is hidden when it is left out. The deploys of CacheSettings and Protocols report through the package run store (`useAsyncRun`), so their toast outlives the page. The variant files stand in for the requests.

Prop: `resource`, `defaultDraft`, `stale`, `loading`, `error`, `pageTabs`, `labels`, `v-model:tab`.

Event: `submit`, `discard`.

Slot: `sections`.

### The data stream record

Each settings variant reads one record and saves it back; the page that renders the block sends the requests and drives `loading` and `error`. The DataStream form edits one flat record (`DataStreamRecord`), while an Azion data stream is three lists. `azion-data-stream.ts` maps between the two:

Form field (`DataStreamRecord`): `name`, `active`, `source`, `scope`, `workloads`, `sampling`, `samplingRate`, `template`, `templateName`, `dataSet`, `connector`, `url`, `payloadFormat`, `lineSeparator`, `headers`, `bootstrapServers`, `topic`, `bucket`, `region`, `accessKey`, `secretKey`, `analyticsUrl`, `apiKey`.

A save sends only the fields of the chosen connector, scope and template, so a hidden row never ships a value. The form edits the first input, transform and output; `toAzionDataStream(record, saved)` keeps every other entry of the saved stream as it was, so a stream with two outputs never loses one on Save.

### When a record cannot be saved

Render the form with every field read-only and the SaveBar off, under an info `Alert` that says the settings cannot be changed here yet. Never show a form whose Save goes nowhere.

Every prop, event and type, with the go-live code: [edit-resource/api.md](edit-resource/api.md#data).

## Do

- Show the save bar only while the form differs from the saved record.
- Hold every field read-only while saving, not disabled: the values stay readable at full contrast and no field can change under the save.
- Give every section a short hint that says what it controls, and an anchor so a link can land on it.
- Keep locked settings visible, with a `readonly` switch, the reason and the way to unlock them.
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

In full on the API page: [edit-resource/api.md](edit-resource/api.md#copy).

## Accessibility

- The form has an `aria-label` and its `fieldset` a visually hidden `legend` with the same words, e.g. "Main settings".
- Every `Input` and `Switch` has an `aria-label` matching its row title.
- A locked `Switch` is `readonly` and keeps its `Tooltip`, so keyboard and pointer users can still read why it is locked.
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

- ProjectSettings: a project's Settings tab, under the resource's five tabs, with General, Modules and Subscription modules from `resource` (an empty state when left out); the save bar is hidden until an edit. Save emits `submit`; `loading` holds the fields read-only and spins Save, and `error` set when it ends raises the error toast with Try again.
- DeployableSettings: a deployable resource's Settings tab, under the environment switcher the page sets as its control crumb with `ConsoleLayout.Breadcrumb` and the Deploy action in the tab bar, with General, Domains, collapsed Advanced settings and the Danger zone, whose Delete resource opens the type-to-confirm `ConfirmDialog` of `edit/edit-delete-dialog`. The domains are part of the form: Add domain opens a `Drawer` (a host name, checked for its shape and for a domain the resource already answers on) and adds a row with no environment yet; Edit on a row opens the same `Drawer` on its host name; Remove on a row asks, then drops it from the form. Each makes the form dirty, and all go out with the save. Save checks the Name, a port per protocol that is on and the Trusted CA of mutual authentication, opens Advanced settings when the problem is there and focuses the first field in error; turning HTTPS off turns HTTP/3 and mutual authentication off.
- PolicySettings: a security policy's Settings tab, with the Documentation action in the heading, General, Modules with one locked on, Debug rules and Status.
- WafSettings: a WAF rule set's Main settings tab with General, Status (Active and the Blocking or Learning Mode `Select`) and Threats, one row per threat family with a Sensitivity `Select` beside its `Switch`; the Sensitivity is disabled while its threat is off, and Save confirms in a toast.
- ResourceSettings: a first-level resource with no tabs at its own settings route, drawn from the same field list as its create page (here an access list, whose entries field follows the selected type); Save checks every field before it commits.
- UnsavedChanges: after one edit; the save bar is up with Discard and Save, the Settings tab carries the dirty dot, and switching tabs opens the Unsaved changes dialog.
- Saving (every settings page with `loading`): while the request is in flight; every field is read-only, so none can change under the save, Save is loading and Discard is disabled.
- DataStream: a data stream from `stream` (an empty state when left out) at its own settings route with General, Source, Sampling, Template and Destination; the destination fields follow the connector, Custom headers are `AttributeEditor` rows of Name and Value (up to 5) whose value turns into a masked `PasswordInput` when the name reads as a credential (Authorization, Cookie, a token, key, secret or password), Save checks every field and emits `submit` with the stream; the app sends one test record and passes `loading` while it runs and `error` when the destination refuses it, which raises the section `Alert` of the state-form-validation rule.
- DestinationError: the destination refused the test record (`error`); the danger Alert with Send test record sits above Destination, the first field of the chosen connector (the URL here) is invalid with the reason, and every other edit stays.
- StaleRecord: the form holds edits and the record changed elsewhere; the warning notice with Reload is up, Save asks before overwriting, Reload turns the notice into Edits discarded with Undo.
- Danger zone (the `sections` slot, or built into DeployableSettings): the settings end with the Danger zone; Delete project opens the typed-name confirmation, enabled only on a match, loading while the delete runs.
- CacheSettings: one cache setting of an application; General, Browser cache, Edge cache and the collapsed Advanced cache key. Rows that only apply under a switch or an override sit one level in (`SettingsRow` `depth`). An edge TTL under 60 seconds and an empty allowlist or denylist are field errors with their reason, focused on Save. Save deploys and reports through the state-async-submit toast with Edit and Redeploy.
- Protocols: the protocol settings of a workload; ports per protocol, TLS version and cipher suite, then Mutual authentication. Mutual authentication stays off, with a helper line saying why, until HTTPS is on; once on it shows the mode as `Field` choice cards, the trusted CA picker (search, expiry beside each certificate, Upload certificate in its action row opening a `Drawer`) and the revocation lists. The drawer refuses a name the account already uses. Save checks a port per protocol and a CA, then deploys through the state-async-submit toast with Edit and Redeploy.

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

`ProjectSettings` (primary) · `DeployableSettings` · `PolicySettings` · `WafSettings` · `ResourceSettings` · `UnsavedChanges` · `DataStream` · `DestinationError` · `StaleRecord` · `CacheSettings` · `Protocols`. What each one shows: [edit-resource/api.md](edit-resource/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add edit/edit-resource`, or read every file on [edit-resource/code.md](edit-resource/code.md).
