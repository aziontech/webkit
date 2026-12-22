---
name: reasoning
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 8
checksum: 8db520791ed2df6b4967cb52e695018216ff22680ca4e744aad7156b1ce88159
template: 2
created: 2026-11-11
last_updated: 2026-12-22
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
| chevron open/close | `transition-transform duration-fast-02 ease-productive-entrance` on the trailing chevron, which turns 90° (mirrored in right-to-left)                                                                                                                                       | `fast-02` | `motion-reduce:transition-none`                                 |
| body open / close  | Vue `<Transition>` on the `v-show` body: `transition-all` from `grid-rows-[0fr]` to `grid-rows-[1fr]`, its child fading `opacity-0` to `opacity-100` with `*:transition-opacity` (the inline disclosure fold), `ease-productive-entrance` in and `ease-productive-exit` out | `fast-02` | `motion-reduce:transition-none`                                 |
| label color hover  | `transition-colors`                                                                                                                                                                                                                                                         | `fast-02` | `motion-reduce:transition-none`                                 |

## Tokens

| Region | Token                                                                                                                                                |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| label  | `.text-body-sm`, `var(--text-muted)` → hover `var(--text-default)`; at least 32 px tall, 44 px on coarse pointers; `var(--shape-control)` focus ring |
| trace  | `.text-body-md`, `var(--text-muted)`, a 1 px `border-s var(--border-default)` rule, `var(--spacing-md)`                                              |
| gaps   | `var(--spacing-xs)`, `var(--spacing-sm)`                                                                                                             |

## Theme gaps

_None._

## Accessibility (WCAG 2.1 AA)

- Visible focus: the `focus-ring` utility on the trigger.
- Keyboard map: `Tab` to the trigger, `Enter` / `Space` toggles; `Tab` to Skip thinking.
- Focus: when Skip thinking leaves while it holds focus (`streaming` or `skippable` turns false), focus moves to the trigger, not the page.
- ARIA: a `button` with `aria-expanded` and `aria-controls` the trace; glyphs `aria-hidden`; the completed label (`Thought for 14 seconds`) is announced through the page's one polite live region (`useAnnouncer`) when thinking ends. The trace is not live.
- Contrast ≥4.5:1 on the muted label and trace.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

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
- Icons: the chevron-right turns 90° to open, and the opposite way in right-to-left (`rtl:data-[state=open]:-rotate-90`).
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
