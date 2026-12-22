---
name: payment-card-form
category: input
structure: monolithic
status: implemented
stability: preview
spec_version: 3
template: 2
checksum: 53092bde31204e03406e82a2d9b24e08359430a9f9b2a41435e5be1ad2bdef51
created: 2026-12-12
last_updated: 2026-12-22
---

# PaymentCardForm — Component Spec

## Purpose

The fields a person fills to add or replace a payment card: card number, expiration date, security code, name on card and country or region, laid out, labelled, formatted and checked in one place. The number groups its digits as the card does (4-4-4-4, 4-6-5 for American Express) and shows the network's `PaymentBrand` plate as soon as the first digits identify it; the expiration date formats as `MM / YY`; the security code expects 3 or 4 digits by brand. It renders a `fieldset` of fields, not a `form` and not the buttons, so it sits inside the form, drawer or checkout step that owns the submit, the saved card and the payment partner's notice. It replaces the card-entry form written three times in the account blocks (audit finding A8-B01-10, owner decision of 2026-12-12).

## When to use

- A billing page, checkout drawer or onboarding step asks for a new payment card.
- A Change action on the card on file opens a form for a replacement card.
- Use PaymentCardForm when your payment partner accepts card data from your own page (or tokenizes it in the browser from your fields) and you need the number, expiration date, security code, cardholder name and country together.

## When NOT to use

- Your payment partner requires its own hosted card fields (Stripe Elements, Adyen secured fields, Braintree hosted fields): render the partner's fields; keep `Field` for their labels and layout.
- Showing the card on file (brand and last four digits): `PaymentBrand` beside the text, in a row with a Change button.
- A billing address: `Input`, `Select` and `Field` in the form's own fieldset.
- A one-time code or a PIN: `OtpInput`.
- A phone number: `PhoneInput`.

## Related

- `payment-brand`: the network plate the number field shows; reach for it alone to show a saved card.
- `field`: label, description and error of each field; the form builds every field on it.
- `input`: the text field behind the number, date, code and name.
- `select`: the searchable country list.
- `phone-input`: the other formatted input; the form reads its digit-mask helpers and its region list.

## Best practices

- Keep the submit, Cancel and the card on file in your form; the component draws only the fields.
- Call `validate()` on submit and send nothing while it returns `false`; it focuses the first field to fix.
- Put the message your payment partner returns for one field (a declined number) in `errors`, and a message about the whole card (declined, try another card) in an `Alert` above the form.
- Set `disabled` while the card is being saved, so nobody edits what is in flight.
- Never log, store or echo the number or the security code; keep the value only until it reaches the payment partner, then reset the model.
- Show the payment partner's notice (who handles the card data) beside the form, in your own words; the component does not claim compliance for your app.

## Usage

```vue
<script setup lang="ts">
  import { ref, useTemplateRef } from 'vue'
  import Button from '@aziontech/ui/button'
  import PaymentCardForm, { type PaymentCardFormValue } from '@aziontech/ui/payment-card-form'

  const card = ref<PaymentCardFormValue>({ number: '', expiry: '', code: '', holder: '', country: '' })
  const cardForm = useTemplateRef('cardForm')

  const onSubmit = () => {
    if (!cardForm.value?.validate()) return
  }
</script>

<template>
  <form
    novalidate
    @submit.prevent="onSubmit"
  >
    <PaymentCardForm
      ref="cardForm"
      v-model="card"
      size="large"
    />
    <Button
      type="submit"
      label="Update"
    />
  </form>
</template>
```

## Props

