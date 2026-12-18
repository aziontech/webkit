# Payment Card Form

> The fields a person fills to add or replace a payment card: card number, expiration date, security code, name on card and country or region, laid out, labelled, formatted and checked in one place. The number groups its digits as the card does (4-4-4-4, 4-6-5 for American Express) and shows the network's `PaymentBrand` plate as soon as the first digits identify it; the expiration date formats as `MM / YY`; the security code expects 3 or 4 digits by brand. It renders a `fieldset` of fields, not a `form` and not the buttons, so it sits inside the form, drawer or checkout step that owns the submit, the saved card and the payment partner's notice. It replaces the card-entry form written three times in the account blocks (audit finding A8-B01-10, owner decision of 2026-12-12).

- Import: `import PaymentCardForm from '@aziontech/ui/payment-card-form'`
- Category: input · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [payment-card-form.json](payment-card-form.json)

## When to use

- A billing page, checkout drawer or onboarding step asks for a new payment card.
- A Change action on the card on file opens a form for a replacement card.
- Use PaymentCardForm when your payment partner accepts card data from your own page (or tokenizes it in the browser from your fields) and you need the number, expiration date, security code, cardholder name and country together.

## Do

- Keep the submit, Cancel and the card on file in your form; the component draws only the fields.
- Call `validate()` on submit and send nothing while it returns `false`; it focuses the first field to fix.
- Put the message your payment partner returns for one field (a declined number) in `errors`, and a message about the whole card (declined, try another card) in an `Alert` above the form.
- Set `disabled` while the card is being saved, so nobody edits what is in flight.
- Never log, store or echo the number or the security code; keep the value only until it reaches the payment partner, then reset the model.
- Show the payment partner's notice (who handles the card data) beside the form, in your own words; the component does not claim compliance for your app.

## Don’t

