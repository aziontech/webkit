# Slider

> Range control `Slider`: one thumb that picks a number between `min` and `max` in `step` increments, or two thumbs that pick a range (from–to), on a horizontal or vertical track. The fill runs from the track start to the thumb (one value) or between the two thumbs (a range). Each thumb holds a visually hidden native `<input type="range">`, so the `slider` role, the value, the form value and the label association come from the platform; the component draws the track, fill and thumbs with tokens, owns the pointer and keyboard model, and adds optional tick marks and labelled reference values beside the track. It renders no label, value readout or helper text: a field composes it with `Field.Label` and `Field.Description`, the same way `switch` and `number-input` are composed.

- Import: `import Slider from '@aziontech/ui/slider'`
- Category: input · Surface: app · Structure: monolithic
- API as JSON: [slider.json](slider.json)

## When to use

- Picking an approximate value inside a known, bounded range where the position matters more than the exact digit (a spend or usage limit, a percentage threshold, a sampling rate).
- A plan or capacity selector whose stops are evenly spaced and few enough to read as tick marks.
- A bounded value the user adjusts by feel and then commits (listen to `change` to persist on release instead of on every drag frame).

## Do

- Always give the slider an accessible name: `aria-label`, or a `Field.Label` whose `for` matches the slider's `id`.
- Keep the value inside `[min, max]` and on a `step` multiple; the component clamps the displayed fill but never rewrites the bound value on its own.
- Turn on `ticks` only when every step is meaningful and the range has at most 21 positions; above that the ticks are not rendered.
- Use `referenceValues` for a few landmarks (`[0, 50, 100]`), not for every step: labels need horizontal room.
- Set `unit` when the number alone is ambiguous; it is appended verbatim to the locale-formatted number in the reference labels and the announced value, so include a leading space for word units (`' GB'`) and none for symbols (`'%'`).
- Bind a two-number tuple (`ref([20, 80])`) to get a range; the model shape picks the mode, so there is no `range` prop.
- Use `orientation="vertical"` only where the value reads as a height (a level, a volume); give the root a height when 160 px does not fit.
- Listen to `change` for expensive side effects (saving a limit to the API); `v-model` updates on every movement.
- Use `readonly` to show a value the current user may not change but should still be able to focus and hear; use `disabled` when the control does not apply at all.

## Don’t

