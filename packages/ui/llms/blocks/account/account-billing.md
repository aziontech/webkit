# AccountBilling (`account/account-billing`)

> The Billing page of the account settings: a `PageHeader` with the last update, Refresh and Documentation over full-width `PageTabs` (Plan, Invoices, Payment methods). Plan follows a sectioned billing summary: a `Subheader` Plan over the plan `Card` (an icon plate, the plan name with a Current plan `Tag`, the next charge as `CurrencyAmount` and one line on what it bills, beside a stacked `KeyValueList` of plan start, next charge date and the default card with its `PaymentBrand`; a footer with what an invoice includes and Change plan, or Choose a plan when there is no subscription), a usage strip `Card` of three counters (`usage`) with a footer on when they reset and View usage (emits `view-usage`), then a `Subheader` Upgrade to Enterprise over a `Card` whose six perks sit in one framed, striped box, with a pricing `Link` and Contact sales in its footer. Invoices is one `useCollection`: the view-table `CollectionControls` row (filter, Refresh, Download CSV, preferences) over a `DataTable` with No., Invoice ID, Plan, Cycle, Seats, Billing date, Amount, Payment method, Status as `TableCellStatus` and a download `IconButton` per invoice. Payment methods shows Payment information as `KeyValueList` (billing email, auto-renewal as `StatusIndicator`, address, tax ID) with Update, which opens the Update payment information `Drawer` (billing email, auto-renewal, address, tax ID) and emits `update-payment-information` with the values on save, and a `DataTable` of cards under Add payment method, which opens a `large` card `Drawer` (a `PaymentCardForm` for number, expiry, security code and name, then Make this the default card) and emits `add-payment-method` with the card on save; both drawers lock while `saving`, keep their entries and show `saveError`, and ask before dropping typed work through `useLeaveGuard` (holder with a Default `Tag`, brand and last four, expiry, `TableCellActions` with Set as default and Remove behind a `ConfirmDialog`). Set as default and Remove with your data emit and wait: `pending` holds their toast until the page answers, and `actionError` turns it into a danger toast with Retry. A 403 shows the permission state and a 404 not found. With the sample, outcomes go through `toast`; with your data the drawers only emit and the page toasts once the request resolves. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-billing/account-billing.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-billing")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [CurrencyAmount](../../components/currency-amount.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PaymentBrand](../../components/payment-brand.md), [PaymentCardForm](../../components/payment-card-form.md), [SettingsGroup](../../components/settings-group.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Table](../../components/table.md), `TableCellActions`, `TableCellStatus`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`, `azion-ui-navigation`, `azion-ui-microcopy`

## Asked as

billing; billing page; invoices; invoice history; download invoice; subscription plan; current plan; payment methods; default card; billing email; faturamento; faturas; histórico de faturas; plano de assinatura; métodos de pagamento; cobrança; update payment information; add payment method; add card

What the account pays, what it paid and which card it is charged to. An admin checks the current plan and the next charge, moves to another plan, finds and downloads an invoice, and keeps the cards on file current: which one is the default, which ones to remove. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- The billing page of an account or organization: plan, invoice history and payment methods.
- Downloading or exporting past invoices.
- Choosing the card invoices are charged to.

## When not to use

- Comparing plans and upgrading: use `account/account-change-plan-drawer`, which this page opens from Change plan.
- Entering a new card: use `account/account-payment-method-card`.
- What the plan includes and this cycle's usage: use `account/account-usage`, its own page in the organization menu.
- Usage charts over time: use a `dashboard` block.

## Building blocks

### A. Page heading — `PageHeader`, `Tooltip`, `IconButton`, `Button` (required)

Title `Billing` and one sentence on what the page holds. Actions: the time of the last update as muted text (a fixed, formatted date in UTC, never the clock at render), Refresh as an outlined icon button in a tooltip, named `Refresh billing data`, which shows its loading state, and Documentation.

### B. Tabs — `PageTabs`, `Tabs` (required)

