---
name: reasoning
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 10
checksum: be426f008da66580a7067e5b90f9cb34777d7969397a5ff16cc98db7a4479ae5
template: 2
created: 2026-11-11
last_updated: 2026-12-29
---

# Reasoning — Component Spec

## Purpose

Shows the model's thinking before its response (Cloudscape Thinking pattern, AI Elements Reasoning):
a disclosure whose label reads `Thinking` (shimmering) while the model reasons and `Thought for 14
seconds` once it is done, with the trace inside. Collapsed by default in a chat, where the response is
the main content. The duration comes from the server (`duration`) or is measured from `streaming`
turning on to turning off, rounded to whole seconds. An optional `Skip thinking` lets the reader ask
for the response now.

## When to use

- The model performs extended reasoning before answering, and the trace helps the reader trust or check the response.

## When NOT to use

- Ordinary loading with no reasoning: `response-loading`.
- Agent actions with side effects (calls, commands): `tool-call` and `tool-approval`.
- Progressive steps of a long task: a `stepper` or a list of `tool-call`s.

## Related

- `response-loading`: loading without a trace.
- `tool-call`: what the agent did, rather than what it thought.
- `streaming-response`: renders a Markdown trace inside the slot.

## Best practices

- Keep it collapsed in chat; open it by default only where reasoning is the point (an editor, a review).
- Never show secrets, token counts or system prompts in the trace.
- Do not replace the label with trace text; the label stays `Thinking` until done.
- Offer `skippable` only when the model can answer meaningfully without finishing.

## Usage

```vue
<script setup>
  import Reasoning from '@aziontech/ui/reasoning'
</script>

<template>
  <Reasoning :duration="14">
    <p>The reader asked about cache TTL. Checking the cache settings of the workload first.</p>
  </Reasoning>
</template>
```

## Props

| Prop          | Type      | Default     | Required | JSDoc                                                                                                                                 |
| ------------- | --------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `streaming`   | `boolean` | `false`     | false    | The model is still reasoning: the label reads `Thinking` and shimmers; when it turns false the label shows how long it took.          |
| `duration`    | `number`  | `undefined` | false    | Seconds the reasoning took, when the server reports it. Without it the component measures from `streaming` turning on to turning off. |
| `defaultOpen` | `boolean` | `false`     | false    | Initial open state when uncontrolled; collapsed is the default in a chat, where the response is the main content.                     |
| `skippable`   | `boolean` | `false`     | false    | Offers `Skip thinking` while streaming, for a model that can answer before it finishes reasoning.                                     |

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                           |
| -------------- | --------- | ----------- | ------------- | ----------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | The trace was expanded or collapsed. Unbound, the state is local and starts from `defaultOpen`. |

## Events

| Event  | Payload               | When                                   |
| ------ | --------------------- | -------------------------------------- |
| `skip` | `(event: MouseEvent)` | Skip thinking pressed while streaming. |

## Slots

| Slot      | Scope | Notes                                                                              |
| --------- | ----- | ---------------------------------------------------------------------------------- |
| `default` | —     | The trace: short narration, steps, inline code. Kept as it was once thinking ends. |

## States

- `data-state="open|closed"` (disclosure), `data-streaming`.
- Label: `Thinking` while streaming; `Thought for {n} seconds` with a duration; `Thought for a few seconds` when neither was measured nor given.

## Motion & Animations

| Trigger            | Animation / Transition                                                                                                                                                                                                                                                      | Token     | Reduced-motion fallback                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------- |
| streaming label    | `animate-shimmer` on a `text-muted` to `text-default` gradient clipped to the label, under `motion-safe:`                                                                                                                                                                   | `shimmer` | `motion-reduce:animate-none`; the label stays in `--text-muted` |
| chevron open/close | `transition-transform duration-fast-02 ease-productive-entrance` on the trailing chevron, which turns 180°                                                                                                                                       | `fast-02` | `motion-reduce:transition-none`                                 |
| body open / close  | Vue `<Transition>` on the `v-show` body: `transition-all` from `grid-rows-[0fr]` to `grid-rows-[1fr]`, its child fading `opacity-0` to `opacity-100` with `*:transition-opacity` (the inline disclosure fold), `ease-productive-entrance` in and `ease-productive-exit` out | `fast-02` | `motion-reduce:transition-none`                                 |
| label color hover  | `transition-colors`                                                                                                                                                                                                                                                         | `fast-02` | `motion-reduce:transition-none`                                 |

## Tokens

| Region | Token                                                                                                                                                |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| label  | after `az az-sparkles` and before the chevron, `var(--spacing-xs)` apart: `.text-body-sm`, `var(--text-muted)` → hover `var(--text-default)`; at least 32 px tall, 44 px on coarse pointers; `var(--shape-control)` focus ring |
| trace  | `.text-body-md`, `var(--text-muted)`, a 1 px `border-s var(--border-default)` rule, `var(--spacing-md)`                                              |
| gaps   | `var(--spacing-xs)`, `var(--spacing-sm)`                                                                                                             |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Visible focus: the `focus-ring` utility on the trigger.
- Keyboard map: `Tab` to the trigger, `Enter` / `Space` toggles; `Tab` to Skip thinking.
- Focus: when Skip thinking leaves while it holds focus (`streaming` or `skippable` turns false), focus moves to the trigger, not the page.
- ARIA: a `button` with `aria-expanded` and `aria-controls` the trace; glyphs `aria-hidden`; the completed label (`Thought for 14 seconds`) is announced through the page's one polite live region (`useAnnouncer`) when thinking ends. The trace is not live.
- Contrast ≥4.5:1 on the muted label and trace.
- WAI-ARIA patterns: `disclosure`.

## Internationalization

| Key                        | English source                           | Override prop |
| -------------------------- | ---------------------------------------- | ------------- |
| `reasoning.thinking`       | `Thinking`                               | —             |
| `reasoning.thought`        | `Thought for {count} second(s)` (plural) | —             |
| `reasoning.thoughtBriefly` | `Thought for a few seconds`              | —             |
| `reasoning.skip`           | `Skip thinking`                          | —             |

- Formatting: plural rules through `Intl.PluralRules`; the count through `Intl.NumberFormat`.

## Right-to-left

- Layout: `border-s` / `ps-` put the trace rule on the inline start.
- Icons: the chevron points down and turns 180° to open, the same in both directions.
- Keyboard: none.
- User data: none.

## Responsive

- Container queries: none.
- Narrow: the trigger and Skip wrap.
- Touch: the trigger is at least 32 px tall, 44 px on coarse pointers; Skip is a small `Button` (44 px on coarse pointers).
- Reflow: no horizontal scroll.

## Performance

- Bundle budget: see `.size-limit.json` (`reasoning`).
- Runtime budget: static.
- Heavy parts: none.

## Examples

_Examples in `packages/ui/examples/reasoning/`: Default (done, collapsed, `duration`), Streaming (with skip and the measured time), Open (two traces bound with `v-model:open`, one with no `duration` reading `Thought for a few seconds`)._

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