- Your payment partner requires its own hosted card fields (Stripe Elements, Adyen secured fields, Braintree hosted fields): render the partner's fields; keep `Field` for their labels and layout.
- Showing the card on file (brand and last four digits): `PaymentBrand` beside the text, in a row with a Change button.
- A billing address: `Input`, `Select` and `Field` in the form's own fieldset.
- A one-time code or a PIN: `OtpInput`.
- A phone number: `PhoneInput`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [payment-brand](payment-brand.md): the network plate the number field shows; reach for it alone to show a saved card.
- [field](field.md): label, description and error of each field; the form builds every field on it.
- [input](input.md): the text field behind the number, date, code and name.
- [select](select.md): the searchable country list.
- [phone-input](phone-input.md): the other formatted input; the form reads its digit-mask helpers and its region list.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `countryOptions` | `PaymentCardFormCountry[]` | `[]` | false | Countries and regions the country field offers, as `{ value, label }` with the ISO 3166-1 alpha-2 code as the value. Empty offers every region, named in the provider's locale. |
| `showCountry` | `boolean` | `true` | false | Shows the country or region field. Set it to `false` when the form collects the billing country elsewhere. |
| `errors` | `Partial<Record<PaymentCardFormField, string>>` | `{}` | false | Messages from outside the form, one per field (a number the payment partner declined). A message marks its field invalid and replaces the field's own message. |
| `legend` | `string` | `''` | false | Accessible name of the fieldset, read before the first field. Empty uses the locale catalog (`Card details`). |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Size of every field: heights small=28px, medium=32px, large=40px, matching `Input` and `Select`. |
| `disabled` | `boolean` | `false` | false | Disables every field, for example while the card is being saved. |
| `modelValue` | `PaymentCardFormValue` | `() => blankCard()` | false | Two-way value (`v-model`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `card-change` | `[summary: PaymentCardFormSummary]` | One-way snapshot, emitted on mount and whenever the brand, the last four digits or the completeness change. `PaymentCardFormSummary` is `{ brand: PaymentBrandId; last4: string; complete: boolean }`: `brand` is the network id `PaymentBrand` takes (`unknown` while none is detected), `last4` the last four digits of the number (`''` under four digits), `complete` true when every shown field passes its check. Never carries the number or the code. |

## v-model

| Model     | Type                   | Default                                                         | Emits               | Notes                                                                                                                                                                                                                                                                                                                                                     |
| --------- | ---------------------- | --------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `PaymentCardFormValue` | `{ number: '', expiry: '', code: '', holder: '', country: '' }` | `update:modelValue` | The card as typed, normalized: `number` and `code` hold digits only (no spaces), `expiry` is `MM/YY` once a year digit is typed (the month digits alone before that), `holder` is the text as typed, `country` the ISO code or `''`. Each edit emits a new object (the bound object is never mutated). Via `defineModel`, so the form also works unbound. |

## States

- Layout, in the order a card is read (Stripe Payment Element, Shopify Checkout, Adyen Card): card number; expiration date and security code side by side; name on card; country or region (unless `showCountry` is `false`). Each field is a `Field` with its label, its description slot and the lone `*` of a required field (REQ-1); country is optional and has no `*`.
- Root: `fieldset` with `data-slot="payment-card-form"`, `data-size`, `data-disabled` mirroring `disabled`, `data-brand` (the detected network id, `unknown` while none), and `data-complete` when every shown field passes.
- Fields: `data-field` `number`, `expiry`, `code`, `holder`, `country` on each `Field` (each `Field` keeps its own `data-slot="field"`); `data-invalid` on a field whose message shows.
- Number: digits only (pasted spaces, dashes and dots are dropped); grouped as the brand groups it (4-4-4-4, up to 19 digits; American Express 4-6-5, 15 digits; Diners Club 4-6-4, 14 digits); the caret keeps its place among the digits while the grouping changes, and `Backspace` just after a group space deletes the digit before it (the helpers `PhoneInput` uses, imported from `phone-input/lib/phone-mask.ts`). The number field is an `InputGroup` of the `Input` and an `InputGroup.Addon` at its inline end; the addon holds the brand mark (`PaymentBrand`, `size="small"`, decorative) without the plate's own border and fill, so the addon is the only box around it; it shows the generic card glyph until a known prefix appears (Visa, Mastercard, American Express, Diners Club, Discover, JCB, UnionPay, Elo, Hipercard; ranges in `lib/card-brand.ts`).
- Expiration date: digits only, shown as `MM / YY`; a first digit from 2 to 9 becomes `0X / `. Checked as a month from 01 to 12 that is not before the current month.
- Security code: digits only, at most 4 (3 for brands other than American Express); its description says where the code is (back of the card, or front for American Express) and changes with the brand.
- Number check: a length the brand allows and a valid Luhn checksum.
- Country list: opening it keeps the selected region where it is when it is in view; otherwise the list scrolls so the region sits at the top, under its scroll padding, as in `PhoneInput`.
- Name on card: checked as not empty after trimming.
- Invalid: a field's message is its `Field.Error`, under the field's hint (the date and the code keep their hint, as every Azion UI form does, rule `azion-ui-form`). A field shows its message after it loses focus with a value that fails its check, or after `validate()`; an empty field shows "This field is required." only after `validate()`. Editing a field clears its own message until it loses focus again. A message in `errors` wins over the field's own and stays until the parent removes it.
- Disabled: the fieldset is `disabled`, so every field, the country list and its search are disabled together.
- Loading, empty, readonly and a list state: none. The parent sets `disabled` while it saves; a saved card is shown with `PaymentBrand`, not with a read-only form; the country list's no-match state is `Select.Content`'s `ListState`.

## Accessibility

- Pattern: a native `fieldset` named by a visually hidden `legend` (`legend`, else `paymentCardForm.legend`), holding native text inputs labelled by their `Field` labels; the country field is the `Select` (APG select-only combobox with a search field).
- Visible focus: each `Input` and the `Select` trigger draw their own `focus-ring`.
- Keyboard map: `Tab` and `Shift+Tab` move through number, expiration date, security code, name on card and country in that order; typing, `Backspace`, `Delete` and the arrow keys edit the text as in any input; the country list keeps the `Select` keyboard map (arrows, typeahead, `Enter`, `Esc`). The form has no shortcut of its own, and `Enter` in a field submits the parent form natively.
- ARIA and autofill: number `inputmode="numeric"`, `autocomplete="cc-number"`; expiration date `inputmode="numeric"`, `autocomplete="cc-exp"`; security code `inputmode="numeric"`, `autocomplete="cc-csc"`; name `autocomplete="cc-name"`. Only these four text fields take part in browser autofill; the country is chosen in the `Select`, which a browser does not autofill. Inputs carry `aria-invalid`, `aria-required` and `aria-describedby` from their `Field`. No input has a `name`, so a native form post never sends card data; the parent reads the model.
- Announcements: when the detected brand changes to a known one, the shared polite announcer (`useAnnouncer`) says it once (`paymentCardForm.brandDetected`, "Visa card"); field messages are each `Field.Error`, tied to its input through `aria-describedby` and spoken by `Field.Error` itself; the form adds no live region of its own.
- Contrast: only the documented pairs of `Field`, `Input`, `Select` and `PaymentBrand`, including the disabled state.
- Touch target: each `Input` and the `Select` trigger carry their own 44 px coarse-pointer hit area.
- Extension points: `data-slot="payment-card-form"` and the `data-testid` fallback `payment-card-form` on the root, `data-field` on each `Field`, and inner parts `payment-card-form__number`, `__expiry`, `__code`, `__holder`, `__country` and `__brand`; the exported `PaymentCardFormProps`; a consumer `class` reaches the root `fieldset` through `$attrs` (Vue's fallthrough merge, no `cn`).

## Right-to-left

- Layout: logical utilities only (`gap`, `grid`, `text-start`); the date and code pair keeps its order (date first, at the inline start).
- Icons: the `PaymentBrand` plate is a logo and does not mirror; it sits at the inline end of the number field, in the `InputGroup.Addon`.
- Keyboard: no arrow key moves between fields; arrows edit the text inside each input as the browser does.
- User data: the number, the date and the code are numerals read left to right: their inputs are `dir="ltr"`, aligned to the inline start of the page (`rtl:text-end`, as `PhoneInput` does); the name input takes `dir="auto"` only while it holds text (`:dir="holder ? 'auto' : undefined"`, rule `field-direction`), so an empty field keeps its placeholder at the page's inline start; the country is a `Select` trigger, which follows the page direction.

## Internationalization

| Key                                  | English source                         | Override prop |
| ------------------------------------ | -------------------------------------- | ------------- |
| `paymentCardForm.legend`             | Card details                           | `legend`      |
| `paymentCardForm.number`             | Card number                            | —             |
| `paymentCardForm.numberPlaceholder`  | 1234 1234 1234 1234                    | —             |
| `paymentCardForm.expiry`             | Expiration date                        | —             |
| `paymentCardForm.expiryPlaceholder`  | MM / YY                                | —             |
| `paymentCardForm.expiryHint`         | Month and year, as MM/YY.              | —             |
| `paymentCardForm.code`               | Security code                          | —             |
| `paymentCardForm.codePlaceholder`    | 123                                    | —             |
| `paymentCardForm.codeHint`           | 3 digits on the back of the card.      | —             |
| `paymentCardForm.codeHintFront`      | 4 digits on the front of the card.     | —             |
| `paymentCardForm.holder`             | Name on card                           | —             |
| `paymentCardForm.country`            | Country or region                      | —             |
| `paymentCardForm.countryPlaceholder` | Select a country                       | —             |
| `paymentCardForm.countrySearch`      | Search country                         | —             |
| `paymentCardForm.noMatch`            | No country found.                      | —             |
| `paymentCardForm.required`           | This field is required.                | —             |
| `paymentCardForm.numberInvalid`      | Enter a valid card number.             | —             |
| `paymentCardForm.expiryInvalid`      | Enter the month and year as MM/YY.     | —             |
| `paymentCardForm.expiryPast`         | This card has expired.                 | —             |
| `paymentCardForm.codeInvalid`        | Enter the {count}-digit security code. | —             |
| `paymentCardForm.brandDetected`      | {brand} card                           | —             |

- Keys live in `src/locales/en/payment-card-form.ts` and in `pt-BR.ts` and `es.ts`; an app renames any of them for the whole app through `ConfigProvider` `messages` (`{ paymentCardForm: { holder: 'Cardholder name' } }`). Only the legend has a per-instance prop, because it names one form among others on a page.
- Formatting: `{count}` goes through the locale's number format (`useTranslate`); `{brand}` is the network's name as `PaymentBrand` writes it (a proper noun, not translated); country labels use `Intl.DisplayNames` and `Intl.Collator` in the provider's locale.

## Responsive

- Container queries: an inner wrapper of the root `fieldset` is the size container (`@container/payment-card-form`), so the fieldset's anonymous content box never holds the grid; from 24rem (384 px) the expiration date and the security code share a row of two columns, below it each takes the full width.
- Narrow (≤ 640 px or a narrow container): every field is full width, stacked in the order above; the brand addon stays inside the number field.
- Touch: the fields keep `Input`'s and `Select`'s coarse-pointer targets (44 px) and their 16 px typed text on a coarse pointer, so iOS does not zoom; the numeric fields open the number keyboard (`inputmode="numeric"`); no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; a 19-digit grouped number fits a 320 px field at the large size.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to add or replace the card on an account: the card fields inside a `Card`, in the form that owns Cancel and Update. The submit calls `validate()`, which shows each message and focuses the first field to fix.

File: `examples/payment-card-form/default.vue`

### Sizes

#### Sizes

The whole scale stacked: `size` sets the height of every field, small, medium and large. Match it to the fields around the form. `show-country` is off here, for a form that collects the billing country elsewhere.

File: `examples/payment-card-form/sizes.vue`

### States

#### Disabled

Use while the card is being saved: `disabled` locks every field.

File: `examples/payment-card-form/disabled.vue`

#### Error

Use when the payment partner declines the card or a field fails: `errors` carries a declined number from the payment partner and the date and code messages, so each field shows its message in the danger tone and sets `aria-invalid`. On a submit, `validate()` shows the form's own messages the same way.

File: `examples/payment-card-form/error.vue`

#### Filled

Use when the form opens on a card already typed: the network detected from the number draws its mark in the addon at the end of the card number field, here Mastercard. Type a number that starts with 4 for Visa or 34 for American Express to see the mark change.

File: `examples/payment-card-form/filled.vue`
