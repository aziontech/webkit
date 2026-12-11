# AccountBilling (`account/account-billing`)

> The Billing page of the account settings: a `PageHeader` with the last update, Refresh and Documentation over full-width `PageTabs` (Plan, Invoices, Payment methods). Plan follows a sectioned billing summary: a `Subheader` Plan over the plan `Card` (an icon plate, the plan name with a Current plan `Tag`, the next charge as `CurrencyAmount` and one line on what it bills, beside a stacked `KeyValueList` of plan start, next charge date and the default card with its `PaymentBrand`; a footer with what an invoice includes and Change plan, or Choose a plan when there is no subscription), a usage strip `Card` of three counters (`usage`) with a footer on when they reset and View usage (emits `view-usage`), then a `Subheader` Upgrade to Enterprise over a `Card` whose six perks sit in one framed, striped box, with a pricing `Link` and Contact sales in its footer. Invoices is one `useCollection`: a controls row (`PropertyFilter`, Refresh, Download CSV, `CollectionPreferences`) over a `DataTable` with No., Invoice ID, Plan, Cycle, Seats, Billing date, Amount, Payment method, Status as `TableCellStatus` and a download `IconButton` per invoice. Payment methods shows Payment information as `KeyValueList` (billing email, auto-renewal as `StatusIndicator`, address, tax ID) with Update, which opens the Update payment information `Drawer` (billing email, auto-renewal, address, tax ID) and emits `update-payment-information` with the values on save, and a `DataTable` of cards under Add payment method, which opens a `large` card `Drawer` (name, number, expiry, security code, default) and emits `add-payment-method` with the card on save; both drawers lock while `saving`, keep their entries and show `saveError`, and ask before dropping typed work (holder with a Default `Tag`, brand and last four, expiry, `TableCellActions` with Set as default and Remove behind a `ConfirmDialog`). With the sample, outcomes go through `toast`; with your data the block only emits and the page toasts once the request resolves. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-billing/account-billing.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-billing")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfirmDialog](../../components/confirm-dialog.md), [CurrencyAmount](../../components/currency-amount.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PaymentBrand](../../components/payment-brand.md), [PropertyFilter](../../components/property-filter.md), [SettingsGroup](../../components/settings-group.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Table](../../components/table.md), `TableCellActions`, `TableCellStatus`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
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

### F. Invoices controls — `Subheader`, `PropertyFilter`, `CollectionPreferences` (required)

A small `Subheader` `Invoices` over the view-table controls row: `PropertyFilter` bound with `v-bind="propertyFilterProps"` (Invoice ID free text, Plan, Cycle and Status with options), then Refresh (`Refresh invoices`) and Download CSV as outlined icon buttons in tooltips, then `CollectionPreferences` (page size 10, 25 or 50; columns), saved under `storageKey`.

### G. Invoices table — `DataTable`, `TableCellActions`, `TableCellStatus`, `useCollection` (required)

One `useCollection` over the invoices, newest first, `DataTable` bound with `v-bind="tableProps"` in a flush `Card`. Columns: No., Invoice ID (left to right), Plan, Cycle, Seats, Billing date as a formatted date, Amount as `CurrencyAmount`, Payment method with its plate, Status as `TableCellStatus` (Paid success, Refunded neutral, Overdue danger), and a download icon button per row named `Download invoice <id>` that links to the PDF.

### H. No invoices and no match — `EmptyState` (conditional)

An account with no invoice yet replaces the table with `No invoices yet` and a link to how billing works. Filters that hide every invoice fill the table's `#empty` slot with `No matching invoices` and Clear filters.

### I. Payment information — `StatusIndicator` (required on the Payment methods tab)

A `Subheader` with Update, which opens the Update payment information drawer (K), over a `Card` of four-column `KeyValueList`: Billing email, Auto-renewal as a `StatusIndicator` (On or Off, never colour alone), Billing address and Tax ID (empty shows the empty-value marker).

### J. Payment methods — `DropdownMenu`, `ConfirmDialog` (required on the Payment methods tab)

A `Subheader` with Add payment method, which opens the Add payment method drawer (K), over a flush `Card` and a `DataTable` of cards: Card holder with a small success `Default` tag, Card as the brand plate and the last four, Expiration date, and `TableCellActions` named after the card with `Set as default` and `Remove` as `DropdownMenu` options, both disabled on the default card. Set as default applies at once; Remove asks in a `ConfirmDialog` first.

### K. Payment drawers — `Drawer`, `SettingsGroup`, `Field`, `Input`, `Checkbox`, `Alert` (required on the Payment methods tab)

Update and Add payment method edit items of the Payment methods tab, so each opens a `large` `Drawer` over the tab, never a page of its own (`azion-ui-navigation`, N7). Both share one shell: a form with the title and one sentence in the `PanelHeader`, the fields in `SettingsGroup`s, a danger `Alert` with `saveError` over them, and Cancel and the submit (⌘ Enter) in the `PanelFooter`. A dirty Cancel, Escape or click outside asks through the leave guard.

- **Update payment information:** Invoices (Billing email, required and checked as an address; Renew the plan automatically as a `Checkbox`) and Billing address (Address, Tax ID, optional). It opens with the values on the page; Save changes emits `update-payment-information` with them.
- **Add payment method:** Card (Name on card, Card number, Expiration date as MM/YY, Security code, all required and checked) and Charges (Make this the default card). It opens empty; Add payment method emits `add-payment-method` with the card.

The first invalid field takes focus. With your data the drawer waits for `saving`: its fields lock and the submit spins, it closes when `saving` ends with no `saveError`, and stays open with the entries kept when it ends with one. With the sample it applies the change at once and toasts.

### Outcomes — through `toast`

With the sample, Set as default and Remove end in a success toast that names the card. With your data the block only emits: the page toasts once its request resolves, so nothing claims success before the server does. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root), so the page never renders a `Toaster`.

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
| `saving`             | `boolean`                     | A drawer's save is in flight: its fields lock and its submit spins; the drawer closes when it ends with no `saveError`.                                                                                                                                                    |
| `saveError`          | `string`                      | Why the save failed, in a danger `Alert` in the open drawer, which stays open with the entries kept.                                                                                                                                                                       |

| Event                        | Payload           | When                                                                                  |
| ---------------------------- | ----------------- | ------------------------------------------------------------------------------------- |
| `refresh`                    | `(event)`         | Refresh, in the heading or the invoices controls.                                     |
| `retry`                      | `(event)`         | Retry in the error alert.                                                             |
| `set-default`                | `(event, method)` | Set as default in a card's menu; the table and the plan card already show the change. |
| `remove`                     | `(event, method)` | The remove dialog was confirmed; the card is already gone from the table.             |
| `change-plan`                | `(event)`         | Change plan, or Choose a plan with no subscription; open the plan drawer.             |
| `view-usage`                 | `(event)`         | Usage on the plan card; route to the Usage page.                                      |
| `add-payment-method`         | `(event, card)`   | Add payment method in its drawer, with a valid `BillingCardValues`; save the card.    |
| `update-payment-information` | `(event, values)` | Save changes in Update payment information, with the `BillingPaymentInformation`.     |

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

- `Default` — primary (the code below)
- `Loading` — The first load on the Plan tab: the plan name and every value as skeletons, Change plan and Contact sales disabled.
- `Error` — The billing data did not load: a danger Alert with Retry replaces the tab's content; Retry loads it.
- `NoInvoices` — A new account before its first billing cycle closes, on the Invoices tab: a flush EmptyState that says when the first invoice appears.
- `NoSubscription` — An account with no plan yet: the plan card is titled No plan yet and offers a primary Choose a plan that emits change-plan.
- `NoMatch` — The Invoices tab with a Status = Overdue filter that matches no invoice: the table's empty slot says so and offers Clear filters.
- `PaymentMethods` — The Payment methods tab: Payment information with Update, then the cards with the default one tagged; Set as default and Remove (after confirmation) are wired.

