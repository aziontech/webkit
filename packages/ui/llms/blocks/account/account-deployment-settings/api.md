# AccountDeploymentSettings API (`account/account-deployment-settings`)

> The sections of [AccountDeploymentSettings](../account-deployment-settings.md) this page holds in full: Building blocks, Copy.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Build and deployment` and one sentence that says every environment is linked automatically. Actions: Documentation and the primary `Create deployment setting` at `size="medium"`, which opens the drawer (H).

### B. What a Deployment Setting is — `Alert` (required)

A small info `Alert`, closable, that says what a setting holds (a binding policy, a deployment policy and rollout defaults) and which settings an environment can choose: a Versioned environment a Versioned setting, a Single one a Single or an Always latest setting. The page description already says the automatic link and what sharing a setting does; the alert never repeats it. It closes for the session. It sits in the page's parent section, one section gap (`--layout-section-gap`) above the tabs, never flush against them.

### C. Tabs — `Tabs` (required)

`Tabs` under the alert with three triggers, in this order: `Deployment Settings` (open first: it holds the page's primary action), `Services` and `Service defaults`. `v-model:tab` (`'settings' | 'services' | 'defaults'`) picks the open tab, so a link or a variant can open one. The Service defaults trigger is marked `dirty` while the defaults have unsaved changes, so the `SaveBar` is never orphaned from the fields it saves. Each tab is one job; the tab label is its heading, so the panels carry no `SettingsGroup` heading of their own. A panel unmounts when it closes, so its filter and page reset; the defaults draft, the rebinds and the table rows live on the page and survive a switch.

### D. Service defaults tab — `Card`, `Item`, `SettingsRow`, `Select`, `Switch`, `SaveBar` (required)

A flush `Card` and an `Item.List` of `SettingsRow`s: Binding policy and Deployment policy as large `Select`s whose value reads the policy label, then `Apply to existing Deployment Settings` as a compact `Switch`. Changing any of them raises a floating `SaveBar` pinned to the bottom of the screen: the page fills the height of the layout, so on a short tab the bar sits under empty space, never over the last row (entering and leaving with a short translate and fade, none under reduced motion) that says `You have unsaved changes.` with Discard and Save. With Apply on, the SaveBar names the rewrite instead (`Saving moves 3 settings to the Strict binding policy.`) and Save (or `⌘ S`) first opens a `ConfirmDialog` that lists the settings it changes; only its Save emits `save`. Save emits `save` with the values and spins while `saving` is set; when the save ends without `error` the values are kept, Apply turns off again and a toast says what changed: with Apply on, how many settings now use the binding policy (Default is never changed).

### E. Services tab — `PropertyFilter`, `Tag`, `Select`, `Pagination`, `TableCellLink`, `Card` (required)

A header row with a `PropertyFilter` named Filter services, the same filter as every list, with the properties Service, Deployment Setting and Environment and free text over service and setting names (`v-bind="propertyFilterProps"` from a `useCollection` over the services), beside the service count and a warning `Tag` with how many services use a shared setting; under it, in a flush `Card`, a list named Services, ten services per page with a `Pagination` under it when more match, so an account with hundreds of services never mounts hundreds of `Select`s, with one entry per service (its name is a `TableCellLink` to the service, with the tooltip `Open <name> in Services`) and one row per environment: the environment and its deployment policy as small `Tag`s, a `Select` named `Deployment Setting for <service> <environment>` that offers only the settings with the same deployment policy (inactive ones disabled), `Linked automatically` while the link was never changed, and `Shared by N services` when the setting reaches more than one. A rebind applies at once and your page toasts it; when the new setting is shared, the toast is a warning that says how many services a deploy now reaches. A filter with no match shows the no-match state of a medium `ListState` (`No matching services`) with a secondary Clear filters, which announces the result count.

### F. Deployment Settings controls — `CollectionControls` (required)

The view-table controls row (`view/view-table`): one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over name, reach (Shared, Dedicated, Unused), binding policy and status, then Refresh, Download CSV (every match through the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters.

### G. Deployment Settings table — `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `Card`, `Tag`, `DropdownMenu`, `ConfirmDialog`, `ListState`, `useCollection` (required)

`DataTable` with `v-bind="tableProps"` in a flush `Card`, newest change first. Name, with a `System` `Tag` on Default; Services, the count with a `Shared` `Tag` when more than one service uses it and the service names on a `Tooltip`; Type (System or Custom as a `TableCellCategory`, hidden by default); Binding policy; Deployment policy; Status as `TableCellStatus`; Last modified as `TableCellTime` with the author. `TableCellActions` named after the setting, absent on Default: Edit, Clone (a copy named `<name>-copy` with no environment), then Delete in its own group, which asks in a `ConfirmDialog` that says how many services fall back to Default and stays open until the server answers. A `ListState` (`size="medium"`), `No matching Deployment Settings` with Clear filters, or `No Deployment Settings yet` when the account has none, sits in the table's `#empty` slot.

### H. Create and edit drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Textarea`, `RadioGroup` (required)

This page owns the Deployment Setting form, in a large right `Drawer`: General (Name, required and unique; Description; Active `Switch`) and Routing and policy (binding policy and deployment policy as `RadioGroup`s with a description each, starting from the saved defaults). Edit opens the same form filled, titled `Edit deployment setting`, with the deployment policy locked because it cannot change after creation. Cancel and the primary `Create deployment setting` or `Save changes`, which closes the drawer and emits `create` or `update`. A missing or taken name shows on the field after submit and focus moves to it.

### I. Loading and no services — `Skeleton` (conditional)

On the first load (`loading` with no `settings`), `Skeleton`s take the place of the two default `Select`s and the services card holds one `ListState` whose loading slot draws them, and the table shows its loading rows. An account with no service shows the empty state of that `ListState` (`az-server`) in the Services tab that says each new environment is linked automatically.

### Outcomes — through `toast`

Saving defaults ends in a toast once `saving` turns off without `error`. A rebind shows at once and emits `bind`, and your page toasts once its request resolves (a rebind onto a shared setting is a warning); create, edit and clone emit and wait: the app persists the change, passes the new `settings` back and sets `pending` while it works; when `pending` turns off the block toasts the success, or, with `actionError`, a danger toast with the reason and Try again that sends the same action again. Delete waits in its dialog: it stays open while `deleting` is set and shows `deleteError` in a danger `Alert`; when `deleting` ends with no error the dialog closes and the block toasts. A created or cloned setting is emitted with an empty `id`; the app assigns it. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

### J. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Copy

- **Translate or reword through `labels`:** every string lives in `deployment-settings-copy.ts`; pass `labels` with any key (`{ title: 'Build e implantação' }`) to replace it.
- **Title:** `Build and deployment`. **Action:** `Create deployment setting`; the drawer titles `Create deployment setting` and `Edit deployment setting`, the submits `Create deployment setting` and `Save changes`. The label does not change on the way in.
- **No match:** `No matching services`, `No service matches these filters.`, `Clear filters`.
- **Tabs:** `Deployment Settings`, `Services`, `Service defaults`.
- **Policies:** `Strict`, `Flexible`; `Single`, `Versioned`, `Always latest`.
- **Tags:** `System`, `Shared`, `Linked automatically`, `Shared by 2 Services`, `1 on a Shared Setting`.
- **Toasts:** `Deployment defaults saved.`, `checkout-api in Production now publishes with storefront-production.`, `preview-versioned created.`, `legacy-rollout deleted.`
- **Errors:** `This field is required.`, `A Deployment Setting with this name already exists.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.
