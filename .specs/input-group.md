---
name: input-group
category: input
structure: composition
status: implemented
spec_version: 15
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3714-10802
  node_id: 3714:10802
checksum: e001ac122defc70c0182977f82b6c8d6cb23440a9bf987590d5ce47be05c1355
created: 2026-07-01
last_updated: 2026-12-22
---

# InputGroup — Component Spec

## Purpose

Composition container that joins an input primitive with any number of adjacent controls (buttons, selects, static addons) into a single visual field (an input group, as other UI kits call it). The root only orchestrates: it draws the outer border, the `focus-within` ring, and applies inline Tailwind child-selectors so the first child rounds only on the left, the last only on the right, and internal borders collapse between siblings. Everything else is a **child**: the middle input is a raw `<input>` in the root's `default` slot; sibling controls (`<Button>`, `<Select>`, `<Input>`, or an `<InputGroup.Addon>` for static text like `https://` / `.com` / `$`) are dropped in directly alongside it. This is a breaking change from v3: the `#left` and `#right` named slots are gone, their static-text role moves to `<InputGroup.Addon>`, and their interactive role is served by placing the real component (`Button`, `Select`) as a direct child. Consumers therefore never wrap `Button`/`Select` in an inner `<div>`: the root's child selectors do that job.

## When to use

- A text input that needs static prefix or suffix content inside the same border (`https://`, `.com`, a currency symbol).
- An input joined to a control: a search field with a trailing `button`, an amount with a leading currency `select`.

## When NOT to use

- A phone number with a dial code: use `phone-input`.
- A single input with only a decorative icon: use `input` and its `iconLeft` / `iconRight` slots.

## Related

- `field`: wrap the group in a `Field` for a label and description/error; `InputGroup.Input` takes the field's id, `aria-describedby` and state, and the root takes `invalid` / `disabled` / `required` from it.
- `phone-input`: input group with a dial-code select and a per-country mask.
- `input`: the single-field primitive with icon slots.

## Best practices

- Put static text and icons in `InputGroup.Addon`; place real controls (`button`, `select`) as direct children with no wrapper `div`.
- Set the same `size` on the group and on its child controls so heights line up.
- `disabled` and `invalid` on the group reach every field control inside (`InputGroup.Input`, `Input`, `Select` and the other controls that read the Field context); a `Button` or `IconButton` in the group needs its own `disabled`. `required` only mirrors to `data-required` on the group; set it on the input or on the enclosing `Field`, whose label carries the Required marker. Inside a `Field`, the Field's state reaches the root and the controls the same way.
- Use `InputGroup.Input` for the middle input: it is borderless, picks up the enclosing `Field`'s wiring, and spares the long raw-`<input>` class string. An `Input` placed in the group loses its own border and radius (the group reads its `data-slot="input"`), so the group's frame and its dividers stay the only lines: the group never doubles a line.
- The root is `role="group"`; label the inner input itself, or give the group an `aria-label`.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  // Compound — leads the docs, dot-notation
  import InputGroup from '@aziontech/ui/input-group'
  import Button from '@aziontech/ui/button'
  import Select from '@aziontech/ui/select'
  import Field from '@aziontech/ui/field'

  const domain = ref('')
  const url = ref('')
  const amount = ref('')
  const currency = ref('USD')
</script>

<template>
  <!-- Inside a Field: InputGroup.Input takes the label, description and state -->
  <Field invalid>
    <Field.Label>Domain</Field.Label>
    <InputGroup>
      <InputGroup.Addon>https://</InputGroup.Addon>
      <InputGroup.Input
        v-model="domain"
        placeholder="example"
      />
      <InputGroup.Addon>.com</InputGroup.Addon>
    </InputGroup>
    <Field.Error>Enter a domain you own.</Field.Error>
  </Field>

  <!-- Static addons flanking a middle input -->
  <InputGroup>
    <InputGroup.Addon>https://</InputGroup.Addon>
    <input
      v-model="url"
      placeholder="domain"
      class="w-full h-full bg-(--bg-surface) border-0 outline-none focus:ring-0 px-(--spacing-md) text-label-sm text-(--text-default) placeholder:text-(--text-muted)"
    />
    <InputGroup.Addon>.com</InputGroup.Addon>
  </InputGroup>

  <!-- Select on the left, input on the right -->
  <InputGroup>
    <Select
      v-model="currency"
      placeholder="USD"
    />
    <input
      v-model="amount"
      placeholder="0.00"
      class="w-full h-full bg-(--bg-surface) border-0 outline-none focus:ring-0 px-(--spacing-md) text-label-sm text-(--text-default) placeholder:text-(--text-muted)"
    />
  </InputGroup>

  <!-- Input + trailing Button -->
  <InputGroup :invalid="false">
    <input
      v-model="url"
      placeholder="search"
      class="w-full h-full bg-(--bg-surface) border-0 outline-none focus:ring-0 px-(--spacing-md) text-label-sm text-(--text-default) placeholder:text-(--text-muted)"
    />
    <Button
      label="Search"
      variant="primary"
    />
  </InputGroup>