Each variant is the same screen in another state: `get_block("account/account-billing", { variant })`, or the file under `blocks/account/account-billing/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, nextTick, ref, watch } from 'vue'

  import { methodFromCard } from './billing-card'
  import { methodLabel } from './billing-format'
  import BillingCardDrawer from './parts/billing-card-drawer.vue'
  import BillingInformationDrawer from './parts/billing-information-drawer.vue'
  import BillingInvoices from './parts/billing-invoices.vue'
  import BillingPaymentDetails from './parts/billing-payment-details.vue'
  import BillingPaymentMethods from './parts/billing-payment-methods.vue'
  import BillingPlanCards from './parts/billing-plan-cards.vue'
  import BillingPlanUpgrade from './parts/billing-plan-upgrade.vue'
  import {
    sampleInvoices,
    samplePaymentInformation,
    samplePaymentMethods,
    sampleSubscription,
    sampleUpdatedAt,
    sampleUsage
  } from './sample'

  /** The page's tabs. */
  export type BillingTab = 'plan' | 'invoices' | 'payment-methods'

  /** How an invoice was settled. */
  export type BillingInvoiceStatus = 'Paid' | 'Refunded' | 'Overdue'

  /** How often the plan bills. */
  export type BillingCycle = 'Monthly' | 'Yearly'

  /** One row of the invoices table. */
  export interface BillingInvoice {
    /** Invoice ID, the row key and the PDF name. */
    id: string
    /** Sequential invoice number. */
    number: number
    /** Plan billed. */
    plan: string
    /** Billing cycle. */
    cycle: BillingCycle
    /** Seats billed. */
    seats: number
    /** When the invoice was issued. */
    billedAt: Date
    /** Amount charged, in the account currency. */
    amount: number
    /** Brand of the card charged, for its plate. */
    brand: string
    /** The card charged, as brand and last four. */
    paymentMethod: string
    /** How it was settled. */
    status: BillingInvoiceStatus
  }

  /** One card on file. */
  export interface BillingPaymentMethod {
    /** Stable key. */
    id: string
    /** Name on the card. */
    holder: string
    /** Card brand. */
    brand: string
    /** Last four digits. */
    last4: string
    /** Expiration, as month and year. */
    expires: string
    /** Whether invoices are charged to it. */
    default: boolean
  }

  /** The current plan and its next charge. */
  export interface BillingSubscription {
    /** Plan name. */
    plan: string
    /** When the plan started. */
    startedAt: Date
    /** When the next charge runs. */
    nextChargeAt: Date
    /** What the next charge bills. */
    nextChargeAmount: number
  }

  /** One counter the plan bills this cycle, shown in the usage strip of the Plan tab. */
  export interface BillingUsageMetric {
    /** Stable id. */
    id: string
    /** What is counted. */
    label: string
    /** The window or scope of the count. */
    description: string
    /** The count, already formatted. */
    value: string
    /** Glyph of the product it counts. */
    icon: string
  }

  /** Where invoices go and whether the plan renews. */
  export interface BillingPaymentInformation {
    /** Email invoices are sent to. */
    email: string
    /** Whether the plan renews on its own. */
    autoRenewal: boolean
    /** Billing address, on one line. */
    address: string
    /** Tax ID; empty shows the empty-value marker. */
    taxId: string
  }

  /** A new card, as typed in Add payment method. */
  export interface BillingCardValues {
    /** Name on the card. */
    holder: string
    /** Card number, as typed. */
    number: string
    /** Expiration, as MM/YY. */
    expiry: string
    /** Security code. */
    code: string
    /** Whether invoices are charged to it from now on. */
    default: boolean
  }

  export interface BillingProps {
    /** The invoices; filtered, sorted and paged in the browser. Left out, the sample renders. */
    invoices?: BillingInvoice[]
    /** The cards on file. Left out, the sample renders. */
    paymentMethods?: BillingPaymentMethod[]
    /** The current plan; `null` when the account has no subscription, which shows Choose a plan. Left out with no other data, the sample renders. */
    subscription?: BillingSubscription | null
    /** The counters the plan bills this cycle; empty hides the usage strip. Left out, the sample renders. */
    usage?: BillingUsageMetric[]
    /** Where invoices go. Left out, the sample renders. */
    paymentInformation?: BillingPaymentInformation
    /** When the data was fetched. Left out, the sample time renders with the sample and nothing with your data. */
    updatedAt?: Date
    /** The filter the invoices open with. */
    defaultQuery?: PropertyFilterQuery
    /** A request is in flight: skeletons and loading rows. */
    loading?: boolean
    /** Why the billing data could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
    /** A drawer's save is in flight: its fields lock and its submit spins; the drawer closes when it ends with no `saveError`. */
    saving?: boolean
    /** Why the save failed; a danger alert in the open drawer, which stays open with the entries kept. */
    saveError?: string
  }

  const props = withDefaults(defineProps<BillingProps>(), {
    invoices: undefined,
    paymentMethods: undefined,
    subscription: undefined,
    usage: undefined,
    paymentInformation: undefined,
    updatedAt: undefined,
    defaultQuery: () => ({ tokens: [], operation: 'and' }),
    loading: false,
    error: '',
    saving: false,
    saveError: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'set-default': [event: Event, method: BillingPaymentMethod]
    remove: [event: Event, method: BillingPaymentMethod]
    'change-plan': [event: MouseEvent]
    'view-usage': [event: MouseEvent]
    'add-payment-method': [event: Event, values: BillingCardValues]
    'update-payment-information': [event: Event, values: BillingPaymentInformation]
  }>()

  const activeTab = defineModel<BillingTab>('tab', { default: 'plan' })

  const { formatDate: formatLocaleDate } = useLocale()

  const updatedFormat = (value: Date | number | string) =>
    formatLocaleDate(value, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
      timeZoneName: 'short'
    })

  const blocked = computed(() => props.loading || Boolean(props.error))
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view billing",
          description: 'Ask an account owner for access to billing.'
        }
      : {
          icon: 'az az-search',
          title: 'Billing not found',
          description: 'This account has no billing data. Check the account and try again.'
        }
  )
  const dataMode = computed(
    () =>
      props.invoices !== undefined ||
      props.paymentMethods !== undefined ||
      props.subscription !== undefined ||
      props.paymentInformation !== undefined
  )
  const sampled = computed(() => !dataMode.value && !blocked.value)
  const updatedAt = computed(() => props.updatedAt ?? (sampled.value ? sampleUpdatedAt : undefined))
  const subscription = computed(
    () => props.subscription ?? (sampled.value ? sampleSubscription : undefined)
  )
  const usage = computed(() => props.usage ?? (sampled.value ? sampleUsage : []))
  const noSubscription = computed(() => !blocked.value && dataMode.value && !subscription.value)
  const savedInformation = ref<BillingPaymentInformation | null>(null)
  const paymentInformation = computed(
    () =>
      props.paymentInformation ??
      (sampled.value ? (savedInformation.value ?? samplePaymentInformation) : undefined)
  )
  const invoiceSource = computed<BillingInvoice[]>(
    () => props.invoices ?? (sampled.value ? sampleInvoices : [])
  )
  const methodSource = computed<BillingPaymentMethod[]>(
    () => props.paymentMethods ?? (sampled.value ? samplePaymentMethods : [])
  )
  const notify = (...args: Parameters<typeof toast.success>) => {
    if (!dataMode.value) toast.success(...args)
  }

  const tabs: { value: BillingTab; label: string }[] = [
    { value: 'plan', label: 'Plan' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'payment-methods', label: 'Payment methods' }
  ]
  const { enterFrom } = useEnterFrom(
    tabs.map((tab) => tab.value),
    activeTab
  )

  const methodRows = ref<BillingPaymentMethod[]>([])
  watch(
    methodSource,
    (next) => {
      methodRows.value = [...next]
    },
    { immediate: true }
  )

  const defaultMethod = computed(() => methodRows.value.find((method) => method.default))

  const pendingRemoval = ref<BillingPaymentMethod | null>(null)
  const removeOpen = ref(false)

  const onMethodAction = (
    event: Event,
    value: DropdownMenuItemValue,
    method: BillingPaymentMethod
  ) => {
    if (value === 'default') {
      methodRows.value = methodRows.value.map((item) => ({
        ...item,
        default: item.id === method.id
      }))
      notify(`${methodLabel(method)} is now the default.`, {
        description: 'The next invoice is charged to this card.'
      })
      emit('set-default', event, method)
      return
    }
    if (value === 'remove') {
      pendingRemoval.value = method
      removeOpen.value = true
    }
  }

  const onMethodRemove = (event: KeyboardEvent, method: BillingPaymentMethod) => {
    if (!method.default) onMethodAction(event, 'remove', method)
  }

  const removeMethod = (event: Event) => {
    const method = pendingRemoval.value
    if (!method) return
    methodRows.value = methodRows.value.filter((item) => item.id !== method.id)
    removeOpen.value = false
    notify(`${methodLabel(method)} removed.`)
    emit('remove', event, method)
  }

  const informationOpen = ref(false)
  const cardOpen = ref(false)
  let closeOnSaved: (() => void) | null = null

  const closeWhenSaved = (close: () => void) => {
    if (!dataMode.value) {
      close()
      return
    }
    nextTick(() => {
      if (props.saving) closeOnSaved = close
      else if (!props.saveError) close()
    })
  }

  watch(
    () => props.saving,
    (now, was) => {
      if (!was || now || !closeOnSaved) return
      if (!props.saveError) closeOnSaved()
      closeOnSaved = null
    }
  )

  const saveInformation = (event: Event, values: BillingPaymentInformation) => {
    emit('update-payment-information', event, values)
    closeWhenSaved(() => {
      informationOpen.value = false
      if (dataMode.value) return
      savedInformation.value = values
      notify('Payment information updated.')
    })
  }

  const addCard = (event: Event, values: BillingCardValues) => {
    emit('add-payment-method', event, values)
    closeWhenSaved(() => {
      cardOpen.value = false
      if (dataMode.value) return
      const method = methodFromCard(values, `pm-${Date.now()}`)
      const kept = values.default
        ? methodRows.value.map((item) => ({ ...item, default: false }))
        : methodRows.value
      methodRows.value = [...kept, method]
      notify(`${methodLabel(method)} added.`, {
        description: method.default ? 'The next invoice is charged to this card.' : undefined
      })
    })
  }
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <div
      class="layout-column layout-boundary-inline min-w-0 pt-(--layout-boundary-start) pb-(--layout-group-gap)"
    >
      <PageHeader
        title="Billing"
        description="Your plan, your invoices and the cards they are charged to."
      >
        <template #actions>
          <span
            v-if="!blocked && updatedAt"
            class="text-body-sm text-(--text-muted)"
            >Updated {{ updatedFormat(updatedAt) }}</span
          >
          <Tooltip
            content="Refresh"
            class="shrink-0"
          >
            <IconButton
              icon="az az-refresh"
              variant="outline"
              size="medium"
              :loading="loading"
              aria-label="Refresh billing data"
              @click="emit('refresh', $event)"
            />
          </Tooltip>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/billing"
            target="_blank"
          />
        </template>
      </PageHeader>
    </div>

    <div class="sticky top-0 z-10 bg-(--bg-canvas)">
      <PageTabs
        v-model="activeTab"
        column="data"
      >
        <Tabs.Trigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
        />
      </PageTabs>
    </div>

    <section
      class="layout-column layout-boundary @container/bands flex min-w-0 flex-col gap-(--layout-section-gap)"
    >
      <Transition
        mode="out-in"
        enter-active-class="
            data-[enter-from=end]:animate-content-enter-from-end
            data-[enter-from=start]:animate-content-enter-from-start
            not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
          "
      >
        <Alert
          v-if="error && errorKind === 'generic'"
          :data-enter-from="enterFrom ?? undefined"
          severity="danger"
        >
          {{ errorMessage }}
          <template #actions>
            <Button
              label="Retry"
              variant="secondary"
              size="small"
              @click="emit('retry', $event)"
            />
          </template>
        </Alert>
        <Card
          v-else-if="error"
          :data-enter-from="enterFrom ?? undefined"
          :padded="false"
          data-testid="account-billing__blocked"
          :data-type="errorKind"
        >
          <EmptyState
            size="medium"
            :icon="errorState.icon"
            :title="errorState.title"
            :description="errorState.description"
          />
        </Card>

        <div
          v-else-if="activeTab === 'plan'"
          :data-enter-from="enterFrom ?? undefined"
          class="layout-column-form flex min-w-0 flex-col gap-(--layout-section-gap)"
        >
          <BillingPlanCards
            :subscription="subscription"
            :default-method="defaultMethod"
            :usage="usage"
            :loading="loading"
            :no-subscription="noSubscription"
            @change-plan="(event) => emit('change-plan', event)"
            @view-usage="(event) => emit('view-usage', event)"
          />
          <BillingPlanUpgrade
            v-if="!noSubscription && (loading || subscription?.plan !== 'Enterprise')"
            :loading="loading"
          />
        </div>

        <div
          v-else-if="activeTab === 'invoices'"
          :data-enter-from="enterFrom ?? undefined"
          class="flex min-w-0 flex-col gap-(--layout-section-gap)"
        >
          <BillingInvoices
            :invoices="invoiceSource"
            :default-query="defaultQuery"
            :loading="loading"
            @refresh="(event) => emit('refresh', event)"
          />
        </div>

        <div
          v-else
          :data-enter-from="enterFrom ?? undefined"
          class="flex min-w-0 flex-col gap-(--layout-section-gap)"
        >
          <BillingPaymentDetails
            :payment-information="paymentInformation"
            :loading="loading"
            @update-payment-information="informationOpen = true"
          />
          <BillingPaymentMethods
            :methods="methodRows"
            :loading="loading"
            @action="onMethodAction"
            @row-remove="onMethodRemove"
            @add-payment-method="cardOpen = true"
          />
        </div>
      </Transition>
    </section>

    <BillingInformationDrawer
      v-model:open="informationOpen"
      :information="paymentInformation"
      :submitting="saving"
      :error="saveError"
      @submit="saveInformation"
    />
    <BillingCardDrawer
      v-model:open="cardOpen"
      :submitting="saving"
      :error="saveError"
      @submit="addCard"
    />

    <ConfirmDialog
      v-model:open="removeOpen"
      title="Remove payment method"
      :description="`${pendingRemoval ? methodLabel(pendingRemoval) : ''} is removed from the account. Paid invoices keep showing it.`"
      confirm-label="Remove"
      size="small"
      @confirm="removeMethod"
    />
  </div>
</template>
```

