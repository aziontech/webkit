---
name: theme-switcher
category: input
structure: monolithic
status: implemented
spec_version: 12
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=5721-5138
  node_id: 5721:5138
checksum: 4652d729a98915e647089e5e9e9efaecc3d98468efdf0aba27ab3fbe07119d85
created: 2026-07-13
last_updated: 2026-12-28
---

# ThemeSwitcher — Component Spec

## Purpose

A compact segmented control drawn like `toggle-group` (same radius, surface and 28 / 32 / 40 heights, with the header outline `--border-default`, so it sits in a row of header controls beside an `IconButton`, `Select` or `SearchTrigger` of the same size) that lets the user pick the app color-theme mode (`system`, `dark`, or `light`) via three icon-only segments. It reflects and emits the selected mode through `v-model` and applies no global side effect itself (the app decides what each mode means). It belongs to the account menu: a Theme row in the profile menu, a shortcut to switch the theme quickly without opening settings. The theme choice of a settings page is `theme-picker`; both bind the same app value. Unlike `switch` (a boolean toggle) or `tabs` (view navigation), it is a fixed three-way single-select over the theme modes.

## When to use

- Use ThemeSwitcher as the theme shortcut of the account menu: a Theme row in the profile menu that opens from the avatar, where the person switches between system, light and dark without leaving the page. On a settings page use ThemePicker; for any other segmented choice use ToggleGroup, and for a choice in a form use RadioGroup.
- The Theme row of the account or profile menu, at `size="small"` in the 32 px menu row.

## When NOT to use

- The theme choice on a settings page (an Appearance or Preferences section): use `theme-picker`, which shows a preview of each theme.
- A theme control on its own in a header or a page body, away from the account menu: put the shortcut in the account menu instead.
- A general on/off preference: use `switch`.
- Picking one of other mutually exclusive options: use `toggle-group`.
- Moving between views or panels: use `tabs`.

## Related

- `toggle-group`: the generic mutually exclusive option group, with labels and sizes; ThemeSwitcher shares its look (radius, surface, indicator, sizes) and its `--border-default` outline, the outline of the header controls, so a header row draws one outline colour.
- `switch`: boolean toggle for a single setting.

## Best practices

- Bind with `v-model` and apply the mode in the app (for example a `data-theme` attribute, resolving `system` from `prefers-color-scheme`); the component has no side effects.
- Persist the chosen mode on the app side so it survives a reload.
- Match `size` to the neighbouring controls: `medium` beside the 32 px header controls, `small` inside a 32 px menu row, `large` beside 40 px controls.
- Localize `ariaLabel`; the segment names (System, Dark, Light) come from the locale catalog (`themeSwitcher.system`, `themeSwitcher.dark`, `themeSwitcher.light`).
- **Do:** place it in the account menu, in a row labelled Theme, with `aria-label="Theme"` and `size="small"`, and bind it to the same app value as the ThemePicker of the settings page.
- **Don't:** put it in a settings section or a form; settings use ThemePicker, so the person sees what each theme looks like before choosing.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import ThemeSwitcher from '@aziontech/ui/theme-switcher'

  const theme = ref('system')
</script>

<template>
  <ThemeSwitcher v-model="theme" />
