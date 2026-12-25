# AccountBilling (`account/account-billing`)

> The Billing page of the account settings: a `PageHeader` with the last update, Refresh and Documentation over full-width `PageTabs` (Plan, Invoices, Payment methods). Plan follows a sectioned billing summary: a `Subheader` Plan over the plan `Card` (an icon plate, the plan name with a Current plan `Tag`, the next charge as `CurrencyAmount` and one line on what it bills, beside a stacked `KeyValueList` of plan start, next charge date and the default card with its `PaymentBrand`; a footer with what an invoice includes and Change plan, or Choose a plan when there is no subscription), a usage strip `Card` of three counters (`usage`) with a footer on when they reset and View usage (emits `view-usage`), then a `Subheader` Upgrade to Enterprise over a `Card` whose six perks sit in one framed, striped box, with a pricing `Link` and Contact sales in its footer. Invoices is one `useCollection`: the view-table `CollectionControls` row (filter, Refresh, Download CSV, preferences) over a `DataTable` with No., Invoice ID, Plan, Cycle, Seats, Billing date, Amount, Payment method, Status as `TableCellStatus` and a download `IconButton` per invoice. Payment methods shows Payment information as `KeyValueList` (billing email, auto-renewal as `StatusIndicator`, address, tax ID) with Update, which opens the Update payment information `Drawer` (billing email, auto-renewal, address, tax ID) and emits `update-payment-information` with the values on save, and a `DataTable` of cards under Add payment method, which opens a `large` card `Drawer` (a `PaymentCardForm` for number, expiry, security code and name, then Make this the default card) and emits `add-payment-method` with the card on save; both drawers lock while `saving`, keep their entries and show `saveError`, and ask before dropping typed work through `useLeaveGuard` (holder with a Default `Tag`, brand and last four, expiry, `TableCellActions` with Set as default and Remove behind a `ConfirmDialog`). Set as default and Remove with your data emit and wait: `pending` holds their toast until the page answers, and `actionError` turns it into a danger toast with Try again. A 403 shows the permission state and a 404 not found. With the sample, outcomes go through `toast`; with your data the drawers only emit and the page toasts once the request resolves. A page body for ConsoleLayout, rendered in its default slot.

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

- A. Page heading — `PageHeader`, `Tooltip`, `IconButton`, `Button` (required)
- B. Tabs — `PageTabs`, `Tabs` (required)
- C. Load failure — `Alert` (conditional)
- D. Plan card — `Card`, `Skeleton`, `Tag`, `KeyValueList`, `CurrencyAmount`, `PaymentBrand`, `Button` (required)
- E. Upgrade region — `Link`, `Button` (required below the top tier)
- F. Invoices controls — `Subheader`, `CollectionControls` (required)
- G. Invoices table — `DataTable`, `TableCellActions`, `TableCellStatus`, `useCollection` (required)
- H. No invoices and no match — `EmptyState`, `ListState` (conditional)
- I. Payment information — `StatusIndicator` (required on the Payment methods tab)
- J. Payment methods — `DropdownMenu`, `ConfirmDialog` (required on the Payment methods tab)
- K. Payment drawers — `Drawer`, `SettingsGroup`, `Field`, `Input`, `PaymentCardForm`, `Checkbox`, `Alert` (required on the Payment methods tab)
- Outcomes — through `toast`

What each part takes: [account-billing/api.md](account-billing/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it fetches nothing. `BillingProps`, `BillingInvoice`, `BillingPaymentMethod`, `BillingSubscription` and `BillingPaymentInformation` are exported from `account-billing.vue`, and `sample.ts` holds the sample plan, invoices, cards and payment information the block renders when every data prop is left out (and never while `loading` or `error` is set). Pass any of `invoices`, `paymentMethods`, `subscription` or `paymentInformation` and the block is in data mode: nothing else falls back to the sample, a missing plan shows Choose a plan, and a missing `updatedAt` hides the Updated time.

Prop: `invoices`, `paymentMethods`, `subscription`, `paymentInformation`, `updatedAt`, `defaultQuery`, `tab`, `loading`, `error`, `pending`, `actionError`, `saving`, `saveError`, `labels`.

Event: `refresh`, `retry`, `set-default`, `remove`, `change-plan`, `view-usage`, `add-payment-method`, `update-payment-information`.

Every prop, event and type, with the go-live code: [account-billing/api.md](account-billing/api.md#data).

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
- **Plan card:** `Pro Plan`, `No plan yet`, `Current Plan`, `Invoices`, `Usage`, `Change plan`, `Choose a plan`, `Each invoice includes all usage up to the last day of the month.`, `Upgrade to Enterprise`, `Learn more about`, `Pricing and plans`, `Contact sales`, `This account has no subscription yet. Choose a plan to start deploying beyond the free limits.`; facts `Plan start date`, `Next charge date`, `Next charge value`, `Payment method`.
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
- `Error` — The billing data did not load: a danger Alert with Try again replaces the tab's content; Try again loads it. A 403 shows the permission state and a 404 not found instead.
- `NoInvoices` — A new account before its first billing cycle closes, on the Invoices tab: a flush EmptyState that says when the first invoice appears.
- `NoSubscription` — An account with no plan yet: the plan card is titled No plan yet and offers a primary Choose a plan that emits change-plan.
- `NoMatch` — The Invoices tab with a Status = Overdue filter that matches no invoice: the table's empty slot is a ListState that says so and offers Clear filters.
- `PaymentMethods` — The Payment methods tab: Payment information with Update, then the cards with the default one tagged; Set as default and Remove (after confirmation) apply at once with the sample and toast, and with your data they emit and their toasts wait for the app's `pending` and `actionError`.

Each variant is the same screen in another state: `get_block("account/account-billing", { variant })`, or the file under `blocks/account/account-billing/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-billing`, or read every file on [account-billing/code.md](account-billing/code.md).

- `blocks/account/account-billing/account-billing.vue` (`Default`)
- `blocks/account/account-billing/billing-card.ts`
- `blocks/account/account-billing/billing-format.ts`
- `blocks/account/account-billing/sample.ts`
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
