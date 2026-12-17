# Separator

> Thin separator line that visually splits content into groups. Renders as a full-width hairline (`horizontal`) or full-height hairline (`vertical`), and can carry centered content (an "Or"-style label) when the default slot or `label` prop is set. Unlike `ScrollArea` it adds no scrolling behaviour; it is a purely decorative-yet-semantic boundary exposing `role="separator"`.

- Import: `import Separator from '@aziontech/ui/separator'`
- Category: layout · Surface: app · Structure: monolithic
- API as JSON: [separator.json](separator.json)

## When to use

- Separate groups of content inside a card, form, panel or menu.
- An "Or" break between two alternative paths (social sign-in and email) with `label`.
- A vertical rule between inline items in a toolbar or meta line.

## Do

- Size a vertical divider through its wrapper (`flex h-4 items-center`); its own `h-full` beats a height class passed to it, and in an `items-center` row it collapses to zero height.
- Keep `label` to a word or two; the default slot replaces it when you need inline markup.
- Use it to separate groups, not to add spacing; it renders `role="separator"` with `aria-orientation`.

## Don’t

- The break between two page sections: use `spacer`.
- A bounded region that scrolls: use `scroll-area`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [spacer](spacer.md): the frame that divides page sections, with its own rules and vertical air.
- [scroll-area](scroll-area.md): scrolling container; Separator adds no scrolling.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | false | Layout axis of the separator line. |
| `label` | `string` | `''` | false | Fallback centered text shown when the default slot is empty. |
| `decorative` | `boolean` | `false` | false | Purely visual line: renders role none instead of separator when there is no label. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Centered content; overrides `label` when provided. |

## States

- Visual states: `default`
- `data-orientation` mirrors the `orientation` prop: `horizontal` | `vertical`

## Accessibility

- Visible focus: not applicable: the separator is non-interactive and not in the tab order.
- Keyboard map: not applicable: no interactive controls.
- ARIA: root carries `role="separator"` and `aria-orientation="{orientation}"`. A labelled divider keeps the `separator` role and is named by its label through `aria-labelledby` (a separator's children are presentational, so the text alone would not reach assistive technology). `decorative` marks a line that only draws (between items that are already grouped): without a label it renders `role="none"` and no `aria-orientation`, so assistive technology skips it. A labelled divider ignores `decorative` and stays a named separator. It defaults to `false` so existing dividers keep the `separator` role.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state: the muted label text meets the body-text ratio against canvas/surface.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states, not applicable; the component declares no motion.
- Touch target ≥40×40 px, not applicable; the component is non-interactive.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to divide two blocks of content in a column: a horizontal hairline (`orientation="horizontal"`, the default) spanning its container width.

File: `examples/separator/default.vue`

### Content

#### With label

Use a label to name the choice between two alternatives, such as "OR" between two sign-in methods: the hairline splits around the centred text. Provide the label via the `label` prop or the default slot.

File: `examples/separator/with-label.vue`

### Layout

#### Vertical

Use `orientation="vertical"` to divide items in a row, such as the facts of a resource summary: the hairline spans its container height, so the parent supplies it.

File: `examples/separator/vertical.vue`