| Prop             | Type                                            | Default    | Required | JSDoc                                                                                                                                                                           |
| ---------------- | ----------------------------------------------- | ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `countryOptions` | `PaymentCardFormCountry[]`                      | `[]`       | false    | Countries and regions the country field offers, as `{ value, label }` with the ISO 3166-1 alpha-2 code as the value. Empty offers every region, named in the provider's locale. |
| `showCountry`    | `boolean`                                       | `true`     | false    | Shows the country or region field. Set it to `false` when the form collects the billing country elsewhere.                                                                      |
| `errors`         | `Partial<Record<PaymentCardFormField, string>>` | `{}`       | false    | Messages from outside the form, one per field (a number the payment partner declined). A message marks its field invalid and replaces the field's own message.                  |
| `legend`         | `string`                                        | `''`       | false    | Accessible name of the fieldset, read before the first field. Empty uses the locale catalog (`Card details`).                                                                   |
| `size`           | `'small' \| 'medium' \| 'large'`                | `'medium'` | false    | Size of every field: heights small=28px, medium=32px, large=40px, matching `Input` and `Select`.                                                                                |
| `disabled`       | `boolean`                                       | `false`    | false    | Disables every field, for example while the card is being saved.                                                                                                                |

Notes on the built-in country list: the region codes are the list `PhoneInput` already ships (every ISO 3166-1 region with a calling code, `phone-input/lib/country-data.ts`, which `HeroFormSection` and `JobPostingSection` also read); the form imports it, so the list stays in one place. The labels come from `Intl.DisplayNames` with `type: 'region'` in the provider's locale (English names from the list when the runtime has no display names), sorted with `Intl.Collator` in that locale. No country is selected at first (rule `example-data`: a blank form preselects no country).

Exported types: `PaymentCardFormProps`, `PaymentCardFormValue` (`{ number: string; expiry: string; code: string; holder: string; country: string }`), `PaymentCardFormField` (`'number' | 'expiry' | 'code' | 'holder' | 'country'`), `PaymentCardFormCountry` (`{ value: string; label: string }`), `PaymentCardFormSummary` (see `card-change`) and `PaymentCardFormSize`. The detected brand is typed with `PaymentBrand`'s own `PaymentBrandId`.

## v-model

| Model     | Type                   | Default                                                         | Emits               | Notes                                                                                                                                                                                                                                                                                                                                                     |
| --------- | ---------------------- | --------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `PaymentCardFormValue` | `{ number: '', expiry: '', code: '', holder: '', country: '' }` | `update:modelValue` | The card as typed, normalized: `number` and `code` hold digits only (no spaces), `expiry` is `MM/YY` once a year digit is typed (the month digits alone before that), `holder` is the text as typed, `country` the ISO code or `''`. Each edit emits a new object (the bound object is never mutated). Via `defineModel`, so the form also works unbound. |

## Events

| Event         | Payload                             | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `card-change` | `[summary: PaymentCardFormSummary]` | One-way snapshot, emitted on mount and whenever the brand, the last four digits or the completeness change. `PaymentCardFormSummary` is `{ brand: PaymentBrandId; last4: string; complete: boolean }`: `brand` is the network id `PaymentBrand` takes (`unknown` while none is detected), `last4` the last four digits of the number (`''` under four digits), `complete` true when every shown field passes its check. Never carries the number or the code. |

## Slots

_none_

## Exposed