- The user must type an exact number, or the range is unbounded: use `number-input`.
- The choice is between a handful of named options (1h / 24h / 7d): use `toggle-group`.
- An on/off setting: use `switch`.
- Showing progress or a read-only quantity the user cannot change: use `progress`.
- A range whose two ends must be typed exactly (a date range, a port range): use two `number-input`s or `date-range-picker`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [number-input](number-input.md): exact numeric entry; pair it next to a slider when the user needs both coarse dragging and an exact value.
- [field](field.md): `Field.Label` names the slider; point its `for` at the slider's `id` (the `id` attribute lands on the native input).
- `field-error`: description or error message under the slider in a field layout.
- [toggle-group](toggle-group.md): a few discrete, named choices instead of a continuous range.
- [progress](progress.md): displays a fraction; it is not interactive.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `min` | `number` | `0` | false | Lowest selectable value; the start end of the track (left in LTR, right in RTL, bottom when vertical). |
| `max` | `number` | `100` | false | Highest selectable value; the end of the track (right in LTR, left in RTL, top when vertical). |
| `step` | `number` | `1` | false | Increment between selectable values, used by dragging and the arrow keys. |
| `disabled` | `boolean` | `false` | false | Disables interaction, removes the control from the tab order and applies the disabled tokens. |
| `readonly` | `boolean` | `false` | false | Keeps the control focusable but prevents the value from changing. |
| `invalid` | `boolean` | `false` | false | Applies the danger tokens and sets aria-invalid. |
| `ariaLabel` | `string` | `''` | false | Accessible name when no visible label is associated with the slider. |
| `ticks` | `boolean` | `false` | false | Shows a tick mark at every step when the range has at most 21 positions. |
| `referenceValues` | `number[]` | `[]` | false | Values marked and labelled under the track; entries outside min and max are ignored. |
| `unit` | `string` | `''` | false | Text appended verbatim to the reference labels and to the announced value. |
| `orientation` | `SliderOrientation` | `'horizontal'` | false | Direction of the track: horizontal, or vertical with the minimum at the bottom. |
| `startAriaLabel` | `string` | `''` | false | Accessible name of the start thumb of a range; defaults to the slider name plus Minimum. |
| `endAriaLabel` | `string` | `''` | false | Accessible name of the end thumb of a range; defaults to the slider name plus Maximum. |
| `modelValue` | `TValue` | `undefined` | false | Two-way value (`v-model`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `change` | `TValue` | Commit signal: emitted on pointer release after a drag or a track press that changed the value, and after each keyboard step, with the committed value (a tuple for a range). Lets the consumer persist once per interaction instead of once per drag frame (`update:modelValue` fires continuously). A value event, so no DOM event in the payload (see `contributing/rules/event-payloads.md`). Not emitted while `disabled` or `readonly`. |

## v-model

| Model     | Type     | Default | Emits               | Notes                                                                                                                                                                                      |
| --------- | -------- | ------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model` | `TValue` (`number \| [number, number]`) | `0` | `update:modelValue` | Current value via `defineModel<TValue>({ default: 0 })`. A number gives one thumb; a `[start, end]` tuple gives a range with two thumbs, emitted as a new tuple. Emitted on every drag frame and key press. Never emitted while `disabled` or `readonly`. |

**Generic.** The component is generic over `TValue extends number | [number, number]` (default `number`), inferred from the bound `v-model`: a `Ref<number>` gets numbers back and a `Ref<[number, number]>` gets tuples, with no cast. `SliderValue` (`number | SliderRange`), `SliderRange` (`[number, number]`) and `SliderOrientation` are exported. The two thumbs never cross: the start thumb stops at the end value and the end thumb at the start value. When both sit on one value, the first drag direction picks the thumb (down or toward the start moves the start thumb).

## States

- Visual states: `default`, `hover`, `focus-visible`, `active` (dragging), `disabled`, `readonly`, `invalid`
- `data-orientation` (`horizontal` | `vertical`) on the root, the control, the track, the fill, the thumbs and the marks; `data-range` on the root when the model is a tuple.
- `data-disabled` mirrors the `disabled` prop; every native input is also `disabled`, so it leaves the tab order, and the control ignores the pointer.
- `data-readonly` mirrors the `readonly` prop. A native range input ignores the HTML `readonly` attribute, so the component owns the behaviour: the input stays focusable, `aria-readonly="true"` is set, the navigation keys (arrows, `PageUp`/`PageDown`, `Home`/`End`) are prevented, a pointer press focuses the nearest thumb without moving it, and any native `input` that still slips through writes the current value back to the element without emitting. Visual: fill and thumb border switch to the muted token and the cursor is `default`.
- `data-invalid` mirrors the `invalid` prop: the fill and the thumb border switch to the danger tokens and the track draws a danger outline; `aria-invalid="true"` is set on every input.
- Anatomy: a control element (the hit area, which owns the pointer) holds the track, the fill inside the track, and one thumb per value. Each thumb holds a native `<input type="range">` that fills the thumb box, is transparent (`opacity-0`) and takes no pointer events: it carries the role, the value, the label, the form `name` and the keyboard focus. The fill and the thumbs are placed with inline styles on logical sides (`inset-inline-start` / `inset-inline-end`, or `bottom` / `top` when vertical), at the thumb-centre position `thumb/2 + (100% - thumb) × fraction`. One value fills from the track start to the thumb; a range fills between the thumbs. A consumer `style` lands on the root with `class`, never on an input.
- Pointer: a press on the track moves the nearest thumb there (snapped to `step`) and keeps dragging it with pointer capture; a press on a thumb drags it from where it was grabbed. When the two thumbs share a value, the first drag direction picks the thumb. The pressed thumb gets keyboard focus without the focus ring (`focusVisible: false`).
- Geometry: the control is 24 px across the track (`h-6`, or `w-6` when vertical), 44 px on a coarse pointer (`pointer-coarse:h-11`, the touch-target floor); horizontal fills the width, vertical is 160 px tall (`h-40`) unless the consumer sizes the root. The track is 4 px thick, borderless (`--bg-placeholder`); the thumb is 16×16 px with a 1 px accent border and `shadow-xs`. Hover and drag draw a 4 px halo (`ring-4 ring-(--bg-hover)`); keyboard focus replaces it with the focus ring. The halo and the ring fit inside the 24 px row.
- Ticks (`ticks`) and reference marks (`referenceValues`) render in an `aria-hidden` row under the track, or a column beside it (on the end side) when vertical. Each mark sits at the thumb-centre position of its value, passed per mark through an inline custom property. Every reference value also draws a tick. Reference labels read `{value}{unit}`, the value formatted for the active locale (`Intl.NumberFormat`); horizontally the first label is start-aligned, the last end-aligned and the rest centred; vertically every label is centred on its mark.
- Attribute routing (as in `number-input`): consumer `class` and `style` land on the root; every other attribute (`name`, `aria-describedby`, …) is forwarded to the native input(s). `id` goes to the first input (so a `Field.Label` focuses it) and `{id}-end` to the second; `aria-labelledby` names a single slider, and is the base name of each thumb of a range.
- `data-testid`: root fallback `slider`; `${testId}__control`, `${testId}__track`, `${testId}__fill`, one `${testId}__thumb` and one `${testId}__input` per value, `${testId}__tick`, `${testId}__reference`.

## Accessibility

- Visible focus: the ring is drawn on the thumb that holds the focused input, `has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--ring-color) has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-(--bg-canvas)`; the hover and drag halo yields to it.
- Keyboard map, per thumb (handled by the component, so every browser agrees): `Tab` moves to each thumb in order; `ArrowUp` and the inline-next arrow (`ArrowRight` in LTR) +`step`; `ArrowDown` and the inline-previous arrow (`ArrowLeft` in LTR) −`step`; `PageUp`/`PageDown`, and `Shift` with an arrow, ten steps; `Home` goes to the lowest value the thumb can take, `End` to the highest. Under `dir="rtl"` `ArrowLeft` adds `step` and `ArrowRight` subtracts it, in both orientations (the inline arrows follow the reading direction, as the shared pattern check requires; `ArrowUp`/`ArrowDown` never flip). In a range the start thumb stops at the end value and the end thumb at the start value (WAI-ARIA multi-thumb slider), so `End` on the start thumb goes to the end value, its `aria-valuemax`. When `readonly`, `Tab` still focuses and every value key is inert. When `disabled`, the thumbs are skipped by `Tab`.
- ARIA: each native `<input type="range">` provides `role="slider"` and `aria-valuemin` / `aria-valuemax` / `aria-valuenow` from `min` / `max` / its value (in a range each thumb's input takes the other thumb's value as its bound, per the WAI-ARIA multi-thumb slider: the start thumb runs from `min` to the end value, the end thumb from the start value to `max`, so the announced bounds are the values the thumb can reach; the thumb geometry still maps the full `min`–`max`). `aria-orientation="vertical"` when vertical, and the input takes `writing-mode: vertical-lr`, because Chromium reads a native range input's orientation from its writing mode, not from `aria-orientation`. A single slider is named by `ariaLabel` (omitted when empty, so an associated `Field.Label` wins). A range names each thumb with `startAriaLabel` / `endAriaLabel`, or else with `aria-labelledby` pointing at the slider name (`ariaLabel`, the consumer `aria-labelledby`, or the `Field.Label`) and a hidden word, `slider.start` / `slider.end` (Minimum / Maximum, translated). `aria-valuetext="{value}{unit}"` when `unit` is set; `aria-readonly`, `aria-invalid` on every input. The marks row is `aria-hidden="true"`.
- Contrast: thumb border and fill against the track ≥3:1 (non-text UI), reference labels ≥4.5:1, including the disabled state per the disabled tokens.
- `motion-reduce:transition-none` on the thumb transition.
- Touch target: the control is the hit area, 24 px across the track and 44 px on a coarse pointer (WCAG 2.5.8, and the 44 px touch floor of `contributing/rules/accessibility.md`); `touch-none` keeps a drag from scrolling the page.
- WAI-ARIA patterns: `slider`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render, on the Default, Vertical and Range examples, with no known deviation.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: none.
- Keyboard: the horizontal track runs right to left under `dir="rtl"`; `ArrowLeft` adds `step` and `ArrowRight` subtracts it in both orientations; the fill, thumbs, tick marks and labels are placed on logical sides. A vertical slider keeps its minimum at the bottom and puts its marks on the end side.
- User data: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to set a number in a known range where the rough position matters more than the exact digit, such as an alert threshold: 0 to 100 in steps of 1 in a `Field`. The label names it and the value sits at the end of the label row.

File: `examples/slider/default.vue`

### States

#### Disabled

Use when the value cannot change right now: `disabled` skips the slider on Tab, ignores pointer and keys, and applies the disabled tokens.

File: `examples/slider/disabled.vue`

#### Readonly

Use when the person may see the value but someone else sets it: `readonly` keeps the slider focusable and sets `aria-readonly`, and the keys and the pointer change nothing. The description says who sets it.

File: `examples/slider/readonly.vue`

#### Invalid

Use when the value is out of what the form accepts: the enclosing `Field`'s `invalid` draws the danger fill and thumb and sets `aria-invalid`, and a `Field.Error` says what to change.

File: `examples/slider/invalid.vue`

### Content

#### Ticks

Use when every step is a meaningful stop: `ticks` draws a mark under every step. Ticks render only when the range has at most 21 positions.

File: `examples/slider/ticks.vue`

#### Steps

Use when the value is one of a few discrete stops, such as a replica count: a `step` of 1 over 1 to 5 with `ticks` and a label under every stop.

File: `examples/slider/steps.vue`

#### Reference values

Use when a few landmarks help the person place the value: `reference-values` labels them under the track. `unit` is appended to each label and to the announced value.

File: `examples/slider/reference-values.vue`

#### With value label

Use when the number needs a word beside it: a live readout names the level, and the `change` event applies the value once, on release, instead of on every step.

File: `examples/slider/with-value-label.vue`

### Layout

#### Vertical

Use when the slider stands in a narrow column, such as a mixer: `orientation="vertical"` puts the minimum at the bottom, Up and Down move the value, and the reference labels sit beside the track. Shows one value and a range.

File: `examples/slider/vertical.vue`

### Behavior

#### Range

Use to pick a band between two values, such as a response time filter: bind a `[start, end]` tuple to get two thumbs. The thumbs never cross and the track fills between them.

File: `examples/slider/range.vue`

#### Range reference values

Use when each end of a range does its own job: `start-aria-label` and `end-aria-label` name the two thumbs, over labelled landmarks.

File: `examples/slider/range-reference-values.vue`

#### Controlled

Use when the person may want an exact number: one value bound to the slider and to a `NumberInput`, so they can drag or type.

File: `examples/slider/controlled.vue`

### Compositions

#### With tooltip

Use when the value must stay readable while the thumb moves: a value bubble composed in the example shows on hover, drag and focus and follows the thumb in both text directions.

File: `examples/slider/with-tooltip.vue`

#### Range with tooltip

Use for a range whose two ends must stay readable while they move: one value bubble per thumb, from the same position formula as WithTooltip.

File: `examples/slider/range-with-tooltip.vue`
