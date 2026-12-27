---
name: button
category: action
structure: monolithic
status: implemented
spec_version: 19
template: 2
checksum: 2a92c9f0572e8d2a670030cc38e022136ec0cc6d4f98948120656ea935f19dfd
created: 2026-05-22
last_updated: 2026-12-27
---

# Button — Component Spec

## Purpose

The labelled control that triggers an action. `variant` ranks the action in its view (one `primary`, the rest `secondary`, `outline`, `ghost`, `danger` for a destructive one, or `link` for an action that reads as a link), `size` fits it to its context, and `loading` and `disabled` cover the states in between. With `href` it renders an anchor that looks the same, so a call to action that navigates needs no second component.

## When to use

- Use Button `variant="link"` when the text runs an action (no navigation) but should read like a link.
- Inside a sentence, add `inline` (`variant="link" inline`): the action then matches an inline `Link` beside it (`text-link`, the sentence's size, underlined at rest, outline focus ring), so a reader cannot tell an action from a link by its look, only by what it does. Never put an `href` on an inline Button; a destination is an inline `Link`.
- Trigger an action that needs a visible text label: in a form, dialog footer, toolbar or page header.
- Mark the main action of a view with `variant="primary"` and the lesser ones with `secondary`, `outline` or `ghost`.
- Submit or reset a form with `type="submit"` / `type="reset"`.
- A call to action that navigates: set `href` (and `target`) and it renders as an anchor with the same look.
- An action that reads as a link inside running text or a summary line (`Connect Git Repository`, `3 rules`, `Resources pending deletion`), and opens a drawer, a picker or a flow instead of a URL: `variant="link"`. It is still a `<button>`, so keyboard and screen readers get an action.

## When NOT to use

- The control is icon-only: use `icon-button`.
- One default action with related alternatives in an attached menu: use `split-button`.
- A standalone navigation link with a trailing icon and a ghost hover: use `link`. A `variant="link"` with `href` is a `link` too (`azion-ui/no-link-button-with-href`): a link Button performs an action, and inside a sentence it sets `inline`.
- A name in a table or a list that opens something (a resource, a setting, a rule, an account, a folder): `TableCellLink`, with `href` or `to` for an address and `clickable` for a drawer, an editor or a picker. It reads as default text, underlined on hover; the link colour of `variant="link"` never marks a name in a table or a list.
- A hand-written `<button class="text-(--text-link) …">`: use `variant="link"`.
- The single AI or highlight entry point that must stand out from every other action: use `highlight-button`.

## Related

- `icon-button`: icon-only counterpart with the same sizes and a required accessible name (`aria-label`); its `ghost` variant matches this one.
- `split-button`: joins a Button to a chevron menu of related actions.
- `highlight-button`: the same prop surface without `variant`, drawn with the brand gradient and a rotating glow rim.
- `link`: a text link that navigates to a page, resource or URL.
- `toggle-group`: a group of mutually exclusive options, not a single action.

## Best practices

- Keep one `variant="primary"` per view or region; use `danger` only for destructive actions.
- `variant="link"` has no box: no height, padding or surface, `text-body-sm` in the link colour, underlined on hover. `size` does not apply to it; place it where body text sits (a summary line, a sentence, under a section), never on a name in a table or a list.
- Set `loading` while the action resolves: it swaps the icon for a spinner, sets `aria-busy` and suppresses `click`, so the handler needs no extra guard.
- Give `loading` a `loadingLabel` that names the work (`Saving changes`), so a screen reader hears that it started.
- When a button is disabled for a reason the person can act on (a missing permission, an unfinished step), say it in `disabledReason` instead of leaving a dead control.
- Use `iconPosition="leading"` for a glyph that names the action and `"trailing"` for one that points where it goes; add `animated` only on marketing CTAs with a trailing icon.
- Put brand or product marks in the `leading` slot; `icon` takes an Azion icon class.
- Give the button a visible name through `label` or the default slot; it is the accessible name. For an icon-only control use `IconButton`.

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
</script>

<template>
  <Button label="Save" />
  <Button variant="ghost">Cancel</Button>
  <Button
    label="Deploy"
    variant="secondary"
    icon="az az-upload"
  />
  <Button
    label="Read the docs"
    variant="outline"
    href="https://www.azion.com/en/documentation/"
    icon="az az-chevron-right"
    icon-position="trailing"
    animated
  />
</template>
```

## Props

| Prop             | Type                                                                     | Default     | Required | JSDoc                                                                                                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------ | ----------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`          | `string`                                                                 | `''`        | false    | Visible label text, the fallback of the default slot (pass one or the other). Use `IconButton` for icon-only controls.                                                                                     |
| `variant`        | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger' \| 'link'` | `'primary'` | false    | Visual variant. `link` draws an inline text action in the link colour, with no box.                                                                                                                        |
| `size`           | `'small' \| 'medium' \| 'large'`                                         | `'large'`   | false    | Size token; affects height, padding, and typography. Does not apply to `variant="link"`.                                                                                                                   |
| `disabled`       | `boolean`                                                                | `false`     | false    | Disables interaction and applies disabled tokens.                                                                                                                                                          |
| `loading`        | `boolean`                                                                | `false`     | false    | Shows loading state and disables activation.                                                                                                                                                               |
| `icon`           | `string`                                                                 | `''`        | false    | Azion icon class for the icon drawn beside the label.                                                                                                                                                      |
| `iconPosition`   | `'leading' \| 'trailing'`                                                | `'leading'` | false    | Which side of the label the icon sits on. `leading` is a glyph that names the action; `trailing` is a glyph that points at where it goes.                                                                  |
| `animated`       | `boolean`                                                                | `false`     | false    | Nudges a trailing icon along its axis on hover. Off by default; marketing CTAs opt in.                                                                                                                     |
| `inline`         | `boolean`                                                                | `false`     | false    | With `variant="link"`, sets the action inside a sentence: it takes the sentence's size, underlined at rest, like an inline `Link`.                                                                         |
| `href`           | `string`                                                                 | `''`        | false    | When set to a safe URL, renders as a link (`<a>`); a `javascript:`, `data:` or other unsafe URL is ignored and the control stays a button. With a `download` attribute, `blob:` and `data:` URLs are kept. |
| `target`         | `'_blank' \| '_self'`                                                    | `'_self'`   | false    | Link target when `href` is set.                                                                                                                                                                            |
| `type`           | `'button' \| 'submit' \| 'reset'`                                        | `'button'`  | false    | Native button type. `submit` lets the control submit its form; `disabled` and `loading` still block it. Ignored when `href` is set.                                                                        |
| `disabledReason` | `string`                                                                 | `''`        | false    | Why the action is unavailable. While `disabled`, the button stays focusable and carries this text as its description, shown by the browser on hover.                                                       |
| `loadingLabel`   | `string`                                                                 | `''`        | false    | What a screen reader hears when `loading` starts, such as `Saving changes`. Empty announces nothing.                                                                                                       |

## Events

| Event   | Payload      | Notes |
| ------- | ------------ | ----- |
| `click` | `MouseEvent` | —     |

## Slots

| Slot      | Scope | Notes                                                                                                                                                                  |
| --------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | The visible label, as shadcn and Radix take children; falls back to `label`. Plain text keeps the button's typography.                                                 |
| `leading` | —     | A mark drawn before the label, ahead of a leading `icon`. It stays first when `iconPosition="trailing"`, so a brand mark and a trailing chevron can share one control. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active` (pressed), `disabled`
- Hover and pressed are two stacked state layers: hover fades in the `::before` layer, pressed (`:active`) adds the `::after` layer on top, one step darker than hover. `primary` and `danger` use `--bg-hover` for both; `outline` and `ghost` hover with `--bg-mask` and press with `--bg-hover`; `secondary` draws both layers in `--secondary-foreground` at 12 %, so its hover lightens the dark fill in the light theme and darkens the light fill in the dark theme.
- `data-disabled` mirrors the `disabled` prop; `data-loading` the `loading` prop; `data-inert` is set while disabled or loading
- An inert link (an `href` while disabled or loading) renders `<a>` without its `href`, with `role="link"`, `aria-disabled="true"` and `tabindex="-1"`, so a middle click, the context menu, Copy link or a drag never follow it; the `href` comes back when it is active again. With `disabledReason` on a disabled link it takes `tabindex="0"` instead, so the keyboard reaches the reason.
- Focusable disabled: an `aria-disabled="true"` attribute (with `disabled` false) keeps the button in the tab order but makes it inert (`data-disabled`, `data-inert`, the disabled look, no `click`), for a control whose availability changes while focus moves past it
- While inert, the label takes `--text-disabled` and the shape stays: an `outline` button keeps its frame in `--border-default` on `--bg-surface`, a `ghost` button stays transparent, and `primary`, `secondary` and `danger` take `--bg-disabled` (the same treatment as `IconButton`, so a toolbar shows one disabled look)
- `data-size` mirrors `size`; every variant, size and inert utility switches on these `data-*` attributes in one flat class (no class presets in script)
- `data-variant` mirrors `variant`; with `variant="link"` the button has no box (no height, padding, surface or state layer), the label is `text-body-sm` in `var(--text-link)` turning `var(--text-link-hover)` and underlined on hover, and `size` is ignored; disabled and loading drop it to `var(--text-disabled)`; under forced colors it reads as `LinkText` with no border.
- With `disabledReason` set on a `disabled` button, the root carries `aria-disabled` instead of the native `disabled` attribute, so it keeps its place in the tab order; `click` is still suppressed and the look is the disabled one. The reason is the root's `title`: the browser shows it on hover and assistive technology reads it as the button's description. The button depends on no overlay: a styled `Tooltip` around it is the consumer's choice, and it now opens on focus too, because the button can take focus.
- When `loading` turns on and `loadingLabel` is set, it is announced once through the shared polite live region (`useAnnouncer`). With no `loadingLabel` only `aria-busy` marks the state: the button has no built-in string.
- `inline` with `variant="link"`: the root is a native `<button>` with `data-inline`, styled by the `text-link` class (inherits the size and line height of its sentence, `var(--text-link)`, underline at rest at 40 % of the link colour, a 2px underline on hover, a 2px outline focus ring); it draws no icon, spinner or touch-target layer, as an inline target is exempt from the 24 px target size (WCAG 2.5.8). While inert the label takes `--text-disabled`. `inline` has no effect on any other variant.
- The root is one element: an anchor when `href` is set, otherwise a button. Its inner parts carry `data-slot`: `content`, `icon`, `label`, `touch-target`.
- With `type="submit"`, `disabled` (native) and `loading` (the click is cancelled) both stop the form from submitting, including implicit submission on `Enter`
- Touch: the drawn size is unchanged (28/32/40 px, all above the 24 px minimum); on a coarse pointer an invisible `[data-slot=touch-target]` span extends the hit area to at least 44 × 44 px around the button. `variant="link"` has no box (its line is 20 px), so with a mouse the same span extends it to at least 24 px tall (F13-RF-S-1).

## Motion & Animations

| Trigger                                            | Animation / Transition                                                                                                         | Token                                                  | Reduced-motion fallback                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------- |
| hover (state layer fade, `::before`)               | `before:transition-opacity before:duration-fast-02 before:ease-productive-entrance`                                            | `--duration-fast-02`, `--ease-productive-entrance`     | `motion-reduce:before:transition-none` |
| active, pressed (state layer fade, `::after`)      | `after:transition-opacity after:duration-fast-02 after:ease-productive-entrance`                                               | `--duration-fast-02`, `--ease-productive-entrance`     | `motion-reduce:after:transition-none`  |
| hover, with `iconPosition="trailing"` + `animated` | the glyph nudges along its own axis — `transition-transform duration-moderate-02 ease-expressive-entrance` + `translate-x-0.5` | `--duration-moderate-02`, `--ease-expressive-entrance` | `motion-reduce:transition-none`        |
| hover, `variant="link"` (colour change)            | `transition-colors duration-fast-02 ease-productive-entrance`                                                                  | `--duration-fast-02`, `--ease-productive-entrance`     | `motion-reduce:transition-none`        |

## Tokens

| Region        | Token (TOKENS.md)                                                                                                            |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| typography    | `.text-button-lg` (large); `.text-button-md` (medium and small)                                                              |
| link variant  | `.text-body-sm`, `var(--text-link)`, `var(--text-link-hover)`                                                                |
| surface       | `var(--bg-surface)`                                                                                                          |
| text          | `var(--text-default)`                                                                                                        |
| spacing       | `var(--spacing-xs)` gap; `var(--spacing-xs)`, `var(--spacing-sm)`, `var(--spacing-md)` inline padding (small, medium, large) |
| shape         | `var(--shape-button)`                                                                                                        |
| ring          | `var(--ring-color)`                                                                                                          |
| hover layer   | `var(--bg-hover)`, `var(--bg-mask)` (outline, ghost), `var(--secondary-foreground)` (secondary)                              |
| pressed layer | `var(--bg-hover)`, `var(--secondary-foreground)` (secondary)                                                                 |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Pattern: the WAI-ARIA APG button pattern; with `href` set it is the link pattern (an `<a>`).
- Role and name: a native `<button>` (or `<a>` with `href`), named by its visible label (`label` or the default slot). The icon is `aria-hidden`. `aria-busy` is set while `loading`; `aria-disabled` is set while inert (disabled with a reason, loading or an `aria-disabled="true"` attribute); an inert link takes `role="link"`.
- Keyboard map: `Tab` focuses; `Enter` and `Space` activate a button, `Enter` follows a link; an inert button or link does not activate.
- Visible focus: the theme utility `focus-ring-offset` (a 2 px `--ring-color` ring, 2 px clear of the button, on `--bg-canvas`); `inline` draws a 2px outline ring instead.
- Contrast: text 4.5:1 and the focus ring 3:1 (non-text), on documented pairs only: `--primary-foreground` on `--primary` (accepted exception, Lc 46.6, WCAG 6.71:1), `--secondary-foreground` on `--secondary`, `--danger-foreground` on `--danger`, `--text-default` on `--bg-surface` (outline) and on the canvas (ghost), `--text-link` on the surface (link), `--text-disabled` on `--bg-disabled` for the inert state.
- Motion: every transition pairs with `motion-reduce:*` (see Motion & Animations).
- Touch target: 44 px minimum hit area on coarse pointers, through the `[data-slot=touch-target]` span (see States and Responsive).
- Forced colors: the filled variants (primary, secondary, danger) have no border of their own, so under `forced-colors: active` every button draws a 1px `ButtonBorder` edge (`GrayText` when disabled); outside forced colors nothing changes.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): stays a native button (with `download`, `blob:` and `data:` are kept).
- Extension points: the root carries `data-slot="button"` and `data-testid="button"` (the consumer's `data-testid` wins); its parts carry `data-slot` `content`, `icon`, `label` and `touch-target`. A consumer `class` is merged onto the root, and the typed surface is the exported `ButtonProps`, `ButtonVariant`, `ButtonSize`, `ButtonTarget`, `ButtonIconPosition` and `ButtonType`.
- Not applicable: `readonly`, `invalid`, `empty` and `error` (a Button holds no value, no data and no validation); `loading` and `disabled` apply and are covered in States.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- Motion: the hover nudge of an `icon-position="trailing"` arrow moves toward the end (`rtl:` flips the `translate-x`).
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

- No built-in strings: the label, `disabledReason`, `loadingLabel` (and an `aria-label` when given) are consumer copy.

## Responsive

- The button never wraps its label (`whitespace-nowrap`); in a container narrower than the label the button shrinks and the `label` ends in an ellipsis (a default-slot label truncates only when it brings its own truncating element). Keep labels short, or let the layout stack buttons on narrow screens.
- Touch: drawn heights are 28 / 32 / 40 px; a `[data-slot=touch-target]` span extends the hit area to 44 px minimum on coarse pointers.
- No hover-only affordance: every state reads without hover.

## Performance

- Bundle budget: the `button` entry in `.size-limit.json`.
- Runtime: one element plus an optional Spinner; no observers.

## Examples

- Default
- Secondary: a second action beside the primary one, such as a preview.
- Outline: a neutral action in a toolbar or a card footer, beside other outlined controls.
- Ghost: a low-emphasis action, such as Cancel beside a primary button.
- Danger: an action that destroys data, such as deleting a domain; pair it with a confirmation.
- Link: an inline text action with no box, for a cell or a summary line that opens a drawer or a flow; `size` does not apply to it.
- Sizes: one comparison file rendering every `size` value side by side.
- Loading
- Disabled
- Disabled reason (`disabledReason`)
- WithIcon: an icon and a label: `icon` takes an Azion icon class, and `icon-position` defaults to `leading`, where the icon names the action.
- WithTrailingIcon: `icon-position="trailing"` puts the icon after the label, where it points at where the action goes.
- AnimatedIcon: `animated` nudges a trailing glyph along its axis on hover, here on two marketing calls to action.
- WithLeadingMark: the `leading` slot draws a mark before the label that stays first when the icon trails, so a brand mark and a chevron can share one control.
- Inline: `variant="link" inline`: an action in a sentence that looks exactly like an inline `Link` and stays a native button.
- Form submit (`type`): `type` only acts inside a form, so this example renders one with a field, a reset and a submit Button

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
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
