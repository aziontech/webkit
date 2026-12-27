---
name: icon-button
category: action
structure: monolithic
status: implemented
checksum: cf19daf901a2c1694628c75e4c1b2eb68ab1ba27a77d559e70c33f85923dabb1
spec_version: 13
template: 2
created: 2026-05-22
last_updated: 2026-12-27
---

# IconButton — Component Spec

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

- `button`: labelled counterpart; sizes line up and its `ghost` variant matches this one.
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

| Prop             | Type                                                           | Default     | Required | JSDoc                                                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------------- | ----------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `icon`           | `string`                                                       | `—`         | true     | Azion icon class for the glyph.                                                                                                                                                                            |
| `ariaLabel`      | `string`                                                       | `''`        | false    | Accessible name for the icon-only control, written as the `aria-label` attribute. Empty only when `aria-labelledby` names the button; then no `aria-label` renders.                                        |
| `variant`        | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `'primary'` | false    | Visual variant.                                                                                                                                                                                            |
| `size`           | `'small' \| 'medium' \| 'large'`                               | `'large'`   | false    | Size token; affects height and typography.                                                                                                                                                                 |
| `disabled`       | `boolean`                                                      | `false`     | false    | Disables interaction and applies disabled tokens.                                                                                                                                                          |
| `loading`        | `boolean`                                                      | `false`     | false    | Shows loading state and disables activation.                                                                                                                                                               |
| `href`           | `string`                                                       | `''`        | false    | When set to a safe URL, renders as a link (`<a>`); a `javascript:`, `data:` or other unsafe URL is ignored and the control stays a button. With a `download` attribute, `blob:` and `data:` URLs are kept. |
| `target`         | `'_blank' \| '_self'`                                          | `'_self'`   | false    | Link target when `href` is set.                                                                                                                                                                            |
| `iconTransition` | `boolean`                                                      | `false`     | false    | Animates icon swaps with enter/leave transitions.                                                                                                                                                          |
| `iconClass`      | `string`                                                       | `''`        | false    | Extra classes applied to the icon glyph.                                                                                                                                                                   |
| `type`           | `'button' \| 'submit' \| 'reset'`                              | `'button'`  | false    | Native button type. `submit` lets an icon-only control submit its form (a search submit, a chat send); `disabled` and `loading` still block it. Ignored when `href` is set.                                |
| `disabledReason` | `string`                                                       | `''`        | false    | Why the action is unavailable. While `disabled`, the button stays focusable and carries this text as its description, shown by the browser on hover.                                                       |

## Events

