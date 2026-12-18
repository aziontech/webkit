# Input Group

> Composition container that joins an input primitive with any number of adjacent controls (buttons, selects, static addons) into a single visual field (an input group, as other UI kits call it). The root only orchestrates: it draws the outer border, the `focus-within` ring, and applies inline Tailwind child-selectors so the first child rounds only on the left, the last only on the right, and internal borders collapse between siblings. Everything else is a **child**: the middle input is a raw `<input>` in the root's `default` slot; sibling controls (`<Button>`, `<Select>`, `<Input>`, or an `<InputGroup.Addon>` for static text like `https://` / `.com` / `$`) are dropped in directly alongside it. This is a breaking change from v3: the `#left` and `#right` named slots are gone, their static-text role moves to `<InputGroup.Addon>`, and their interactive role is served by placing the real component (`Button`, `Select`) as a direct child. Consumers therefore never wrap `Button`/`Select` in an inner `<div>`: the root's child selectors do that job.

- Import: `import InputGroupRoot from '@aziontech/ui/input-group-root'`
- Compound import (dot notation, not tree-shakeable): `import InputGroup from '@aziontech/ui/input-group'`
- Category: input · Surface: app · Structure: composition
- API as JSON: [input-group.json](input-group.json)

## When to use

- A text input that needs static prefix or suffix content inside the same border (`https://`, `.com`, a currency symbol).
- An input joined to a control: a search field with a trailing `button`, an amount with a leading currency `select`.

## Do

- Put static text and icons in `InputGroup.Addon`; place real controls (`button`, `select`) as direct children with no wrapper `div`.
- Set the same `size` on the group and on its child controls so heights line up.
- `disabled` and `invalid` on the group reach every field control inside (`InputGroup.Input`, `Input`, `Select` and the other controls that read the Field context); a `Button` or `IconButton` in the group needs its own `disabled`. `required` only mirrors to `data-required` on the group; set it on the input or on the enclosing `Field`, whose label carries the Required marker. Inside a `Field`, the Field's state reaches the root and the controls the same way.
- Use `InputGroup.Input` for the middle input: it is borderless, picks up the enclosing `Field`'s wiring, and spares the long raw-`<input>` class string. An `Input` placed in the group loses its own border and radius (the group reads its `data-slot="input"`), so the group's frame and its dividers stay the only lines: the group never doubles a line.
- The root is `role="group"`; label the inner input itself, or give the group an `aria-label`.

## Don’t

- A phone number with a dial code: use `phone-input`.
- A single input with only a decorative icon: use `input` and its `iconLeft` / `iconRight` slots.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [field](field.md): wrap the group in a `Field` for a label and description/error; `InputGroup.Input` takes the field's id, `aria-describedby` and state, and the root takes `invalid` / `disabled` / `required` from it.
- [phone-input](phone-input.md): input group with a dial-code select and a per-country mask.
- [input](input.md): the single-field primitive with icon slots.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Size token; affects the root's height and inner addon padding. Heights: small=28px, medium=32px, large=40px. Matches the sibling input primitives (`Input`, `Select`) — set the same `size` on child controls to keep them visually aligned. |
| `invalid` | `boolean` | `false` | false | Renders the error border and marks the field controls inside invalid (`aria-invalid` on the input, never on the `role="group"` root, where ARIA does not allow it). |
| `required` | `boolean` | `false` | false | Mirrors to `data-required` on the group and draws no border of its own. `aria-required` is not allowed on `role="group"`, so the required state belongs on the input (`InputGroup.Input` reads it from the Field). |
| `disabled` | `boolean` | `false` | false | Renders the disabled visual, sets `aria-disabled="true"` on the root and disables the field controls inside (`InputGroup.Input`, `Input`, `Select`, …) through the Field context. A `Button` or `IconButton` inside needs its own `disabled`. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | On the **root**: the full row of children in visual order — any mix of `<InputGroup.Addon>`, `<Button>`, `<Select>`, `<Input>`, raw `<input>`. Order in the template is the order rendered left-to-right. On **`<InputGroup.Addon>`**: the addon content — text (`https://`, `.com`, `$`), an Azion icon `<i>`, or any small inline node; kept short by convention (long content breaks the fixed row height). |

## Sub-component imports

- `@aziontech/ui/input-group-addon`
- `@aziontech/ui/input-group-input`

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

## States

- Visual states on root: `default`, `hover`, `focus-within`, `invalid`, `required`, `disabled`
- `data-size` mirrors the `size` prop and drives the root height (`small`=`h-7`, `medium`=`h-8`, `large`=`h-10`); every direct child is capped at the root height (`max-h-full`), so a child left at a larger size cannot stick out of the frame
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

## Accessibility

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

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

The root with a single `InputGroup.Input`, named by the `Field.Label` around it. Start here, then add the addons and controls the value needs.

File: `examples/input-group/default.vue`

### Sizes

#### Sizes

The whole scale stacked: `small` (28px), `medium` (32px) and `large` (40px). Match the same `size` on child input controls to keep the inner content vertically centered.

File: `examples/input-group/sizes.vue`

### States

#### Invalid

Use it when the value fails validation: inside a `Field`, the group shows the danger border and a `Field.Error` says what to fix.

File: `examples/input-group/invalid.vue`

#### Required

Use it for a value the form cannot be sent without: inside a `Field`, the label carries the Required marker, the group root gets `data-required` and its input gets `required` and `aria-required`; the border stays neutral.

File: `examples/input-group/required.vue`

#### Disabled

Use it while the value cannot be changed: muted fill, not-allowed cursor, focus-within ring suppressed. The group disables `InputGroup.Input` through the Field; a raw `<input>`, a `Button` or an `IconButton` inside needs its own `disabled`.

File: `examples/input-group/disabled.vue`

### Content

#### With addon start

Use an `InputGroup.Addon` before the input for a fixed prefix, such as `https://`: a static-text island at the inline start.

File: `examples/input-group/with-addon-start.vue`

#### With addon end

Use an `InputGroup.Addon` after the input for a fixed suffix, such as `.com`: a static-text island at the inline end.

File: `examples/input-group/with-addon-end.vue`

#### With button

Use a `Button` after the input for the action the value feeds, such as Search: a direct child at the inline end. The Button keeps its own API (`label`, `variant`, `size`, `@click`); the group only joins the border and the seam.

File: `examples/input-group/with-button.vue`

#### With copy button

Use a `CopyButton` after a read-only value the person copies, such as a token or an ID. The group draws the copy button as a square as tall as the group, borders included (28, 32 or 40px for `small`, `medium` and `large`), whatever `size` the CopyButton itself takes; the seam and the group's own border are its edges.

File: `examples/input-group/with-copy-button.vue`

#### With select

Use a `Select` before the input for a unit the person picks, such as a currency: a direct child at the inline start, inside a `Field` whose label names the amount input. The Select composition (`Trigger` + `Content` + `Item`) is unchanged, with its own `aria-label` and id; the group only joins the border and the seam.

File: `examples/input-group/with-select.vue`

### Compositions

#### With addons

Use it for a domain: addons on both sides flank the input, `https://` before and `.com` after.

File: `examples/input-group/with-addons.vue`

#### With all

Use it for an amount sent in one step: addon, input and Button in a single row inside a labelled `Field`. Seams are drawn between adjacent children; only the outer edges are rounded.

File: `examples/input-group/with-all.vue`