</template>
```

Standalone (tree-shakeable) imports: for consumers who want only the root or a specific sub-component:

```vue
<script setup>
  import InputGroup from '@aziontech/ui/input-group-root'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupInput from '@aziontech/ui/input-group-input'
</script>
```

## Sub-components

Folder layout:

```
packages/ui/src/components/input/input-group/
├── input-group.vue                      # root
├── input-group-addon/
│   └── input-group-addon.vue            # <InputGroup.Addon>
├── input-group-input/
│   └── input-group-input.vue            # <InputGroup.Input>
└── index.ts                             # compound wire-up (Object.assign)
```

Public members of the compound:

| Member               | Attached name           | Standalone export                 | Purpose                                                                                                                            |
| -------------------- | ----------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Root                 | — (the compound itself) | `@aziontech/ui/input-group-root`  | The container. Orchestrates borders, seams, focus ring, and states.                                                                |
| `<InputGroup.Addon>` | `Addon`                 | `@aziontech/ui/input-group-addon` | Static-content island (icon, text like `https://`, `.com`, `$`) rendered with the darker `--bg-canvas` fill and muted text.        |
| `<InputGroup.Input>` | `Input`                 | `@aziontech/ui/input-group-input` | Borderless middle `<input>`, with the same inline padding as `Input` (`--spacing-sm`). Props: `modelValue` (`''`), `type` (`'text' | 'email' | 'number' | 'password'`, default `'text'`: the restricted set of `Input`, plus `password`to mask a secret value that a reveal control in an addon toggles back to`text`), `placeholder` (`''`), `autocomplete`, `disabled`, `readonly`, `required`, `invalid`(all`false`); emits `update:modelValue`. Reads `id`, `aria-describedby`, `invalid`, `disabled`and`required`from an enclosing`Field` (an explicit prop/attribute wins). |