| Member       | Signature       | Notes                                                                                                                                                                           |
| ------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `validate()` | `() => boolean` | Checks every shown field, shows each field's message, moves focus to the first invalid field (the shared `focusFirstInvalid`) and returns whether the card is valid.            |
| `reset()`    | `() => void`    | Clears the messages and the touched state of every field (the model is the parent's; set it to a blank card beside the call). Call it when the form opens again or is canceled. |
| `focus()`    | `() => void`    | Moves focus to the card number field, for a Change action that opens the form.                                                                                                  |

The three functions exist because the checks run on a submit the parent owns and focus must move into the form when it opens; no internal state is exposed (`contributing/rules/root-element.md` § 3).

## States

- Layout, in the order a card is read (Stripe Payment Element, Shopify Checkout, Adyen Card): card number; expiration date and security code side by side; name on card; country or region (unless `showCountry` is `false`). Each field is a `Field` with its label, its description slot and the lone `*` of a required field (REQ-1); country is optional and has no `*`.
- Root: `fieldset` with `data-slot="payment-card-form"`, `data-size`, `data-disabled` mirroring `disabled`, `data-brand` (the detected network id, `unknown` while none), and `data-complete` when every shown field passes.
- Fields: `data-field` `number`, `expiry`, `code`, `holder`, `country` on each `Field` (each `Field` keeps its own `data-slot="field"`); `data-invalid` on a field whose message shows.
- Number: digits only (pasted spaces, dashes and dots are dropped); grouped as the brand groups it (4-4-4-4, up to 19 digits; American Express 4-6-5, 15 digits; Diners Club 4-6-4, 14 digits); the caret keeps its place among the digits while the grouping changes, `Backspace` just after a group space deletes the digit before it and `Delete` just before one deletes the digit after it (the helpers `PhoneInput` uses, imported from `phone-input/lib/phone-mask.ts`). The number field is an `InputGroup` of the `Input` and an `InputGroup.Addon` at its inline end; the addon holds the brand mark (`PaymentBrand`, `size="small"`, decorative) without the plate's own border and fill, so the addon is the only box around it; it shows the generic card glyph until a known prefix appears (Visa, Mastercard, American Express, Diners Club, Discover, JCB, UnionPay, Elo, Hipercard; ranges in `lib/card-brand.ts`).
- Expiration date: digits only, shown as `MM / YY`; a first digit from 2 to 9 becomes `0X / `, and so does a `1` followed by a separator. A date that is pasted, autofilled or typed with a four-digit year keeps the last two digits (`12/2027` and `122027` give `12 / 27`, `1/27` gives `01 / 27`). `Backspace` and `Delete` step over the `/`. Checked as a month from 01 to 12 that is not before the current month.
- Security code: digits only, at most 4 (3 for brands other than American Express); its description says where the code is (back of the card, or front for American Express) and changes with the brand.
- Number check: a length the brand allows and a valid Luhn checksum.
- Country list: opening it keeps the selected region where it is when it is in view; otherwise the list scrolls so the region sits at the top, under its scroll padding, as in `PhoneInput`.
- Name on card: checked as not empty after trimming.
- Invalid: a field's message is its `Field.Error`, under the field's hint (the date and the code keep their hint, as every Azion UI form does, rule `azion-ui-form`). A field shows its message after it loses focus with a value that fails its check, or after `validate()`; an empty field shows "This field is required." only after `validate()`. Editing a field clears its own message until it loses focus again. A message in `errors` wins over the field's own and stays until the parent removes it.
- Disabled: the fieldset is `disabled`, so every field, the country list and its search are disabled together.
- Loading, empty, readonly and a list state: none. The parent sets `disabled` while it saves; a saved card is shown with `PaymentBrand`, not with a read-only form; the country list's no-match state is `Select.Content`'s `ListState`.

## Motion & Animations

_none_: motion is owned by `Input` (colour transitions) and `Select` (the list opening and closing).

## Tokens

| Region                       | Token (TOKENS.md)            |
| ---------------------------- | ---------------------------- |
| gap between fields (block)   | `var(--spacing-lg)`          |
| gap between date and code    | `var(--spacing-lg)`          |
| field text, labels, messages | owned by `Field` and `Input` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Pattern: a native `fieldset` named by a visually hidden `legend` (`legend`, else `paymentCardForm.legend`), holding native text inputs labelled by their `Field` labels; the country field is the `Select` (APG select-only combobox with a search field).
- Visible focus: each `Input` and the `Select` trigger draw their own `focus-ring`.
- Keyboard map: `Tab` and `Shift+Tab` move through number, expiration date, security code, name on card and country in that order; typing, `Backspace`, `Delete` and the arrow keys edit the text as in any input; the country list keeps the `Select` keyboard map (arrows, typeahead, `Enter`, `Esc`). The form has no shortcut of its own, and `Enter` in a field submits the parent form natively.
- ARIA and autofill: number `inputmode="numeric"`, `autocomplete="cc-number"`; expiration date `inputmode="numeric"`, `autocomplete="cc-exp"`; security code `inputmode="numeric"`, `autocomplete="cc-csc"`; name `autocomplete="cc-name"`. Only these four text fields take part in browser autofill; the country is chosen in the `Select`, which a browser does not autofill. Inputs carry `aria-invalid`, `aria-required` and `aria-describedby` from their `Field`. No input has a `name`, so a native form post never sends card data; the parent reads the model.
- Announcements: when the detected brand changes to a known one, the shared polite announcer (`useAnnouncer`) says it once (`paymentCardForm.brandDetected`, "Visa card"); field messages are each `Field.Error`, tied to its input through `aria-describedby` and spoken by `Field.Error` itself; the form adds no live region of its own.
- Contrast: only the documented pairs of `Field`, `Input`, `Select` and `PaymentBrand`, including the disabled state.
- Touch target: each `Input` and the `Select` trigger carry their own 44 px coarse-pointer hit area.
- Extension points: `data-slot="payment-card-form"` and the `data-testid` fallback `payment-card-form` on the root, `data-field` on each `Field`, and inner parts `payment-card-form__number`, `__expiry`, `__code`, `__holder`, `__country` and `__brand`; the exported `PaymentCardFormProps`; a consumer `class` reaches the root `fieldset` through `$attrs` (Vue's fallthrough merge, no `cn`).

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

## Right-to-left

- Layout: logical utilities only (`gap`, `grid`, `text-start`); the date and code pair keeps its order (date first, at the inline start).
- Icons: the `PaymentBrand` plate is a logo and does not mirror; it sits at the inline end of the number field, in the `InputGroup.Addon`.
- Keyboard: no arrow key moves between fields; arrows edit the text inside each input as the browser does.
- User data: the number, the date and the code are numerals read left to right: their inputs are `dir="ltr"`, aligned to the inline start of the page (`rtl:text-end`, as `PhoneInput` does); the name input takes `dir="auto"` only while it holds text (`:dir="holder ? 'auto' : undefined"`, rule `field-direction`), so an empty field keeps its placeholder at the page's inline start; the country is a `Select` trigger, which follows the page direction.

## Responsive

- Container queries: an inner wrapper of the root `fieldset` is the size container (`@container/payment-card-form`), so the fieldset's anonymous content box never holds the grid; from 24rem (384 px) the expiration date and the security code share a row of two columns, below it each takes the full width.
- Narrow (≤ 640 px or a narrow container): every field is full width, stacked in the order above; the brand addon stays inside the number field.
- Touch: the fields keep `Input`'s and `Select`'s coarse-pointer targets (44 px) and their 16 px typed text on a coarse pointer, so iOS does not zoom; the numeric fields open the number keyboard (`inputmode="numeric"`); no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; a 19-digit grouped number fits a 320 px field at the large size.

## Performance

- Bundle budget: 51.5 KB gzip for `./payment-card-form` (measured 50.4 KB: `Select` with its search, `Field`, `Input`, `PaymentBrand` with its nine brand marks, and the region list and mask helpers it reads from `PhoneInput`); it is the `.size-limit.json` entry. With `showCountry` set to `false` the `Select` is still in the bundle; an app that never shows the country pays for it, which the budget accepts as one component.
- Runtime budget: a keystroke formats, detects the brand and emits within one frame (under 4 ms on the CI runner); the country list opens with its 245 regions as fast as `PhoneInput`'s list (`Select`'s chunked mounting).
- Heavy parts: none; no flag sprite (the country list shows names only), no new dependency (`Intl` and the existing components).

## Examples

- Default: the form inside a `Card` with a Cancel and an Update button below it, the submit calling `validate()`; file `default.vue`.
- Filled: a card already typed, so the addon shows the detected network's mark (Mastercard); file `filled.vue`.
- Sizes: the three sizes stacked, one form per size.
- Disabled: the form with `disabled` set, as while a card is saved.
- Error: the invalid state on a half-filled card, its messages passed in `errors` (a declined number from the payment partner, a missing date, a short code), so the example does not move focus on load as `validate()` would; file `error.vue`.

## Constraints — DO NOT

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
