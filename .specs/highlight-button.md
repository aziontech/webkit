---
name: highlight-button
category: action
structure: monolithic
status: implemented
checksum: 5054fe580927b43912ba54bde63b613f455081744212281da8c869558796e552
spec_version: 17
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4313-20621
  node_id: 4313:20500
created: 2026-06-01
last_updated: 2026-12-22
---

# Button Highlight — Component Spec

## Purpose

Visually emphasized action trigger built on a violet gradient with a multicolor glow behind the surface that turns once on mount and then rests (`spin-settle`, about 4.2 s) (ported from the `azion-console-kit` Copilot button). Use it to draw attention to a primary AI / highlight flow that needs to stand out from a regular `Button`. One visual treatment (the gradient + glow); same prop surface as `Button` minus the `variant` axis.

## When to use

- Use HighlightButton only for the one AI entry point on a screen (Copilot); every other action is Button.
- The single entry point to an AI assistant or highlight flow (for example "Ask Azion") that must stand out from the actions around it.
- A headline action in a header or marketing band where a primary `button` would blend in.

## When NOT to use

- A regular primary or secondary action: use `button`.
- An icon-only control: use `icon-button`.
- A default action with related alternatives in a menu: use `split-button`.

## Related

- `button`: the default action control; adds `variant`, `iconPosition`, `animated`, `type` and a `leading` slot that this component does not have.
- `icon-button`: icon-only action when there is no room for a label.

## Best practices

- Use at most one per view; the glow loses its meaning when it repeats.
- Keep the label short and verb-led, and pair it with a leading `icon` (for example `az az-sparkles`).
- It always renders `type="button"`; use `button` with `type="submit"` to submit a form.
- `disabled` and `loading` both hide the glow, apply the disabled surface and suppress `click`.
- The glow turns once on mount and then rests, and it never moves under reduced motion, so never use it to convey state.

## Usage

```vue
<script setup>
  import HighlightButton from '@aziontech/ui/highlight-button'
</script>

<template>
  <HighlightButton
    label="Ask Azion"
    icon="az az-sparkles"
  />
</template>
```

## Props

| Prop             | Type                             | Default   | Required | JSDoc                                                                                                                                                |
| ---------------- | -------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`          | `string`                         | `—`       | true     | Visible label text. Required — use `IconButton` for icon-only controls.                                                                              |
| `size`           | `'small' \| 'medium' \| 'large'` | `'large'` | false    | Size token; affects height, padding, and typography.                                                                                                 |
| `disabled`       | `boolean`                        | `false`   | false    | Disables interaction and applies disabled tokens.                                                                                                    |
| `loading`        | `boolean`                        | `false`   | false    | Shows loading state and disables activation.                                                                                                         |
| `icon`           | `string`                         | `''`      | false    | Azion icon class for the leading icon.                                                                                                               |
| `href`           | `string`                         | `''`      | false    | When set to a safe URL, renders as an anchor link; a `javascript:`, `data:` or other unsafe URL is ignored and the control stays a button.           |
| `target`         | `'_blank' \| '_self'`            | `'_self'` | false    | Link target when `href` is set.                                                                                                                      |
| `disabledReason` | `string`                         | `''`      | false    | Why the action is unavailable. While `disabled`, the button stays focusable and carries this text as its description, shown by the browser on hover. |

## Events

| Event   | Payload      | Notes                                                         |
| ------- | ------------ | ------------------------------------------------------------- |
| `click` | `MouseEvent` | Fires on activation; suppressed when `disabled` or `loading`. |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover`, `pressed`, `focus-visible`, `disabled`, `loading`
- Pressed: a `--bg-hover` layer over the surface fades in while the pointer is down, so the press reads one step darker, like the rest of the Button family (decision CR-ACT-4, F15-SP-7).
- Hover: a soft band of `--chart-series-3` (20 % in light mode, 45 % in dark mode) sweeps once across the surface, from the start edge to the end edge (left to right; right to left under `dir="rtl"`); leaving resets it at once. Under reduced motion there is no sweep: the scrim goes from full to 75 % opacity, so more of the violet shows through (see Contrast).
- The glow shows through the surface: the violet base is at 50 % and the `--bg-surface` scrim at 70 %, so the blurred glow tints the background and moves with it while it turns. The border is only the `--secondary-mask` hairline; the glow draws no rim of its own.
- `data-disabled` mirrors the `disabled` prop
- With `disabledReason` set on a `disabled` button, the root carries `aria-disabled` instead of the native `disabled` attribute, so it keeps its place in the tab order; `click` is still suppressed and the look is the disabled one. The reason is the root's `title`: the browser shows it on hover and assistive technology reads it as the button's description. It imports no overlay for this (`CODE_QUALITY.md` 3.9); a styled `Tooltip` around it is the consumer's choice.
- `data-loading` mirrors the `loading` prop
- `data-size` mirrors the `size` prop
- Not applicable: `empty`, `error`, `readonly` and `invalid` (the button holds no data, value or validation); `loading` and `disabled` apply and are covered above.

