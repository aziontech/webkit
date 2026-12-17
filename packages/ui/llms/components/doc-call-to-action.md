# Doc Call To Action

> The closing offer of a documentation page, parked at the foot of the "On this page" rail after the outline. It is a docs card built like every other card on the page: a `RegistrationFrame` with corner marks, a flat `--bg-surface` face, the wordmark at its small size, a headline, a subtitle and full-width stacked actions. Set on the rail scale (14 px headline, 12 px copy) so it never out-shouts the page outline. Every string is content passed by the page. Its actions are `{ label, href }` objects, the same shape as the marketing bands' `primaryAction` / `secondaryAction`.

- Import: `import DocCallToAction from '@aziontech/ui/doc-call-to-action'`
- Category: docs · Surface: docs · Structure: monolithic
- API as JSON: [doc-call-to-action.json](doc-call-to-action.json)

## When to use

- Use DocCallToAction only in the docs 'On this page' rail; marketing bands use CallToAction.
- Once per documentation page, last in the right rail.

## Do

- One primary action; a secondary only when it is a real alternative (talk to sales).
- A one-line headline and a one-line subtitle.

## Don’t

- In the prose column: use `CallToAction` on marketing pages or a `DocCard` link in docs.
- More than once per page.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocTableOfContents`: the rail it closes.
- `RegistrationFrame`: the frame.
- `CallToAction`: the marketing closing band.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `''` | false | The offer's headline; names the complementary landmark. |
| `label` | `string` | `''` | false | Fallback copy when the default slot is empty. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | false | The primary action, `{ label, href }`; unset or an empty label renders none. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | false | The outlined secondary action, `{ label, href }`; unset renders none. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The offer's copy, set as the headline's subtitle. |

## States

- Visual states: `default`.

## Accessibility

- `role="complementary"` named by the visible headline (`aria-labelledby`).
- The wordmark is the `Brand` image with its own accessible name.
- Buttons come from `Button` with visible focus.

## Right-to-left

- Layout: logical utilities only.
- Icons: none.
- Keyboard: unchanged.

## Internationalization

- Built-in strings: none. Every visible string is content and arrives through props or slots, so the page supplies it in its own language.

## Responsive

- Fills the rail (about 225 px) and stops at `--container-3xs` anywhere wider, such as a Markdown content column, so it keeps the rail scale; actions stack full width.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the closing offer at the foot of the page rail: wordmark, headline, one line of copy and one action, at the rail's width.

File: `examples/doc-call-to-action/default.vue`

### Content

#### Two actions

Add a secondary outlined action when there is a real alternative to the primary one; it stacks under the primary.

File: `examples/doc-call-to-action/two-actions.vue`

### Compositions

#### Markdown

Use the `<CallToAction>` tag in a docs page: `DocMarkdown` turns it into a real `DocCallToAction`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component. The text between the tags is the offer copy.

File: `examples/doc-call-to-action/markdown.vue`
