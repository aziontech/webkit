---
name: split-button
category: action
structure: monolithic
status: implemented
checksum: c48fce3f207d83b2cdd0fefda037322e026da96934f4210492e1dda41f66faf3
spec_version: 13
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=477-957&m=dev
  node_id: 477:957
created: 2026-06-30
last_updated: 2026-12-22
---

# Split Button — Component Spec

## Purpose

A primary command button visually joined to a chevron toggle that opens an overlay menu of related actions defined by an `items` array. The primary button runs the default action; the joined toggle composes `dropdown-menu` to present the remaining actions. Opt into `updateLabelOnSelect` to have the primary segment mirror the last-chosen menu action (label + icon), turning the control into a "default is the last selection" pattern; the primary `click` then reports that mirrored action as its second argument, so a single handler can run whichever action is active. Use it when one action is the default and related actions belong in an attached menu; for a single action use `Button`, and for a standalone menu use `DropdownMenu`.

## When to use

- Use SplitButton when one default action has a few related alternatives; for a list of actions opened from a button use DropdownMenu, and for a toolbar of icon actions use ButtonGroup.
- One default action with a few related alternatives (Save and Save as draft, Deploy and Deploy to staging).
- A "repeat the last choice" control: set `updateLabelOnSelect` so the primary segment mirrors the last action picked.

## When NOT to use

- A single action: use `button`.
- A menu with no default action: use `dropdown-menu`.
- Picking one of a few visible, mutually exclusive options: use `toggle-group`.

## Related

- `button`: the primary segment; `variant` here is limited to `primary`, `secondary` and `outline`.
- `dropdown-menu`: the overlay menu the toggle composes; use it alone when there is no default action.
- `icon-button`: the chevron toggle segment.

## Best practices

- Give every `items` entry a stable `value`; without one the `label` identifies the action, so renaming it changes what handlers receive.
- Handle the default action in `@click` and the menu actions in `@item-click`; both receive `(event, item)`.
- With `updateLabelOnSelect`, read the second argument of `click` (the mirrored item, `null` until one is picked) to run whichever action is active.
- Set `loading` while the action runs: it disables both segments and keeps the menu closed.
- Disable a single action with `disabled: true` on its model entry instead of removing it, so the menu does not shift.

## Usage

```vue
<script setup>
  import SplitButton from '@aziontech/ui/split-button'

  const items = [
    { label: 'Update', value: 'update', icon: 'az az-refresh' },
    { label: 'Delete', value: 'delete', icon: 'az az-trash', disabled: true }
  ]
</script>

<template>
  <SplitButton
    label="Save"
    icon="az az-check"
    :items="items"
    @click="onSave"
    @item-click="onAction"
  />
</template>
```

## Props

| Prop                  | Type                                    | Default     | Required | JSDoc                                                                                                                                                                                                                                                                             |
| --------------------- | --------------------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`               | `string`                                | `''`        | false    | Visible label text on the primary command button.                                                                                                                                                                                                                                 |
| `icon`                | `string`                                | `''`        | false    | Azion icon class for the primary button's leading icon.                                                                                                                                                                                                                           |
| `items`               | `SplitButtonItem[]`                     | `[]`        | false    | Actions rendered as rows in the attached overlay menu. Same name as ButtonGroup's actions.                                                                                                                                                                                        |
| `variant`             | `'primary' \| 'secondary' \| 'outline'` | `'primary'` | false    | Visual variant applied to both joined segments.                                                                                                                                                                                                                                   |
| `size`                | `'small' \| 'medium' \| 'large'`        | `'large'`   | false    | Size token; affects height, padding, and typography.                                                                                                                                                                                                                              |
| `disabled`            | `boolean`                               | `false`     | false    | Disables both segments and prevents the menu from opening.                                                                                                                                                                                                                        |
| `loading`             | `boolean`                               | `false`     | false    | Shows a spinner on the primary button and takes the disabled status: both segments are disabled and the menu cannot open while it resolves.                                                                                                                                       |
| `updateLabelOnSelect` | `boolean`                               | `false`     | false    | When true, selecting a menu action updates the primary button's label and icon to mirror that action and marks it as selected in the menu. Opt-in; the mirrored action is also reported as the primary `click`'s second argument, so the consumer decides what each segment does. |
| `disabledReason`      | `string`                                | `''`        | false    | Why the actions are unavailable. While `disabled`, both segments stay focusable and carry this text as their description, shown by the browser on hover.                                                                                                                          |

`SplitButtonItem` is the menu-action shape: `{ label: string; value?: string; icon?: string; disabled?: boolean }`. When `value` is omitted, `label` identifies the action.

## v-model

| Model                 | Type             | Default | Emits                | Notes                                                                                                                                                                                                                                                                       |
| --------------------- | ---------------- | ------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:selectedKey` | `string \| null` | `null`  | `update:selectedKey` | Value (`value`, else `label`) of the action the primary button mirrors when `updateLabelOnSelect` is on, via `defineModel('selectedKey')`. Bind it to read or restore the mirrored action; unbound, the control keeps its own. `null` shows the default `label` and `icon`. |

