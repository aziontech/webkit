---
title: "Radio Group"
description: "RadioGroup is the one \"pick one of a few\" component: it picks exactly one value from a short list of labelled options shown at once."
import: "@aziontech/ui/radio-group"
structure: composition
stability: ga
url: https://design.azion.run/components/radio-group
md_url: https://design.azion.run/components/radio-group.md
json_url: https://design.azion.run/components/radio-group.json
---

# Radio Group

> RadioGroup is the one "pick one of a few" component: it picks exactly one value from a short list of labelled options shown at once. The root is a `radiogroup` that owns the value (`v-model`), the shared form `name`, the group `disabled` / `required` / `invalid` state, the layout axis and the option look (`variant`), and hands them to every `RadioGroup.Item` through `provide`/`inject`; each item draws a radio circle beside its label, or, with `variant="card"`, a bordered card with an optional icon, description and trailing tag (Radix and shadcn style card radios the same way).

- Import (dot notation): `import RadioGroup from '@aziontech/ui/radio-group'`
- Root only (tree-shakeable): `import RadioGroupRoot from '@aziontech/ui/radio-group-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [radio-group.json](radio-group.json)

The options are composed as `RadioGroup.Item`s, or passed as data through `options`. Because the items are native radios that share one `name`, the group is a single tab stop and the arrow keys move the selection, as the APG radio group pattern asks, with no wiring by the consumer. Before 6.0 the bare circle was `RadioButton` and the card look was `RadioCards`; both are folded in here.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Examples](#examples)

## Usage

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import RadioGroup from '@aziontech/ui/radio-group'

  const cycle = ref('monthly')
</script>

<template>
  <RadioGroup
    v-model="cycle"
    name="billing-cycle"
    aria-label="Billing cycle"
  >
    <RadioGroup.Item value="monthly">Monthly</RadioGroup.Item>
    <RadioGroup.Item value="yearly">Yearly</RadioGroup.Item>
    <RadioGroup.Item
      value="custom"
      disabled
    >
      Custom contract
    </RadioGroup.Item>
  </RadioGroup>
</template>
```

Card options from data:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import RadioGroup from '@aziontech/ui/radio-group'

  const plan = ref('pro')
  const plans = [
    { value: 'free', label: 'Free', description: 'For side projects.' },
    { value: 'pro', label: 'Pro', description: 'For production apps.' }
  ]
</script>

<template>
  <RadioGroup
    v-model="plan"
    variant="card"
    orientation="horizontal"
    :options="plans"
    aria-label="Plan"
  />
