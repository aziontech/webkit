# CreatePage API (`create/create-page`)

> The sections of [CreatePage](../create-page.md) this page holds in full: Building blocks, Copy, Variants.

## Building blocks

### A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)

`AppHeader` with no sidebar: a small outlined `IconButton` back to the module ("Back to domains"), the `Brand` linking home, a `Breadcrumb` of the module and the page title, and the account `AppHeaderAccount` on the right. The breadcrumb's last item repeats the create button's label exactly.

The brand links to `homeHref` (default `/home`) and the module crumb to `listHref` (default `/domains`); pass the app's own routes so every link lands on a real page. The account avatar emits `account` with the click, so the app opens its account settings.

### B. Page heading — `PageHeader` (required)

`PageHeader size="small"` at the top of the centred single-column form (`layout-column-form-single`, the narrow create measure: one stack of fields), titled with the create label and described in one sentence of what the resource is. Its `title-id` labels the `form`. One section gap separates it from the first band.

### C. Sections — `SettingsGroup`, `Card`, `Item` (required)

Each band is a `SettingsGroup` with a title and a `hint` (the glyph that reveals guidance on hover or focus) over a flush `Card :padded="false"` whose content is an `Item.List` of rows. Required fields go in the first band, General. The last band is Advanced: `collapsible`, `icon="az az-settings"`, closed by default (`v-model:open`), holding only fields the endpoint does not require, that already carry its default and that are not the point of the form.

### D. Field rows — `SettingsRow`, `Field`, `Input` (required)

A `SettingsRow` per field: its title names the field and its description carries the guidance, so the control takes an `aria-label` instead of a separate label. A large `Input` sits right at the fixed cell width; every field row sets `stackable`, so on a phone the control moves under the copy at full width and the description wraps in full. Each required control takes `required` from the first render. A validated control sits in a `Field` inside the row (the row title stays the label, so no `Field.Label`): on submit, an empty required field or a value the endpoint rejects sets the `Field`'s `invalid` and shows a `Field.Error` that says what to enter, and the `Field` ties the message to the control. The `MultiSelect` of HTTP ports reads the `Field` the same way. Editing the field clears its own message. A wide control (textarea, radio choice cards) uses `variant="stacked"` so it takes the full measure below the name.

### E. Switch rows — `Switch` (optional)

On/off settings use `SettingsRow variant="compact"` with a `Switch` hard right at its natural size, named by an `aria-label` that matches the row title, e.g. "Enable DNSSEC". Its description stays one short sentence; a second step goes in the row's `hint` (DNSSEC: "After you enable it, add the key tag and digest to your domain provider.").

### F. Tags — `TagEditor` (optional)

A Tags band between the required fields and Advanced: a padded `Card` holding one `TagEditor` bound with `v-model:tags`, with key suggestions. Submit calls its `validate()` with the other fields, and the values carry only the tags that have a key. Never a comma-separated text field.

### G. Commit bar — `SaveBar`, `Button` (required)

`SaveBar variant="centered"`, a raised card centred at the bottom of the form that stays on screen while the form scrolls under it, at every width. It is the last child of the scrolling region, so the last field always scrolls clear of it. Its `#leading` slot holds what sits at the start, when there is something: an outlined Import `Button` and one muted line on the domain form, nothing on the others. On a phone the muted line hides, so Import keeps its label beside Cancel and Save; the Domain name description already says a paste imports. Its `#actions` slot holds outlined Cancel and the primary submit, both medium `Button`s. The submit is the form's only `type="submit"`. A long create uses the same bar.

### H. Failed request — `Alert` (required)

When the request fails, a danger `Alert` under the page heading, above the first section and scrolled into view, names what failed ("Could not create the domain."), says why, and carries Try again. It stays until the next request ends, and it is mounted again after each one, so a second identical failure is announced again. A failed create is reported only in this `Alert`, never in a toast: the values stay in the form and Try again submits them again.

### I. Leaving with typed work — `useLeaveGuard`, `ConfirmDialog` (required)

Cancel and the header Back both leave the page, so both ask first once the form differs from what it opened with: `useLeaveGuard(() => form)` (`@aziontech/ui/use-leave-guard`) tracks it (with your own fields, the `values` you pass), taking the form as its baseline once mounted, Cancel and Back `await guard.confirmLeave()` before the page emits `cancel`, and one `ConfirmDialog v-bind="guard.dialogProps"` asks "Unsaved changes" with Keep editing and Discard changes. A clean form leaves at once, with no dialog, and the browser's own prompt covers a reload or a tab close while dirty. `useLeaveGuard` registers the form with the app-wide route guard the app installs once with `installLeaveGuard(router)`, so a link, a crumb or the browser Back asks too, with no `onBeforeRouteLeave` in the page. Escape runs the same Cancel path through `useEscapeToCancel(onCancel)`.

### J. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`. `Kbd` hides itself inside a button on a touch screen and greys with a disabled button.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/page-copy.ts`; pass `labels` with any key (`{ createDomain: 'Criar domínio' }`) to replace it. The CreateZone, CreateOrganization, CreatePurge and CreateService forms take the same `labels`.
- **Point the links at your routes:** `home-href` (default `/home`) sets the Home crumb of every form, and `list-href` the module crumb of CreateZone (`/edge-dns`) and CreateService (`/services`); the block links nowhere else.
- **Title and breadcrumb:** the create label, verb first in sentence case, e.g. "Create domain". Identical to the button that opened the page.
- **Description:** one sentence on what the resource is, e.g. "A domain holds the DNS records that answer authoritatively for a hostname."
- **Section titles:** the domain, not the widget, e.g. "General", "Target", "Delivery settings", "Advanced".
- **Row descriptions:** a full sentence with a period, saying what the value does, e.g. "Identifies the domain in this list. It is not the hostname."
- **Submit:** one verb, e.g. "Save", "Purge", "Deploy". Cancel is always exactly "Cancel".
- **Required message:** "This field is required."
- **Invalid message:** what to enter, with an example, e.g. "Enter a valid domain name. Example: example.com."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no parentheses in labels, no "please".

## Variants

- `Default` — primary (the files of the block page)
- `CreateZone` — Use when a file can fill the form: a zone file becomes a list of records to review before Save.
- `CreateOrganization` — Use to create an organization: its name, its mark, its owner and its first workspace.
- `CreatePurge` — Use for an action that takes a form and runs once: the submit names what it does.
- `CreateService` — Use for a long form: five groups of rows under the same commit card.
- `RequiredFields` — Use after Save is pressed with required fields empty: each says so until it is edited.

Each variant is the same screen in another state: `get_block("create/create-page", { variant })`, or the file under `blocks/create/create-page/variants/`.
