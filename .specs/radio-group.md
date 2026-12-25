---
name: radio-group
category: input
structure: composition
status: implemented
spec_version: 10
template: 2
checksum: aded08a9fcdfdada3cc152408bc812a4b382af79f0a57fd1fe85eab2f2f1a70e
created: 2026-11-14
last_updated: 2026-12-25
---

# Radio Group — Component Spec

## Purpose

RadioGroup is the one "pick one of a few" component: it picks exactly one value from a short list of labelled options shown at once. The root is a `radiogroup` that owns the value (`v-model`), the shared form `name`, the group `disabled` / `required` / `invalid` state, the layout axis and the option look (`variant`), and hands them to every `RadioGroup.Item` through `provide`/`inject`; each item draws a radio circle beside its label, or, with `variant="card"`, a bordered card with an optional icon, description and trailing tag (Radix and shadcn style card radios the same way). The options are composed as `RadioGroup.Item`s, or passed as data through `options`. Because the items are native radios that share one `name`, the group is a single tab stop and the arrow keys move the selection, as the APG radio group pattern asks, with no wiring by the consumer. Before 6.0 the bare circle was `RadioButton` and the card look was `RadioCards`; both are folded in here.

## When to use

- Use RadioGroup to pick exactly one of two to seven options shown at once in a form; set `variant="card"` when each option needs an icon, a description or card weight (plans, roles). For more options use Select; to switch a view or mode in place use ToggleGroup; for the theme in app chrome use ThemeSwitcher.
- A required choice of one option among two to seven, where every option should stay visible (billing cycle, region, notification channel).
- A settings form that posts with a native `form` or `FormData`: the selected value submits under `name`.
- A choice inside a `Field` that needs the group label, description and error wired to it.

## When NOT to use

- More than about seven options, or options loaded on demand: use `Select`.
- A single on/off setting: use `Switch` or `Checkbox`.
- Several options that may all be on at once: use `Checkbox` items in a `Field.Set`.
- A compact segmented control that switches a view: use `ToggleGroup`.

## Related

- `toggle-group`: a segmented button group for switching views or filters.
- `theme-switcher`: the system / light / dark choice in app chrome.
- `select`: one value from a longer list.
- `field`: wraps the group with its title, description and error; in a `Field.Set` with no `Field` around it, the `radiogroup` takes `aria-labelledby` from the `Field.Legend` and `aria-describedby` from the set's `Field.Description` and `Field.Error`.

## Best practices

- Name the group: put it in a `Field.Set` with a `Field.Legend`, give the `Field` a `Field.Title`, or set `aria-label` on the root.
- Keep labels short and parallel, and order options by likelihood or by a natural sequence.
- Preselect a sensible option when one exists; leave it empty only when the person must choose deliberately, and then set `required`.
- Use `orientation="horizontal"` only for two or three short options; longer lists read better stacked.
- Set `name` whenever the form posts natively; without it the radios share a generated name that is still submitted.
- Do not compose radios by hand (a `Field.Label` choice card around a bare radio): every radio is a `RadioGroup.Item` inside a `RadioGroup`.
- With `variant="card"`, give options a `description` rather than a longer label, and use the `tag` slot for a price (a `CurrencyAmount`) or a "Recommended" tag; it sits at the foot of the card, so prices line up across a row. Use `orientation="horizontal"` for cards that share a row; they sit on equal columns at least 12rem wide, so every card has the same width and a short last row does not stretch.
- Pass `options` when the list is data (a plan catalog, roles from an API); the `option` slot replaces an option's label, for a custom body such as an avatar.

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

## Sub-components

