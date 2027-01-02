---
name: response-loading
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 11
template: 2
created: 2026-11-11
last_updated: 2026-12-28
checksum: 182aaada1ca2217d870fc4f06babb6e338832fe26d500a2169291521f310b9fa
---

# ResponseLoading — Component Spec

## Purpose

Use ResponseLoading only while a generative AI answer is being produced; never for loading product data, which uses Skeleton (known shape), Spinner (inline) or Progress (measurable).

The loading state of a generative AI response (Cloudscape generative AI loading states and loading
bar, AI Elements Loader): visible loading text, `Generating a response`, `Loading list of workloads`
paired with a `Spinner` (`inline`, for text) or a thin indeterminate bar (`bar`, where a table,
list or code block is about to appear). It waits `delay` milliseconds before showing anything, so a
response that arrives within a second never flickers a loading state.

## When to use

- Processing: the model has the prompt but has produced nothing yet (`ChatMessage` renders it for `state="pending"`).
- Generation of mixed content: a bar where a table or code block will appear while text streams.

## When NOT to use

- Model reasoning with a trace: `reasoning`.
- Loading a page or table of product data: `skeleton`, `spinner`, `progress`.
- Determinate progress: `progress`.

## Related

- `chat-message`: renders this while `pending`.
- `spinner`: the inline indicator it draws.
- `progress`: the indeterminate bar it draws.
- `reasoning`: thinking with a trace.

## Best practices

- Text says `[Generating|Loading] <what>` without end punctuation: `Generating a response`, `Loading list of workloads`.
- Keep the default 1 s delay; set `delay` to 0 only when the owner already delayed.
- Use the bar only for non-text content; stream text instead of loading it.

## Usage

```vue
<script setup>
  import ResponseLoading from '@aziontech/ui/response-loading'
</script>

<template>
  <ResponseLoading />
  <ResponseLoading
    variant="bar"
    label="Generating a table of cache hits"
  />
</template>
```

## Sub-components

Exports: `"./response-loading"`; type `ResponseLoadingVariant`. Composed DS components: `spinner`, `progress`.

Extension points: the root carries `data-slot="response-loading"` and the `data-testid` fallback `response-loading` (a consumer `data-testid` wins); a consumer `class` and every attribute reach the root through `$attrs`. The typed surface is the exported `ResponseLoadingProps` and `ResponseLoadingVariant`.

## Props

| Prop      | Type                | Default    | Required | JSDoc                                                                                                                                                         |
| --------- | ------------------- | ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`   | `string`            | `''`       | false    | Visible loading text, `Generating <what>` or `Loading <what>`, with no end punctuation. Empty uses the locale catalog (`Generating a response`).              |
| `variant` | `'inline' \| 'bar'` | `'inline'` | false    | `inline` spins a spinner beside the text (text responses); `bar` draws a thin indeterminate bar under it, where a table, list or code block is about to appear. |
| `delay`   | `number`            | `1000`     | false    | Milliseconds to wait before showing anything, so a fast response never flickers a loading state.                                                              |

## Events

_No events._

## Slots

_No slots._

## States

- `data-variant`; `data-pending` while the delay has not passed (the root is empty), removed when the text appears. `data-pending` marks the end of the wait, not a disclosure, so the component has no open or closed attribute.
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `error`. The component is itself a loading state: it holds no value, data or validation, and a failed generation is the owner's to show (`ChatMessage` with `status="error"`).

## Motion & Animations

| Trigger | Animation / Transition                                                                                                                                      | Token          | Reduced-motion fallback                                                               |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------- |
| spinner | `Spinner` rotation                                                                                                                                          | component      | handled by `Spinner` (static ring)                                                    |
| text    | text shimmer: a `var(--text-muted)` → `var(--text-default)` gradient clipped to the text, `bg-[length:200%_100%] animate-shimmer`, as the `Reasoning` label | `shimmer`      | `motion-safe:` only, `motion-reduce:animate-none`; the text stays `var(--text-muted)` |
| bar     | `Progress` indeterminate sweep                                                                                                                              | component      | handled by `Progress` (a still segment over the middle third)                                               |

## Tokens

| Region | Token                                               |
| ------ | --------------------------------------------------- |
| text   | `.text-body-sm`, `var(--text-muted)`                |
| spinner | `Spinner` 16 px (`size-4`), `var(--text-muted)`                       |
| bar     | `Progress` `tiny` rounded (4 px tall), max `var(--container-3xs)` |
| gaps   | `var(--spacing-xs)`, `var(--spacing-2xs)`           |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Visible focus: nothing focusable.
- Keyboard map: none.
- ARIA: the component has no role and no live region of its own. When the delay passes (at once with `delay` 0) it announces its text once through the page's one polite region (`useAnnouncer`, `CODE_QUALITY.md` § 3.8), and withdraws it when it unmounts so a loading state that ended is not read again. Nothing is spoken while the delay is pending. The spinner and the bar are `aria-hidden`. Loading is always conveyed in text, not only in motion.
- Contrast, documented pairs only (`rules/azion-ui-tokens.md` § Contrast): the text in `--text-muted` (shimmering to `--text-default`) on the message surface, `--bg-canvas` or the host's `--bg-surface`; the spinner is a `--text-muted` mark on the same surface; the `bar` is `Progress`'s own pair (the fill on its `--bg-placeholder` track) and is decorative, beside the text that carries the information.
- Reduced motion: the spinner stops; the text stops shimmering; the bar stops sweeping.

## Internationalization

| Key                          | English source          | Override prop |
| ---------------------------- | ----------------------- | ------------- |
| `responseLoading.generating` | `Generating a response` | `label`       |

- Formatting: none.

## Right-to-left

- Layout: logical utilities; the bar sweeps from the inline start (handled by `Progress`).
- Icons: none.
- Keyboard: none.
- User data: none.

## Responsive

- Container queries: none.
- Narrow: the bar fills the width up to `--container-3xs`.
- Touch: nothing interactive.
- Reflow: wraps.

## Performance

- Bundle budget: the `response-loading` entry in `.size-limit.json` (it includes `Spinner`, `Progress` and the announcer).
- Runtime budget: one timer.
- Heavy parts: none.

## Examples

_Examples in `packages/ui/examples/response-loading/`: Default, Bar._

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