The root reads `invalid`, `disabled` and `required` from an enclosing `Field` too, OR-ed with its own props, so a `Field`'s state styles the whole group. The root then provides the Field context to its children with `invalid` and `disabled` OR-ed with the group's own (the parent Field's id, description, title, `required` and `readonly` pass through), so the group's state reaches the controls inside.

## Props

Root props:

| Prop       | Type                             | Default    | Required | JSDoc                                                                                                                                                                                                                                         |
| ---------- | -------------------------------- | ---------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `size`     | `'small' \| 'medium' \| 'large'` | `'medium'` | false    | Size token; affects the root's height and inner addon padding. Heights: small=28px, medium=32px, large=40px. Matches the sibling input primitives (`Input`, `Select`) — set the same `size` on child controls to keep them visually aligned.  |
| `invalid`  | `boolean`                        | `false`    | false    | Renders the error border and marks the field controls inside invalid (`aria-invalid` on the input, never on the `role="group"` root, where ARIA does not allow it).                                                                           |
| `required` | `boolean`                        | `false`    | false    | Mirrors to `data-required` on the group and draws no border of its own. `aria-required` is not allowed on `role="group"`, so the required state belongs on the input (`InputGroup.Input` reads it from the Field).                            |
| `disabled` | `boolean`                        | `false`    | false    | Renders the disabled visual, sets `aria-disabled="true"` on the root and disables the field controls inside (`InputGroup.Input`, `Input`, `Select`, …) through the Field context. A `Button` or `IconButton` inside needs its own `disabled`. |

`InputGroup.Addon` props: _none_, the sub-component is a pure presentational span whose content is the default slot. `v-bind="$attrs"` on its root lets the consumer pass `data-testid`, `aria-hidden`, `class` (merged via `cn`), etc.

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | On the **root**: the full row of children in visual order — any mix of `<InputGroup.Addon>`, `<Button>`, `<Select>`, `<Input>`, raw `<input>`. Order in the template is the order rendered left-to-right. On **`<InputGroup.Addon>`**: the addon content — text (`https://`, `.com`, `$`), an Azion icon `<i>`, or any small inline node; kept short by convention (long content breaks the fixed row height). |

## States

- Visual states on root: `default`, `hover`, `focus-within`, `invalid`, `required`, `disabled`
- `data-size` mirrors the `size` prop and drives the root height (`small`=`--height-control-sm`, `medium`=`--height-control-md`, `large`=`--height-control-lg`); every direct child is capped at the root height (`max-h-full`), so a child left at a larger size cannot stick out of the frame
- Only one focus indicator is visible at a time. When a field or any control other than an icon button holds focus, the group draws the single ring on its root (`has-[:focus-visible:not([data-slot=icon-button])]`), and the inner primitives' own rings are suppressed (`[&_:not([data-slot=icon-button])]:focus-visible:!ring-0`, the same for `focus-within`). When an icon button inside the group (a direct `IconButton` or `CopyButton`, or the reveal button of a `PasswordInput`) holds keyboard focus, the group draws no ring and the button draws its own 2px ring inset in its square (`ring-inset`, no offset), so the ring is never clipped by the frame and says which cell is focused.
- `data-invalid` mirrors the `invalid` prop; `aria-invalid` lands on the controls inside, not on the root
- `data-required` mirrors the `required` prop (no `aria-required` on the group root)
- `data-disabled` mirrors the `disabled` prop; sets `aria-disabled="true"`
- Border semantics mirror `input` (independent, not compound):
  - `data-invalid` > `var(--danger-border)`
- Hover (only when not focus-within, not invalid, not disabled): `border-(--border-strong)`
- Focus: 2-ring at `var(--ring-color)` with `var(--bg-canvas)` offset while a field or a non-icon control is focused (suppressed when `data-disabled`); an icon button cell draws its own inset ring instead
- Disabled: `bg-(--bg-disabled)`, `text-(--text-disabled)`, `cursor-not-allowed`, hover ignored, focus-within ring suppressed
- Child seams (applied by the root via Tailwind child selectors):
  - `[&>*:first-child]:rounded-s-[calc(var(--shape-control)-1px)]` and `[&>*:not(:first-child)]:rounded-s-none`
  - `[&>*:nth-last-child(2)]:rounded-e-[calc(var(--shape-control)-1px)]` and `[&>*:not(:nth-last-child(-n+2))]:rounded-e-none` (the last child is the root's own touch-target layer, so the last slot child is the second to last)
  - The inner radius is the frame's `--shape-control` less its 1px border, so a fill at an end follows the inside of the frame's corner exactly.
  - `[&>*:not(:nth-last-child(-n+2))]:border-r-(color:--border-default) [&>*:not(:nth-last-child(-n+2))]:border-r`: a single vertical seam between adjacent children, drawn on the left child so child components keep their own left border intact
  - Square icon cell: a `CopyButton` or `IconButton` placed as a direct child takes the full inner height (`h-full`) and `aspect-square`, and the CopyButton's tooltip wrapper and button fill it (`size-full`), whatever `size` the button itself takes. With the seam and the group's own border as its edges, the cell is an exact square as tall as the inside of the frame: 26×26 at `small`, 30×30 at `medium`, 38×38 at `large`, flush to the frame on three sides and to the single seam on the fourth.
  - Nested icon cell: an `IconButton` that is a direct child of a group child (the reveal button of a `PasswordInput`) takes the same square (`h-full aspect-square`), drops its own radius (`rounded-none`) and the child's end padding goes to zero, so it sits flush against the seam; when its child is the group's last slot child, it takes the inner end radius. Its hover and press fills (`::before`, `::after`, `inset-0`) cover exactly that square.
  - Child components' own outer borders remain: the root's outer border sits on top, so double lines are avoided by the child selector removing the _inner-facing_ border only
- No clip: the root does not set `overflow`, so the `aria-hidden` touch-target layers of the controls inside (`data-slot="touch-target"`, shown under `pointer-coarse:`) reach the 44 px hit height past the frame. Instead of being clipped to the rounded frame, fills stay inside it by rounding: the outer corners of the first and last child take the frame's inner radius, `--shape-control` less the 1px border (`!` so a child `Button` cannot override them), and every control inside a child (`button`, `a`, `[role=combobox]`, `[data-slot=input]`) and every wrapper between them takes `rounded-[inherit]`, so a hover or selected fill follows the frame's corner.

## Motion & Animations

| Trigger                                                | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover / focus-within / invalid / required state change | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                  | Token (TOKENS.md)                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| root surface            | `var(--bg-surface)`                                                                        |
| root border (default)   | `var(--border-default)`                                                                    |
| root border (hover)     | `var(--border-strong)`                                                                     |
| root border (invalid)   | `var(--danger-border)`                                                                     |
| root surface (disabled) | `var(--bg-disabled)`                                                                       |
| root text (disabled)    | `var(--text-disabled)`                                                                     |
| root border width       | `border` (Tailwind utility)                                                                |
| root shape              | `var(--shape-control)`                                                                     |
| root height (small)     | `--height-control-sm` (Tailwind utility)                                                                   |
| root height (medium)    | `--height-control-md` (Tailwind utility)                                                                   |
| root height (large)     | `--height-control-lg` (Tailwind utility)                                                                  |
| focus ring              | `var(--ring-color)`                                                                        |
| focus ring offset       | `var(--bg-canvas)`                                                                         |
| child seam              | `border-r border-(color:--border-default)` (applied via `[&>*:not(:last-child)]:border-r`) |
| addon surface           | `var(--bg-canvas)`                                                                         |
| addon text              | `var(--text-muted)`                                                                        |
| addon (disabled)        | transparent, so the root's disabled surface shows; text `var(--text-disabled)`             |
| addon padding.x         | `var(--spacing-md)`                                                                        |
| addon typography        | `.text-label-sm`                                                                           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the root shows a ring (`ring-2 ring-(--ring-color) ring-offset-2 ring-offset-(--bg-canvas)`) while the middle input or a control other than an icon button has focus (`:focus-visible`). An icon button cell shows its own 2px ring inset in its square instead, and the group shows none, so exactly one indicator marks the focused part. Suppressed when `data-disabled` is present.
- Keyboard map: `Tab` moves through the children in DOM order. No custom keybindings on the group.
- Direction: `<InputGroup.Input>` sets `dir="auto"` once it holds a value, so a Latin domain, URL or e-mail typed on a right-to-left page keeps its own order (a consumer `dir` wins). An empty input sets no `dir`: it takes the page direction, so its placeholder sits at the inline start.
- ARIA: root uses `role="group"` with `aria-disabled`; `aria-invalid` is set on the controls inside (ARIA 1.2 does not allow it on `group`); `required` is styling only on the root. Each child keeps its own `aria-*`: the group does not duplicate.
- `<InputGroup.Addon>` is decorative-by-default; when its content is not conveyed elsewhere the consumer should annotate it (`aria-hidden="true"` for pure decoration, or a visible-only label the middle input references via `aria-describedby`).
- Contrast ≥4.5:1 for addon text against `var(--bg-canvas)`; ≥3:1 for the border in every state.
- Motion: color transitions on state changes are `duration-moderate-01 ease-productive-entrance` and pair with `motion-reduce:transition-none`.
- Touch target: the root ends with an `aria-hidden` layer (`data-slot="touch-target"`, shown only under `pointer-coarse:`) that extends the group's hit area to at least 44 px tall without moving the frame; it sits under the children (`isolate` on the root, `-z-1` on the layer), so it answers only past the frame, and a press on it focuses the field inside (F13-RF-S-1). Buttons inside keep their own 44 px layers.

## Responsive

- Touch: on coarse pointers (`pointer-coarse:`) the typed text steps up to 16 px (`text-body-md`; `text-label-code-lg` in the code face), so iOS Safari does not zoom the page when the field takes focus; fine pointers keep the dense size.

## Examples

- Default: root with a middle input, no addons or extra children.
- Sizes: the three sizes stacked (small=28px, medium=32px, large=40px).
- WithAddonStart: `<InputGroup.Addon>https://</InputGroup.Addon>` + middle input.
- WithAddonEnd: middle input + `<InputGroup.Addon>.com</InputGroup.Addon>`.
- WithAddons: addon + input + addon.
- WithButton: middle input + trailing `<Button label="Search" />`.
- WithCopyButton: a read-only value + trailing `<CopyButton>`: the one copy example; the copy cell is a square as tall as the group, borders included.
- WithSelect: leading `<Select placeholder="USD" />` + middle input.
- WithAll: addon + `<Select>` + input + `<Button>` (four children).
- Invalid: `invalid=true` (danger border).
- Required: a required group inside a `Field`: the label carries the Required marker and the border stays neutral.
- Disabled: `disabled=true` (muted fill, not-allowed cursor, no focus ring).

Justification for twelve stories (deviates from Default+Types+Sizes+state pattern): the component has no `variant`, so `Types` does not apply. `Sizes` documents the three-height axis. Four addon-composition stories (Default, WithAddonLeft, WithAddonRight, BothAddons) document the static-content path. Four integration stories (WithButton, WithCopyButton, WithSelect, WithAll) prove Button/CopyButton/Select-as-children: the whole point of v4. Three state stories exercise `Invalid`, `Required`, and `Disabled`: the visual signals the component can emit.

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