## `billing-card.ts`

```ts
import type {
  BillingCardValues,
  BillingPaymentInformation,
  BillingPaymentMethod
} from './account-billing.vue'

export type BillingCardField = 'holder' | 'number' | 'expiry' | 'code'

export const billingCardFields: BillingCardField[] = ['holder', 'number', 'expiry', 'code']

export const blankBillingCard = (): BillingCardValues => ({
  holder: '',
  number: '',
  expiry: '',
  code: '',
  default: false
})

const REQUIRED = 'This field is required.'

const cardRules: Record<BillingCardField, { pattern: RegExp; message: string }> = {
  holder: { pattern: /\S/, message: REQUIRED },
  number: {
    pattern: /^\d{12,19}$/,
    message: 'Enter the 12 to 19 digits on the front of the card.'
  },
  expiry: { pattern: /^(0[1-9]|1[0-2])\/\d{2}$/, message: 'Enter the month and year as MM/YY.' },
  code: { pattern: /^\d{3,4}$/, message: 'Enter the 3 or 4 digits on the back of the card.' }
}

const compact = (field: BillingCardField, value: string) =>
  field === 'holder' ? value.trim() : value.replace(/[\s-]/g, '')

export const billingCardErrors = (card: BillingCardValues): Record<BillingCardField, string> => {
  const entries = billingCardFields.map((field) => {
    const value = compact(field, card[field])
    if (!value) return [field, REQUIRED]
    return [field, cardRules[field].pattern.test(value) ? '' : cardRules[field].message]
  })
  return Object.fromEntries(entries) as Record<BillingCardField, string>
}

const brands: Record<string, string> = { '3': 'American Express', '4': 'Visa', '5': 'Mastercard' }

export const methodFromCard = (card: BillingCardValues, id: string): BillingPaymentMethod => {
  const digits = compact('number', card.number)
  const [month, year] = compact('expiry', card.expiry).split('/')
  return {
    id,
    holder: card.holder.trim(),
    brand: brands[digits[0]] ?? 'Card',
    last4: digits.slice(-4),
    expires: `${month} / 20${year}`,
    default: card.default
  }
}

export const informationEmailError = (information: BillingPaymentInformation): string => {
  const email = information.email.trim()
  if (!email) return REQUIRED
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? ''
    : 'Enter an email address, like m@example.com.'
}
```

