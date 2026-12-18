# Response Loading

> Use ResponseLoading only while a generative AI answer is being produced; never for loading product data, which uses Skeleton (known shape), Spinner (inline) or Progress (measurable). The loading state of a generative AI response (Cloudscape generative AI loading states and loading bar, AI Elements Loader): visible loading text, `Generating a response`, `Loading list of workloads` paired with a `Spinner` (`inline`, for text) or a thin indeterminate bar (`bar`, where a table, list or code block is about to appear). It waits `delay` milliseconds before showing anything, so a response that arrives within a second never flickers a loading state.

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
- [spinner](spinner.md): the inline indicator it draws.
- [progress](progress.md): the indeterminate bar it draws.
- [reasoning](reasoning.md): thinking with a trace.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | `''` | false | Visible loading text, `Generating <what>` or `Loading <what>`, with no end punctuation. Empty uses the locale catalog (`Generating a response`). |
| `variant` | `'inline' \| 'bar'` | `'inline'` | false | `inline` spins a spinner beside the text (text responses); `bar` draws a thin indeterminate bar under it, where a table, list or code block is about to appear. |
| `delay` | `number` | `1000` | false | Milliseconds to wait before showing anything, so a fast response never flickers a loading state. |

## Sub-components

_None. Exports: `"./response-loading"`; type `ResponseLoadingVariant`. Composed DS components: `spinner`, `progress`._

Extension points: the root carries `data-slot="response-loading"` and the `data-testid` fallback `response-loading` (a consumer `data-testid` wins); a consumer `class` and every attribute reach the root through `$attrs`. The typed surface is the exported `ResponseLoadingProps` and `ResponseLoadingVariant`.

## States

- `data-variant`; `data-pending` while the delay has not passed (the root is empty), removed when the text appears. `data-pending` marks the end of the wait, not a disclosure, so the component has no open or closed attribute.
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `error`. The component is itself a loading state: it holds no value, data or validation, and a failed generation is the owner's to show (`ChatMessage` with `status="error"`).

## Accessibility

- Visible focus: nothing focusable.
- Keyboard map: none.
- ARIA: the component has no role and no live region of its own. When the delay passes (at once with `delay` 0) it announces its text once through the page's one polite region (`useAnnouncer`, `CODE_QUALITY.md` § 3.8), and withdraws it when it unmounts so a loading state that ended is not read again. Nothing is spoken while the delay is pending. The spinner and the bar are `aria-hidden`. Loading is always conveyed in text, not only in motion.
- Contrast, documented pairs only (`rules/azion-ui-tokens.md` § Contrast): the text in `--text-muted` (shimmering to `--text-default`) on the message surface, `--bg-canvas` or the host's `--bg-surface`; the spinner is a `--text-muted` mark on the same surface; the `bar` is `Progress`'s own pair (the fill on its `--bg-placeholder` track) and is decorative, beside the text that carries the information.
- Reduced motion: the spinner stops; the text stops shimmering; the bar stops sweeping.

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
- Narrow: the bar fills the width up to `--container-3xs`.
- Touch: nothing interactive.
- Reflow: wraps.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use while a text response is being generated: `variant="inline"`, the default, shows a spinner beside the shimmering text `Generating a response`, shown only after the default one-second delay so a fast response never flickers.

File: `examples/response-loading/default.vue`

#### Bar

Use `variant="bar"` while mixed content is generated: an indeterminate bar under the loading text holds the place where a table is about to appear, with the text naming what is coming.

File: `examples/response-loading/bar.vue`