## Motion & Animations

| Trigger                                                        | Animation / Transition                                                                                                         | Token                                                           | Reduced-motion fallback                                                                                                                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| hover / focus state change (border, text)                      | `transition-colors duration-fast-02 ease-productive-entrance`                                                                  | semantic (110ms · productive-entrance)                          | `motion-reduce:transition-none`                                                                                                          |
| press (the `--bg-hover` layer fades in)                        | `transition-opacity duration-fast-02 ease-productive-entrance`                                                                 | semantic (fast-02 · productive-entrance)                        | `motion-reduce:transition-none`                                                                                                          |
| hover sweep (a gradient band crosses the surface start to end) | `transition-transform duration-slow-02 ease-productive-entrance` while hovered, from `-translate-x-full` to `translate-x-full` | semantic (slow-02 · productive entrance)                        | `motion-reduce:hidden` on the band; the scrim fades instead (`transition-opacity duration-moderate-02`, `motion-reduce:transition-none`) |
| ambient glow behind the surface (decorative), on mount         | `animate-spin-settle` on a blurred multicolor gradient layer behind the surface: one eased turn                                | catalog `spin-settle` (4.2s, one run, rests on the static glow) | `motion-reduce:animate-none`                                                                                                             |

## Tokens

| Region                    | Token (TOKENS.md)                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| typography (large)        | `.text-button-lg`                                                                                             |
| typography (medium/small) | `.text-button-md`                                                                                             |
| text                      | `var(--text-default)` in the page theme (dark ink on the light surface in light mode, light ink in dark mode) |
| text (disabled)           | `var(--text-disabled)`                                                                                        |
| surface (disabled)        | `var(--bg-disabled)`                                                                                          |
| surface scrim             | `var(--bg-surface)` at 70 %                                                                                   |
| pressed layer             | `var(--bg-hover)`                                                                                             |
| hover sweep               | `--chart-series-3` at 20 % (light) and 45 % (dark), the violet of the chart series, emitted by every page     |
| gradient (base layer)     | `--chart-series-3` stops at 50 % opacity (violet; the gradient is a theme gap, see Theme gaps)                |
| gradient stop 2           | `color-mix(in oklab, var(--chart-series-3) 70 %, white)`                                                      |
| gradient stop 3           | `--chart-series-3`                                                                                            |
| glow stop 1 (decorative)  | `var(--chart-series-3)`                                                                                       |
| glow stop 2 (decorative)  | `var(--brand-blue)`                                                                                           |
| glow stop 3 (decorative)  | `var(--primary)`                                                                                              |
| border                    | `var(--secondary-mask)`                                                                                       |
| border width              | `var(--border-width-default)`                                                                                 |
| shape                     | `var(--shape-button)`                                                                                         |
| spacing.x (large)         | `var(--spacing-md)`                                                                                           |
| spacing.x (medium)        | `var(--spacing-sm)`                                                                                           |
| spacing.x (small)         | `var(--spacing-xs)`                                                                                           |
| gap                       | `var(--spacing-xs)`                                                                                           |
| ring                      | `var(--ring-color)`                                                                                           |
| ring offset surface       | `var(--bg-canvas)`                                                                                            |

## Theme gaps