| Event   | Payload      | Notes |
| ------- | ------------ | ----- |
| `click` | `MouseEvent` | —     |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active` (pressed), `disabled`
- Hover and pressed are two stacked state layers, as on `Button`: hover fades in `::before`, pressed (`:active`) adds `::after`, one step darker. `primary` and `danger` use `--bg-hover` for both; `outline` and `ghost` hover with `--bg-mask` and press with `--bg-hover`; `secondary` draws both in `--secondary-foreground` at 12 %, so the hover shows on its dark fill in light and its light fill in dark.
- `data-disabled` mirrors the `disabled` prop (or a focusable-disabled `aria-disabled`); `data-loading` the `loading` prop; `data-inert` is set while disabled or loading
- An inert link (an `href` while disabled or loading) renders `<a>` without its `href`, with `role="link"`, `aria-disabled="true"` and `tabindex="-1"`, so a middle click, the context menu, Copy link or a drag never follow it; the `href` comes back when it is active again. With `disabledReason` on a disabled link it takes `tabindex="0"` instead, so the keyboard reaches the reason.
- While inert, the glyph takes `--text-disabled` and the shape stays: an `outline` button keeps its frame in `--border-default` on `--bg-surface`, a `ghost` button stays transparent, and `primary`, `secondary` and `danger` take `--bg-disabled`. `Button` uses the same treatment, so a toolbar shows one disabled look and an unavailable control is never louder than the enabled controls beside it
- Focusable disabled: an `aria-disabled="true"` attribute (with `disabled` false) keeps the control in the tab order but makes it inert: `data-disabled` and `data-inert` are set, it takes the disabled look and a click emits nothing. Use it for a control whose availability changes while focus moves past it (the carousel step controls), so the tab order stays fixed
- With `disabledReason` set on a `disabled` button, the root carries `aria-disabled` instead of the native `disabled` attribute, so it keeps its place in the tab order; `click` is still suppressed and the look is the disabled one. The reason is the root's `title`: the browser shows it on hover and assistive technology reads it as the button's description. It imports no overlay for this (`CODE_QUALITY.md` 3.9); a styled `Tooltip` around it is the consumer's choice.
- `data-variant` mirrors `variant` and `data-size` mirrors `size` on the root; the variant utilities switch on them (no class presets)
- `IconButtonType` is exported beside `IconButtonVariant`, `IconButtonSize` and `IconButtonTarget`
- Touch: the drawn size is unchanged (28/32/40 px); on a coarse pointer an invisible `[data-slot=touch-target]` span extends the hit area to 44 px minimum on both axes.

## Motion & Animations

| Trigger                                       | Animation / Transition                                                                                                                                                                                                                                                                    | Token                                              | Reduced-motion fallback                                              |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------- |
| hover (state layer fade, `::before`)          | `before:transition-opacity before:duration-fast-02 before:ease-productive-entrance`                                                                                                                                                                                                       | `--duration-fast-02`, `--ease-productive-entrance` | `motion-reduce:before:transition-none`                               |
| active, pressed (state layer fade, `::after`) | `after:transition-opacity after:duration-fast-02 after:ease-productive-entrance`                                                                                                                                                                                                          | `--duration-fast-02`, `--ease-productive-entrance` | `motion-reduce:after:transition-none`                                |
| icon swap (enter / leave)                     | the two glyphs cross-fade in place with a blur: the new one from `scale-50 opacity-0 blur-xs` to rest (`transition duration-moderate-02 ease-productive-entrance`), the old one to `scale-50 opacity-0 blur-xs` (`duration-moderate-01 ease-productive-exit`), inline on the `Transition` | `@aziontech/theme` semantic duration + curve       | `motion-reduce:transition-none` (the glyph swaps at once, unblurred) |

## Tokens

| Region        | Token (TOKENS.md)                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------- |
| typography    | `.text-button-lg` (large); `.text-button-md` (medium and small)                                 |
| surface       | `var(--bg-surface)`                                                                             |
| text          | `var(--text-default)`                                                                           |
| spacing       | none: a square box per `size` (28, 32 or 40 px)                                                 |
| shape         | `var(--shape-button)`                                                                           |
| ring          | `var(--ring-color)`                                                                             |
| hover layer   | `var(--bg-hover)`, `var(--bg-mask)` (outline, ghost), `var(--secondary-foreground)` (secondary) |
| pressed layer | `var(--bg-hover)`, `var(--secondary-foreground)` (secondary)                                    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.1 AA)

- Pattern: the WAI-ARIA APG button pattern; with `href` set it is the link pattern (an `<a>`).
- Role and name: a native `<button>` (or `<a>` with `href`); the glyph is `aria-hidden`. `aria-busy` is set while `loading`; `aria-disabled` while inert; an inert link takes `role="link"`.
- Accessible name: `aria-label` (static or bound) or `aria-labelledby` is mandatory; `azion-ui/require-accessible-name` flags an IconButton with neither, and an empty name renders no `aria-label` attribute.
- Keyboard map: `Tab` focuses; `Enter` and `Space` activate a button, `Enter` follows a link; an inert control does not activate.
- Visible focus: the theme utility `focus-ring-offset` (a 2 px `--ring-color` ring, 2 px clear of the button, on `--bg-canvas`).
- Contrast: glyph 3:1 (icon) and the focus ring 3:1 (non-text), on documented pairs only: `--primary-foreground` on `--primary` (accepted exception, Lc 46.6, WCAG 6.71:1), `--secondary-foreground` on `--secondary`, `--danger-foreground` on `--danger`, `--text-default` on `--bg-surface` (outline) and on the canvas (ghost), `--text-disabled` on `--bg-disabled` for the inert state.
- Motion: every transition pairs with `motion-reduce:*`; the icon swap also starts from `scale-100` under reduced motion.
- Touch target: 44 px minimum hit area on coarse pointers, through the `[data-slot=touch-target]` span (see States and Responsive).
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): stays a native button (with `download`, `blob:` and `data:` are kept).
- Extension points: the root carries `data-slot="icon-button"` and `data-testid="icon-button"` (the consumer's `data-testid` wins), plus a `touch-target` part. A consumer `class` is merged onto the root, `iconClass` reaches the glyph, and the typed surface is the exported `IconButtonProps`, `IconButtonVariant`, `IconButtonSize`, `IconButtonTarget` and `IconButtonType`.
- Not applicable: `readonly`, `invalid`, `empty` and `error` (an IconButton holds no value, no data and no validation); `loading` and `disabled` apply and are covered in States.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

- No built-in strings: the accessible name comes from the consumer (`aria-label`).

## Responsive

- The drawn size is fixed by `size` (28 / 32 / 40 px); on a coarse pointer the touch-target span grows the hit area to 44 px minimum on coarse pointers.
- No hover-only affordance: the accessible name is the label, and a tooltip, when used, opens on focus too.

## Performance

- Bundle budget: the `icon-button` entry in `.size-limit.json`.
- Runtime: one element, no observers; the icon swap uses Vue `Transition` only when `iconTransition` is set.

## Examples

- Default
- Secondary: a second icon action beside the primary one, such as Edit.
- Outline: a neutral icon action in a toolbar or a card header, beside other outlined controls, such as Refresh.
- Ghost: a low-emphasis icon action inside a row or a panel, such as a More actions menu trigger.
- Danger: an icon action that destroys data, such as Delete; pair it with a confirmation.
- Sizes: one comparison file rendering every `size` value side by side.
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
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