`PageTabs` with one `Tabs.Trigger` per tab: `Plan`, `Invoices` and `Payment methods`. The strip spans the whole page under the heading (`column="data"`, sticky), so its rule runs edge to edge and the first tab lines up with the content. Only the active tab's content renders; the heading and the load state are shared. Plan holds one card with the subscription and the upgrade; Invoices holds the invoice history alone, so the table gets the full tab.

### C. Load failure — `Alert` (conditional)

When the billing data fails to load, a danger `Alert` with Retry takes the tab's place and says that nothing was charged or changed.

### D. Plan card — `Card`, `Skeleton`, `Tag`, `KeyValueList`, `CurrencyAmount`, `PaymentBrand`, `Button` (required)

The Plan tab centres its content in the settings column (`layout-column-form`, as on the General and Usage pages), while the heading, the tabs and the other tabs keep the data column. One flush `Card` holds the whole plan, so the tab reads as one summary instead of two cards with different shapes. The header names the plan (`Pro plan`, an h2) with a small neutral `Current plan` `Tag` (a `Skeleton` while loading), and on the end side three outlined buttons: Invoices switches to the Invoices tab, Usage emits `view-usage` (the app routes to `account/account-usage`), and Change plan emits `change-plan`; the app opens `account/account-change-plan-drawer` with `v-model:open` (and `show-trigger="false"`) or routes to its plans page. The first region is the subscription summary, a `KeyValueList variant="split"` with one receipt row per fact, label at the start and value at the end (Plan start date, Next charge date, Next charge value as `CurrencyAmount`, and the default card as a decorative `PaymentBrand` plate with its brand and last four), then one muted line, left aligned, on what an invoice includes. An account with no subscription (`subscription` is `null`, or left out while other data is passed) titles the card `No plan yet`, drops Usage, swaps the body for one sentence and Change plan for a primary `Choose a plan`, which emits the same `change-plan`.

### E. Upgrade region — `Link`, `Button` (required below the top tier)