</template>
```

## Props

| Prop        | Type                                                   | Default    | Required | JSDoc                                                                                                 |
| ----------- | ------------------------------------------------------ | ---------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `size`      | `ThemeSwitcherSize` (`'small' \| 'medium' \| 'large'`) | `'medium'` | false    | Size token, matching the height of a neighbouring IconButton, Select or ToggleGroup of the same size. |
| `disabled`  | `boolean`                                              | `false`    | false    | Disables the whole control and applies disabled tokens.                                               |
| `ariaLabel` | `string`                                               | `''`       | false    | Accessible name for the icon-only segmented group. Empty uses the locale catalog (`Theme`).           |

## v-model

| Model     | Type                            | Default    | Emits               | Notes                                                                                                                             |
| --------- | ------------------------------- | ---------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `'system' \| 'dark' \| 'light'` | `'system'` | `update:modelValue` | Selected theme mode via `defineModel`. Emits when the user selects a different mode; the component applies no side effect itself. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover`, `focus-visible`, selected (`data-state="active"`) and `disabled` on each segment
- `data-size` mirrors `size` on the root: 28 px (`small`), 32 px (`medium`), 40 px (`large`) tall, the same rhythm as `toggle-group`, `icon-button` and `select`; segments are 24 / 28 / 36 px wide and fill the inner height
- `data-disabled` mirrors the `disabled` prop on the root
- Selected segment carries `aria-checked="true"` and `data-state="active"`; unselected segments `aria-checked="false"` and `data-state="inactive"`
- A single `aria-hidden` indicator element renders the selection highlight (`var(--bg-selected)`) and slides to the active segment (position and size measured from the active segment's box, so it follows every size); segments themselves stay transparent; the active icon uses `var(--text-default)`, the others `var(--text-muted)` until hovered

## Motion & Animations

| Trigger                   | Animation / Transition                                                                                                                                 | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------- |
| hover / icon color change | `transition-colors duration-fast-02 ease-productive-entrance`                                                                                          | semantic (`animate.js`)                                | `motion-reduce:transition-none` |
| selection change          | indicator slides between segments via `transition-transform duration-moderate-02 ease-productive-entrance` (position measured from the active segment) | semantic (`animate.js`)                                | `motion-reduce:transition-none` |

## Tokens

| Region                   | Token (TOKENS.md)                                                     |
| ------------------------ | --------------------------------------------------------------------- |
| group surface            | `var(--bg-surface)`                                                   |
| group border             | `var(--border-default)`, the outline of the header controls beside it |
| group and segment radius | `var(--shape-button)` (as `toggle-group`, `button`, `icon-button`)    |
| height                   | `--height-control-sm` / `--height-control-md` / `--height-control-lg` by `size`                                      |
| selected segment surface | `var(--bg-selected)`                                                  |
| hover segment surface    | `var(--bg-hover)`                                                     |
| icon color               | `var(--text-default)` (active, hover), `var(--text-muted)` (inactive) |
| icon size                | `text-label-sm` (`small`, `medium`), `text-label-md` (`large`)        |
| disabled icon            | `var(--text-disabled)`                                                |
| disabled group surface   | `var(--bg-disabled)`, the selected segment on `var(--bg-surface)`     |
| gap / padding            | `var(--spacing-2xs)`                                                  |
| ring                     | `var(--ring-color)`                                                   |
| ring offset              | `var(--bg-canvas)`                                                    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: `focus-ring` on the focused segment, drawn inside the group as on `toggle-group`.
- Keyboard map: `Tab` moves focus into the group (roving tabindex lands on the selected segment); `ArrowLeft`/`ArrowRight` (and `ArrowUp`/`ArrowDown`) move selection between segments; `Space`/`Enter` selects the focused segment; a key held with `Alt`, `Ctrl` or `⌘` is left to the browser.
- ARIA: root is `role="radiogroup"` with `aria-label` from `ariaLabel`; each segment is `role="radio"` with `aria-checked` and its own `aria-label` (`System` / `Dark` / `Light`); the glyph is `aria-hidden`. `aria-disabled` mirrors `disabled`.
- Each segment is wrapped in `@aziontech/ui/tooltip` (`side="bottom"`) surfacing its mode label (`System` / `Dark` / `Light`) on hover and keyboard focus; the tooltip owns its own `aria-describedby` wiring.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons), including the disabled state.
- `motion-reduce:transition-none` on animated states.
- Touch target: segments are drawn 24 / 28 / 36 px wide by `size` on a fine pointer and at least 44 px wide (`pointer-coarse:min-w-11`) on a coarse one. Each segment carries an invisible `aria-hidden` child (`data-slot="touch-target"`) that extends its hit area in height only, to at least 24 px on a fine pointer and 44 px on a coarse one, so a segment's hit area never covers its neighbour.
- WAI-ARIA patterns: `radio-group`.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the sun, moon and monitor glyphs do not mirror.
- Keyboard: `ArrowRight`/`ArrowLeft` move to the next/previous theme, swapped under `dir="rtl"` (`logicalArrowKey`).
- Indicator: the selection highlight is anchored with a physical `left: 0` and moved by the measured offset, so it lands on the selected option in both directions.
- User data: none.

## Examples

- Default: a Theme row in an account menu that opens from an avatar, the context the component is for.
- Sizes: `small`, `medium` and `large`, each beside an outline `IconButton` of the same size, so the matching height and radius are visible.
- Disabled: the only state example; the component has a single `variant`, so Types are omitted.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
