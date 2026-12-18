---
name: theme-picker
category: input
structure: monolithic
status: implemented
stability: preview
spec_version: 2
template: 2
checksum: d8f3f7431d542425a58ccc62dd1764355249123d0d38f8c80a520a3f7ffab986
created: 2026-12-09
last_updated: 2026-12-18
---

# Theme Picker — Component Spec

## Purpose

ThemePicker is the appearance choice of a settings page: three cards, Light, Dark and System, each showing a small drawing of the console in that theme, so the person sees what they pick before they pick it (GitHub's "Theme preferences", Vercel's and Linear's "Interface theme"). The Light card draws its preview under `data-theme="light"` and the Dark card under `data-theme="dark"`, whatever the page theme; the System card draws the light drawing with the dark one over its inline-end half. It renders a `RadioGroup` root with `orientation="horizontal"` and `variant="card"` (the card spacing and stretched row; no `RadioGroup.Item` is rendered, so the variant only sets the layout), which owns the group role, the shared form `name`, the Field wiring and the `disabled` state, and draws each card as a private part that reads the group through `useRadioGroupContext` (the context RadioGroup exports for custom items), with a native radio covering the card. `RadioGroup.Item` with `variant="card"` cannot hold the preview: its label row sizes to its text, so a full-width drawing collapses. ThemePicker reflects and emits the mode through `v-model` and applies no global side effect, as ThemeSwitcher does. It is used only in settings, always inside a settings section (a `SettingsRow` of an Appearance or Preferences page); the quick theme shortcut of the account menu is ThemeSwitcher. Its value type is ThemeSwitcher's, so one app value binds both.

## When to use

- Use ThemePicker only in settings, inside a settings section: the Theme row of an Appearance or Preferences page, where the person decides once and reads the result. In the account menu use ThemeSwitcher.
- A stacked `SettingsRow` titled Theme in account or organization settings.

## When NOT to use

- The quick theme shortcut of the account or profile menu: use `theme-switcher`.
- Anywhere outside a settings section (a header, a dialog, a page body on its own): the theme is chosen in settings or switched from the account menu.
- Any other choice of one among a few options: use `radio-group` (with `variant="card"` for cards).
- A colour choice: use `color-swatch-picker`.

## Related

- `theme-switcher`: the same three modes as an icon-only segmented control, for app chrome; `ThemePickerValue` is the same union as `ThemeSwitcherValue`. The two share a purpose by design (the owner kept ThemeSwitcher for the account-menu shortcut); `check:look-alikes` judges the pair, and if it reports it, both read their modes from one shared module.
- The selected card fill is `--bg-selected`, the documented selected pair with `--border-selected`, not the `--primary-selected` the RadioGroup card uses.
- `radio-group`: ThemePicker renders its root and builds its cards on `useRadioGroupContext`, so the keyboard, form and Field behaviour are RadioGroup's.
- `settings-row`: the row a ThemePicker sits in on a settings page; use `variant="stacked"` so the three cards get the full width.

## Best practices

- Bind with `v-model` and apply the mode in the app (a `data-theme` attribute on the document, resolving `system` from `prefers-color-scheme`), and persist it on the app side.
- Keep one theme control per screen: a settings page uses ThemePicker, the account menu keeps its ThemeSwitcher shortcut, and both bind the same app value.
- Inside a `SettingsRow`, pass `aria-label` equal to the row title; inside a `Field`, the `Field.Label` names the group through `aria-labelledby`.
- Set `name` when the form posts natively.
- **Do:** place it in a stacked `SettingsRow` titled Theme, with a description that says where the choice applies, and `aria-label` equal to the row title.
- **Don't:** use it in the account menu, a header or outside settings; the account menu keeps the compact ThemeSwitcher shortcut.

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

## Props

| Prop        | Type      | Default | Required | JSDoc                                                                                                      |
| ----------- | --------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `name`      | `string`  | `''`    | false    | Form field name shared by the three radios; the chosen mode submits under it. Empty uses a generated name. |
| `disabled`  | `boolean` | `false` | false    | Disables the three cards and applies the disabled look.                                                    |
| `ariaLabel` | `string`  | `''`    | false    | Accessible name of the group when no Field label names it. Empty uses the locale catalog (`Theme`).        |

## v-model

| Model     | Type                                                 | Default    | Emits               | Notes                                                                                             |
| --------- | ---------------------------------------------------- | ---------- | ------------------- | ------------------------------------------------------------------------------------------------- |
| `v-model` | `ThemePickerValue` (`'light' \| 'dark' \| 'system'`) | `'system'` | `update:modelValue` | The chosen mode, through `defineModel`. Emits when the person picks another card; no side effect. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover`, `focus-visible`, `checked`, `disabled`.
- Each card is a `label` with `data-value` (`light`, `dark`, `system`), `data-checked` when it is the chosen mode and `data-disabled` when the group is disabled; the root is the RadioGroup root, with `data-disabled`.
- The chosen card draws the selected border (`--border-selected`) and fill (`--bg-selected`) and a check glyph beside its label, so the choice is not marked by colour alone.
- A disabled card is drawn at half opacity (`opacity-50`), border and preview included, shows the not-allowed cursor and does not tint on hover.
- The preview of the Light card is drawn under `data-theme="light"`, the Dark card under `data-theme="dark"`; the System card draws the light preview with the dark one clipped to its inline-end half. The preview draws no text and uses no `dark:` utility.
- Not states of this component: `loading`, `empty`, `error`, `readonly`, `invalid` and `required` (the group always holds a mode).
- Extension points: the consumer `class` reaches the root; the root carries `data-slot="theme-picker"` and each card `data-slot="theme-picker-card"`; `ThemePickerProps` and `ThemePickerValue` are exported. Test ids: the root `theme-picker`, each card `theme-picker__item` (with its `data-value`), its radio `theme-picker__control`, its label `theme-picker__label`, the check `theme-picker__check`.

## Motion & Animations

| Trigger                  | Animation / Transition                                        | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------------ | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover / selection colour | `transition-colors duration-fast-02 ease-productive-entrance` | semantic (`animate.js`)                                | `motion-reduce:transition-none` |

## Tokens

| Region                   | Token (TOKENS.md)                                                   |
| ------------------------ | ------------------------------------------------------------------- |
| card surface             | `var(--bg-surface)`                                                 |
| card border              | `var(--border-muted)`; chosen `var(--border-selected)`              |
| card hover / chosen fill | `var(--bg-hover)` / `var(--bg-selected)`                            |
| card radius              | `var(--shape-button)`                                               |
| preview ground           | `var(--bg-canvas)` under the card's own `data-theme`                |
| preview bars and sidebar | `var(--bg-surface)`, `var(--border-default)`, `var(--text-muted)`   |
| preview action mark      | `var(--primary)`                                                    |
| label                    | `text-label-sm`, `var(--text-default)`                              |
| check glyph              | `var(--text-default)`                                               |
| gap / padding            | `var(--spacing-xs)` (the RadioGroup card gap), `var(--spacing-2xs)` |
| ring                     | `var(--ring-color)`, offset `var(--bg-canvas)`                      |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the card draws `ring-2 ring-(--ring-color) ring-offset-1 ring-offset-(--bg-canvas)` while its radio has keyboard focus (`has-[:focus-visible]`), as the `radio-group` card does.
- Keyboard map: `Tab` moves focus into the group, on the chosen card; `ArrowRight`/`ArrowDown` choose the next card and `ArrowLeft`/`ArrowUp` the previous one, wrapping; `Space` chooses the focused card; `Tab` and `Shift+Tab` leave the group; a disabled group is skipped by `Tab`.
- ARIA: the root is the RadioGroup `role="radiogroup"`, named by the `Field.Label` or a consumer `aria-labelledby`, else by `aria-label` (from `ariaLabel`, else the catalog); the catalog `aria-label` is set only when neither names the group, because the RadioGroup root drops `aria-labelledby` whenever `aria-label` is set, and described by the Field's description and error through `aria-describedby`; each card wraps a native `input type="radio"` named by the card's visible label; the preview drawing and the check glyph are `aria-hidden`.
- Contrast: the label is `--text-default` on `--bg-surface` and `--bg-selected` (≥4.5:1, APCA Lc 75); the selected border `--border-selected` clears 3:1 on the surface; the previews are decoration. A disabled card is an inactive component, exempt from the contrast minimum (WCAG 1.4.3).
- `motion-reduce:transition-none` on every transition.
- Touch target: each card is at least 96 px tall and as wide as its column, well over 44×44 px.
- WAI-ARIA patterns: `radio-group`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

| Key                  | English source | Override prop |
| -------------------- | -------------- | ------------- |
| `themePicker.label`  | `Theme`        | `ariaLabel`   |
| `themePicker.light`  | `Light`        | —             |
| `themePicker.dark`   | `Dark`         | —             |
| `themePicker.system` | `System`       | —             |

- The words match `themeSwitcher`'s on purpose, in their own namespace: a component's keys are what an app overrides through `ConfigProvider`, and an app may word the settings cards apart from the chrome tooltips.
- The keys go into `src/locales/en.ts`, `pt-BR.ts` and `es.ts`.
- Formatting: none. The preview draws no text.

## Right-to-left

- Layout: logical utilities only; the cards flow from the inline start, the check glyph sits at the inline end of the label row, the preview sidebar sits at the inline start, and the System card's dark half is clipped to the inline end, so all of it mirrors under `dir="rtl"`.
- Icons: the check glyph does not mirror.
- Keyboard: `ArrowRight` moves to the next card in left-to-right and to the previous one in right-to-left (`onNativeRadioKeydown` reads the direction); `ArrowDown`/`ArrowUp` are the same in both.
- User data: none.

## Responsive

- Container queries: none: the RadioGroup root (card variant) lays the cards in one row with a `--spacing-xs` gap and stretches them to one height; each card takes an equal share (`flex-1 basis-0`), so the three always sit side by side and the previews scale with the row.
- Narrow (≤ 640 px or a narrow container): the three cards stay in one row and shrink, about 80 px each at a 320 px screen; each preview keeps its 16:10 ratio and the labels stay on one line.
- Touch: every card is far over 44 px; no hover-only affordance (hover only tints the card).
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: at most 6 KB gzip for `./theme-picker` (the card part, the RadioGroup root and the translation runtime); the `.size-limit.json` entry is the measured size plus about 5 % headroom.
- Runtime budget: none: three static cards.
- Heavy parts: none.

## Examples

- Default (`default.vue`): the picker with `system` chosen, named by `aria-label`.
- With settings row (`with-settings-row.vue`): the picker in a `SettingsRow variant="stacked"` titled Theme, with `aria-label` bound to the title, on a `Card`, the settings section it is always placed in; justified because it shows the full-width placement the cards need.
- Disabled (`disabled.vue`): `disabled` in the same settings row, whose description says the organization sets the theme.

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
- Do not add examples beyond Default + Variants + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Variants/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