The second region of the same card, under a hairline: `Upgrade to Enterprise` (an h3), one sentence on what the tier adds, and six perks in an inner box: one bordered frame (`--shape-card`, `--border-default`) with continuous hairlines between rows and between the two columns, and every other row striped in `--bg-canvas` (by row, so both cells of a row share the stripe; one column under the container's `xl`). Each row holds its icon, its label and a check in `--info-mark`. The card footer reads `Learn more about` a small `Link` to pricing that opens in a new tab, at the start, and a primary `Contact sales` at the end, the one primary action on the page (the tier is sold by the sales team). Show the next tier only; on the top tier the region and the footer are left out.

### F. Invoices controls — `Subheader`, `CollectionControls` (required)

A small `Subheader` `Invoices` over one `CollectionControls`, bound with `:property-filter-props` and `:preferences-props`: its filter (Invoice ID free text, Plan, Cycle and Status with options), then Refresh, Download CSV (the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog (page size 10, 25 or 50; columns), saved under `storageKey`. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters.

### G. Invoices table — `DataTable`, `TableCellActions`, `TableCellStatus`, `useCollection` (required)

One `useCollection` over the invoices, newest first, `DataTable` bound with `v-bind="tableProps"` in a flush `Card`. Columns: No., Invoice ID (left to right), Plan, Cycle, Seats, Billing date as a formatted date, Amount as `CurrencyAmount`, Payment method with its plate, Status as `TableCellStatus` (`paid` success, `refunded` secondary, `overdue` danger, each labelled from the copy), and a download icon button per row named `Download invoice <id>` that links to the invoice's `pdfHref`; an invoice with no `pdfHref` shows no button. Cycle reads `monthly` or `yearly` through the copy, and the Plan filter offers the plans the invoices hold.

### H. No invoices and no match — `EmptyState`, `ListState` (conditional)

An account with no invoice yet replaces the table with `No invoices yet` and a link to how billing works. Filters that hide every invoice fill the table's `#empty` slot with a `ListState` (`size="medium"`): `No matching invoices` and Clear filters.

### I. Payment information — `StatusIndicator` (required on the Payment methods tab)

A `Subheader` with Update, which opens the Update payment information drawer (K), over a `Card` of four-column `KeyValueList`: Billing email, Auto-renewal as a `StatusIndicator` (On or Off, never colour alone), Billing address and Tax ID (empty shows the empty-value marker).

### J. Payment methods — `DropdownMenu`, `ConfirmDialog` (required on the Payment methods tab)

A `Subheader` with Add payment method, which opens the Add payment method drawer (K), over a flush `Card` and a `DataTable` of cards: Card holder with a small success `Default` tag, Card as the brand plate and the last four, Expiration date, and `TableCellActions` named after the card with `Set as default` and `Remove` as `DropdownMenu` options, both disabled on the default card. Set as default applies at once; Remove asks in a `ConfirmDialog` first.

### K. Payment drawers — `Drawer`, `SettingsGroup`, `Field`, `Input`, `PaymentCardForm`, `Checkbox`, `Alert` (required on the Payment methods tab)

Update and Add payment method edit items of the Payment methods tab, so each opens a `large` `Drawer` over the tab, never a page of its own (`azion-ui-navigation`, N7). Both share one shell: a form with the title and one sentence in the `PanelHeader`, the fields in `SettingsGroup`s, a danger `Alert` with `saveError` over them, and Cancel and the submit (⌘ Enter) in the `PanelFooter`. A dirty Cancel, Escape or click outside asks through `useLeaveGuard` from `@aziontech/ui/use-leave-guard`.

- **Update payment information:** Invoices (Billing email, required and checked as an address; Renew the plan automatically as a `Checkbox`) and Billing address (Address, Tax ID, optional). It opens with the values on the page; Save changes emits `update-payment-information` with them.
- **Add payment method:** Card, a `PaymentCardForm` without the country field (card number with its brand, expiration date, security code and name on card, each checked by the form; decision F12-OD-2), and Charges (Make this the default card). It opens empty; Add payment method emits `add-payment-method` with the card.

The first invalid field takes focus. With your data the drawer waits for `saving`: its fields lock and the submit spins, it closes when `saving` ends with no `saveError`, and stays open with the entries kept when it ends with one. With the sample it applies the change at once and toasts.

### Outcomes — through `toast`

With the sample, Set as default and Remove apply at once and end in a success toast that names the card. With your data they emit and wait: while the app's request runs it sets `pending`, and when `pending` drops the page shows a success toast that names the card, or, when `actionError` is set, an error toast with that message and Retry, which emits the same event again. The drawers' saves with your data only emit: the page toasts once its request resolves, so nothing claims success before the server does. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing. `BillingProps`, `BillingInvoice`, `BillingPaymentMethod`, `BillingSubscription` and `BillingPaymentInformation` are exported from `account-billing.vue`, and `sample.ts` holds the sample plan, invoices, cards and payment information the block renders when every data prop is left out (and never while `loading` or `error` is set). Pass any of `invoices`, `paymentMethods`, `subscription` or `paymentInformation` and the block is in data mode: nothing else falls back to the sample, a missing plan shows Choose a plan, and a missing `updatedAt` hides the Updated time.

| Prop                 | Type                          | What it does                                                                                                                                                                                                                                                               |
| -------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invoices`           | `BillingInvoice[]`            | The invoices; the filter, the sort and the pages run on them in the browser. `[]` shows No invoices.                                                                                                                                                                       |
| `paymentMethods`     | `BillingPaymentMethod[]`      | The cards on file; the one with `default` is charged and named in the plan card.                                                                                                                                                                                           |
| `subscription`       | `BillingSubscription \| null` | The plan name, its start date and the next charge's date and amount; `null` shows Choose a plan.                                                                                                                                                                           |
| `paymentInformation` | `BillingPaymentInformation`   | Billing email, auto-renewal, billing address and Tax ID.                                                                                                                                                                                                                   |
| `updatedAt`          | `Date`                        | When the data was fetched, shown beside Refresh.                                                                                                                                                                                                                           |
| `defaultQuery`       | `PropertyFilterQuery`         | The filter the invoices open with.                                                                                                                                                                                                                                         |
| `tab`                | `BillingTab` (`v-model:tab`)  | The active tab, `plan`, `invoices` or `payment-methods`.                                                                                                                                                                                                                   |
| `loading`            | `boolean`                     | A request is in flight: skeletons in the plan card and the tables' loading rows.                                                                                                                                                                                           |
| `error`              | `ResourceErrorInput`          | Why the billing data failed to load, shown in the danger `Alert` with Retry that replaces the tab. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Retry), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `pending`            | `boolean`                     | A set-default or remove request is in flight; the toast waits for it to finish.                                                                                                                                                                                            |
| `actionError`        | `string`                      | Why the last set-default or remove failed; shown in the error toast with Retry.                                                                                                                                                                                            |
| `saving`             | `boolean`                     | A drawer's save is in flight: its fields lock and its submit spins; the drawer closes when it ends with no `saveError`.                                                                                                                                                    |
| `saveError`          | `string`                      | Why the save failed, in a danger `Alert` in the open drawer, which stays open with the entries kept.                                                                                                                                                                       |
| `labels`             | `BillingLabels`               | Copy that replaces the English defaults, key by key (`billing-copy.ts`).                                                                                                                                                                                                   |

| Event                        | Payload           | When                                                                               |
| ---------------------------- | ----------------- | ---------------------------------------------------------------------------------- |
| `refresh`                    | `(event)`         | Refresh, in the heading or the invoices controls.                                  |
| `retry`                      | `(event)`         | Retry in the error alert.                                                          |
| `set-default`                | `(event, method)` | Set as default in a card's menu; with your data the app updates `paymentMethods`.  |
| `remove`                     | `(event, method)` | The remove dialog was confirmed; with your data the app drops the card.            |
| `change-plan`                | `(event)`         | Change plan, or Choose a plan with no subscription; open the plan drawer.          |
| `view-usage`                 | `(event)`         | Usage on the plan card; route to the Usage page.                                   |
| `add-payment-method`         | `(event, card)`   | Add payment method in its drawer, with a valid `BillingCardValues`; save the card. |
| `update-payment-information` | `(event, values)` | Save changes in Update payment information, with the `BillingPaymentInformation`.  |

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
    :pending="saving"
    :action-error="saveError"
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

## Do

- Show the next charge date and value next to the plan, in the account's currency.
- Name the card by brand and last four everywhere: the plan card, the invoices and the methods table.
- Keep the default card from being removed; ask for another default first by disabling Remove on it.
- Keep the filter first, the export last but one and preferences last in the controls row.
- Open Change plan, Add payment method and Update from their events, in a drawer over this page; the block links nowhere. No block ships the add payment method drawer yet: build it as a large `Drawer` with the card fields of `account/account-change-plan-drawer`'s payment card.

## Don't

- Don't show a full card number or the card's security code.
- Don't stamp the last update with the clock at render; show the time the data was fetched.
- Don't treat an account with no invoices yet as an error.

## Copy

- **Translate or reword through `labels`:** every string lives in `billing-copy.ts`; pass `labels` with any key (`{ tabInvoices: 'Faturas' }`) to replace it, and a function for a string that holds a value (`planName`, `usageResets`).
- **Title:** `Billing`. **Tabs:** `Plan`, `Invoices`, `Payment methods`.
- **Plan card:** `Pro plan`, `No plan yet`, `Current plan`, `Invoices`, `Usage`, `Change plan`, `Choose a plan`, `Each invoice includes all usage up to the last day of the month.`, `Upgrade to Enterprise`, `Learn more about`, `Pricing and plans`, `Contact sales`, `This account has no subscription yet. Choose a plan to start deploying beyond the free limits.`; facts `Plan start date`, `Next charge date`, `Next charge value`, `Payment method`.
- **Invoices:** `Filter invoices`; statuses `Paid`, `Refunded`, `Overdue`; empty `No invoices yet`, `Your first invoice appears here when the first billing cycle closes.`; no match `No matching invoices`, `Clear filters`.
- **Payment methods:** `Set as default`, `Remove`; confirm `Remove payment method`; toasts `Mastercard •••• 1702 is now the default.`, `Visa •••• 4431 removed.`
- **Payment drawers:** `Update payment information`, `Save changes`, `Payment information updated.`; `Add payment method`, `Name on card`, `Card number`, `Expiration date`, `Security code`, `Make this the default card`, `Visa •••• 4242 added.`; failures `The payment information wasn't saved.`, `The card wasn't added.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` of its own; the `PageHeader` title is the only `h1`, the cards and bands use `h2`.
- The tabs follow the tablist keyboard model from `Tabs`; both tables are named (`Invoices`, `Payment methods`).
- Icon buttons have names that match their tooltips; each download names its invoice and each row menu names its card.
- The `PaymentBrand` plate is decorative wherever the brand is written next to it, and named in the methods table.
- Invoice IDs, card digits and the billing email keep left-to-right direction inside a right-to-left page.
- On the Invoices tab, `/` focuses the invoices property filter from anywhere on the page, except while typing in a field.
- The payment methods rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, and Delete or Backspace opens the remove dialog for a card that is not the default. After a removal, focus lands on the next row.

## States

- Default: the Plan tab (`tab` is `plan`) with the Pro plan card and its Enterprise upgrade region; the Invoices tab (`tab` is `invoices`) holds twelve monthly invoices, with filter, refresh, export, preferences, sorting and paging wired.
- Loading: the first load (`loading`); skeletons in the plan card, and the invoices table's loading rows.
- Error: the billing data did not load (`error` is set); a danger Alert with the message and Retry.
- NoInvoices: no invoice yet (`invoices` is `[]`), on the Invoices tab; a flush empty state says when the first one appears.
- NoMatch: a filter that matches no invoice (`defaultQuery` is Status = Overdue), on the Invoices tab; No matching invoices with Clear filters.
- NoSubscription: data passed with `subscription` `null`; the plan card says so and offers Choose a plan.
- PaymentMethods: the Payment methods tab (`tab` is `payment-methods`) with payment information and three cards.

## Related

- `account/account-change-plan-drawer`: the plan comparison Change plan opens.
- `account/account-payment-method-card`: the card form for adding or changing a card.
- `view/view-table`: the list pattern the invoices follow.
- `account/account-activity-history`: where billing changes are audited.

## Variants

- `Default` — primary (the files below)
- `Loading` — The first load on the Plan tab: the plan name and every value as skeletons, Change plan and Contact sales disabled.
- `Error` — The billing data did not load: a danger Alert with Retry replaces the tab's content; Retry loads it. A 403 shows the permission state and a 404 not found instead.
- `NoInvoices` — A new account before its first billing cycle closes, on the Invoices tab: a flush EmptyState that says when the first invoice appears.
- `NoSubscription` — An account with no plan yet: the plan card is titled No plan yet and offers a primary Choose a plan that emits change-plan.
- `NoMatch` — The Invoices tab with a Status = Overdue filter that matches no invoice: the table's empty slot is a ListState that says so and offers Clear filters.
- `PaymentMethods` — The Payment methods tab: Payment information with Update, then the cards with the default one tagged; Set as default and Remove (after confirmation) apply at once with the sample and toast, and with your data they emit and their toasts wait for the app's `pending` and `actionError`.

Each variant is the same screen in another state: `get_block("account/account-billing", { variant })`, or the file under `blocks/account/account-billing/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-billing`.

- `blocks/account/account-billing/account-billing.vue` (`Default`)
- `blocks/account/account-billing/billing-card.ts`
- `blocks/account/account-billing/billing-format.ts`
- `blocks/account/account-billing/sample.ts`
- `blocks/account/account-billing/billing-copy.ts`
- `blocks/account/account-billing/parts/billing-card-drawer.vue`
- `blocks/account/account-billing/parts/billing-drawer.vue`
- `blocks/account/account-billing/parts/billing-information-drawer.vue`
- `blocks/account/account-billing/parts/billing-invoices.vue`
- `blocks/account/account-billing/parts/billing-payment-details.vue`
- `blocks/account/account-billing/parts/billing-payment-methods.vue`
- `blocks/account/account-billing/parts/billing-plan-cards.vue`
- `blocks/account/account-billing/parts/billing-plan-upgrade.vue`
- `blocks/account/account-billing/parts/billing-load-error.vue`
- `blocks/account/account-billing/composables/use-billing-method-actions.ts`
- `blocks/account/account-billing/composables/use-close-when-saved.ts`
