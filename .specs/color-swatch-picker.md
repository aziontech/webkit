---
name: color-swatch-picker
category: input
structure: monolithic
status: implemented
stability: preview
spec_version: 2
template: 2
checksum: 65e790e3f95a9ccc1e98ff29cfb853d0a59d478bf18587abcddea84cb278eff7
created: 2026-12-09
last_updated: 2026-12-18
---

# Color Swatch Picker — Component Spec

## Purpose

ColorSwatchPicker picks one colour from a short, fixed set of swatches: the accent of an organization or a project in onboarding and in general settings, the colour of a label or a workspace avatar. Each swatch is a round fill of the colour the consumer passes in `options` (`{ value, label, color }`), so the component holds no palette of its own. It renders a horizontal `RadioGroup` root in its `card` variant (whose 8 px gap keeps six swatches in one 256 px settings column; the variant styles only `RadioGroup.Item`, which the swatches do not use), which owns the group role, the shared form `name`, the Field wiring and the `disabled`, `readonly`, `required` and `invalid` states, and draws each swatch as a private part that reads the group through `useRadioGroupContext` (the context RadioGroup exports for custom items), with a native radio covering it. `RadioGroup.Item` draws a circle beside a label or a card, never a colour fill, so the swatch is its own part. Each swatch is named by its label (a colour is never announced by its fill alone), and the chosen swatch draws a ring around it, a change of shape, so the choice reads without colour vision. React Aria's ColorSwatchPicker and the accent pickers of Linear, GitHub and Notion work the same way; a free colour picker (hue, saturation, a hex field) is a different component.

## When to use

- Use ColorSwatchPicker to choose one colour from up to about twelve set swatches (an accent, a label colour, an avatar colour); for a choice that is not a colour use RadioGroup, and for the theme use ThemePicker.
- An accent colour step in onboarding, or an accent row in organization settings.

## When NOT to use

- Any colour the person must type or fine-tune (a hex value, a gradient): a free colour picker is not part of Azion UI.
- A choice that is not a colour: use `radio-group`.
- The light, dark or system theme: use `theme-picker` or `theme-switcher`.

## Related

- `radio-group`: ColorSwatchPicker renders its root and builds its swatches on `useRadioGroupContext`, so the keyboard, form and Field behaviour are RadioGroup's.
- `theme-picker`: the theme choice of the same settings section, built the same way.
- `settings-row`: the row a ColorSwatchPicker sits in on a settings page.

## Best practices

- Give every option a plain `label` ("Blue", "Orange"); it names the radio and stays the same in every theme.
- Pass colours that read on both themes, at 3:1 against the canvas: the `--chart-series-*` tokens work for a sample, but an app that sets its own chart palette re-colours them, so a stored accent should map to a colour the app owns.
- Keep the set short and ordered by hue; six to eight swatches read best. The names are not shown on screen, so when the name matters, say it in the row description.
- Preselect the current colour; leave the group empty only when the person must choose, and then set `required`.
- Inside a `SettingsRow`, pass `aria-label` equal to the row title; inside a `Field`, the `Field.Label` names the group.

## Usage

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import ColorSwatchPicker, { type ColorSwatchPickerOption } from '@aziontech/ui/color-swatch-picker'

  const accent = ref('blue')
  const colors: ColorSwatchPickerOption[] = [
    { value: 'blue', label: 'Blue', color: 'var(--chart-series-1)' },
    { value: 'orange', label: 'Orange', color: 'var(--chart-series-4)' }
  ]
</script>

<template>
  <ColorSwatchPicker
    v-model="accent"
    :options="colors"
    aria-label="Accent color"
  />
