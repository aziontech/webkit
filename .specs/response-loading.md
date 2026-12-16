---
name: response-loading
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 10
template: 2
created: 2026-11-11
last_updated: 2026-12-15
checksum: 937bc6dae2600977858200e11710cc07598d1bd2404f461b7d7a5169095cb623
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

_None. Exports: `"./response-loading"`; type `ResponseLoadingVariant`. Composed DS components: `spinner`, `progress`._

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

## Accessibility (WCAG 2.1 AA)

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

- Bundle budget: 3 KB gzip for the `./response-loading` entry in `.size-limit.json` (it includes `Spinner`, `Progress` and the announcer).
- Runtime budget: one timer.
- Heavy parts: none.

## Examples

_Examples in `packages/ui/examples/response-loading/`: Default, Bar._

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
- Do not add examples beyond Default + Variants + Sizes + one example per state the component declares (`Loading`, `Disabled`, or another state its States section lists), unless the spec's "Examples" section explicitly justifies the addition. Do not split Variants/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