## Events

| Event        | Payload                                                       | Notes                                                                                                                                                                                                                              |
| ------------ | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `click`      | `(event: MouseEvent, item: SplitButtonItem \| null)`          | Fired by the primary command button on activation. `item` is the action currently mirrored on the primary segment when `updateLabelOnSelect` is on, otherwise `null`. Never fires while `disabled` or `loading`.                   |
| `item-click` | `(event: MouseEvent \| KeyboardEvent, item: SplitButtonItem)` | Fired when a menu action is selected. `event` is the pointer/keyboard event that activated the option; `item` is the matched `items` entry. The menu cannot open while `disabled` or `loading`, so it never fires in those states. |

## Slots

| Slot       | Scope | Notes                                                                                                                                                                                                      |
| ---------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trailing` | —     | Drawn after the primary label, inside the primary button: the `Kbd` hint of the shortcut that runs the primary action (pair it with `aria-keyshortcuts`). The menu toggle and the menu rows never show it. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`
- `data-variant` mirrors the `variant` prop
- `data-size` mirrors the `size` prop
- `data-disabled` mirrors the `disabled` prop
- `data-loading` mirrors the `loading` prop
- `data-state` on the menu toggle: `open` | `closed` (provided by the composed `DropdownMenu.Trigger`)
- The menu opens below the whole control, its start edge lined up with the primary segment's start (the segments' wrapper is the `dropdown-menu-anchor`); where that would overflow the viewport it is clamped inside it
- When `loading`, the control takes the disabled status: the primary button shows the spinner over the disabled tokens and blocks activation (owned by `Button`), the menu toggle takes the disabled tokens and `aria-disabled` but not the native `disabled` attribute, so it keeps the focus a picked menu action gave back to it, and the composed `DropdownMenu` is disabled so the menu cannot open. No `click` or `item-click` is emitted while loading.
- With `disabledReason` set while `disabled`, both segments keep their place in the tab order (`aria-disabled`, not `disabled`) and carry the reason as their `title`, which assistive technology reads as their description; `click` is suppressed and the menu still cannot open.
- When `updateLabelOnSelect` mirrors an action whose entry is `disabled`, the primary button is disabled too (without `disabledReason`, which explains the whole control) and `click` never fires for it; the toggle stays enabled so another action can be picked.
- Empty `items`: the toggle stays enabled and the menu still opens, showing the empty state of the composed `DropdownMenu` (its catalog text, since SplitButton passes no `emptyTitle`); the primary segment is unaffected. Disable the control with `disabled` when there is nothing to offer.
- Not applicable: `readonly`, `invalid` and `error` (a SplitButton holds no value and no validation, and its menu holds no failed load); `disabled` and `loading` apply.
- Disabled or loading, both segments take one look: the same disabled fill and text, and the seam between them drops from `--border-default` to `--border-muted`, the tone of a disabled frame, so the menu toggle does not read as a separate box.

## Motion & Animations

| Trigger                                             | Animation / Transition                                                                                                   | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------- |
| hover (`::before` layer), on both segments          | `before:transition-opacity before:duration-fast-02 before:ease-productive-entrance` (owned by `Button` and `IconButton`) | `--duration-fast-02`, `--ease-productive-entrance`     | `motion-reduce:before:transition-none` |
| active, pressed (`::after` layer), on both segments | `after:transition-opacity after:duration-fast-02 after:ease-productive-entrance` (owned by `Button` and `IconButton`)    | `--duration-fast-02`, `--ease-productive-entrance`     | `motion-reduce:after:transition-none`  |
| menu open / close                                   | provided by the composed `dropdown-menu` overlay                                                                         | semantic (owned by `DropdownMenu`)                     | owned by `DropdownMenu`                |

## Tokens