- `radio-group-item/radio-group-item.vue`: one option: a `label` that wraps a native radio and the option text from its default slot. With the default `variant` the radio is drawn as a circle at the inline start; with `variant="card"` the whole label is a bordered card and the native radio covers it, invisible. It reads the group's value, `name`, `variant`, `disabled`, `required` and `invalid` from the injected context, so it takes no `v-model` and no `name` of its own; selecting it writes its `value` to the group. Props: `value: string` (required, no default), the value written to the group when this option is selected; `disabled?: boolean` (default `false`): disables this option only; `description?: string` (default `''`): one-line explanation under the label, also the radio's `aria-describedby`; `icon?: string` (default `''`): Azion icon class of a glyph before the label; `ariaLabel?: string` (default `''`): accessible name of the radio when the label alone is ambiguous or is not text. An `aria-labelledby` attribute on the item is forwarded to its radio (it does not land on the `label`), so a radio with no label text can be named by a heading elsewhere, such as a card header; `ariaLabel` wins over it. Slots: `default`, the option label; clicking it selects the option; `tag`: trailing content under the label and description; with `variant="card"` it sits at the foot of the card (the card's text column fills the card height), so the tags of cards that share a row line up whatever their description length. Test id: `<root testid>__item`, its radio `<root testid>__item__control`, label `__item__label`, description `__item__description`, icon `__item__icon`. It throws when rendered outside a `RadioGroup`. Use RadioGroup.Item only inside RadioGroup; do not compose radios by hand.

Layout:

```
packages/ui/src/components/input/radio-group/
├── radio-group.vue
├── index.ts
├── injection-key.ts
└── radio-group-item/
    └── radio-group-item.vue
```

`index.ts` attaches the item to the root as `RadioGroup.Item`. Exports: `./radio-group` > `index.ts`, `./radio-group-root` > `radio-group.vue`, `./radio-group-item` > `radio-group-item/radio-group-item.vue`.

**Context export.** `./radio-group` also exports `useRadioGroupContext` and the `RadioGroupContext` type (`composables/use-radio-group-context.ts`, `CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<RadioGroup>`.

## Props

| Prop          | Type                         | Default      | Required | JSDoc                                                                                                                                                                                                                                                                   |
| ------------- | ---------------------------- | ------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`        | `string`                     | `''`         | false    | Form field name shared by every radio; the selected value submits under it. Empty uses a generated name so the radios still group.                                                                                                                                      |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | false    | Layout axis: options stacked, or in a wrapping row. Arrow keys move the selection on both axes either way.                                                                                                                                                              |
| `variant`     | `'default' \| 'card'`        | `'default'`  | false    | Look of every option: a circle beside its label, or a bordered card for options with an icon, a description or card weight (plans, roles). `RadioGroupVariant`, exported.                                                                                               |
| `options`     | `TOption[]`                  | `[]`         | false    | Options rendered as `RadioGroup.Item` rows, in place of composed items (`TOption extends RadioGroupOption`: `{ value, label, description?, icon?, ariaLabel?, disabled? }`, exported); extra fields reach the `option` and `tag` slots. Empty renders the default slot. |
| `disabled`    | `boolean`                    | `false`      | false    | Disables every option and applies the disabled tokens.                                                                                                                                                                                                                  |
| `required`    | `boolean`                    | `false`      | false    | Requires a selection: sets `aria-required` on the group and `required` on the radios, so a native form blocks an empty submit.                                                                                                                                          |
| `readonly`    | `boolean`                    | `false`      | false    | Shows the selection but blocks changing it: the radios stay focusable and keep their selected look.                                                                                                                                                                     |
| `invalid`     | `boolean`                    | `false`      | false    | Marks the group invalid: sets `aria-invalid` on the group and on every radio.                                                                                                                                                                                           |

**Generic.** The root is generic over `TOption extends RadioGroupOption` (default `RadioGroupOption`), inferred from `options`: the `option` and `tag` slots receive `TOption`, so a plan list with a `price` field reads `option.price` with its type, and `v-model` / `update:modelValue` carry `TOption['value']`. Props stay an inline literal in `defineProps` because the root is generic; `RadioGroupProps` is exported from `injection-key.ts`.

## v-model

| Model     | Type                            | Default     | Emits               | Notes                                                                                                                               |
| --------- | ------------------------------- | ----------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `TOption['value'] \| undefined` | `undefined` | `update:modelValue` | Selected value via `defineModel` on the root. Unbound, the group keeps its own selection, starting empty. Emits the item's `value`. |

## Events

_none_

## Slots

| Slot      | Scope                                    | Notes                                                                 |
| --------- | ---------------------------------------- | --------------------------------------------------------------------- |
| `default` | —                                        | The `RadioGroup.Item`s. Not rendered while `options` is set.          |
| `option`  | `{ option: TOption; selected: boolean }` | Body of one data-driven option, in place of its label.                |
| `tag`     | `{ option: TOption; selected: boolean }` | Trailing content of one data-driven option, such as a price or a tag. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `checked`, `disabled`, `readonly`, `invalid`
- Root: `role="radiogroup"`; `data-orientation` (`vertical` | `horizontal`); `data-variant` (`default` | `card`); `data-disabled`, `data-readonly`, `data-required` and `data-invalid` mirror the group state (the `Field` state included); `aria-readonly` mirrors `readonly`.
- Item: `data-variant` mirrors the group's; `data-checked` while selected, `data-disabled` while the item or the group is disabled, `data-invalid` while the group is invalid. A card shows `var(--border-selected)` and `var(--primary-selected)` while checked, `var(--bg-hover)` on hover and the focus ring on the card itself.
- The circle: `var(--border-mark)` ring on `var(--bg-surface)`, `var(--primary)` when checked with a `var(--primary-foreground)` dot, `var(--danger-border)` when invalid, disabled tokens at 50 % opacity.
- Not states of this component: `loading`, `empty`, `error` (the `Field.Error` carries the message).
- Read-only (`readonly`) is a state of the group: every item carries `data-readonly`, keeps its checked tokens, drops the hover feedback and shows `cursor-default`; a click or an arrow key on a radio is cancelled (the click's default is prevented, so the native radio never changes) and `update:modelValue` never fires. Use it while a form saves or where a choice is locked; a choice that never changes is plain text.

## Motion & Animations

| Trigger                          | Animation / Transition                                                                       | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------- |
| hover / focus / checked (circle) | `transition-opacity duration-fast-02 ease-productive-entrance` on the hover and press layers | inline (matches catalog)                               | `motion-reduce:before:transition-none motion-reduce:after:transition-none` |
| hover / checked (card)           | `transition-colors duration-fast-02 ease-productive-entrance`                                | inline (matches catalog)                               | `motion-reduce:transition-none`                                            |

The root and the item add no motion of their own.

## Tokens

| Region                        | Token (TOKENS.md)                                                   |
| ----------------------------- | ------------------------------------------------------------------- |
| item label                    | `.text-label-sm`                                                    |
| item label color              | `var(--text-default)`                                               |
| item label color (disabled)   | `var(--text-disabled)`                                              |
| gap between circle and label  | `var(--spacing-xs)`                                                 |
| gap between options (stacked) | `var(--spacing-sm)`; `gap-6` on touch                               |
| gap between options (row)     | `var(--spacing-md)`                                                 |
| gap between cards             | `var(--spacing-xs)`                                                 |
| card border / selected        | `var(--border-default)` / `var(--border-selected)`                  |
| card fill / hover / selected  | `var(--bg-surface)` / `var(--bg-hover)` / `var(--primary-selected)` |
| card radius / padding         | `var(--shape-button)` / `var(--spacing-sm)`                         |
| card label / description      | `.text-body-sm` / `.text-body-xs` `var(--text-muted)`               |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `ring-2 ring-(--ring-color) ring-offset-1` on the focused circle, or on the whole card with `variant="card"`.
- Keyboard map (APG radio group, native radios sharing one `name`): `Tab` enters the group on the checked radio, or the first one when none is checked, and the next `Tab` leaves it; `ArrowDown` / `ArrowRight` select the next enabled option and `ArrowUp` / `ArrowLeft` the previous one, wrapping at the ends and skipping disabled options; `Space` selects the focused option. When `readonly`, `Tab` still enters the group and the arrow keys and `Space` change nothing.
- ARIA: root `role="radiogroup"` with `aria-labelledby` (the `Field.Title` ids) or the consumer's `aria-label`, `aria-describedby` (the `Field.Description` / `Field.Error` ids), `aria-required` and `aria-invalid`; each option is a native `type="radio"` input named by its wrapping `label`. No `aria-checked` on the native radios: the checked state is native.
- Contrast ≥4.5:1 for the label text, ≥3:1 for the circle, including the disabled state.
- Hit area: the whole label is clickable and answers across at least 24 px of height with a mouse and 44 px on a coarse pointer, through an invisible layer behind its text; the native input extends the same way. On a coarse pointer the options of the default variant sit 24 px apart, so two hit areas never overlap.
- WAI-ARIA patterns: `radio-group`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

No built-in strings: every visible text comes from the item slots, the `options` labels and descriptions, and the consumer's `aria-label`.

- Formatting: none

## Right-to-left

- Layout: logical utilities only (`gap-*`, flex rows that follow `dir`); the circle sits at the inline start of each label.
- Icons: none.
- Keyboard: native radios: the browser moves the selection with the arrow keys and follows `dir="rtl"` for `ArrowLeft` / `ArrowRight`.
- User data: labels are slot content; wrap domains or ids in `bdi` at the call site when needed.

## Responsive

- Container queries: none.
- Narrow (≤ 640 px or a narrow container): a horizontal group wraps onto more rows; labels wrap within their option.
- Touch: the label is the target, 44 px tall on `pointer: coarse`, with 24 px between options.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: `radio-group-root` 3.6 KB gzip (it renders the item for `options`); the item ships with the compound (`radio-group`, 3.7 KB) and its own entry (`radio-group-item`, 2.8 KB).
- Runtime budget: none: a handful of native inputs.
- Heavy parts: none.

## Examples

- Default: a stacked group bound with `v-model`, one option disabled.
- Horizontal: `orientation="horizontal"` with three short options. Justified: the axis changes the layout of the whole group.
- Disabled: the whole group disabled.
- Readonly: the whole group `readonly`, its selection kept and focusable.
- Invalid: the group inside a `Field` with `invalid` and a `Field.Error`.
- Card: `variant="card"` with `options` (description) and a `CurrencyAmount` price in the `tag` slot, aligned across the row. Justified: the card look is the second `variant` and replaces RadioCards.
- InField: the group inside `Field.Set` with a `Field.Legend`, a description and `required`. Justified: shows the Field wiring (group name, description, required) that is the reason the component exists.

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
