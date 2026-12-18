---
name: icon-button
category: action
structure: monolithic
status: implemented
spec_version: 8
template: 2
checksum: e119b4d1119a96f6560a23e080570322af86f6b2ac2b6d070e23fcf3121fb224
created: 2026-05-22
last_updated: 2026-12-11
---

# Icon Button — Component Spec

## Purpose

A square control that triggers an action with a glyph and no visible text: close, refresh, delete, more. It shares the variants, sizes and loading state of `Button`, takes its accessible name from `aria-label`, can swap between two icons in place, and renders as an anchor when `href` is set.

## When to use

- Compact actions in toolbars, table rows, card headers and overlay close controls where the glyph is widely understood (close, refresh, delete, more).
- Swapping between two icons in place (copy to check, show to hide), with `iconTransition` animating the change.
- An icon-only link: set `href` and it renders as an anchor.

## When NOT to use

- The action needs a visible label: use `button`.
- Copying a value to the clipboard: use `copy-button`, which already wires the icon swap, the tooltip and the `copy` event.
- Choosing one of a few mutually exclusive options: use `toggle-group`.

## Related

- `button`: labelled counterpart; sizes line up and its `text` variant matches `ghost` here.
- `copy-button`: IconButton plus Tooltip with the clipboard write built in.
- `tooltip`: wrap an IconButton to show its name on hover and focus.
- `split-button`: uses an IconButton as its chevron menu toggle.

## Best practices

- Always name it with the kebab attribute `aria-label="Delete domain"` (`:aria-label` when the name changes, `aria-labelledby` when visible text already names it). Describe the action ("Delete domain"), not the glyph ("Trash"). Write `aria-label`, never the camelCase `ariaLabel` attribute: Vue maps the kebab attribute onto the `ariaLabel` prop, and it is the form every other attribute takes in a template.
- The `ariaLabel` prop is optional in the types on purpose: vue-tsc does not camelize `aria-*` attributes onto props, so a required `ariaLabel` made the obvious `aria-label="…"` fail to type-check in a fresh create-vue app. The lint rule `azion-ui/require-accessible-name` keeps the name required instead: it flags an `IconButton` with neither `aria-label` nor `aria-labelledby`.
- Wrap it in `tooltip` when the glyph is not self-evident, so pointer users see the name screen readers hear.
- Use `variant="ghost"` in dense rows and toolbars; keep `primary` for a lone emphasized action.
- Set `iconTransition` only when `icon` changes at runtime; with a static icon it adds nothing.
- Use `iconClass` for glyph-level tweaks instead of styling the root.

## Usage

```vue
<script setup>
  import IconButton from '@aziontech/ui/icon-button'
</script>

<template>
  <IconButton
    icon="az az-plus"
    aria-label="Add domain"
  />
  <IconButton
    icon="az az-refresh"
    aria-label="Refresh"
    variant="ghost"
    size="medium"
  />
  <IconButton
    icon="az az-trash"
    aria-label="Delete domain"
    variant="danger"
    size="small"
  />
</template>
```

## Props

| Prop             | Type                                                           | Default     | Required | JSDoc                                                                                                                                                                       |
| ---------------- | -------------------------------------------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `icon`           | `string`                                                       | `—`         | true     | Azion icon class for the leading/trailing icon.                                                                                                                             |
| `ariaLabel`      | `string`                                                       | `''`        | false    | Accessible name for the icon-only control, written as the `aria-label` attribute. Empty only when `aria-labelledby` names the button; then no `aria-label` renders.         |
| `variant`        | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `'primary'` | false    | Visual variant.                                                                                                                                                             |
| `size`           | `'small' \| 'medium' \| 'large'`                               | `'large'`   | false    | Size token; affects height, padding, and typography.                                                                                                                        |
| `disabled`       | `boolean`                                                      | `false`     | false    | Disables interaction and applies disabled tokens.                                                                                                                           |
| `loading`        | `boolean`                                                      | `false`     | false    | Shows loading state and disables activation.                                                                                                                                |
| `href`           | `string`                                                       | `''`        | false    | When set to a safe URL, renders as a link (`<a>`); an unsafe URL is ignored, and a `download` attribute keeps `blob:` / `data:` (see Accessibility).                        |
| `target`         | `'_blank' \| '_self'`                                          | `'_self'`   | false    | Link target when `href` is set.                                                                                                                                             |
| `iconTransition` | `boolean`                                                      | `false`     | false    | Animates icon swaps with enter/leave transitions.                                                                                                                           |
| `iconClass`      | `string`                                                       | `''`        | false    | Extra classes applied to the icon glyph.                                                                                                                                    |
| `type`           | `'button' \| 'submit' \| 'reset'`                              | `'button'`  | false    | Native button type. `submit` lets an icon-only control submit its form (a search submit, a chat send); `disabled` and `loading` still block it. Ignored when `href` is set. |
| `disabledReason` | `string`                                                       | `''`        | false    | Why the action is unavailable. While `disabled`, the button stays focusable and carries this text as its description, shown by the browser on hover.                        |