## `billing-format.ts`

```ts
import type { TagSeverity } from '@aziontech/ui/tag'

import type { BillingInvoiceStatus, BillingPaymentMethod } from './account-billing.vue'

export const formatAmount = (value: number): string => value.toFixed(2)

export const methodLabel = (method: BillingPaymentMethod): string =>
  `${method.brand} •••• ${method.last4}`

export const statusSeverity = (status: BillingInvoiceStatus): TagSeverity =>
  (({ Paid: 'success', Refunded: 'neutral', Overdue: 'danger' }) as const)[status] ?? 'neutral'
```

## `sample.ts`

```ts
import type {
  BillingInvoice,
  BillingPaymentInformation,
  BillingPaymentMethod,
  BillingSubscription,
  BillingUsageMetric
} from './account-billing.vue'

export const sampleUpdatedAt = new Date(Date.UTC(2026, 10, 10, 12))

export const sampleSubscription: BillingSubscription = {
  plan: 'Pro',
  startedAt: new Date(Date.UTC(2023, 0, 25)),
  nextChargeAt: new Date(Date.UTC(2026, 11, 1)),
  nextChargeAmount: 184.2
}

export const sampleUsage: BillingUsageMetric[] = [
  {
    id: 'requests',
    label: 'Application requests',
    description: 'Used this cycle',
    value: '412M of 500M',
    icon: 'az az-applications'
  },
  {
    id: 'storage',
    label: 'Object Storage',
    description: 'Stored now',
    value: '88 GB of 100 GB',
    icon: 'az az-object-storage'
  },
  {
    id: 'compute',
    label: 'Function compute',
    description: 'Used this cycle',
    value: '31.5 of 50 hours',
    icon: 'az az-functions'
  }
]

export const samplePaymentInformation: BillingPaymentInformation = {
  email: 'billing@example.com',
  autoRenewal: true,
  address: '100 Market Street, Suite 400, San Francisco, CA 94105',
  taxId: ''
}

export const samplePaymentMethods: BillingPaymentMethod[] = [
  {
    id: 'pm-1',
    holder: 'Jane Doe',
    brand: 'Mastercard',
    last4: '1702',
    expires: '02 / 2027',
    default: true
  },
  {
    id: 'pm-2',
    holder: 'Acme Inc.',
    brand: 'Visa',
    last4: '4431',
    expires: '11 / 2026',
    default: false
  },
  {
    id: 'pm-3',
    holder: 'John Smith',
    brand: 'American Express',
    last4: '9008',
    expires: '05 / 2028',
    default: false
  }
]

const usage = [
  184.2, 171.95, 168.4, 159.1, 162.75, 148.3, 139.9, 131.25, 126.6, 118.4, 104.15, 96.8
]
const seatsByMonth = [8, 8, 7, 7, 7, 6, 6, 6, 5, 5, 4, 4]

export const sampleInvoices: BillingInvoice[] = usage.map((amount, index) => ({
  id: `INV-A${12401 - index}`,
  number: 132 - index,
  plan: 'Pro',
  cycle: 'Monthly',
  seats: seatsByMonth[index],
  billedAt: new Date(Date.UTC(2026, 10 - index, 1)),
  amount,
  brand: 'Mastercard',
  paymentMethod: 'Mastercard •••• 1702',
  status: index === 3 ? 'Refunded' : 'Paid'
}))
```

## `parts/billing-card-drawer.vue`