| Figma variable                                     | Temporary primitive                                                                                                  | Follow-up                                                                                                                                                                                                                                   |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand gradient stops 1, 2, 3 (the Copilot surface) | `--chart-series-3` (violet, `#6D28D9` light, `#8B5CF6` dark) with a 70 % tint of it toward white for the middle stop | TODO: tokenize a semantic brand-gradient set. The `--color-brand-accent-*` primitives the surface used were emitted by no page of the docs site, so the base layer painted nothing there; the violet series token is emitted by every page. |
| Hover sweep band                                   | `--chart-series-3` at 20 % (light) and 45 % (dark)                                                                   | TODO: tokenize with the gradient set. The band was measured in the browser at its peak (see Accessibility).                                                                                                                                 |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the `focus-ring-offset` theme utility (a 2px `--ring-color` ring, offset on `--bg-canvas`).
- Keyboard map: `Tab` focuses; `Enter` / `Space` activates.
- ARIA: `<button>` role by default; renders `<a>` when `href` is set with `aria-disabled` / `aria-busy` mirroring `disabled` / `loading`. An inert link (disabled or loading) drops its `href` and takes `role="link"` and `tabindex="-1"`, so a middle click, the context menu or a drag never follow it. With `disabledReason` on a disabled link it takes `tabindex="0"` instead, so the keyboard reaches the reason.
- Contrast: the label is `--text-default` in the page theme on the violet base (50 %) and the turning glow under the `--bg-surface` scrim at 70 %. Measured in the browser on the docs frame, against the background beside the label, sampled through the whole turn: at rest and while the glow turns 11.1:1 (light) and 12.9:1 (dark); on hover, sweep included, 8.9:1 and 7.9:1 (8.0:1 and 9.2:1 under reduced motion, where the scrim goes to 75 %); pressed 9.4:1 and 10.2:1 (6.8:1 and 7.4:1 under reduced motion). Disabled pairs `--text-disabled` with `--bg-disabled`.
- `motion-reduce:transition-none` on every transition class.
- Pause, Stop, Hide (WCAG 2.2.2): the glow turns once and stops by itself after 4.2 seconds, resting on the static glow; `motion-reduce:animate-none` keeps it still from the start.
- Touch target: on a coarse pointer an invisible `[data-slot=touch-target]` span grows the hit area of every size to at least 44 × 44 px, as on `Button`.
- Extension points: the root carries `data-slot="highlight-button"` and the `data-testid` fallback `highlight-button` (the consumer's `data-testid` wins); the hit-area span carries `data-slot="touch-target"`. Consumer attributes and `class` land on the root (`class` is not merged with tailwind-merge). The typed surface is the exported `HighlightButtonProps`, `HighlightButtonSize` and `HighlightButtonTarget`.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): stays a native button.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

- No built-in strings: the label is consumer copy.

## Responsive

- The control never wraps or truncates its label: it grows with it (`whitespace-nowrap`, no maximum width), so a label wider than its container overflows the container, at 320 px and at 200 % zoom alike. Keep the label to a few words; a long one is the page's to shorten. Drawn heights are 28 / 32 / 40 px. The glow is clipped by an inner layer, not the root, so the `[data-slot=touch-target]` span can extend the hit area to 44 px on a coarse pointer.
- Consumer attributes (`id`, `aria-*`, `name`, `form`, `class`) land on the anchor or button (`v-bind="$attrs"`); the class is not merged with tailwind-merge, which keeps the entry near the Button budget.

## Performance

- Bundle budget: 2.85 KB gzip for `./highlight-button` in `.size-limit.json`.
- Runtime: one element and three decorative layers; the glow animation runs once (4.2s) and never under reduced motion.

## Examples

- Default
- Sizes: one composite story for the three `size` values, which the other examples cannot show.
- Loading: the one state that replaces the icon with a spinner and blocks activation.
- Icon: three `icon` glyphs side by side, to show the label keeps its place whatever the glyph (`label` is required, so there is no icon-only form).
- Disabled: the gradient replaced by the disabled tokens.
- DisabledReason: `disabledReason` on a disabled control, with the reason also written beside it, because the browser's title is not available to keyboard and touch users.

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