## Events

| Event   | Payload      | Notes |
| ------- | ------------ | ----- |
| `click` | `MouseEvent` | —     |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-disabled` mirrors the `disabled` prop (or a focusable-disabled `aria-disabled`); `data-loading` the `loading` prop; `data-inert` is set while disabled or loading
- An inert link (an `href` while disabled or loading) renders `<a>` without its `href`, with `role="link"`, `aria-disabled="true"` and `tabindex="-1"`, so a middle click, the context menu, Copy link or a drag never follow it; the `href` comes back when it is active again.
- While inert, the glyph takes `--text-disabled` and the shape stays: an `outline` button keeps its frame in `--border-muted` on `--bg-surface`, a `ghost` button stays transparent, and `primary`, `secondary` and `danger` take `--bg-disabled`. `Button` uses the same treatment, so a toolbar shows one disabled look and an unavailable control is never louder than the enabled controls beside it
- Focusable disabled: an `aria-disabled="true"` attribute (with `disabled` false) keeps the control in the tab order but makes it inert: `data-disabled` and `data-inert` are set, it takes the disabled look and a click emits nothing. Use it for a control whose availability changes while focus moves past it (the carousel step controls), so the tab order stays fixed
- With `disabledReason` set on a `disabled` button, the root carries `aria-disabled` instead of the native `disabled` attribute, so it keeps its place in the tab order; `click` is still suppressed and the look is the disabled one. The reason is the root's `title`: the browser shows it on hover and assistive technology reads it as the button's description. It imports no overlay for this (`CODE_QUALITY.md` 3.9); a styled `Tooltip` around it is the consumer's choice.
- `data-variant` mirrors `variant` and `data-size` mirrors `size` on the root; the variant utilities switch on them (no class presets)
- `IconButtonType` is exported beside `IconButtonVariant`, `IconButtonSize` and `IconButtonTarget`
- Touch: the drawn size is unchanged (28/32/40 px); on a coarse pointer an invisible `[data-slot=touch-target]` span extends the hit area to at least 44 × 44 px.

## Motion & Animations

| Trigger                           | Animation / Transition                                                                                                                      | Token                                        | Reduced-motion fallback                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------- |
| hover / active (state layer fade) | `before:transition-opacity before:duration-fast-02 before:ease-productive-entrance`                                                         | `@aziontech/theme` semantic duration + curve | `motion-reduce:before:transition-none` |
| icon swap (enter / leave)         | `transition-[scale,opacity] duration-moderate-01` / `transition-opacity duration-fast-02 ease-productive-exit` (inline on the `Transition`) | `@aziontech/theme` semantic duration + curve | `motion-reduce:transition-none`        |

## Tokens

| Region     | Token (TOKENS.md)     |
| ---------- | --------------------- |
| typography | .text-button-lg       |
| surface    | `var(--bg-surface)`   |
| text       | `var(--text-default)` |
| spacing    | `var(--spacing-3)`    |
| shape      | `var(--shape-button)` |
| ring       | `var(--ring-color)`   |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable.
- ARIA: root uses appropriate roles (`button`, `dialog`, `status`, etc.) per sub-component.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none` on animated states; the icon swap also starts from `scale-100` under reduced motion.
- Accessible name: `aria-label` (static or bound) or `aria-labelledby` is mandatory; `azion-ui/require-accessible-name` flags an IconButton with neither, and an empty name renders no `aria-label` attribute.
- Touch target ≥40×40 px where the control is interactive.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): stays a native button (with `download`, `blob:` and `data:` are kept).

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

- No built-in strings: the accessible name comes from the consumer (`aria-label`).

## Responsive

- The drawn size is fixed by `size` (28 / 32 / 40 px); on a coarse pointer the touch-target span grows the hit area to 44 px.
- No hover-only affordance: the accessible name is the label, and a tooltip, when used, opens on focus too.

## Performance

- Bundle budget: see `.size-limit.json` entry `icon-button`.
- Runtime: one element, no observers; the icon swap uses Vue `Transition` only when `iconTransition` is set.

## Examples

- Default
- Secondary: a second icon action beside the primary one, such as Edit.
- Outline: a neutral icon action in a toolbar or a card header, beside other outlined controls, such as Refresh.
- Ghost: a low-emphasis icon action inside a row or a panel, such as a More actions menu trigger.
- Danger: an icon action that destroys data, such as Delete; pair it with a confirmation.
- Sizes: composite story rendering every `size` value side by side.
- Loading
- Disabled
- DisabledReason: `disabledReason` on a disabled control, with the reason also written beside it.
- Icon transition (`iconTransition`): a show and hide toggle that swaps its icon in place.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + per `variant` + per `size` + Disabled, unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