```ts
<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { nextTick, reactive, watch } from 'vue'

  import type { BillingCardValues } from '../account-billing.vue'
  import {
    billingCardErrors,
    type BillingCardField,
    billingCardFields,
    blankBillingCard
  } from '../billing-card'
  import BillingDrawer from './billing-drawer.vue'

  export interface BillingCardDrawerProps {
    /** The save is in flight. */
    submitting: boolean
    /** Why the save failed. */
    error: string
  }

  defineProps<BillingCardDrawerProps>()

  const emit = defineEmits<{
    submit: [event: Event, values: BillingCardValues]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const form = reactive<BillingCardValues>(blankBillingCard())
  const errors = reactive<Record<BillingCardField, string>>({
    holder: '',
    number: '',
    expiry: '',
    code: ''
  })
  const fieldId = (field: BillingCardField) => `billing-card-${field}`

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, blankBillingCard())
    Object.assign(errors, { holder: '', number: '', expiry: '', code: '' })
  })

  const restore = (baseline: unknown) => Object.assign(form, baseline as BillingCardValues)

  const submit = (event: Event) => {
    Object.assign(errors, billingCardErrors(form))
    const firstInvalid = billingCardFields.find((field) => errors[field])
    if (firstInvalid) {
      nextTick(() => document.getElementById(fieldId(firstInvalid))?.focus())
      return
    }
    emit('submit', event, { ...form })
  }
</script>

<template>
  <BillingDrawer
    v-model:open="open"
    title="Add payment method"
    description="A card invoices can be charged to. Its number is checked before it is saved."
    submit-label="Add payment method"
    error-title="The card wasn't added."
    :submitting="submitting"
    :error="error"
    :state="() => ({ ...form })"
    :restore="restore"
    @submit="submit"
  >
    <SettingsGroup
      label="Card"
      hint="As printed on the card."
    >
      <div class="@container flex w-full min-w-0 flex-col gap-(--spacing-lg)">
        <Field
          required
          :invalid="!!errors.holder"
        >
          <Field.Label :for="fieldId('holder')">Name on card</Field.Label>
          <Input
            :id="fieldId('holder')"
            v-model="form.holder"
            size="large"
            autocomplete="cc-name"
            @update:model-value="errors.holder = ''"
          />
          <Field.Error v-if="errors.holder">{{ errors.holder }}</Field.Error>
        </Field>
        <Field
          required
          :invalid="!!errors.number"
        >
          <Field.Label :for="fieldId('number')">Card number</Field.Label>
          <Input
            :id="fieldId('number')"
            v-model="form.number"
            size="large"
            autocomplete="cc-number"
            inputmode="numeric"
            dir="ltr"
            @update:model-value="errors.number = ''"
          />
          <Field.Error v-if="errors.number">{{ errors.number }}</Field.Error>
        </Field>
        <div class="grid grid-cols-1 gap-(--spacing-lg) @md:grid-cols-2">
          <Field
            required
            :invalid="!!errors.expiry"
          >
            <Field.Label :for="fieldId('expiry')">Expiration date</Field.Label>
            <Input
              :id="fieldId('expiry')"
              v-model="form.expiry"
              size="large"
              placeholder="MM/YY"
              autocomplete="cc-exp"
              inputmode="numeric"
              dir="ltr"
              @update:model-value="errors.expiry = ''"
            />
            <Field.Description>{{
              errors.expiry || 'Month and year, as MM/YY.'
            }}</Field.Description>
          </Field>
          <Field
            required
            :invalid="!!errors.code"
          >
            <Field.Label :for="fieldId('code')">Security code</Field.Label>
            <Input
              :id="fieldId('code')"
              v-model="form.code"
              size="large"
              autocomplete="cc-csc"
              inputmode="numeric"
              dir="ltr"
              @update:model-value="errors.code = ''"
            />
            <Field.Description>{{
              errors.code || 'The 3 or 4 digits on the back of the card.'
            }}</Field.Description>
          </Field>
        </div>
      </div>
    </SettingsGroup>
    <SettingsGroup
      label="Charges"
      hint="Which card the next invoice goes to."
    >
      <Field orientation="horizontal">
        <Checkbox
          id="billing-card-default"
          v-model="form.default"
          name="default"
        />
        <Field.Content>
          <Field.Label for="billing-card-default">Make this the default card</Field.Label>
          <Field.Description>The next invoice is charged to it.</Field.Description>
        </Field.Content>
      </Field>
    </SettingsGroup>
  </BillingDrawer>
</template>
```

## `parts/billing-drawer.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { nextTick, ref, watch } from 'vue'

  export interface BillingDrawerProps {
    /** The task, as the drawer title and the form name. */
    title: string
    /** One sentence under the title. */
    description: string
    /** The submit button label. */
    submitLabel: string
    /** The save is in flight; the fields lock and the submit spins. */
    submitting: boolean
    /** Why the save failed; shown in a danger alert over the fields. */
    error: string
    /** The alert title when the save failed. */
    errorTitle: string
    /** The form state the leave guard compares. */
    state: () => unknown
    /** Puts the form back to the state it opened with. */
    restore: (baseline: unknown) => void
  }

  const props = defineProps<BillingDrawerProps>()

  const emit = defineEmits<{
    submit: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  defineSlots<{
    default(): unknown
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  const leaveGuard = useLeaveGuard(() => props.state(), {
    enabled: () => open.value && !props.submitting,
    onDiscard: (baseline) => props.restore(baseline)
  })

  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (await leaveGuard.confirmLeave()) open.value = false
  }

  watch(open, (now) => {
    if (now) nextTick(() => leaveGuard.commit())
  })

  const onSubmit = (event: Event) => {
    if (!props.submitting) emit('submit', event)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: props.submitLabel,
    group: 'Drawer',
    element: formEl,
    when: () => open.value && !props.submitting,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">{{ description }}</p>
          </div>
        </PanelHeader>

        <PanelBody>
          <Alert
            v-if="error"
            class="mb-(--spacing-lg)"
            severity="danger"
            :title="errorTitle"
            :label="error"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ title }}</legend>
            <slot />
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              label="Cancel"
              variant="outline"
              size="medium"
              type="button"
              :disabled="submitting"
              @click="requestOpen(false)"
            />
            <Button
              variant="primary"
              size="medium"
              type="submit"
              :loading="submitting"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ submitLabel }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <ConfirmDialog
    v-bind="leaveGuard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="leaveGuard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="leaveGuard.keepEditing"
      />
      <Button
        :label="leaveGuard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="leaveGuard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
```

## `parts/billing-information-drawer.vue`

```ts
<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { nextTick, reactive, ref, watch } from 'vue'

  import type { BillingPaymentInformation } from '../account-billing.vue'
  import { informationEmailError } from '../billing-card'
  import BillingDrawer from './billing-drawer.vue'

  export interface BillingInformationDrawerProps {
    /** What the form opens with: the payment information on the page. */
    information?: BillingPaymentInformation
    /** The save is in flight. */
    submitting: boolean
    /** Why the save failed. */
    error: string
  }

  const props = withDefaults(defineProps<BillingInformationDrawerProps>(), {
    information: undefined
  })

  const emit = defineEmits<{
    submit: [event: Event, values: BillingPaymentInformation]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const blank = (): BillingPaymentInformation => ({
    email: '',
    autoRenewal: true,
    address: '',
    taxId: ''
  })

  const form = reactive<BillingPaymentInformation>(blank())
  const emailError = ref('')

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, props.information ? { ...props.information } : blank())
    emailError.value = ''
  })

  const restore = (baseline: unknown) => Object.assign(form, baseline as BillingPaymentInformation)

  const submit = (event: Event) => {
    emailError.value = informationEmailError(form)
    if (emailError.value) {
      nextTick(() => document.getElementById('billing-information-email')?.focus())
      return
    }
    emit('submit', event, {
      email: form.email.trim(),
      autoRenewal: form.autoRenewal,
      address: form.address.trim(),
      taxId: form.taxId.trim()
    })
  }
</script>

<template>
  <BillingDrawer
    v-model:open="open"
    title="Update payment information"
    description="Where invoices are sent, the address printed on them, and whether the plan renews."
    submit-label="Save changes"
    error-title="The payment information wasn't saved."
    :submitting="submitting"
    :error="error"
    :state="() => ({ ...form })"
    :restore="restore"
    @submit="submit"
  >
    <SettingsGroup
      label="Invoices"
      hint="Who receives each invoice and what happens when the plan period ends."
    >
      <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
        <Field
          required
          :invalid="!!emailError"
        >
          <Field.Label for="billing-information-email">Billing email</Field.Label>
          <Input
            id="billing-information-email"
            v-model="form.email"
            type="email"
            size="large"
            autocomplete="email"
            dir="ltr"
            @update:model-value="emailError = ''"
          />
          <Field.Description>{{
            emailError || 'Invoices and payment receipts go to this address.'
          }}</Field.Description>
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id="billing-information-renewal"
            v-model="form.autoRenewal"
            name="autoRenewal"
          />
          <Field.Content>
            <Field.Label for="billing-information-renewal"
              >Renew the plan automatically</Field.Label
            >
            <Field.Description
              >When off, the plan ends at the close of the current period.</Field.Description
            >
          </Field.Content>
        </Field>
      </div>
    </SettingsGroup>
    <SettingsGroup
      label="Billing address"
      hint="Printed on every invoice."
    >
      <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
        <Field>
          <Field.Label for="billing-information-address">Address</Field.Label>
          <Input
            id="billing-information-address"
            v-model="form.address"
            size="large"
            autocomplete="street-address"
          />
        </Field>
        <Field>
          <Field.Label for="billing-information-tax-id">Tax ID</Field.Label>
          <Input
            id="billing-information-tax-id"
            v-model="form.taxId"
            size="large"
            dir="ltr"
          />
          <Field.Description>Leave it empty if the account has none.</Field.Description>
        </Field>
      </div>
    </SettingsGroup>
  </BillingDrawer>
