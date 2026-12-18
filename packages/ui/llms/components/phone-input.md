# Phone Input

> International phone-number control: an `InputGroup` with a searchable country `Select` on the left (the closed trigger shows the selected country's flag, its name and, at the end, its dial code, like a row of the list) and a `type="tel"` input on the right that applies the selected country's mask as the user types and accepts exactly the lengths that country allows. Two v-models (`v-model` for the national digits, `v-model:country` for the ISO 3166-1 alpha-2 code) carry the editable state; the one-way `phone-change` event hands the form the full E.164 number and whether it is complete. It carries no label or helper text: wrap it in a `Field` (`Field.Label` + `PhoneInput` + `Field.Description`), and it picks up `id`, `aria-describedby`, `invalid`, `disabled` and `required` from the Field.

- Import: `import PhoneInput from '@aziontech/ui/phone-input'`
- Category: input · Surface: app · Structure: monolithic
- API as JSON: [phone-input.json](phone-input.json)

## When to use

- International phone entry where the user picks a country and types the national number with that country's mask.
- Forms that need the full E.164 number and whether it is complete, without per-country length rules in the form.

## Do

- Put it in a `Field` with a `Field.Label`; the label targets the tel input.
- `v-model` holds the national digits only; read `number` from the `phone-change` payload when you need the E.164 value.
- Use `complete` from `phone-change` to decide `invalid` and the `Field.Error` on submit; the control shows no incomplete-number message of its own.
- The field starts on the United States. Set `default-country` to start on another country (an ISO 3166-1 alpha-2 code from `countries`), or bind `v-model:country` when the form owns the country.
- `searchPlaceholder` and `noMatch` default to the locale catalog (`phoneInput.search`, `phoneInput.noMatch`); pass your own copy only to reword them.

## Don’t

- The value may include characters the masks reject (extensions, free-form notes): use `input`.
- The input needs addons other than the dial code: use `input-group` and compose it yourself.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [field](field.md): wraps the control with its label, description and error.
- [input-group](input-group.md): the container this control renders around the dial-code select and the input.
- [select](select.md): the dial-code picker inside the group.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `countries` | `PhoneInputCountry[]` | `(built-in list — see Notes)` | false | Countries offered by the dial-code Select. When omitted, uses the built-in list of every region, in alphabetical order. |
| `defaultCountry` | `string` | `'US'` | false | ISO 3166-1 alpha-2 code of the country selected at first, while `v-model:country` is empty. A code missing from `countries` falls back to US, then to the first country of the list. |
| `placeholder` | `string` | `''` | false | Placeholder of the tel input; empty shows none (never the national mask, per the example-data rule). |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Size forwarded to the InputGroup and the dial-code Select trigger. Heights: small=28px, medium=32px, large=40px. |
| `disabled` | `boolean` | `false` | false | Disables both the dial-code Select and the internal input. |
| `readonly` | `boolean` | `false` | false | Marks the internal input read-only; dial-code Select is also disabled while readonly. |
| `required` | `boolean` | `false` | false | Sets required and aria-required on the phone number input; it draws no border of its own. |
| `invalid` | `boolean` | `false` | false | Applies the invalid border on the InputGroup and sets aria-invalid on the input. |
| `name` | `string` | `''` | false | Form field name. Set, a hidden input submits the full E.164 number (dial code followed by the digits, empty while there are none) under this name; the visible input carries no name, so a native `form` never posts a national number without its country. |
| `searchPlaceholder` | `string` | `''` | false | Placeholder of the search box that filters the dial-code list. Empty uses the locale catalog (`Search country`). |
| `noMatch` | `string` | `''` | false | Shown in the dial-code list, and announced, when no country matches the search. Empty uses the locale catalog (`No country found.`). |
| `modelValue` | `string` | `''` | false | Two-way value (`v-model`). |
| `country` | `string` | `''` | false | Two-way value (`v-model:country`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `phone-change` | `[value: PhoneInputValue]` | One-way snapshot of the number, emitted once on mount and again whenever the digits or the country change. `PhoneInputValue` (exported from the component) is `{ country: string; dialCode: string; digits: string; number: string; complete: boolean }`: `number` is the full E.164 number (`dialCode + digits`, e.g. `'+14155550100'`; `''` while empty) and `complete` is true when the digit count is one the selected country allows. Not a v-model — the field never reads it back. |

## v-model

| Model             | Type     | Default | Emits               | Notes                                                                                                                                                                                                                                                                                                                                      |
| ----------------- | -------- | ------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model`         | `string` | `''`    | `update:modelValue` | National number as **digits only**, without dial code and without mask characters (e.g. `'4155550100'`). Updates on input when the digits change, and when a country switch truncates digits beyond the new country's capacity. Via `defineModel`, so the field also works unbound.                                                        |
| `v-model:country` | `string` | `''`    | `update:country`    | ISO 3166-1 alpha-2 code of the selected country (e.g. `'US'`, `'GB'`, `'BR'`). While it is empty (`''`) the field shows `defaultCountry`. Drives the flag, name and dial code shown in the `Select` trigger and the masks applied to the input. Via `defineModel`, so picking a country works even when the consumer binds only `v-model`. |

## States

- Visual states delegated to `InputGroup`: `default`, `hover`, `focus-within`, `invalid`, `required`, `disabled`.
- `invalid`, `disabled` and `required` combine the prop with the enclosing `Field`.
- The dial-code `Select` is disabled whenever the control is `disabled` **or** `readonly`.
- The closed trigger mirrors a row of the list: the country's flag in the trigger's `#leading` slot, its name as the value (truncated with an ellipsis when the trigger is narrow), and its dial code in muted text in the trigger's `#trailing` slot at the inline end, which never shrinks. The country part sizes to its content and takes at most 60% of the field, so the number keeps at least 40%.
- Narrow fields: the root is a size container (`@container/phone-input`); below 21rem (336px) the trigger hides the country name (`data-slot="value"`) and shows only the flag and the dial code, so phones from 320 to 430px keep room to type the number. The open list always shows the full names, and the trigger keeps its accessible name.
- Opening the list: the selected country is the active option. When it is already in view the list does not scroll; otherwise the list scrolls so the selected country sits at the top of the list, under its scroll padding, never centred.
- Completeness is reported through `phone-change`, never rendered.
- Searching the dial-code list announces the outcome through the shared polite live region (`useAnnouncer`): the number of countries that match (`phoneInput.results`). When none does, the list hands `noMatch` to `SelectContent`, whose shared `ListState` shows the no-match line outside the `listbox` and announces it once; the control draws no no-match row of its own.
- Parts carry `data-slot`: `input` (the tel input), `flag` and `dial-code` (the closed trigger); the no-match line is the `ListState` of the list (`select-content__list-state`).
- The value logic (selected country, mask, E.164 snapshot, digit cap) lives in `composables/use-phone-input-value.ts`, the country list in `lib/country-data.ts` and the mask functions in `lib/phone-mask.ts`; `PhoneInputValue` and `PhoneInputCountry` are still exported from the component.
- The flag sprite (`country-flags.png`, about 80 KB) loads with a dynamic `import()` after the field mounts in the browser (never on the server), so the closed trigger can show the selected flag; until it arrives the flag boxes stay blank. It is one shared request for every PhoneInput on the page.

## Accessibility

- Visible focus: the `InputGroup` focus-within ring.
- Keyboard map: `Tab` moves from the dial-code `Select` to the tel input; inside the `Select`, arrows navigate, typing filters, `Enter` picks and returns focus to the input, `Esc` closes. In the tel input the caret keeps its place among the digits while the mask reformats (an edit in the middle does not jump to the end), and `Backspace` just after a mask literal (`-`, `)`, a space) deletes the digit before it.
- ARIA: the tel input has `type="tel"`, `inputmode="tel"`, `autocomplete="tel-national"`, `aria-invalid`, `aria-required`, the `id` / `aria-describedby` of the enclosing `Field`, and the consumer's `aria-label` / `aria-labelledby` when it sits outside a `Field` (they name the number field, never the wrapper); the dial-code trigger has `aria-label="Country dial code"` (`phoneInput.dialCode`). The control provides an empty Field context below it so the inner search input never takes the field id.
- Contrast ≥4.5:1 for input and dial-code text.
- Touch target: the field is drawn 28 / 32 / 40 px tall by `size`; on a coarse pointer the number field carries an invisible `aria-hidden` layer (`data-slot="touch-target"`, shown only under `pointer-coarse:`) that extends its hit area to at least 44 px tall past the `InputGroup` frame, and a press on it focuses the field (not when disabled). The dial-code trigger carries the `Select` trigger's own touch target.
- Direction: the tel input, each option's dial code and the closed trigger's dial code (a `dir="ltr"` span in the trigger's `#trailing` slot) render left-to-right, so a number and its `+` keep their order on a right-to-left page; the typed number still aligns to the inline start of the page (`rtl:text-end`, which resolves against the input's own `ltr` direction).

## Responsive

- Touch: on coarse pointers (`pointer-coarse:`) the typed text steps up to 16 px (`text-body-md`; `text-label-code-lg` in the code face), so iOS Safari does not zoom the page when the field takes focus; fine pointers keep the dense size.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a required phone number in a form, inside a `Field`: the trigger shows the selected country and its dial code, the list filters as you type, and `phone-change` hands over the E.164 number and whether it is complete.

File: `examples/phone-input/default.vue`

### Sizes

#### Sizes

The whole scale side by side: `size` small (28px), medium (32px, the default) and large (40px), forwarded to the dial-code trigger. Match it to the fields around it.

File: `examples/phone-input/sizes.vue`

### States

#### Disabled

Use while the form saves or when the number cannot change: the enclosing `Field`'s `disabled` disables the dial-code list and the number together.

File: `examples/phone-input/disabled.vue`

#### Readonly

Use when the person may read the number but someone else sets it: `readonly` keeps the number focusable and copyable, and the dial-code list cannot open. The description says who sets it.

File: `examples/phone-input/readonly.vue`

#### Invalid

Use when the number is incomplete: the enclosing `Field`'s `invalid` draws the danger border and sets `aria-invalid`, and `Field.Error` says how many digits the country needs.

File: `examples/phone-input/invalid.vue`

### Behavior

#### Default country

Use when most people who fill the form live in one country: `default-country` starts the field on it (here the United Kingdom) without binding `v-model:country`. The field starts on the United States when it is not set.

File: `examples/phone-input/default-country.vue`

#### Optional

Use for a phone number the person may skip: no `required`, no marker. It may stay empty, but a started number must be complete (`phone-change` reports `complete`).

File: `examples/phone-input/optional.vue`
