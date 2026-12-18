# Color Swatch Picker

> ColorSwatchPicker picks one colour from a short, fixed set of swatches: the accent of an organization or a project in onboarding and in general settings, the colour of a label or a workspace avatar. Each swatch is a round fill of the colour the consumer passes in `options` (`{ value, label, color }`), so the component holds no palette of its own. It renders a horizontal `RadioGroup` root in its `card` variant (whose 8 px gap keeps six swatches in one 256 px settings column; the variant styles only `RadioGroup.Item`, which the swatches do not use), which owns the group role, the shared form `name`, the Field wiring and the `disabled`, `readonly`, `required` and `invalid` states, and draws each swatch as a private part that reads the group through `useRadioGroupContext` (the context RadioGroup exports for custom items), with a native radio covering it. `RadioGroup.Item` draws a circle beside a label or a card, never a colour fill, so the swatch is its own part. Each swatch is named by its label (a colour is never announced by its fill alone), and the chosen swatch draws a ring around it, a change of shape, so the choice reads without colour vision. React Aria's ColorSwatchPicker and the accent pickers of Linear, GitHub and Notion work the same way; a free colour picker (hue, saturation, a hex field) is a different component.

- Import: `import ColorSwatchPicker from '@aziontech/ui/color-swatch-picker'`
- Category: input · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [color-swatch-picker.json](color-swatch-picker.json)

## When to use

- Use ColorSwatchPicker to choose one colour from up to about twelve set swatches (an accent, a label colour, an avatar colour); for a choice that is not a colour use RadioGroup, and for the theme use ThemePicker.
- An accent colour step in onboarding, or an accent row in organization settings.

## Do

- Give every option a plain `label` ("Blue", "Orange"); it names the radio and stays the same in every theme.
- Pass colours that read on both themes, at 3:1 against the canvas: the `--chart-series-*` tokens work for a sample, but an app that sets its own chart palette re-colours them, so a stored accent should map to a colour the app owns.
- Keep the set short and ordered by hue; six to eight swatches read best. The names are not shown on screen, so when the name matters, say it in the row description.
- Preselect the current colour; leave the group empty only when the person must choose, and then set `required`.
- Inside a `SettingsRow`, pass `aria-label` equal to the row title; inside a `Field`, the `Field.Label` names the group.

## Don’t

- Any colour the person must type or fine-tune (a hex value, a gradient): a free colour picker is not part of Azion UI.
- A choice that is not a colour: use `radio-group`.
- The light, dark or system theme: use `theme-picker` or `theme-switcher`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [radio-group](radio-group.md): ColorSwatchPicker renders its root and builds its swatches on `useRadioGroupContext`, so the keyboard, form and Field behaviour are RadioGroup's.
- [theme-picker](theme-picker.md): the theme choice of the same settings section, built the same way.
- [settings-row](settings-row.md): the row a ColorSwatchPicker sits in on a settings page.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `options` | `ColorSwatchPickerOption[]` | `[]` | false | The swatches, in order: `{ value, label, color, disabled? }` (`ColorSwatchPickerOption`, exported); `color` is any CSS colour, `label` names it. |
| `name` | `string` | `''` | false | Form field name shared by every swatch; the chosen value submits under it. Empty uses a generated name. |
| `disabled` | `boolean` | `false` | false | Disables every swatch and applies the disabled look. |
| `readonly` | `boolean` | `false` | false | Shows the chosen swatch but blocks changing it; the swatches stay focusable. |
| `required` | `boolean` | `false` | false | Requires a choice: `aria-required` on the group and `required` on the radios, so a native form blocks an empty submit. |
| `invalid` | `boolean` | `false` | false | Marks the group invalid: `aria-invalid` on the group and the radios, and the danger ring on every swatch. |
| `modelValue` | `string \| undefined` | `undefined` | false | Two-way value (`v-model`). |

## v-model

| Model     | Type                  | Default     | Emits               | Notes                                                                                                     |
| --------- | --------------------- | ----------- | ------------------- | --------------------------------------------------------------------------------------------------------- |
| `v-model` | `string \| undefined` | `undefined` | `update:modelValue` | The `value` of the chosen swatch, through `defineModel`; `undefined` while none is chosen, as RadioGroup. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `checked`, `disabled`, `readonly`, `invalid`.
- Each swatch is a `label` with `data-value`, `data-checked` when chosen, `data-disabled` when it or the group is disabled, `data-readonly` and `data-invalid`; the root is the RadioGroup root, with `data-disabled`, `data-readonly`, `data-required` and `data-invalid`.
- The swatch `label` is a 36 px circle with a 2 px transparent border and 4 px padding around a 24 px fill. Chosen, the border is `--text-default`; on hover it is `--border-default`; invalid and not chosen, it is `--danger-border`.
- Readonly: the chosen ring stays, hover draws nothing and the cursor is the default one. Disabled: the swatch is drawn at half opacity, shows the not-allowed cursor and does not respond.
- The fill is the option's `color`, set as an inline `background-color`, with a hairline `--border-default` edge inside it so a pale colour still shows.
- `invalid` and `required` also come from a wrapping `Field`: the swatch part reads them through `useFieldControl`, as `RadioGroup.Item` does, so a Field error draws the danger ring.
- Not states of this component: `loading`, `empty` (no options renders an empty group), `error`.
- Extension points: the consumer `class` reaches the root; the root carries `data-slot="color-swatch-picker"`, each swatch `data-slot="color-swatch-picker-swatch"`; `ColorSwatchPickerProps` and `ColorSwatchPickerOption` are exported. Test ids: the root `color-swatch-picker`, each swatch `color-swatch-picker__swatch` (with its `data-value`), its radio `color-swatch-picker__control`, its fill `color-swatch-picker__fill`.