| Region                      | Token (TOKENS.md)                                                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| typography (large)          | `.text-button-lg`                                                                                                                    |
| typography (small / medium) | `text-button-md` (semantic sibling of `.text-button-lg`)                                                                             |
| brand surface               | `var(--primary)`                                                                                                                     |
| brand text                  | `var(--primary-foreground)`                                                                                                          |
| secondary surface           | `var(--secondary)`                                                                                                                   |
| secondary text              | `var(--secondary-foreground)`                                                                                                        |
| outlined surface            | `var(--bg-surface)`                                                                                                                  |
| neutral text                | `var(--text-default)`                                                                                                                |
| segment divider / border    | `var(--border-default)`                                                                                                              |
| hover overlay               | `var(--bg-hover)` (`var(--secondary-foreground)` at 12 % on `secondary`)                                                             |
| active overlay              | `var(--bg-hover)` (`var(--secondary-foreground)` at 12 % on `secondary`), stacked over the hover layer (decision CR-ACT-1, F15-SP-5) |
| segment divider (disabled)  | `var(--border-muted)`                                                                                                                |
| outlined hover overlay      | `var(--bg-mask)`                                                                                                                     |
| spacing                     | `var(--spacing-xs)` gap and `var(--spacing-xs)`, `var(--spacing-sm)`, `var(--spacing-md)` inline padding (small, medium, large)      |
| shape                       | `var(--shape-button)`                                                                                                                |
| ring                        | `var(--ring-color)`                                                                                                                  |
| ring offset                 | `var(--bg-canvas)`                                                                                                                   |
| disabled surface            | `var(--bg-disabled)`                                                                                                                 |
| disabled text               | `var(--text-disabled)`                                                                                                               |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the theme utility `focus-ring-offset` (a 2 px `--ring-color` ring, 2 px clear, on `--bg-canvas`) on both segments; the focused segment raises its z-index (`focus-visible:z-1`) so the ring is not clipped by its neighbor.
- Keyboard map: `Tab` focuses each segment; `Enter`/`Space` activates the primary button; on the toggle `Enter`/`Space`/`Down` open the menu, arrows navigate items, `Esc` closes and returns focus to the toggle (behavior owned by `DropdownMenu`).
- ARIA: the primary button is a native `button`; the toggle exposes `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` via `DropdownMenu.Trigger` and carries an `aria-label`; the chevron icon is `aria-hidden`; `aria-busy` reflects the loading state. An `aria-describedby` passed to `SplitButton` lands on both segments (the primary button and the toggle), the elements that take focus; an `aria-keyshortcuts` lands on the primary button only, the control the shortcut runs; every other attribute stays on the wrapper. While `loading`, the toggle is `aria-disabled` and stays focusable, so the menu cannot be opened by pointer or keyboard and assistive tech perceives the whole control as non-interactive.
- Contrast: text 4.5:1, icons and the focus ring 3:1 (non-text), on documented pairs only: `--primary-foreground` on `--primary` (accepted exception, Lc 46.6, WCAG 6.71:1), `--secondary-foreground` on `--secondary`, `--text-default` on `--bg-surface` (outline), `--border-default` for the seam, and `--text-disabled` on `--bg-disabled` for the inert state.
- Motion: every transition pairs with `motion-reduce:*` (see Motion & Animations).
- Touch target: 44 px minimum hit area on coarse pointers, on both segments (see Responsive).
- Extension points: the wrapper carries `data-slot="split-button"` and the `data-testid` fallback `split-button` (the consumer's `data-testid` wins; inner ids are `split-button__primary`, `__toggle`, `__more`, `__menu` and `__item-<index>`); the segments' wrapper carries `data-slot="dropdown-menu-anchor"`. A consumer `class` and the other attributes land on the wrapper. The typed surface is the exported `SplitButtonProps`, `SplitButtonItem`, `SplitButtonVariant` and `SplitButtonSize`.
- WAI-ARIA patterns: `menu-button`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: each menu item's directional `icon` mirrors (`directionalIconClass`); the caret toggle points down and does not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

| Key                          | English source             | Override prop |
| ---------------------------- | -------------------------- | ------------- |
| `splitButton.moreActions`    | `More actions`             | —             |
| `splitButton.moreActionsFor` | `More actions for {label}` | —             |

- Both toggle `aria-label` strings have no override prop: `More actions` (no label) and `More actions for {label}` change only through the locale catalog.
- The primary label and the action labels are consumer copy.

## Responsive

- The control never wraps; on narrow screens keep the label short or move the actions into a `DropdownMenu` behind an `IconButton`.
- Touch: the hit area is 44 px minimum on coarse pointers. Both segments use the Button and IconButton touch-target spans (44 px tall); the spans grow only vertically, so a tap on the edge of one segment never opens or fires the other. The menu segment is at least 44 px wide (`pointer-coarse:min-w-11`), so its target is 44 × 44 at every size.

## Performance

- Bundle budget: 22.95 KB gzip (`.size-limit.json` entry `split-button`; DropdownMenu included).
- Runtime: renders `items.length` menu rows only while the menu is open.

## Examples

- Default
- Secondary: a second action beside the primary one that has alternatives of its own, such as Preview on mobile or on desktop.
- Outline: a neutral action in a toolbar or a page header, beside other outlined controls, such as Export with a choice of formats.
- Sizes: composite story rendering every `size` value side-by-side.
- Loading: `loading` prop demonstrated: the whole control takes the disabled status (spinner on the primary segment, toggle disabled, menu blocked).
- Disabled: `disabled` prop demonstrated.
- DisabledReason: `disabledReason` on a disabled control, with the reason also written beside it.
- UpdateLabelOnSelect: `updateLabelOnSelect` prop demonstrated: selecting a menu action swaps the primary button's label/icon and marks the row selected. Justified as a distinct interactive behavior not covered by the default story.
- WithShortcut: the `trailing` slot holds the `Kbd` hint of the primary action's shortcut, and `aria-keyshortcuts` names it on the primary button.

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
