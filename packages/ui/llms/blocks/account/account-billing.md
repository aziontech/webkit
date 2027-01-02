# AccountBilling (`account/account-billing`)

> The Billing page of the account, on three tabs: the current plan with its next charge and usage, the invoice history, and the payment information with the cards on file. Use it for what the account pays and how; for limits and usage per product use `account/account-usage`.

- Surface: app
- Source: `blocks/account/account-billing/account-billing.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-billing")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [CurrencyAmount](../../components/currency-amount.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PaymentBrand](../../components/payment-brand.md), [PaymentCardForm](../../components/payment-card-form.md), [ResourceActions](../../components/resource-actions.md), [SettingsGroup](../../components/settings-group.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Table](../../components/table.md), `TableCellStatus`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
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

- A. Page heading — `PageHeader`, `Tooltip`, `IconButton`, `Button` (required)
- B. Tabs — `PageTabs`, `Tabs` (required)
- C. Load failure — `Alert` (conditional)
- D. Plan card and usage strip — `Card`, `Skeleton`, `Tag`, `KeyValueList`, `CurrencyAmount`, `PaymentBrand`, `Button` (required)
- E. Upgrade section — `Subheader`, `Card`, `Link`, `Button` (required below the top tier)
- F. Invoices controls — `Subheader`, `CollectionControls` (required)
- G. Invoices table — `DataTable`, `ResourceActions`, `TableCellStatus`, `useCollection` (required)
- H. No invoices and no match — `EmptyState`, `ListState` (conditional)
- I. Payment information — `StatusIndicator` (required on the Payment methods tab)
- J. Payment methods — `ResourceActions`, `ConfirmDialog` (required on the Payment methods tab)
- K. Payment drawers — `Drawer`, `SettingsGroup`, `Field`, `Input`, `PaymentCardForm`, `Checkbox`, `Alert` (required on the Payment methods tab)
- Outcomes — through `toast`

What each part takes: [account-billing/api.md](account-billing/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it fetches nothing. `BillingProps`, `BillingInvoice`, `BillingPaymentMethod`, `BillingSubscription` and `BillingPaymentInformation` are exported from `account-billing.vue`, and `sample.ts` holds the plan, invoices, cards and payment information the preview passes. The page never imports it: left out, `subscription` shows Choose a plan, `invoices` the empty card, `paymentMethods` the empty table, and `updatedAt` no Updated time. `sample-requests.ts` answers the events in the preview the way your app does.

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
| `pending` | `boolean` | A set-default request is in flight; the toast waits for it to finish. |
| `actionError` | `string` | Why the last set-default failed; shown in the error toast with Try again. |
| `deleting` | `boolean` | The remove request is in flight: the dialog stays open and Remove spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the remove was refused, shown in the dialog, which stays open for another try. |
| `saving` | `boolean` | A drawer's save is in flight: its fields lock and its submit spins; the drawer closes when it ends with no `saveError`. |
| `saveError` | `string` | Why the save failed, in a danger `Alert` in the drawer that sent it, which stays open with the entries kept; gone when a drawer opens again. |
| `labels` | `BillingLabels` | Copy that replaces the English defaults, key by key (`billing-copy.ts`). |
| `usage` | `BillingUsageMetric[]` | The counters the plan bills this cycle; empty or left out hides the usage strip. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh, in the heading or the invoices controls. |
| `retry` | `(event)` | Try again in the error alert. |
| `set-default` | `(event, method)` | Set as default in a card's menu; the app updates `paymentMethods`. |
| `remove` | `(event, method)` | The remove dialog was confirmed; the card stays until the app drops it. |
| `change-plan` | `(event)` | Change plan, or Choose a plan with no subscription; open the plan drawer. |
| `view-usage` | `(event)` | View usage on the usage strip; route to the Usage page. |
| `add-payment-method` | `(event, card)` | Add payment method in its drawer, with a valid `BillingCardValues`; save the card. |
| `update-payment-information` | `(event, values)` | Save changes in Update payment information, with the `BillingPaymentInformation`. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useBilling, useBillingWrites, useDefaultCard, useRemoveCard } from '@/api'
  import AccountBilling from './account-billing.vue'
  import AccountChangePlanDrawer from './account-change-plan-drawer.vue'

  const router = useRouter()
  const planOpen = ref(false)

  const { data, pending, error, refresh } = useBilling()
  const { saving, saveError, addCard, savePaymentInformation } = useBillingWrites()
  const { changing, changeError, setDefaultCard } = useDefaultCard()
  const { removing, removeError, removeCard } = useRemoveCard()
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
    :deleting="removing"
    :delete-error="removeError"
    :error="error ? loadError : ''"
    :saving="saving"
    :save-error="saveError"
    @refresh="refresh"
    @retry="refresh"
    @set-default="(_event, method) => setDefaultCard(method.id)"
    @remove="(_event, method) => removeCard(method.id)"
    @change-plan="planOpen = true"
    @view-usage="router.push('/account/usage')"
    @add-payment-method="(_event, card) => addCard(card)"
    @update-payment-information="(_event, values) => savePaymentInformation(values)"
  />
  <AccountChangePlanDrawer
    v-model:open="planOpen"
    :show-trigger="false"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.

## Do

- Show the next charge date and value next to the plan, in the account's currency.
- Name the card by brand and last four everywhere: the plan card, the invoices and the methods table.
- Keep the default card from being removed; ask for another default first by disabling Remove on it.
- Keep the filter first, the export last but one and preferences last in the controls row.
- Open Change plan from its event, in the drawer of `account/account-change-plan-drawer` over this page; the block links nowhere. Add payment method and Update open the block's own drawers (K).

## Don't

- Don't show a full card number or the card's security code.
- Don't stamp the last update with the clock at render; show the time the data was fetched.
- Don't treat an account with no invoices yet as an error.

## Copy

- **Translate or reword through `labels`:** every string lives in `billing-copy.ts`; pass `labels` with any key (`{ tabInvoices: 'Faturas' }`) to replace it, and a function for a string that holds a value (`planName`, `usageResets`).
- **Title:** `Billing`. **Tabs:** `Plan`, `Invoices`, `Payment methods`.
- **Plan card:** `Pro plan`, `No plan yet`, `Current Plan`, `Invoices`, `Usage`, `Change plan`, `Choose a plan`, `Each invoice includes all usage up to the last day of the month.`, `Upgrade to Enterprise`, `Learn more about`, `Pricing and plans`, `Contact sales`, `This account has no subscription yet. Choose a plan to start deploying beyond the free limits.`; facts `Plan start date`, `Next charge date`, `Next charge value`, `Payment method`.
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
- Error: the billing data did not load (`error` is set); a danger Alert with the message and Try again.
- NoInvoices: no invoice yet (`invoices` is `[]`), on the Invoices tab; a flush empty state says when the first one appears.
- NoMatch: a filter that matches no invoice (`defaultQuery` is Status = Overdue), on the Invoices tab; No matching invoices with Clear filters.
- NoSubscription: `subscription` is `null`; the plan card says so and offers Choose a plan.
- PaymentMethods: the Payment methods tab (`tab` is `payment-methods`) with payment information and three cards.

## Related

- `account/account-change-plan-drawer`: the plan comparison Change plan opens.
- `account/account-payment-method-card`: the card form for adding or changing a card.
- `view/view-table`: the list pattern the invoices follow.
- `account/account-activity-history`: where billing changes are audited.

## Variants

- `Default` — primary (the files below)
- `PaymentMethods` — Use to open on the Payment methods tab: payment information with Update, then the cards with the default one tagged, Set as default and Remove.
- `NoSubscription` — Use for an account with no plan yet: the plan card is titled No plan yet and its primary button is Choose a plan.
- `NoInvoices` — Use before the first billing cycle closes, on the Invoices tab: an empty card says when the first invoice appears.
- `NoMatch` — Use when a filter hides every invoice: the table says so and offers Clear filters.
- `Loading` — Use on the first load: the plan name and every value as skeletons, with Change plan and Contact sales disabled.
- `Error` — Use when the billing data did not load: a danger alert with Try again replaces the tab's content; a 403 or a 404 shows its own state instead.

Each variant is the same screen in another state: `get_block("account/account-billing", { variant })`, or the file under `blocks/account/account-billing/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-billing`, or read every file on [account-billing/code.md](account-billing/code.md).

- `blocks/account/account-billing/account-billing.vue` (`Default`)
- `blocks/account/account-billing/billing-card.ts`
- `blocks/account/account-billing/billing-format.ts`
- `blocks/account/account-billing/sample.ts`
- `blocks/account/account-billing/sample-requests.ts`
- `blocks/account/account-billing/billing-copy.ts`
- `blocks/account/account-billing/parts/billing-card-drawer.vue`
- `blocks/account/account-billing/parts/billing-drawer.vue`
- `blocks/account/account-billing/parts/billing-header.vue`
- `blocks/account/account-billing/parts/billing-information-drawer.vue`
- `blocks/account/account-billing/parts/billing-invoices.vue`
- `blocks/account/account-billing/parts/billing-payment-details.vue`
- `blocks/account/account-billing/parts/billing-payment-methods.vue`
- `blocks/account/account-billing/parts/billing-plan-cards.vue`
- `blocks/account/account-billing/parts/billing-plan-upgrade.vue`
- `blocks/account/account-billing/parts/billing-load-error.vue`
- `blocks/account/account-billing/composables/use-billing-method-actions.ts`
- `blocks/account/account-billing/composables/use-close-when-saved.ts`
