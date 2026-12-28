# CreatePage API (`create/create-page`)

> The sections of [CreatePage](../create-page.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

## Asked as

create page; create resource page; create zone; full page create form; top-level create page; new resource form; creation page; página de criação; criar recurso; formulário de criação; single page create; create purge; create service page; criação em uma página; sectioned form; single column form; form with sections; formulário em seções; formulário de uma coluna; import zone file; create dns zone; importar arquivo de zona; create organization; new organization form; organization mark; criar organização; one page create; create form page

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

## Data

The block keeps the form as a local draft, validates it and emits `submit` with the values; it sends no request. `CreatePageValues` and `CreatePageProps` are exported from `create-page.vue`. The page owns the request: it sets `loading` while it runs, and on failure sets `error`, which the block shows in a danger `Alert` with Try again under the page heading; on success the page lands on the new domain and toasts its name (After Create).

| Prop | Type | What it does |
| --- | --- | --- |
| `defaultValues` | `Partial<CreatePageValues>` | The values the form starts from: Name and Domain name empty, DNSSEC off, Active on. |
| `loading` | `boolean` | The create request is in flight; the `fieldset` locks and Save spins. |
| `error` | `string` | Why the request failed, shown in the danger `Alert` with Try again under the heading. |
| `labels` | `CreatePageLabels` | Copy that replaces the English defaults of `lib/page-copy.ts`, key by key. |
| `title`, `description` | `string` | The heading and the line under it (empty reads Create domain). The title also names the form, the fieldset and the submit shortcut. |
| `breadcrumb` | `BreadcrumbItemData[]` | The trail beside the brand: the list, then the page title (left out, the module crumb at `listHref`, then the title). |
| `backLabel` | `string` | The name of the header Back (empty reads Back to domains). |
| `account` | `string` | The signed-in account, the avatar label; empty, a neutral avatar. |
| `homeHref`, `listHref` | `string` | Where the header `Brand` leads (default `/home`) and where the module crumb leads (default `/domains`). |
| `errorTitle` | `string` | The title of the failed-request `Alert`. |
| `values` | `object` | With your own fields: the values they edit, which the leave guard watches. |
| `validate` | `() => boolean` | With your own fields: checks and flags them; false stops the submit and focuses the first invalid field. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save on a valid form, and Try again in the error `Alert`; `values` are trimmed. |
| `create` | `(event)` | Save on valid fields of the default slot; the app already holds their `values`. |
| `cancel` | `(event)` | Cancel in the bar or the header Back, once the user confirms leaving a dirty form. |
| `account` | `(event)` | The account avatar in the header is clicked. |

| Slot | Props | What it does |
| --- | --- | --- |
| `default` | `{ disabled: boolean }` | Your own sections in place of the Create domain fields; Save then emits `create`. |

### Your own fields

The Create domain fields (`parts/create-domain-fields.vue`) are the default content of the page's default slot. Another first-level resource reuses the page by passing its own sections in that slot (`#default="{ disabled }"`, where `disabled` is true while `loading`), its reactive `values` for the leave guard, a `validate` that flags its fields, and the copy props; Save then emits `create` instead of `submit`, and the page still owns the header, the heading, the failed-request `Alert`, the leave guard, the shortcuts and the commit bar.

```vue
<CreatePage
  title="Create bucket"
  description="A bucket holds the objects an application serves."
  :breadcrumb="[{ label: 'Buckets', href: '/buckets' }, { label: 'Create bucket' }]"
  back-label="Back to buckets"
  :values="bucket"
  :validate="validateBucket"
  :loading="pending"
  :error="error"
  @create="createBucket"
  @cancel="toList"
>
  <template #default="{ disabled }">
    <SettingsGroup label="General"><Input v-model="bucket.name" aria-label="Name" :disabled="disabled" /></SettingsGroup>
  </template>
</CreatePage>
```

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { leaveWithoutAsking } from '@aziontech/ui/use-leave-guard'
  import { useRoute, useRouter } from 'vue-router'

  import { useCreateDomain } from '@/api'
  import CreatePage, { type CreatePageValues } from './create-page.vue'

  const route = useRoute()
  const router = useRouter()
  const { mutate, pending, error } = useCreateDomain()
  const create = async (_event: Event, values: CreatePageValues) => {
    const domain = await mutate(values)
    await leaveWithoutAsking(() => router.replace(`/domains/${domain.id}`))
    toast.success(`${values.name} created.`)
  }
  const from = typeof route.query.from === 'string' ? route.query.from : ''
  const cancel = () =>
    router.push(from.startsWith('/') && !from.startsWith('//') ? from : '/domains')
</script>

<template>
  <CreatePage
    :loading="pending"
    :error="error ? 'The service did not answer. Check your connection and try again.' : ''"
    @submit="create"
    @cancel="cancel"
  />
</template>
```

### The other create forms

Each form ends in one create request, sent by the page that renders the block when the form submits; the block validates and shows the pending and failed states. The variant parts (`CreatePurgeForm`, `CreateZoneForm`, `CreateServiceForm`, `CreateOrganizationForm`) take the same `loading` and `error` as the default page and emit `submit` (`event`, `values`, typed by `CreatePurgeValues`, `CreateZoneValues`, `CreateServiceValues` and `CreateOrganizationValues`) and `cancel`; the variant files stand in for the request and its toast. `CreatePurgeValues` always carries `layer: 'cache'`, so the form has no Layer control. `CreateZoneForm` takes `default-values` (`CreateZoneValues`, the records included; left out, it starts blank) and `records-source`, the file name its Records hint shows. `CreateOrganizationForm` takes `owner` (`CreateOrganizationOwner`, the name and email of the signed-in user; left out, the Owner section is hidden) and `taken-names`, the organizations the user already belongs to: one of them is refused on submit. All four take `account`, the avatar label; empty shows a neutral avatar. `sample.ts` holds the sample records, account and owner; no form reads it, the variants pass it as props.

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