</template>
```

## `parts/billing-invoices.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import CurrencyAmount from '@aziontech/ui/currency-amount'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Subheader from '@aziontech/ui/subheader'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import Tooltip from '@aziontech/ui/tooltip'
  import {
    type FilteringProperty,
    type PropertyFilterQuery,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { ref, watch } from 'vue'

  import type { BillingInvoice } from '../account-billing.vue'
  import { formatAmount, statusSeverity } from '../billing-format'

  export interface BillingInvoicesProps {
    /** The invoices; filtered, sorted and paged in the browser. */
    invoices: BillingInvoice[]
    /** The filter the invoices open with. */
    defaultQuery: PropertyFilterQuery
    /** A request is in flight. */
    loading: boolean
  }

  const props = defineProps<BillingInvoicesProps>()

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
  }>()

  const { formatDate: formatLocaleDate } = useLocale()
  const formatDate = (value: Date): string =>
    formatLocaleDate(value, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

  const invoiceRows = ref<BillingInvoice[]>([])
  watch(
    () => props.invoices,
    (next) => {
      invoiceRows.value = [...next]
    },
    { immediate: true }
  )

  const properties: FilteringProperty[] = [
    { key: 'id', label: 'Invoice ID' },
    { key: 'plan', label: 'Plan', options: [{ value: 'Pro' }, { value: 'Free' }] },
    { key: 'cycle', label: 'Cycle', options: [{ value: 'Monthly' }, { value: 'Yearly' }] },
    {
      key: 'status',
      label: 'Status',
      options: [{ value: 'Paid' }, { value: 'Refunded' }, { value: 'Overdue' }]
    }
  ]

  const actionColumn: TableColumn = { id: 'actions', type: 'action', hideable: false }

  const columns: TableColumn[] = [
    {
      accessorKey: 'id',
      header: 'Invoice ID',
      sortable: true,
      principal: true,
      hideable: false,
      minWidth: 140
    },
    { accessorKey: 'amount', header: 'Amount', sortable: true, minWidth: 110 },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 110 },
    { accessorKey: 'plan', header: 'Plan', sortable: true, minWidth: 96 },
    { accessorKey: 'cycle', header: 'Cycle', minWidth: 100 },
    { accessorKey: 'seats', header: 'Seats', sortable: true, minWidth: 80 },
    { accessorKey: 'billedAt', header: 'Billing date', sortable: true, minWidth: 130 },
    { accessorKey: 'paymentMethod', header: 'Payment method', grow: 2, minWidth: 200 },
    { accessorKey: 'number', header: 'No.', label: 'Number', sortable: true, minWidth: 72 },
    actionColumn
  ]

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters
  } = useCollection({
    items: invoiceRows,
    columns,
    filtering: { fields: ['id', 'plan', 'cycle', 'status'] },
    propertyFiltering: { properties, defaultQuery: props.defaultQuery },
    sorting: { defaultState: [{ id: 'billedAt', desc: true }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'billing-invoices' }
  })

  const invoicesTableEl = ref<TableExposed<BillingInvoice> | null>(null)
  const exportCsv = () => invoicesTableEl.value?.exportCsv({ filename: 'invoices.csv' })
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      title="Invoices"
      description="Every invoice on the account, with what it charged and to which card."
      size="small"
    />
    <header class="flex flex-wrap items-start gap-(--layout-group-gap)">
      <div class="flex min-w-0 grow basis-(--container-2xs)">
        <PropertyFilter
          v-bind="propertyFilterProps"
          :show-clear="loading || propertyFilterProps.totalCount > 0"
          placeholder="Filter invoices"
          aria-label="Filter invoices"
        />
      </div>
      <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
        <Tooltip
          content="Refresh"
          class="shrink-0"
        >
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :loading="loading"
            aria-label="Refresh invoices"
            @click="emit('refresh', $event)"
          />
        </Tooltip>
        <Tooltip
          content="Download CSV"
          class="shrink-0"
        >
          <IconButton
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!matchingItems.length"
            aria-label="Download CSV"
            @click="exportCsv"
          />
        </Tooltip>
        <CollectionPreferences
          v-bind="preferencesProps"
          title="Table preferences"
        />
      </div>
    </header>

    <Card
      v-if="!loading && status === 'empty'"
      key="invoices-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          :heading-level="3"
          size="medium"
          icon="az az-file"
          title="No invoices yet"
          description="Your first invoice appears here when the first billing cycle closes."
        >
          <template #actions>
            <Button
              label="How billing works"
              aria-label="How billing works (opens in a new tab)"
              variant="outline"
              size="small"
              icon="az az-external-link"
              href="https://example.com/docs/billing"
              target="_blank"
            />
          </template>
        </EmptyState>
      </template>
    </Card>

    <Card
      v-else
      key="invoices-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          ref="invoicesTableEl"
          v-bind="tableProps"
          :loading="loading"
          sortable
          :bordered="false"
          aria-label="Invoices"
        >
          <template #cell-number="{ value }">
            <span class="tabular-nums text-(--text-muted)">{{ value }}</span>
          </template>
          <template #cell-id="{ row, value }">
            <div class="flex min-w-0 flex-col">
              <span
                class="truncate tabular-nums"
                dir="ltr"
                >{{ value }}</span
              >
              <div
                v-if="row.status !== 'Paid'"
                aria-hidden="true"
                data-slot="narrow-summary"
                class="mt-(--spacing-2xs) sm:hidden"
              >
                <TableCellStatus
                  :label="row.status"
                  :severity="statusSeverity(row.status)"
                />
              </div>
            </div>
          </template>
          <template #cell-seats="{ value }">
            <span class="tabular-nums">{{ value }}</span>
          </template>
          <template #cell-billedAt="{ value }">
            <span class="tabular-nums">{{ formatDate(value) }}</span>
          </template>
          <template #cell-amount="{ value }">
            <CurrencyAmount
              :value="formatAmount(value)"
              size="small"
            />
          </template>
          <template #cell-paymentMethod="{ row, value }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <PaymentBrand
                :brand="row.brand"
                size="small"
                decorative
              />
              <span class="truncate">{{ value }}</span>
            </span>
          </template>
          <template #cell-status="{ value }">
            <TableCellStatus
              :label="value"
              :severity="statusSeverity(value)"
            />
          </template>
          <template #header-actions>
            <span class="sr-only">Actions</span>
          </template>
          <template #cell-actions="{ row }">
            <Tooltip content="Download invoice">
              <IconButton
                icon="az az-file-pdf"
                variant="outline"
                size="small"
                :href="`https://example.com/invoices/${row.id}.pdf`"
                download
                :aria-label="`Download invoice ${row.id}`"
              />
            </Tooltip>
          </template>
          <template #empty>
            <EmptyState
              :heading-level="3"
              size="small"
              icon="az az-search"
              title="No matching invoices"
              description="No invoice matches these filters."
            >
              <template #actions>
                <Button
                  label="Clear filters"
                  variant="outline"
                  size="small"
                  @click="clearFilters"
                />
              </template>
            </EmptyState>
          </template>
          <template
            v-if="matchingItems.length > 0"
            #pagination
          >
            <DataTablePagination
              v-bind="paginationProps"
              manual
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </div>
</template>
```

## `parts/billing-payment-details.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'

  import type { BillingPaymentInformation } from '../account-billing.vue'

  export interface BillingPaymentDetailsProps {
    /** Where invoices go; left out while loading or after an error. */
    paymentInformation?: BillingPaymentInformation
    /** A request is in flight. */
    loading: boolean
  }

  withDefaults(defineProps<BillingPaymentDetailsProps>(), {
    paymentInformation: undefined
  })

  const emit = defineEmits<{
    'update-payment-information': [event: MouseEvent]
  }>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      title="Payment information"
      description="Where invoices are sent, and whether the plan renews on its own."
      size="small"
    >
      <template #actions>
        <Button
          label="Update"
          variant="outline"
          size="medium"
          :disabled="loading"
          @click="(event: MouseEvent) => emit('update-payment-information', event)"
        />
      </template>
    </Subheader>
    <Card>
      <template #default>
        <KeyValueList
          :columns="4"
          :loading="loading"
          aria-label="Payment information"
        >
          <KeyValueList.Item label="Billing email">
            <span
              v-if="paymentInformation?.email"
              dir="ltr"
              >{{ paymentInformation.email }}</span
            >
          </KeyValueList.Item>
          <KeyValueList.Item label="Auto-renewal">
            <StatusIndicator
              v-if="paymentInformation"
              :severity="paymentInformation.autoRenewal ? 'success' : 'neutral'"
              :label="paymentInformation.autoRenewal ? 'On' : 'Off'"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Billing address">
            <template v-if="paymentInformation?.address">{{ paymentInformation.address }}</template>
          </KeyValueList.Item>
          <KeyValueList.Item label="Tax ID">
            <template v-if="paymentInformation?.taxId">{{ paymentInformation.taxId }}</template>
          </KeyValueList.Item>
        </KeyValueList>
      </template>
    </Card>
  </div>
</template>
```

## `parts/billing-payment-methods.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import Subheader from '@aziontech/ui/subheader'
  import { type TableColumn } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import Tag from '@aziontech/ui/tag'

  import type { BillingPaymentMethod } from '../account-billing.vue'
  import { methodLabel } from '../billing-format'

  export interface BillingPaymentMethodsProps {
    /** The cards on file. */
    methods: BillingPaymentMethod[]
    /** A request is in flight. */
    loading: boolean
  }

  defineProps<BillingPaymentMethodsProps>()

  const emit = defineEmits<{
    action: [event: Event, value: DropdownMenuItemValue, method: BillingPaymentMethod]
    'row-remove': [event: KeyboardEvent, method: BillingPaymentMethod]
    'add-payment-method': [event: MouseEvent]
  }>()

  const methodColumns: TableColumn[] = [
    {
      accessorKey: 'holder',
      header: 'Card holder',
      sortable: true,
      principal: true,
      hideable: false,
      grow: 2
    },
    { accessorKey: 'last4', header: 'Card', grow: 2, minWidth: 200 },
    { accessorKey: 'expires', header: 'Expiration date', minWidth: 140 },
    { id: 'actions', type: 'action', hideable: false }
  ]
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      title="Payment methods"
      description="Every card on the account. Invoices are charged to the default one."
      size="small"
    >
      <template #actions>
        <Button
          label="Add payment method"
          icon="az az-plus"
          variant="outline"
          size="medium"
          :disabled="loading"
          @click="(event: MouseEvent) => emit('add-payment-method', event)"
        />
      </template>
    </Subheader>
    <Card :padded="false">
      <template #default>
        <DataTable
          :data="methods"
          :columns="methodColumns"
          row-key="id"
          :loading="loading"
          sortable
          :bordered="false"
          aria-label="Payment methods"
          @row-remove="(event, method) => emit('row-remove', event, method)"
        >
          <template #cell-holder="{ row, value }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate">{{ value }}</span>
              <Tag
                v-if="row.default"
                label="Default"
                severity="success"
                size="small"
                class="shrink-0"
              />
            </span>
          </template>
          <template #cell-last4="{ row }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <PaymentBrand
                :brand="row.brand"
                size="small"
              />
              <span
                class="truncate tabular-nums"
                dir="ltr"
                >•••• {{ row.last4 }}</span
              >
            </span>
          </template>
          <template #cell-expires="{ value }">
            <span
              class="tabular-nums"
              dir="ltr"
              >{{ value }}</span
            >
          </template>
          <template #header-actions>
            <span class="sr-only">Actions</span>
          </template>
          <template #cell-actions="{ row }">
            <TableCellActions
              :name="methodLabel(row)"
              @select="(event, value) => emit('action', event, value, row)"
            >
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="default"
                  label="Set as default"
                  :disabled="row.default"
                />
              </DropdownMenu.Group>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="remove"
                  label="Remove"
                  severity="danger"
                  :disabled="row.default"
                />
              </DropdownMenu.Group>
            </TableCellActions>
          </template>
        </DataTable>
      </template>
    </Card>
  </div>
</template>
```

## `parts/billing-plan-cards.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CurrencyAmount from '@aziontech/ui/currency-amount'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import Skeleton from '@aziontech/ui/skeleton'
  import Subheader from '@aziontech/ui/subheader'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { useId } from 'vue'

  import type {
    BillingPaymentMethod,
    BillingSubscription,
    BillingUsageMetric
  } from '../account-billing.vue'
  import { formatAmount, methodLabel } from '../billing-format'

  export interface BillingPlanCardsProps {
    /** The current plan; left out while loading or after an error. */
    subscription?: BillingSubscription
    /** The card invoices are charged to. */
    defaultMethod?: BillingPaymentMethod
    /** The counters the plan bills this cycle; empty hides the usage strip. */
    usage?: BillingUsageMetric[]
    /** A request is in flight. */
    loading: boolean
    /** The account has no subscription: the card offers Choose a plan instead of the plan details. */
    noSubscription?: boolean
  }

  withDefaults(defineProps<BillingPlanCardsProps>(), {
    subscription: undefined,
    defaultMethod: undefined,
    usage: () => [],
    noSubscription: false
  })

  const emit = defineEmits<{
    'change-plan': [event: MouseEvent]
    'view-usage': [event: MouseEvent]
  }>()

  const { formatDate: formatLocaleDate } = useLocale()
  const formatDate = (value: Date): string =>
    formatLocaleDate(value, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

  const headingId = useId()
  const loadingMetrics: BillingUsageMetric[] = ['first', 'second', 'third'].map((id) => ({
    id,
    label: '',
    description: '',
    value: '',
    icon: ''
  }))
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    aria-label="Plan"
  >
    <Subheader
      title="Plan"
      description="Your subscription, what it charges next and the usage it bills."
    />

    <Card
      :padded="false"
      class="w-full"
      :aria-labelledby="headingId"
      data-testid="billing-plan-cards"
    >
      <template #default>
        <div class="@container/plan-card">
          <div
            class="grid min-w-0 grid-cols-1 gap-(--spacing-lg) p-(--spacing-md) @2xl/plan-card:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]"
          >
            <div class="flex min-w-0 items-start gap-(--spacing-sm)">
              <span
                class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border-(length:--border-width-default) border-(--border-default) bg-(--bg-canvas) text-(--text-muted)"
                aria-hidden="true"
              >
                <i class="az az-credit-card text-body-md" />
              </span>
              <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
                  <Skeleton
                    v-if="loading"
                    width="8rem"
                    height="1.25rem"
                  />
                  <template v-else>
                    <h3
                      :id="headingId"
                      class="truncate text-title-sm text-(--text-default)"
                    >
                      {{ noSubscription ? 'No plan yet' : `${subscription?.plan} plan` }}
                    </h3>
                    <Tag
                      v-if="!noSubscription"
                      label="Current plan"
                      severity="neutral"
                      size="small"
                    />
                  </template>
                </div>
                <p
                  v-if="noSubscription"
                  class="text-body-sm text-(--text-muted)"
                  data-testid="billing-plan-cards__no-subscription"
                >
                  This account has no subscription yet. Choose a plan to start deploying beyond the
                  free limits.
                </p>
                <template v-else>
                  <div class="flex min-w-0 flex-wrap items-baseline gap-(--spacing-2xs)">
                    <Skeleton
                      v-if="loading"
                      width="6rem"
                      height="1rem"
                    />
                    <template v-else-if="subscription">
                      <CurrencyAmount
                        :value="formatAmount(subscription.nextChargeAmount)"
                        size="small"
                      />
                      <span class="text-body-sm text-(--text-muted)">on the next invoice</span>
                    </template>
                  </div>
                  <p class="max-w-prose text-body-sm text-(--text-muted)">
                    The plan fee plus the usage above its limits, billed at the start of each month.
                  </p>
                </template>
              </div>
            </div>

            <KeyValueList
              v-if="!noSubscription"
              :loading="loading"
              aria-label="Subscription details"
            >
              <KeyValueList.Item label="Plan start date">
                <template v-if="subscription">{{ formatDate(subscription.startedAt) }}</template>
              </KeyValueList.Item>
              <KeyValueList.Item label="Next charge date">
                <template v-if="subscription">{{ formatDate(subscription.nextChargeAt) }}</template>
              </KeyValueList.Item>
              <KeyValueList.Item label="Payment method">
                <span
                  v-if="defaultMethod"
                  class="inline-flex min-w-0 items-center gap-(--spacing-xs)"
                >
                  <PaymentBrand
                    :brand="defaultMethod.brand"
                    size="small"
                    decorative
                  />
                  <span class="truncate">{{ methodLabel(defaultMethod) }}</span>
                </span>
              </KeyValueList.Item>
            </KeyValueList>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <p
            class="text-body-sm text-(--text-muted)"
            data-testid="billing-plan-cards__note"
          >
            {{
              noSubscription
                ? 'Plans start with the free limits and bill only what you use above them.'
                : 'Each invoice includes all usage up to the last day of the month.'
            }}
          </p>
          <Button
            :label="noSubscription ? 'Choose a plan' : 'Change plan'"
            :variant="noSubscription ? 'primary' : 'outline'"
            size="medium"
            :disabled="loading"
            @click="(event: MouseEvent) => emit('change-plan', event)"
          />
        </div>
      </template>
    </Card>

    <Card
      v-if="!noSubscription && (loading || usage.length > 0)"
      :padded="false"
      class="w-full"
      aria-label="Usage this cycle"
      data-testid="billing-plan-cards__usage"
    >
      <template #default>
        <div class="@container/usage-strip">
          <ul class="grid min-w-0 grid-cols-1 @xl/usage-strip:grid-cols-3">
            <li
              v-for="metric in loading ? loadingMetrics : usage"
              :key="metric.id"
              class="flex min-w-0 flex-col gap-(--spacing-md) border-(--border-default) border-b-(length:--border-width-default) p-(--spacing-md) last:border-b-0 @xl/usage-strip:border-b-0 @xl/usage-strip:not-first:border-s-(length:--border-width-default)"
              data-testid="billing-plan-cards__metric"
            >
              <template v-if="loading">
                <Skeleton
                  width="60%"
                  height="1rem"
                />
                <Skeleton
                  width="40%"
                  height="1.5rem"
                />
              </template>
              <template v-else>
              <div class="flex min-w-0 items-start gap-(--spacing-sm)">
                <span
                  class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border-(length:--border-width-default) border-(--border-default) bg-(--bg-canvas) text-(--text-muted)"
                  aria-hidden="true"
                >
                  <i
                    :class="metric.icon"
                    class="text-body-sm"
                  />
                </span>
                <div class="flex min-w-0 flex-col">
                  <span class="truncate text-label-md text-(--text-default)">{{ metric.label }}</span>
                  <span class="truncate text-body-sm text-(--text-muted)">
                    {{ metric.description }}
                  </span>
                </div>
              </div>
              <span class="text-amount-sm text-(--text-default)">{{ metric.value }}</span>
              </template>
            </li>
          </ul>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <p class="text-body-sm text-(--text-muted)">
            <template v-if="subscription">
              Usage counters reset on {{ formatDate(subscription.nextChargeAt) }} with the next
              billing cycle.
            </template>
          </p>
          <Button
            label="View usage"
            variant="outline"
            size="medium"
            :disabled="loading"
            @click="(event: MouseEvent) => emit('view-usage', event)"
          />
        </div>
      </template>
    </Card>
  </section>
</template>
```

## `parts/billing-plan-upgrade.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import Subheader from '@aziontech/ui/subheader'

  export interface BillingPlanUpgradeProps {
    /** A request is in flight. */
    loading: boolean
  }

  defineProps<BillingPlanUpgradeProps>()

  const enterprisePerks = [
    { icon: 'az az-chart-line', label: 'On-demand pricing' },
    { icon: 'az az-arrow-down', label: 'Cut costs with commitments' },
    { icon: 'az az-calendar', label: 'Savings Plan available' },
    { icon: 'az az-headphones', label: 'Advanced support available' },
    { icon: 'az az-gauge', label: 'Higher limits on every product' },
    { icon: 'az az-users', label: 'A named account team' }
  ]
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    aria-label="Upgrade to Enterprise"
    data-testid="billing-plan-cards__upgrade"
  >
    <Subheader
      title="Upgrade to Enterprise"
      description="Higher limits, commitments that lower the price and a support team for workloads that run at scale."
    />

    <Card
      :padded="false"
      class="w-full"
    >
      <template #default>
        <div class="@container/plan p-(--spacing-md)">
          <ul
            class="grid min-w-0 grid-cols-1 overflow-hidden rounded-(--shape-card) border-(length:--border-width-default) border-(--border-default) @xl/plan:grid-cols-2"
            data-testid="billing-plan-cards__perks"
          >
            <li
              v-for="perk in enterprisePerks"
              :key="perk.label"
              class="flex min-w-0 items-center gap-(--spacing-sm) border-(--border-default) border-b-(length:--border-width-default) px-(--spacing-sm) py-(--spacing-xs) last:border-b-0 [&:nth-child(4n)]:bg-(--bg-canvas) @max-xl/plan:[&:nth-child(4n+2)]:bg-(--bg-canvas) @xl/plan:[&:nth-child(4n+3)]:bg-(--bg-canvas) @xl/plan:even:border-s-(length:--border-width-default) @xl/plan:[&:nth-last-child(2):nth-child(odd)]:border-b-0"
            >
              <i
                :class="perk.icon"
                class="shrink-0 text-body-sm text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="min-w-0 flex-1 text-body-sm text-(--text-default)">{{ perk.label }}</span>
              <i
                class="az az-check shrink-0 text-body-sm text-(--info-mark)"
                aria-hidden="true"
              />
            </li>
          </ul>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full min-w-0 flex-wrap items-center justify-between gap-(--spacing-md)">
          <p class="text-body-sm text-(--text-muted)">
            Learn more about
            <Link
              href="https://example.com/pricing"
              target="_blank"
              inline
              label="Pricing and plans"
            />
          </p>
          <Button
            label="Contact sales"
            aria-label="Contact sales (opens in a new tab)"
            variant="primary"
            size="medium"
            href="https://example.com/contact-sales"
            target="_blank"
            :disabled="loading"
          />
        </div>
      </template>
    </Card>
  </section>
</template>
```