</template>
```

## Props

| Prop       | Type                        | Default | Required | JSDoc                                                                                                                                            |
| ---------- | --------------------------- | ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `options`  | `ColorSwatchPickerOption[]` | `[]`    | false    | The swatches, in order: `{ value, label, color, disabled? }` (`ColorSwatchPickerOption`, exported); `color` is any CSS colour, `label` names it. |
| `name`     | `string`                    | `''`    | false    | Form field name shared by every swatch; the chosen value submits under it. Empty uses a generated name.                                          |
| `disabled` | `boolean`                   | `false` | false    | Disables every swatch and applies the disabled look.                                                                                             |
| `readonly` | `boolean`                   | `false` | false    | Shows the chosen swatch but blocks changing it; the swatches stay focusable.                                                                     |
| `required` | `boolean`                   | `false` | false    | Requires a choice: `aria-required` on the group and `required` on the radios, so a native form blocks an empty submit.                           |
| `invalid`  | `boolean`                   | `false` | false    | Marks the group invalid: `aria-invalid` on the group and the radios, and the danger ring on every swatch.                                        |

## v-model

| Model     | Type                  | Default     | Emits               | Notes                                                                                                     |
| --------- | --------------------- | ----------- | ------------------- | --------------------------------------------------------------------------------------------------------- |
| `v-model` | `string \| undefined` | `undefined` | `update:modelValue` | The `value` of the chosen swatch, through `defineModel`; `undefined` while none is chosen, as RadioGroup. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover`, `focus-visible`, `checked`, `disabled`, `readonly`, `invalid`.
- Each swatch is a `label` with `data-value`, `data-checked` when chosen, `data-disabled` when it or the group is disabled, `data-readonly` and `data-invalid`; the root is the RadioGroup root, with `data-disabled`, `data-readonly`, `data-required` and `data-invalid`.
- The swatch `label` is a 36 px circle with a 2 px transparent border and 4 px padding around a 24 px fill. Chosen, the border is `--text-default`; on hover it is `--border-default`; invalid and not chosen, it is `--danger-border`.
- Readonly: the chosen ring stays, hover draws nothing and the cursor is the default one. Disabled: the swatch is drawn at half opacity, shows the not-allowed cursor and does not respond.
- The fill is the option's `color`, set as an inline `background-color`, with a hairline `--border-default` edge inside it so a pale colour still shows.
- `invalid` and `required` also come from a wrapping `Field`: the swatch part reads them through `useFieldControl`, as `RadioGroup.Item` does, so a Field error draws the danger ring.
- Not states of this component: `loading`, `empty` (no options renders an empty group), `error`.
- Extension points: the consumer `class` reaches the root; the root carries `data-slot="color-swatch-picker"`, each swatch `data-slot="color-swatch-picker-swatch"`; `ColorSwatchPickerProps` and `ColorSwatchPickerOption` are exported. Test ids: the root `color-swatch-picker`, each swatch `color-swatch-picker__swatch` (with its `data-value`), its radio `color-swatch-picker__control`, its fill `color-swatch-picker__fill`.

## Motion & Animations

| Trigger                | Animation / Transition                                        | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ---------------------- | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover / selection ring | `transition-colors duration-fast-02 ease-productive-entrance` | semantic (`animate.js`)                                | `motion-reduce:transition-none` |

## Tokens