</template>
```

Tree-shaking alternative: the standalone root and the item from their own entries:

```vue
<script setup lang="ts">
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import RadioGroupItem from '@aziontech/ui/radio-group-item'
</script>
```

## When to use

- Use RadioGroup to pick exactly one of two to seven options shown at once in a form; set `variant="card"` when each option needs an icon, a description or card weight (plans, roles). For more options use Select; to switch a view or mode in place use ToggleGroup; for the theme in app chrome use ThemeSwitcher.
- A required choice of one option among two to seven, where every option should stay visible (billing cycle, region, notification channel).
- A settings form that posts with a native `form` or `FormData`: the selected value submits under `name`.
- A choice inside a `Field` that needs the group label, description and error wired to it.

## When not to use

- More than about seven options, or options loaded on demand: use `Select`.
- A single on/off setting: use `Switch` or `Checkbox`.
- Several options that may all be on at once: use `Checkbox` items in a `Field.Set`.
- A compact segmented control that switches a view: use `ToggleGroup`.

## Do

- Name the group: put it in a `Field.Set` with a `Field.Legend`, give the `Field` a `Field.Title`, or set `aria-label` on the root.
- Keep labels short and parallel, and order options by likelihood or by a natural sequence.
- Preselect a sensible option when one exists; leave it empty only when the person must choose deliberately, and then set `required`.
- Use `orientation="horizontal"` only for two or three short options; longer lists read better stacked.
- Set `name` whenever the form posts natively; without it the radios share a generated name that is still submitted.
- Do not compose radios by hand (a `Field.Label` choice card around a bare radio): every radio is a `RadioGroup.Item` inside a `RadioGroup`.
- With `variant="card"`, give options a `description` rather than a longer label, and use the `tag` slot for a price (a `CurrencyAmount`) or a "Recommended" tag; it sits at the foot of the card, so prices line up across a row. Use `orientation="horizontal"` for cards that share a row; they sit on equal columns at least 12rem wide, so every card has the same width and a short last row does not stretch.
- Pass `options` when the list is data (a plan catalog, roles from an API); the `option` slot replaces an option's label, for a custom body such as an avatar.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `items` is now `options`.
- `kind` is now `variant`.

## Related

- [toggle-group](toggle-group.md): a segmented button group for switching views or filters.
- [theme-switcher](theme-switcher.md): the system / light / dark choice in app chrome.
- [select](select.md): one value from a longer list.
- [field](field.md): wraps the group with its title, description and error; in a `Field.Set` with no `Field` around it, the `radiogroup` takes `aria-labelledby` from the `Field.Legend` and `aria-describedby` from the set's `Field.Description` and `Field.Error`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `''` | Form field name shared by every radio; the selected value submits under it. Empty uses a generated name so the radios still group. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Layout axis: options stacked, or in a wrapping row. Arrow keys move the selection on both axes either way. |
| `variant` | `'default' \| 'card'` | `'default'` | Look of every option: a circle beside its label, or a bordered card for options with an icon, a description or card weight (plans, roles). `RadioGroupVariant`, exported. |
| `options` | `TOption[]` | `[]` | Options rendered as `RadioGroup.Item` rows, in place of composed items (`TOption extends RadioGroupOption`: `{ value, label, description?, icon?, ariaLabel?, disabled? }`, exported); extra fields reach the `option` and `tag` slots. Empty renders the default slot. |
| `disabled` | `boolean` | `false` | Disables every option and applies the disabled tokens. |
| `required` | `boolean` | `false` | Requires a selection: sets `aria-required` on the group and `required` on the radios, so a native form blocks an empty submit. |
| `readonly` | `boolean` | `false` | Shows the selection but blocks changing it: the radios stay focusable and keep their selected look. |
| `invalid` | `boolean` | `false` | Marks the group invalid: sets `aria-invalid` on the group and on every radio. |

Two-way values (`v-model`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The `RadioGroup.Item`s. Not rendered while `options` is set. |
| `option` | { option: TOption; selected: boolean } | Body of one data-driven option, in place of its label. |
| `tag` | { option: TOption; selected: boolean } | Trailing content of one data-driven option, such as a price or a tag. |

`index.ts` attaches the item to the root as `RadioGroup.Item`. Exports: `./radio-group` > `index.ts`, `./radio-group-root` > `radio-group.vue`, `./radio-group-item` > `radio-group-item/radio-group-item.vue`.

**Context export.** `./radio-group` also exports `useRadioGroupContext` and the `RadioGroupContext` type, so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<RadioGroup>`.

### RadioGroup.Item

Import: `import RadioGroupItem from '@aziontech/ui/radio-group-item'`

