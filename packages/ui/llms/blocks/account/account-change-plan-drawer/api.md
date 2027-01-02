# AccountChangePlanDrawer API (`account/account-change-plan-drawer`)

> The sections of [AccountChangePlanDrawer](../account-change-plan-drawer.md) this page holds in full: Building blocks.

## Building blocks

### A. Trigger and actions — `Button` (required)

`Change plan` (outlined) opens the drawer. A page that already has its own Change plan control (the Billing page's Subscription Plan card) passes `:show-trigger="false"` and opens the drawer through `v-model:open`, so the page shows one Change plan button, never two. In each plan card one large action in the card footer: the upgrade is `primary`, the rest `outline`. The current plan shows no button, because its `Current plan` tag already says so. In the upgrade drawer: Change, Cancel and Update on the payment method, and the footer's Cancel and Upgrade (`type="submit"`, `:loading` while submitting).

### B. Drawer — `Drawer` (required)

Two drawers, both `side="end"`, `size="large"`. The upgrade drawer opens on top of the plan drawer and, on success, closes both. Each reset to Yearly and to the account's address when reopened.

### C. Drawer panel — `DrawerContent` (required)

The panel that holds header, body and footer, with an accessible name taken from its title. It mounts each drawer at the document root, so the upgrade drawer stacks over the plan drawer, and dims the page behind it with its own overlay.

### D. Drawer header — `PanelHeader` (required)

Holds the title at the top of each drawer, and the drawer adds its close button at the end, so the drawer can be left without scrolling to the footer.

### E. Title — `DrawerTitle` (required)

Names the task: `Change plan`, `Upgrade to Pro`. It labels the drawer for assistive technology.

### F. Body — `PanelBody` (required)

The scrolling body of each drawer, between header and footer. Its layout follows the drawer's own width (`@container` on the body, `@md` / `@3xl` variants), never the viewport: a large drawer is 40% of the screen, at least 512px, so the plan cards stack one to a row, Free, Pro, Enterprise, each the full width of the body, and from the `@md` container width a card splits into the price and its details at the start and the feature list beside it (a two-to-a-row grid leaves the third tier alone on its row and squeezes every card), the upgrade body opens on the charge (plan, period and total) and lists What's included after the form, so what you pay is on the first screen, and the two-field form rows start at `@md`. A wider surface gets What's included as a side column at the end at `@3xl`; below `@md` each plan card puts the features under the price.

### G. Description — `DrawerDescription` (plan drawer)

Says why the user is here before the cards: `Compare what each tier includes before moving the account onto it.`

### H. Billing period — `ToggleGroup` (required)

`Monthly` or `Yearly`, `aria-label="Billing period"`, defaulting to Yearly. In the plan drawer it reprices the cards; in the upgrade drawer it sits in the Summary card's header and switches the charge rows.

### I. Plan — `Card` (required)

One per tier, and every tier has the same head: the plan name as the card title (`text-title-sm`, sentence case, never a spaced uppercase eyebrow), the `Current Plan` `Tag` beside it on the current tier, then the price in the body font with tabular numbers (`text-heading-md tabular-nums`) and its period in muted body text, the details line, and a `PlanFeatureList` headed by what it builds on (`All Free features, plus:`). The marketing `PricingCard`, with its eyebrow, stays on the public pricing bands.

### J. Divider — `Separator` (required)

Above the pricing links and above the Total row.

### K. Pricing links — `Link` (required)

`Learn more about pricing` and `Compare plans`, small, opening in a new tab.

### L. Sections — `Card` (required)

Flush cards for Summary (Due today at checkout, the rows, then Total), Payment method and Address information.

### M. Field — `Field` (required)

Each control of the address (country, postal code, state, city, line 2) sits in a `Field` with its `Field.Label`.

### N. Text value — `Input` (required)

The address lines, with `postal-code`, `address-line1` and `address-line2` autocomplete.

### O. Choice — `Select` (required)

Country and state.

### P. Notices — `Alert` (required)

`severity="info"`, `size="small"`, under the card fields: the data goes to a PCI-compliant partner. A declined card adds a `danger` `Alert` at the top of the Payment method card and focus moves to the card number; the decline is about the whole card, so no field turns invalid.

### Q. Same address — `Checkbox` (required)

`Use the same information as my account`, checked by default; unchecking clears the address fields for a different billing address.

### R. Footer — `PanelFooter` (required)

Cancel and Upgrade, side by side from `md`, full width below.

### S. Card brand — `PaymentBrand` (required)

The plate before the card on file in the Payment method section, named after the brand; after Update it shows the brand `PaymentCardForm` detected.

### T. Included features — `PlanFeatureList` (required)

What's included in the upgrade drawer, under its visible heading: one check per feature, with the usage allowance as the label and the overage price as its description. Do not hand-write the list with your own check icons. The plan cards use the same `PlanFeatureList`, so every feature list in the flow reads the same.

### U. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ Enter to submit, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### V. New card — `PaymentCardForm` (required)

After Change, the new card in the order people read a card: number; expiration date and security code side by side; name on card; country or region. It owns the fields, the masks, the brand plate in the number field, the `cc-*` autocomplete, the checks and their messages. Update and Upgrade call its `validate()`, Change and a decline call its `focus()`, and the brand it detects becomes the plate of the card on file once Update keeps the card.

### Outcomes — through `toast`

A failure no section owns (the payment service did not answer) is `toast.error` with Try again, and the drawer stays open with the entries kept; a successful upgrade closes both drawers and toasts `The account was upgraded to Pro.` This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.
