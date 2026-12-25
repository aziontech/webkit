---
title: "Theme Picker"
description: "ThemePicker is the appearance choice of a settings page: three cards, Light, Dark and System, each showing a small drawing of the console in that theme, so the person sees what they pick before they pick it (GitHub's…"
import: "@aziontech/ui/theme-picker"
structure: monolithic
stability: preview
url: https://design.azion.run/components/theme-picker
md_url: https://design.azion.run/components/theme-picker.md
json_url: https://design.azion.run/components/theme-picker.json
---

# Theme Picker

> ThemePicker is the appearance choice of a settings page: three cards, Light, Dark and System, each showing a small drawing of the console in that theme, so the person sees what they pick before they pick it (GitHub's "Theme preferences", Vercel's and Linear's "Interface theme"). The Light card draws its preview under `data-theme="light"` and the Dark card under `data-theme="dark"`, whatever the page theme; the System card draws the light drawing with the dark one over its inline-end half.

- Import: `import ThemePicker from '@aziontech/ui/theme-picker'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [theme-picker.json](theme-picker.json)

It renders a `RadioGroup` root with `orientation="horizontal"` and `variant="card"` (the card spacing and stretched row; no `RadioGroup.Item` is rendered, so the variant only sets the layout), which owns the group role, the shared form `name`, the Field wiring and the `disabled` state, and draws each card as a private part that reads the group through `useRadioGroupContext` (the context RadioGroup exports for custom items), with a native radio covering the card. `RadioGroup.Item` with `variant="card"` cannot hold the preview: its label row sizes to its text, so a full-width drawing collapses. ThemePicker reflects and emits the mode through `v-model` and applies no global side effect, as ThemeSwitcher does. It is used only in settings, always inside a settings section (a `SettingsRow` of an Appearance or Preferences page); the quick theme shortcut of the account menu is ThemeSwitcher. Its value type is ThemeSwitcher's, so one app value binds both.

## Usage

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import ThemePicker, { type ThemePickerValue } from '@aziontech/ui/theme-picker'

  const theme = ref<ThemePickerValue>('system')
</script>

<template>
  <ThemePicker
    v-model="theme"
    aria-label="Theme"
  />
</template>
```

## When to use

- Use ThemePicker only in settings, inside a settings section: the Theme row of an Appearance or Preferences page, where the person decides once and reads the result. In the account menu use ThemeSwitcher.
- A stacked `SettingsRow` titled Theme in account or organization settings.

## When not to use

- The quick theme shortcut of the account or profile menu: use `theme-switcher`.
- Anywhere outside a settings section (a header, a dialog, a page body on its own): the theme is chosen in settings or switched from the account menu.
- Any other choice of one among a few options: use `radio-group` (with `variant="card"` for cards).
- A colour choice: use `color-swatch-picker`.

## Do

- Bind with `v-model` and apply the mode in the app (a `data-theme` attribute on the document, resolving `system` from `prefers-color-scheme`), and persist it on the app side.
- Keep one theme control per screen: a settings page uses ThemePicker, the account menu keeps its ThemeSwitcher shortcut, and both bind the same app value.
- Inside a `SettingsRow`, pass `aria-label` equal to the row title; inside a `Field`, the `Field.Label` names the group through `aria-labelledby`.
- Set `name` when the form posts natively.
- **Do:** place it in a stacked `SettingsRow` titled Theme, with a description that says where the choice applies, and `aria-label` equal to the row title.
- **Don't:** use it in the account menu, a header or outside settings; the account menu keeps the compact ThemeSwitcher shortcut.

## Related

- [theme-switcher](theme-switcher.md): the same three modes as an icon-only segmented control, for app chrome; `ThemePickerValue` is the same union as `ThemeSwitcherValue`. The two share a purpose by design (the owner kept ThemeSwitcher for the account-menu shortcut); `check:look-alikes` judges the pair, and if it reports it, both read their modes from one shared module.
- The selected card fill is `--bg-selected`, the documented selected pair with `--border-selected`, not the `--primary-selected` the RadioGroup card uses.
- [radio-group](radio-group.md): ThemePicker renders its root and builds its cards on `useRadioGroupContext`, so the keyboard, form and Field behaviour are RadioGroup's.
- [settings-row](settings-row.md): the row a ThemePicker sits in on a settings page; use `variant="stacked"` so the three cards get the full width.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `''` | Form field name shared by the three radios; the chosen mode submits under it. Empty uses a generated name. |
| `disabled` | `boolean` | `false` | Disables the three cards and applies the disabled look. |
| `ariaLabel` | `string` | `''` | Accessible name of the group when no Field label names it. Empty uses the locale catalog (`Theme`). |

Two-way values (`v-model`) are in [v-model](#v-model).

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `ThemePickerValue` (`'light' \| 'dark' \| 'system'`) | `'system'` | `update:modelValue` | The chosen mode, through `defineModel`. Emits when the person picks another card; no side effect. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `checked`, `disabled`.
- Each card is a `label` with `data-value` (`light`, `dark`, `system`), `data-checked` when it is the chosen mode and `data-disabled` when the group is disabled; the root is the RadioGroup root, with `data-disabled`.
- A disabled card is drawn at half opacity (`opacity-50`), border and preview included, shows the not-allowed cursor and does not tint on hover.
- Not states of this component: `loading`, `empty`, `error`, `readonly`, `invalid` and `required` (the group always holds a mode).

## Accessibility

- Keyboard map: `Tab` moves focus into the group, on the chosen card; `ArrowRight`/`ArrowDown` choose the next card and `ArrowLeft`/`ArrowUp` the previous one, wrapping; `Space` chooses the focused card; `Tab` and `Shift+Tab` leave the group; a disabled group is skipped by `Tab`.
- ARIA: the root is the RadioGroup `role="radiogroup"`, named by the `Field.Label` or a consumer `aria-labelledby`, else by `aria-label` (from `ariaLabel`, else the catalog); the catalog `aria-label` is set only when neither names the group, because the RadioGroup root drops `aria-labelledby` whenever `aria-label` is set, and described by the Field's description and error through `aria-describedby`; each card wraps a native `input type="radio"` named by the card's visible label; the preview drawing and the check glyph are `aria-hidden`.
- WAI-ARIA patterns: `radio-group`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the check glyph does not mirror.
- Keyboard: `ArrowRight` moves to the next card in left-to-right and to the previous one in right-to-left (`onNativeRadioKeydown` reads the direction); `ArrowDown`/`ArrowUp` are the same in both.

## Responsive

- Container queries: none: the RadioGroup root (card variant) lays the cards in one row with a `--spacing-xs` gap and stretches them to one height; each card takes an equal share (`flex-1 basis-0`), so the three always sit side by side and the previews scale with the row.
- Narrow (≤ 640 px or a narrow container): the three cards stay in one row and shrink, about 80 px each at a 320 px screen; each preview keeps its 16:10 ratio and the labels stay on one line.
- Touch: every card is far over 44 px; no hover-only affordance (hover only tints the card).
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `themePicker.label` | `Theme` | `ariaLabel` |
| `themePicker.light` | `Light` | — |
| `themePicker.dark` | `Dark` | — |
| `themePicker.system` | `System` | — |

- The words match `themeSwitcher`'s on purpose, in their own namespace: a component's keys are what an app overrides through `ConfigProvider`, and an app may word the settings cards apart from the chrome tooltips.
- Formatting: none. The preview draws no text.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use on a settings page where the person picks the console theme: three cards, Light, Dark and System, each drawing the console in its own theme; System is chosen. One tab stop, and the arrow keys move the choice.

File: `examples/theme-picker/default.vue`

### States

#### Disabled

Use when the theme cannot be changed here, such as when the organization sets it: `disabled` in a settings row dims the three cards, keeps the choice visible, and the row description says why.

File: `examples/theme-picker/disabled.vue`

### Compositions

#### With settings row

Use this to place the picker on a settings page: a stacked `SettingsRow` titled Theme on a `Card`, with `aria-label` bound to the row title.

File: `examples/theme-picker/with-settings-row.vue`