| Region               | Token (TOKENS.md)                                                    |
| -------------------- | -------------------------------------------------------------------- |
| swatch fill          | the option's `color` (consumer data)                                 |
| swatch edge          | `var(--border-default)`                                              |
| chosen ring          | `var(--text-default)` (2 px border)                                  |
| hover ring           | `var(--border-default)`                                              |
| invalid ring         | `var(--danger-border)`                                               |
| ring padding         | `var(--spacing-2xs)`                                                 |
| gap between swatches | RadioGroup's `card` gap: `var(--spacing-xs)` across and between rows |
| focus ring           | `var(--ring-color)`                                                  |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the swatch `label` draws `ring-2 ring-(--ring-color)` outside its 2 px border while its radio has keyboard focus (`has-[:focus-visible]`), with no coloured offset, so it reads on a card and on the canvas.
- Keyboard map: `Tab` moves focus into the group, on the chosen swatch (or the first); `ArrowRight`/`ArrowDown` choose the next swatch and `ArrowLeft`/`ArrowUp` the previous one, wrapping and skipping disabled swatches; `Space` chooses the focused swatch; `Tab` and `Shift+Tab` leave the group; a disabled group is skipped by `Tab`; under `readonly` the arrows move focus without changing the choice.
- ARIA: the root is the RadioGroup `role="radiogroup"`, named by the `Field.Label` through `aria-labelledby` or by the consumer's `aria-label` (there is no built-in name: a colour group always has a context, such as "Accent color"), described by the Field's description and error through `aria-describedby`, with `aria-required`, `aria-invalid` and `aria-readonly`. Each swatch is a native `input type="radio"` with `aria-label` from the option's `label`, `required` and `aria-invalid`; the fill is `aria-hidden`. No tooltip: it would repeat the name the radio already announces.
- Contrast: the chosen ring is `--text-default` on `--bg-canvas` and `--bg-surface` (well over 3:1); the shape change marks the choice without colour (WCAG 1.4.1). The swatch fills are consumer data; Best practices ask for 3:1 against the canvas. A disabled swatch is an inactive component, exempt from the contrast minimum (WCAG 1.4.3).
- `motion-reduce:transition-none` on every transition.
- Touch target: each swatch is 36 px; on a coarse pointer it grows to 44 px (`pointer-coarse:size-11`) and the invisible radio covers it, so every hit area is 44 × 44 px and neighbours never overlap.
- WAI-ARIA patterns: `radio-group`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

No built-in strings: the group name comes from the Field or the consumer's `aria-label`, and the swatch names from `options[].label`.

- Formatting: none.

## Right-to-left

- Layout: logical utilities only; the swatches flow from the inline start, so the order mirrors under `dir="rtl"`.
- Icons: none.
- Keyboard: `ArrowRight` moves to the next swatch in left-to-right and to the previous one in right-to-left (`onNativeRadioKeydown` reads the direction).
- User data: the labels are consumer text and are only announced.

## Responsive

- Container queries: none: the RadioGroup root wraps its row.
- Narrow (≤ 640 px or a narrow container): the row wraps onto a second line; the swatch size does not change.
- Touch: the swatch is 36 px on a fine pointer and 44 px on `pointer: coarse`; no hover-only affordance (hover only draws a ring).
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: 4.5 KB gzip for `./color-swatch-picker` (the swatch part and the RadioGroup root); the `.size-limit.json` entry is the measured size plus about 5 % headroom.
- Runtime budget: none: a short static list.
- Heavy parts: none.

## Examples

- Default (`default.vue`): eight swatches with Blue chosen, named by `aria-label`, ordered by hue: Orange (`--chart-series-4`), Lime (`--chart-series-7`), Teal (`--chart-series-2`), Cyan (`--chart-series-5`), Blue (`--chart-series-1`), Indigo (`--chart-series-6`), Violet (`--chart-series-3`), Fuchsia (`--chart-series-8`).
- Disabled (`disabled.vue`): `disabled`.
- Readonly (`readonly.vue`): `readonly`, the chosen ring kept and the choice fixed.
- Theme colors (`theme-colors.vue`): the values are theme tokens (`var(--primary)`, `var(--info-mark)`, `var(--success-mark)`, `var(--warning-mark)`, `var(--danger-mark)`, `var(--text-muted)`), so the swatches follow the light and dark themes; justified because it is the only example whose palette is not the chart series.
- With field set (`with-field-set.vue`): the picker in a form, captioned by a nested `Field.Set` with `Field.Legend type="label"` beside a display name `Field`; justified because it shows the form placement.
- With settings row (`with-settings-row.vue`): the picker in a `SettingsRow` titled Accent color, with `aria-label` bound to the title, on a `Card`, the way organization settings place it; justified because it shows the row placement.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Variants + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Variants/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
