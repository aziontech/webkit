---
name: progress
category: feedback
structure: monolithic
status: implemented
spec_version: 9
template: 2
checksum: 7f800e486bdc0dabcc6007e7aca8d57281a84a3f829ea8593e85cbaccf48bf74
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=479-870
  node_id: 479:870
created: 2026-06-26
last_updated: 2026-12-22
---

# Progress Bar — Component Spec

## Purpose

Use Progress when the work has a measurable amount (value/max), or for a long task with no layout to reserve (indeterminate). A region with a known shape loads with Skeleton, an inline busy mark is a Spinner, and a background file transfer is an UploadProgress.

Communicates the progress of an ongoing task as a horizontal bar. Use it for a
determinate value within a range (`value` / `max`) or, when progress can't be
measured, as an indeterminate loading indicator. Unlike `skeleton` (placeholder
geometry) or `status-indicator` (discrete state), it expresses a continuous
quantity.

## When to use

- A task with measurable progress: an upload, a build, a multi-step import.
- A bar-shaped busy indicator at the top of a region when progress can't be measured (`indeterminate`).

## When NOT to use

- A placeholder for content that is still loading: use `skeleton`.
- A busy state inside a button or another compact control: use `spinner` (or the control's own `loading` prop).
- A discrete state with no quantity, such as Active or Failed: use `status-indicator`.

## Related

- `skeleton`: reserves the layout of loading content instead of showing task progress.
- `spinner`: compact, always-indeterminate busy glyph.
- `status-indicator`: labelled dot for a settled or transitional state.

## Best practices

- Pass `value` on the scale of `max`, for example `:value="3" :max="5"` for steps. Don't convert it to a percentage yourself.
- Switch to `indeterminate` when progress is unknown. `value` is then ignored and `aria-valuenow` is dropped.
- There is no label prop. Give the bar an accessible name with an `aria-label` or `aria-labelledby` attribute, and show the percentage in text next to it if users need the number.
- Set `severity` when the bar reports a status that is good or bad, such as a goal that is on track (`success`), at risk (`warning`) or off track (`danger`), so the fill agrees with the status tag next to it. Without it the fill is the brand orange, which is not a status colour.
- The default is the `medium` bar with `flat` corners. Set `size="small"` for a thin inline strip (table rows, upload rows, the top of a region) and `size="tiny"` for a 4px hairline beside a status line (the `ResponseLoading` bar); use `variant="rounded"` and a larger `size` only when the bar stands alone.

## Usage

```vue
<script setup>
  import Progress from '@aziontech/ui/progress'
</script>

<template>
  <Progress :value="60" />
</template>
```

## Props

| Prop            | Type                                                                             | Default    | Required | JSDoc                                                                                              |
| --------------- | -------------------------------------------------------------------------------- | ---------- | -------- | -------------------------------------------------------------------------------------------------- |
| `value`         | `number`                                                                         | `0`        | false    | Current progress, relative to `max`.                                                               |
| `max`           | `number`                                                                         | `100`      | false    | Upper bound; percentage = `value / max * 100`.                                                     |
| `variant`       | `ProgressVariant` (`'rounded' \| 'flat'`)                                        | `'flat'`   | false    | Track and fill corner-radius variant.                                                              |
| `size`          | `'tiny' \| 'small' \| 'medium' \| 'large'`                                       | `'medium'` | false    | Bar height token.                                                                                  |
| `indeterminate` | `boolean`                                                                        | `false`    | false    | Loading state; animates a sliding segment and ignores `value`.                                     |
| `severity`      | `ProgressSeverity` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'`) | —          | false    | Status colour of the fill; unset keeps the brand fill. The values are the shared `Severity` scale. |

Extension points: the root carries `data-slot="progress"` and the `data-testid` fallback `progress` (a consumer `data-testid` wins); a consumer `class` and every other attribute reach the root through `$attrs`. The typed surface is the exported `ProgressProps`, `ProgressVariant`, `ProgressSize` and `ProgressSeverity`.

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `indeterminate`
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `error`. The bar takes no input, holds no value to validate and has no data to be empty; `indeterminate` is its loading state, and a failed task is the owner's to show (a `severity="danger"` fill beside an error message).
- `data-variant` mirrors `variant`: `rounded` | `flat`.
- `data-size` mirrors the `size` prop: `tiny` | `small` | `medium` | `large`
- `data-indeterminate` is present while `indeterminate` is `true`
- `data-severity` mirrors the `severity` prop when it is set (`neutral` | `info` | `success` | `warning` | `danger`), on the root and the fill. It also colours the sweeping segments while `indeterminate`.

## Motion & Animations

| Trigger                         | Animation / Transition                                                                                                                                            | Token (see `contributing/docs/TOKENS.md` § Animations)                 | Reduced-motion fallback                                                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `value` change (determinate)    | `transition-transform duration-moderate-02 ease-productive-entrance` (the full-width fill slides in from the start edge; no layout property animates)             | duration/curve aliases from `animate.js` (240ms · productive-entrance) | `motion-reduce:transition-none`                                                                                                                        |
| `indeterminate` (loading sweep) | `animate-progress-indeterminate` + `animate-progress-indeterminate-short` (two offset bars sweeping across the track via `inset-inline-start`/`inset-inline-end`) | semantic (2.1s · infinite)                                             | `motion-reduce:animate-none` + `motion-reduce:before:inset-x-1/3` (a still segment over the middle third of the track, so the bar never reads as done) |

## Tokens

| Region          | Token (TOKENS.md)                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| fill            | `var(--primary)`                                                                                                      |
| fill (severity) | `var(--success-mark)`, `var(--warning-mark)`, `var(--danger-mark)`, `var(--info-mark)`; `neutral` `var(--text-muted)` |
| shape (rounded) | `var(--shape-control)`                                                                                                |
| shape (flat)    | `var(--shape-flat)`                                                                                                   |
| track           | `var(--bg-placeholder)`                                                                                               |

<!-- Height is a sizing utility, not a TOKENS.md token: tiny/small/medium/large → `h-1`/`h-2`/`h-3`/`h-4`
     (4/8/12/16px from `height.js`), per TOKENS.md § Sizing. The track is `--bg-placeholder`, see TOKENS.md § Loading placeholders. -->

## Theme gaps

_None._ The track is `--bg-placeholder`, documented in `contributing/docs/TOKENS.md` § Loading placeholders.

## Accessibility (WCAG 2.1 AA)

- Non-interactive: the bar is not focusable and takes no keyboard input.
- Name: the bar takes `aria-label` or `aria-labelledby` from the consumer; with neither it is named by the locale catalog (`progress.label`, "Progress"), so a bare bar never fails `aria-progressbar-name`.
- ARIA: root uses `role="progressbar"`. Determinate sets `aria-valuemin="0"`, `aria-valuemax="<max>"`, `aria-valuenow="<value>"`, with the value clamped to 0 through `max` like the fill (a `max` of 0 reads and draws as empty); indeterminate omits `aria-valuenow` and sets `aria-busy="true"`.
- Contrast, documented pairs only (`rules/azion-ui-tokens.md` § Contrast): the track is `--bg-placeholder`, an alpha overlay that composites over any surface (`contributing/docs/TOKENS.md` § Loading placeholders). The `-mark` severity fills (`--success-mark`, `--warning-mark`, `--danger-mark`, `--info-mark`) and the neutral `--text-muted` fill measure 3.4:1 to 8.2:1 against that track on `--bg-canvas` and `--bg-surface`, light and dark, so they meet the 3:1 non-text target. The default brand fill (`--primary`, the logo orange, a solid mark) measures 2.4:1 to 2.6:1 against the track in light and 5.0:1 to 5.6:1 in dark; that light pair is under 3:1 and is not on the documented list, so it waits for a design-owner decision. The value is also exposed as `aria-valuenow` and, where it matters, as text beside the bar.
- `motion-reduce:transition-none` on the determinate fill slide and `motion-reduce:animate-none` on the indeterminate animation (under reduced motion it holds a still segment over the middle third of the track, never a full bar, so an unfinished task never reads as done).

## Internationalization

| Key              | English source | Override prop                          |
| ---------------- | -------------- | -------------------------------------- |
| `progress.label` | `Progress`     | `aria-label` or `aria-labelledby` attr |

- The default name is `progress.label`, used only when the consumer passes neither `aria-label` nor `aria-labelledby`; the consumer's own name is its own text, in its own language.
- Formatting: none. The bar draws no number; an app that shows the percentage formats it with `Intl.NumberFormat` beside the bar, and the bar's `aria-valuenow` and `aria-valuemax` stay plain numbers.

## Right-to-left

- Layout: the fill grows from the inline start. The full-width fill slides with `translate-x`, and under `dir="rtl"` the `rtl:` variant negates the offset, so it fills from the right.
- Indeterminate: the two sweeping segments animate `inset-inline-start` / `inset-inline-end`, so they sweep from the inline start on either direction.
- Icons: none.
- Keyboard: none.
- User data: none; the bar renders no user text.

## Responsive

- Container queries: none; the bar is `w-full` of its container.
- Narrow: the width follows the container; the height is fixed per `size` (`tiny` 4 px, `small` 8 px, `medium` 12 px, `large` 16 px) and does not change with the viewport.
- Touch: nothing interactive, so there is no touch target.
- Reflow: at 320 px and 200 % zoom the bar shrinks with its container and causes no horizontal scroll.

## Performance

- Bundle budget: 2 KB gzip for the `./progress` entry in `.size-limit.json` (the bar plus its locale string).
- Runtime budget: no runtime cost: no timer, listener or observer; `value` changes write one CSS variable, and the indeterminate sweep is a CSS animation on the compositor.
- Heavy parts: none.

## Examples

Examples in `packages/ui/examples/progress/`; `examples.json` lists them.

- Default
- Rounded: `variant="rounded"` rounds the track and the fill.
- Neutral: `severity="neutral"` for a measure that is neither good nor bad, such as storage used.
- Info: `severity="info"` for a task the person only needs to know about, such as a migration running in the background.
- Success: `severity="success"` for a goal that is on track, so the fill agrees with the status tag next to it.
- Warning: `severity="warning"` for a goal or a quota that is at risk.
- Danger: `severity="danger"` for a goal that is off track or a quota that is nearly used up.
- Sizes: composite story rendering `tiny`, `small`, `medium`, `large` side-by-side.
- Indeterminate: state story for the `indeterminate` prop.
- Simulation: interactive story: a button advances `value` in steps so the reviewer can see the fill slide on each `value` change. Justified because this motion (the determinate `transition-transform`) only manifests on a live value change and cannot be shown by a static frame.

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
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
