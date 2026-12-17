# Response Loading

> Use ResponseLoading only while a generative AI answer is being produced; never for loading product data, which uses Skeleton (known shape), Spinner (inline) or Progress (measurable). The loading state of a generative AI response (Cloudscape generative AI loading states and loading bar, AI Elements Loader): visible loading text, `Generating a response`, `Loading list of workloads` paired with three pulsing dots (`inline`, for text) or an indeterminate bar (`bar`, where a table, list or code block is about to appear). It waits `delay` milliseconds before showing anything, so a response that arrives within a second never flickers a loading state.

- Import: `import ResponseLoading from '@aziontech/ui/response-loading'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [response-loading.json](response-loading.json)

## When to use

- Processing: the model has the prompt but has produced nothing yet (`ChatMessage` renders it for `state="pending"`).
- Generation of mixed content: a bar where a table or code block will appear while text streams.

## Do

- Text says `[Generating|Loading] <what>` without end punctuation: `Generating a response`, `Loading list of workloads`.
- Keep the default 1 s delay; set `delay` to 0 only when the owner already delayed.
- Use the bar only for non-text content; stream text instead of loading it.

## Don’t

- Model reasoning with a trace: `reasoning`.
- Loading a page or table of product data: `skeleton`, `spinner`, `progress`.
- Determinate progress: `progress`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [chat-message](chat-message.md): renders this while `pending`.
- [progress](progress.md): the indeterminate bar it draws.
- [reasoning](reasoning.md): thinking with a trace.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | `''` | false | Visible loading text, `Generating <what>` or `Loading <what>`, with no end punctuation. Empty uses the locale catalog (`Generating a response`). |
| `variant` | `'inline' \| 'bar'` | `'inline'` | false | `inline` pulses three dots beside the text (text responses); `bar` draws an indeterminate bar under it, where a table, list or code block is about to appear. |
| `delay` | `number` | `1000` | false | Milliseconds to wait before showing anything, so a fast response never flickers a loading state. |

## Sub-components

_None. Exports: `"./response-loading"`; type `ResponseLoadingVariant`. Composed DS components: `progress`._

## States

- `data-variant`; `data-state="closed"` until the delay has passed, then `data-state="open"`. Before that the `role="status"` region exists but is empty, so the text is announced when it appears.

## Accessibility

- Visible focus: nothing focusable.
- Keyboard map: none.
- ARIA: `role="status"` (polite) holds the visible text; dots and bar are `aria-hidden`. Loading is always conveyed in text, not only in motion.
- Reduced motion: dots stop pulsing; the text stops shimmering; the bar stops sweeping.

## Right-to-left

- Layout: logical utilities; the bar sweeps from the inline start (handled by `Progress`).
- Icons: none.
- Keyboard: none.
- User data: none.

## Internationalization

| Key                          | English source          | Override prop |
| ---------------------------- | ----------------------- | ------------- |
| `responseLoading.generating` | `Generating a response` | `label`       |

- Formatting: none.

## Responsive

- Container queries: none.
- Narrow: the bar fills the width up to `--container-xs`.
- Touch: nothing interactive.
- Reflow: wraps.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use while a text response is being generated: `variant="inline"`, the default, pulses three dots beside `Generating a response`, shown only after the default one-second delay so a fast response never flickers.

File: `examples/response-loading/default.vue`

#### Bar

Use `variant="bar"` while mixed content is generated: an indeterminate bar under the loading text holds the place where a table is about to appear, with the text naming what is coming.

File: `examples/response-loading/bar.vue`
