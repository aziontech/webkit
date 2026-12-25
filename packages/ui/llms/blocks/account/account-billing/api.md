# AccountBilling API (`account/account-billing`)

> The sections of [AccountBilling](../account-billing.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Page heading — `PageHeader`, `Tooltip`, `IconButton`, `Button` (required)

Title `Billing` and one sentence on what the page holds. Actions: the time of the last update as muted text (a fixed, formatted date in UTC, never the clock at render), Refresh as an outlined icon button in a tooltip, named `Refresh billing data`, which shows its loading state, and Documentation.

### B. Tabs — `PageTabs`, `Tabs` (required)

`PageTabs` with one `Tabs.Trigger` per tab: `Plan`, `Invoices` and `Payment methods`. The strip spans the whole page under the heading (`column="data"`, sticky), so its rule runs edge to edge and the first tab lines up with the content. Only the active tab's content renders; the heading and the load state are shared. Plan holds one card with the subscription and the upgrade; Invoices holds the invoice history alone, so the table gets the full tab.

### C. Load failure — `Alert` (conditional)

When the billing data fails to load, a danger `Alert` with Try again takes the tab's place and says that nothing was charged or changed.

### D. Plan card — `Card`, `Skeleton`, `Tag`, `KeyValueList`, `CurrencyAmount`, `PaymentBrand`, `Button` (required)

The Plan tab centres its content in the settings column (`layout-column-form`, as on the General and Usage pages), while the heading, the tabs and the other tabs keep the data column. One flush `Card` holds the whole plan, so the tab reads as one summary instead of two cards with different shapes. The header names the plan (`Pro Plan`, an h2) with a small neutral `Current Plan` `Tag` (a `Skeleton` while loading), and on the end side three outlined buttons: Invoices switches to the Invoices tab, Usage emits `view-usage` (the app routes to `account/account-usage`), and Change plan emits `change-plan`; the app opens `account/account-change-plan-drawer` with `v-model:open` (and `show-trigger="false"`) or routes to its plans page. The first region is the subscription summary, a `KeyValueList variant="split"` with one receipt row per fact, label at the start and value at the end (Plan start date, Next charge date, Next charge value as `CurrencyAmount`, and the default card as a decorative `PaymentBrand` plate with its brand and last four), then one muted line, left aligned, on what an invoice includes. An account with no subscription (`subscription` is `null`, or left out while other data is passed) titles the card `No plan yet`, drops Usage, swaps the body for one sentence and Change plan for a primary `Choose a plan`, which emits the same `change-plan`.

### E. Upgrade region — `Link`, `Button` (required below the top tier)

The second region of the same card, under a hairline: `Upgrade to Enterprise` (an h3), one sentence on what the tier adds, and six perks in an inner box: one bordered frame (`--shape-card`, `--border-default`) with continuous hairlines between rows and between the two columns, and every other row striped in `--bg-canvas` (by row, so both cells of a row share the stripe; one column under the container's `xl`). Each row holds its icon, its label and a check in `--info-mark`. The card footer reads `Learn more about` a small `Link` to pricing that opens in a new tab, at the start, and a primary `Contact sales` at the end, the one primary action on the page (the tier is sold by the sales team). Show the next tier only; on the top tier the region and the footer are left out.

### F. Invoices controls — `Subheader`, `CollectionControls` (required)

A small `Subheader` `Invoices` over one `CollectionControls`, bound with `:property-filter-props` and `:preferences-props`: its filter (Invoice ID free text, Plan, Cycle and Status with options), then Refresh, Download CSV (the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog (page size 10, 25 or 50; columns), saved under `storageKey`. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters.

### G. Invoices table — `DataTable`, `TableCellActions`, `TableCellStatus`, `useCollection` (required)

One `useCollection` over the invoices, newest first, `DataTable` bound with `v-bind="tableProps"` in a flush `Card`. Columns: No., Invoice ID (left to right), Plan, Cycle, Seats, Billing date as a formatted date, Amount as `CurrencyAmount`, Payment method with its plate, Status as `TableCellStatus` (`paid` success, `refunded` secondary, `overdue` danger, each labelled from the copy), and a download icon button per row named `Download invoice <id>` that saves the invoice's `pdfHref` as `<id>.pdf`; an invoice with no `pdfHref` shows no button. Cycle reads `monthly` or `yearly` through the copy, and the Plan filter offers the plans the invoices hold.

### H. No invoices and no match — `EmptyState`, `ListState` (conditional)

An account with no invoice yet replaces the table with `No invoices yet` and a link to how billing works. Filters that hide every invoice fill the table's `#empty` slot with a `ListState` (`size="medium"`): `No matching invoices` and Clear filters.

### I. Payment information — `StatusIndicator` (required on the Payment methods tab)

A `Subheader` with Update, which opens the Update payment information drawer (K), over a `Card` of four-column `KeyValueList`: Billing email, Auto-renewal as a `StatusIndicator` (On or Off, never colour alone), Billing address and Tax ID (empty shows the empty-value marker).

### J. Payment methods — `DropdownMenu`, `ConfirmDialog` (required on the Payment methods tab)

A `Subheader` with Add payment method, which opens the Add payment method drawer (K), over a flush `Card` and a `DataTable` of cards: Card holder with a small success `Default` tag, Card as the brand plate and the last four, Expiration date, and `TableCellActions` named after the card with `Set as default` and `Remove` as `DropdownMenu` options, both disabled on the default card. Set as default applies at once; Remove asks in a `ConfirmDialog` first.

### K. Payment drawers — `Drawer`, `SettingsGroup`, `Field`, `Input`, `PaymentCardForm`, `Checkbox`, `Alert` (required on the Payment methods tab)

Update and Add payment method edit items of the Payment methods tab, so each opens a `large` `Drawer` over the tab, never a page of its own (`azion-ui-navigation`, N7). Both share one shell: a form with the title and one sentence in the `PanelHeader`, the fields in `SettingsGroup`s, a danger `Alert` with `saveError` over them, and Cancel and the submit (⌘ Enter) in the `PanelFooter`. A dirty Cancel, Escape or click outside asks through `useLeaveGuard` from `@aziontech/ui/use-leave-guard`.

- **Update payment information:** Invoices (Billing email, required and checked as an address; Renew the plan automatically as a `Checkbox`) and Billing address (Address, Tax ID, optional). It opens with the values on the page; Save changes emits `update-payment-information` with them.
- **Add payment method:** Card, a `PaymentCardForm` without the country field (card number with its brand, expiration date, security code and name on card, each checked by the form), and Charges (Make this the default card). It opens empty; Add payment method emits `add-payment-method` with the card.

The first invalid field takes focus. With your data the drawer waits for `saving`: its fields lock and the submit spins, it closes when `saving` ends with no `saveError`, and stays open with the entries kept when it ends with one. With the sample it applies the change at once and toasts.

### Outcomes — through `toast`

With the sample, Set as default and Remove apply at once and end in a success toast that names the card. With your data they emit and wait: while the app's request runs it sets `pending`, and when `pending` drops the page shows a success toast that names the card, or, when `actionError` is set, an error toast with that message and Try again, which emits the same event again. The drawers' saves with your data only emit: the page toasts once its request resolves, so nothing claims success before the server does. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing. `BillingProps`, `BillingInvoice`, `BillingPaymentMethod`, `BillingSubscription` and `BillingPaymentInformation` are exported from `account-billing.vue`, and `sample.ts` holds the sample plan, invoices, cards and payment information the block renders when every data prop is left out (and never while `loading` or `error` is set). Pass any of `invoices`, `paymentMethods`, `subscription` or `paymentInformation` and the block is in data mode: nothing else falls back to the sample, a missing plan shows Choose a plan, and a missing `updatedAt` hides the Updated time.

| Prop | Type | What it does |
| --- | --- | --- |
| `invoices` | `BillingInvoice[]` | The invoices; the filter, the sort and the pages run on them in the browser. `[]` shows No invoices. |
| `paymentMethods` | `BillingPaymentMethod[]` | The cards on file; the one with `default` is charged and named in the plan card. |
| `subscription` | `BillingSubscription \| null` | The plan name, its start date and the next charge's date and amount; `null` shows Choose a plan. |
| `paymentInformation` | `BillingPaymentInformation` | Billing email, auto-renewal, billing address and Tax ID. |
| `updatedAt` | `Date` | When the data was fetched, shown beside Refresh. |
| `defaultQuery` | `PropertyFilterQuery` | The filter the invoices open with. |
| `tab` | `BillingTab` (`v-model:tab`) | The active tab, `plan`, `invoices` or `payment-methods`. |
| `loading` | `boolean` | A request is in flight: skeletons in the plan card and the tables' loading rows. |
| `error` | `ResourceErrorInput` | Why the billing data failed to load, shown in the danger `Alert` with Try again that replaces the tab. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `pending` | `boolean` | A set-default or remove request is in flight; the toast waits for it to finish. |
| `actionError` | `string` | Why the last set-default or remove failed; shown in the error toast with Try again. |
| `saving` | `boolean` | A drawer's save is in flight: its fields lock and its submit spins; the drawer closes when it ends with no `saveError`. |
| `saveError` | `string` | Why the save failed, in a danger `Alert` in the drawer that sent it, which stays open with the entries kept; gone when a drawer opens again. |
| `labels` | `BillingLabels` | Copy that replaces the English defaults, key by key (`billing-copy.ts`). |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh, in the heading or the invoices controls. |
| `retry` | `(event)` | Try again in the error alert. |
| `set-default` | `(event, method)` | Set as default in a card's menu; with your data the app updates `paymentMethods`. |
| `remove` | `(event, method)` | The remove dialog was confirmed; with your data the app drops the card. |
| `change-plan` | `(event)` | Change plan, or Choose a plan with no subscription; open the plan drawer. |
| `view-usage` | `(event)` | Usage on the plan card; route to the Usage page. |
| `add-payment-method` | `(event, card)` | Add payment method in its drawer, with a valid `BillingCardValues`; save the card. |
| `update-payment-information` | `(event, values)` | Save changes in Update payment information, with the `BillingPaymentInformation`. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import AccountBilling from './account-billing.vue'
  import AccountChangePlanDrawer from '../account-change-plan-drawer/account-change-plan-drawer.vue'

  const router = useRouter()
  const planOpen = ref(false)

  const { data, pending, error, refresh } = useBilling()
  const { saving, saveError, addCard, savePaymentInformation } = useBillingWrites()
  const { changing, changeError, setDefaultCard, removeCard } = useCardActions()
  const loadError =
    'Your billing data could not be loaded. Nothing was charged or changed; try again.'
</script>

<template>
  <AccountBilling
    :invoices="data?.invoices ?? []"
    :payment-methods="data?.paymentMethods ?? []"
    :subscription="data?.subscription"
    :payment-information="data?.paymentInformation"
    :updated-at="data?.fetchedAt"
    :loading="pending"
    :pending="changing"
    :action-error="changeError"
    :error="error ? loadError : ''"
    :saving="saving"
    :save-error="saveError"
    @refresh="refresh"
    @retry="refresh"
    @set-default="(event, method) => setDefaultCard(method.id)"
    @remove="(event, method) => removeCard(method.id)"
    @change-plan="planOpen = true"
    @view-usage="router.push('/account/usage')"
    @add-payment-method="(event, card) => addCard(card)"
    @update-payment-information="(event, values) => savePaymentInformation(values)"
  />
  <AccountChangePlanDrawer
    v-model:open="planOpen"
    :show-trigger="false"
  />
</template>
```

Then delete `sample.ts` and its import.