## Accessibility

- Visible focus: the swatch `label` draws `ring-2 ring-(--ring-color)` outside its 2 px border while its radio has keyboard focus (`has-[:focus-visible]`), with no coloured offset, so it reads on a card and on the canvas.
- Keyboard map: `Tab` moves focus into the group, on the chosen swatch (or the first); `ArrowRight`/`ArrowDown` choose the next swatch and `ArrowLeft`/`ArrowUp` the previous one, wrapping and skipping disabled swatches; `Space` chooses the focused swatch; `Tab` and `Shift+Tab` leave the group; a disabled group is skipped by `Tab`; under `readonly` the arrows move focus without changing the choice.
- ARIA: the root is the RadioGroup `role="radiogroup"`, named by the `Field.Label` through `aria-labelledby` or by the consumer's `aria-label` (there is no built-in name: a colour group always has a context, such as "Accent color"), described by the Field's description and error through `aria-describedby`, with `aria-required`, `aria-invalid` and `aria-readonly`. Each swatch is a native `input type="radio"` with `aria-label` from the option's `label`, `required` and `aria-invalid`; the fill is `aria-hidden`. No tooltip: it would repeat the name the radio already announces.
- Contrast: the chosen ring is `--text-default` on `--bg-canvas` and `--bg-surface` (well over 3:1); the shape change marks the choice without colour (WCAG 1.4.1). The swatch fills are consumer data; Best practices ask for 3:1 against the canvas. A disabled swatch is an inactive component, exempt from the contrast minimum (WCAG 1.4.3).
- `motion-reduce:transition-none` on every transition.
- Touch target: each swatch is 36 px; on a coarse pointer it grows to 44 px (`pointer-coarse:size-11`) and the invisible radio covers it, so every hit area is 44 × 44 px and neighbours never overlap.
- WAI-ARIA patterns: `radio-group`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only; the swatches flow from the inline start, so the order mirrors under `dir="rtl"`.
- Icons: none.
- Keyboard: `ArrowRight` moves to the next swatch in left-to-right and to the previous one in right-to-left (`onNativeRadioKeydown` reads the direction).
- User data: the labels are consumer text and are only announced.

## Internationalization

No built-in strings: the group name comes from the Field or the consumer's `aria-label`, and the swatch names from `options[].label`.

- Formatting: none.

## Responsive

- Container queries: none: the RadioGroup root wraps its row.
- Narrow (≤ 640 px or a narrow container): the row wraps onto a second line; the swatch size does not change.
- Touch: the swatch is 36 px on a fine pointer and 44 px on `pointer: coarse`; no hover-only affordance (hover only draws a ring).
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to pick one colour from a short fixed palette, such as an accent colour: eight swatches ordered by hue, with Blue chosen and the group named by `aria-label`. The chosen swatch draws a ring; one tab stop, and the arrow keys move the choice.

File: `examples/color-swatch-picker/default.vue`

### States

#### Disabled

Use when the colour cannot change right now: `disabled` dims every swatch and keeps the chosen ring visible; no swatch can be chosen.

File: `examples/color-swatch-picker/disabled.vue`

#### Readonly

Use when the person may see the colour but not change it: `readonly` keeps the chosen ring, the swatches stay focusable, hover draws nothing and the choice does not move.

File: `examples/color-swatch-picker/readonly.vue`

### Content

#### Theme colors

Use when the colour must follow the light and dark themes, such as the colour of a label. The values are the app's own tokens, not chart colours: each `color` is a theme variable (`var(--primary)`, `var(--info-mark)`, `var(--success-mark)`…), so the swatches follow the theme.

File: `examples/color-swatch-picker/theme-colors.vue`

### Compositions

#### With settings row

Use on a settings page: the picker in a `SettingsRow` titled Accent color on a `Card`, the way organization settings place it, with `aria-label` bound to the row title.

File: `examples/color-swatch-picker/with-settings-row.vue`

#### With field set

Use in a form beside other fields: a `Field.Set` titled Organization holds a display name `Field` and a nested `Field.Set` whose `Field.Legend type="label"` captions the swatches, so the picker lines up with the other fields and their labels.

File: `examples/color-swatch-picker/with-field-set.vue`