one option: a `label` that wraps a native radio and the option text from its default slot. With the default `variant` the radio is drawn as a circle at the inline start; with `variant="card"` the whole label is a bordered card and the native radio covers it, invisible. It reads the group's value, `name`, `variant`, `disabled`, `required` and `invalid` from the injected context, so it takes no `v-model` and no `name` of its own; selecting it writes its `value` to the group. Props: `value: string` (required, no default), the value written to the group when this option is selected; `disabled?: boolean` (default `false`): disables this option only; `description?: string` (default `''`): one-line explanation under the label, also the radio's `aria-describedby`; `icon?: string` (default `''`): Azion icon class of a glyph before the label; `ariaLabel?: string` (default `''`): accessible name of the radio when the label alone is ambiguous or is not text. An `aria-labelledby` attribute on the item is forwarded to its radio (it does not land on the `label`), so a radio with no label text can be named by a heading elsewhere, such as a card header; `ariaLabel` wins over it. Slots: `default`, the option label; clicking it selects the option; `tag`: trailing content under the label and description; with `variant="card"` it sits at the foot of the card (the card's text column fills the card height), so the tags of cards that share a row line up whatever their description length. Test id: `<root testid>__item`, its radio `<root testid>__item__control`, label `__item__label`, description `__item__description`, icon `__item__icon`. It throws when rendered outside a `RadioGroup`. Use RadioGroup.Item only inside RadioGroup; do not compose radios by hand.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` |  | **Required.** Value written to the group when this option is selected. |
| `disabled` | `boolean` | `false` | Disables this option only. |
| `description` | `string` | `''` | One-line explanation under the label; it also describes the radio to assistive tech. |
| `icon` | `string` | `''` | Azion icon class of a glyph before the label. Empty renders none. |
| `ariaLabel` | `string` | `''` | Accessible name of the radio when the label alone is ambiguous or is not text. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `TOption['value'] \| undefined` | `undefined` | `update:modelValue` | Selected value via `defineModel` on the root. Unbound, the group keeps its own selection, starting empty. Emits the item's `value`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `checked`, `disabled`, `readonly`, `invalid`
- Root: `role="radiogroup"`; `data-orientation` (`vertical` | `horizontal`); `data-variant` (`default` | `card`); `data-disabled`, `data-readonly`, `data-required` and `data-invalid` mirror the group state (the `Field` state included); `aria-readonly` mirrors `readonly`.
- Not states of this component: `loading`, `empty`, `error` (the `Field.Error` carries the message).
- Read-only (`readonly`) is a state of the group: every item carries `data-readonly`, keeps its checked tokens, drops the hover feedback and shows `cursor-default`; a click or an arrow key on a radio is cancelled (the click's default is prevented, so the native radio never changes) and `update:modelValue` never fires. Use it while a form saves or where a choice is locked; a choice that never changes is plain text.

## Accessibility

- Keyboard map (APG radio group, native radios sharing one `name`): `Tab` enters the group on the checked radio, or the first one when none is checked, and the next `Tab` leaves it; `ArrowDown` / `ArrowRight` select the next enabled option and `ArrowUp` / `ArrowLeft` the previous one, wrapping at the ends and skipping disabled options; `Space` selects the focused option. When `readonly`, `Tab` still enters the group and the arrow keys and `Space` change nothing.
- ARIA: root `role="radiogroup"` with `aria-labelledby` (the `Field.Title` ids) or the consumer's `aria-label`, `aria-describedby` (the `Field.Description` / `Field.Error` ids), `aria-required` and `aria-invalid`; each option is a native `type="radio"` input named by its wrapping `label`. No `aria-checked` on the native radios: the checked state is native.
- Hit area: the whole label is clickable and answers across at least 24 px of height with a mouse and 44 px on a coarse pointer, through an invisible layer behind its text; the native input extends the same way. On a coarse pointer the options of the default variant sit 24 px apart, so two hit areas never overlap.
- WAI-ARIA patterns: `radio-group`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: none.
- Keyboard: native radios: the browser moves the selection with the arrow keys and follows `dir="rtl"` for `ArrowLeft` / `ArrowRight`.
- User data: labels are slot content; wrap domains or ids in `bdi` at the call site when needed.

## Responsive

- Container queries: none.
- Narrow (≤ 640 px or a narrow container): a horizontal group wraps onto more rows; labels wrap within their option.
- Touch: the label is the target, 44 px tall on `pointer: coarse`, with 24 px between options.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use to pick exactly one of a few short options, such as a billing cycle: a stacked group bound with `v-model`, one tab stop, the arrow keys move the selection, and the disabled option is skipped.

File: `examples/radio-group/default.vue`

#### Card

Use when each option needs a description or card weight, such as plans or roles: `variant="card"` with `options` draws each option as a bordered card, and the `tag` slot adds a `CurrencyAmount` price that sits at the foot of the card, so every price lines up across the row whatever the description length. The cards share a row that wraps.

File: `examples/radio-group/card.vue`

### States

#### Disabled

Use when the choice cannot change right now: `disabled` on the group disables every option and keeps the selection visible.

File: `examples/radio-group/disabled.vue`

#### Readonly

Use when the person may see the choice but someone else sets it: `readonly` keeps the selection and the focus, and a click or an arrow key changes nothing. The description says who sets it.

File: `examples/radio-group/readonly.vue`

#### Invalid

Use when a required choice was left empty: the enclosing `Field`'s `invalid` sets `aria-invalid` on the group and every radio, and `Field.Error` says what to choose and describes the group.

File: `examples/radio-group/invalid.vue`

### Layout

#### Horizontal

Use for two or three short options that read well in a row, such as a protocol: `orientation="horizontal"` lays them in a row that wraps in a narrow container.

File: `examples/radio-group/horizontal.vue`

### Compositions

#### In field

Use in a form: inside `Field.Set` the legend names the group, the description describes it, and `required` on the group makes a native form refuse an empty submit; the value posts under `name`.

File: `examples/radio-group/in-field.vue`
