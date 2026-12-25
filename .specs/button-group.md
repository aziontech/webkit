---
name: button-group
category: action
structure: monolithic
status: implemented
spec_version: 14
template: 2
checksum: 07aae3960c43382d54839d6b0d91003419574c37e3f69bc6b1b8e92e28597d3c
created: 2026-11-11
last_updated: 2026-12-22
---

# ButtonGroup — Component Spec

## Purpose

A toolbar of icon actions that belong to one surface (a code panel, a table header, a preview), after Cloudscape's button group. Each item is an icon button that names itself in a tooltip: a plain action, an on / off toggle, or a menu of options. Items past `visibleCount` collapse into one More actions menu. The toolbar is one tab stop with roving focus, so a row of six icons costs the keyboard user one Tab, not six.

## When to use

- Use ButtonGroup for a toolbar of icon actions on one surface (code panel, table header); one default action with alternatives is a SplitButton.
- A row of icon actions on one surface: Copy, Format, Wrap lines, Download above a code editor.
- Compact actions in a panel header where labels would not fit, each explained by its tooltip.
- A mix of actions and on / off view toggles (wrap lines, show whitespace) that sit together.
- More actions than the space allows: keep the frequent ones visible and move the rest into the overflow menu with `visibleCount`.

## When NOT to use

- A choice of exactly one option among several (view mode, period): use `toggle-group`.
- One primary action with related alternatives: use `split-button`.
- A single icon action: use `icon-button` (with a `tooltip`).
- Page or form actions with text labels (Save, Cancel, Create): use `button`s laid out by the page.
- A long list of commands or navigation: use `dropdown-menu`.

## Related

- `icon-button`: every item renders one; ButtonGroup adds the toolbar role, roving focus and overflow.
- `toggle-group`: a radiogroup of mutually exclusive options; ButtonGroup toggles are independent (`aria-pressed`).
- `split-button`: one main action plus a menu, with a visible text label.
- `dropdown-menu`: the menu behind menu items and the More actions overflow.
- `tooltip`: the visible name of each icon.
- `code-editor`: the usual host of an editor toolbar (`toolbar` slot).

## Best practices

- Give the toolbar an `aria-label` that names the surface ("Editor actions"), and every item a `label` that says what it does ("Copy code", not "Copy"). Write the kebab attribute (`aria-label`, `:aria-label` when the name changes, `aria-labelledby` when a visible heading already names the surface), never the camelCase `ariaLabel` attribute.
- The `ariaLabel` prop is optional in the types on purpose: vue-tsc does not camelize `aria-*` attributes onto props, so a required `ariaLabel` made the obvious `aria-label="…"` fail to type-check in a fresh create-vue app. The lint rule `azion-ui/require-accessible-name` keeps the name required instead: it flags a `ButtonGroup` with neither `aria-label` nor `aria-labelledby`.
- Keep the most used actions first; `visibleCount` moves the tail into More actions, never the head.
- Use a toggle only for a state the user can see change (wrapped lines); flip `pressed` in your `@toggle` handler: the component never stores it.
- Give a disabled item a `disabledReason` when the person can act on the cause (a permission, a missing selection): the item stays reachable by keyboard and its tooltip reads the reason after the label.
- Set `loading` on an action while its request runs instead of disabling the whole group.
- Use `variant="ghost"` on a surface that already has a border (a panel header) and `outline` on the canvas; use `contained` to set the buttons in one framed box, with a divider between each pair.
- Do not mix text buttons into the group; a text action belongs beside it as its own `Button`.

## Usage

```vue
<script setup>
  import ButtonGroup from '@aziontech/ui/button-group'
  import { computed, ref } from 'vue'

  const wrap = ref(false)
  const items = computed(() => [
    { id: 'copy', label: 'Copy code', icon: 'az az-copy' },
    { id: 'format', label: 'Format document', icon: 'az az-align-left' },
    {
      id: 'wrap',
      type: 'toggle',
      label: 'Wrap lines',
      icon: 'az az-move-horizontal',
      pressed: wrap.value
    },
    {
      id: 'download',
      type: 'menu',
      label: 'Download',
      icon: 'az az-download',
      options: [
        { id: 'download-js', label: 'Download as .js' },
        { id: 'download-zip', label: 'Download as .zip' }
      ]
    }
  ])
</script>

<template>
  <ButtonGroup
    :items="items"
    aria-label="Editor actions"
    @click="(_event, id) => run(id)"
    @toggle="(event, { pressed }) => (wrap = pressed)"
  />
</template>
```

## Sub-components

_none_: items are data (`items`), because every item has the same anatomy (icon, label, state) and the overflow menu must re-render the same items as menu options.

## Props

| Prop            | Type                                  | Default     | Required | JSDoc                                                                                                                                                     |
| --------------- | ------------------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`         | `ButtonGroupItem[]`                   | `[]`        | false    | Actions, toggles and menus, in reading order.                                                                                                             |
| `ariaLabel`     | `string`                              | `''`        | false    | Accessible name of the toolbar, written as the `aria-label` attribute. Empty only when `aria-labelledby` names the toolbar; then no `aria-label` renders. |
| `variant`       | `'ghost' \| 'outline' \| 'contained'` | `'ghost'`   | false    | Visual variant: `ghost` or `outline` buttons, or `contained`, one framed box with dividers between the buttons.                                           |
| `size`          | `'small' \| 'medium' \| 'large'`      | `'large'`   | false    | Size token of every button.                                                                                                                               |
| `visibleCount`  | `number`                              | `undefined` | false    | Items shown as buttons; the rest go into the More actions menu. Unset shows every item.                                                                   |
| `overflowLabel` | `string`                              | `''`        | false    | Label of the overflow button. Empty uses the locale catalog (`More actions`).                                                                             |

`contained` is a public value of `variant` (decision CR-ACT-3, F15-SP-6), added in a minor release: no existing value changes, and a consumer that passes `ghost` or `outline` is unaffected.

Item shapes: `{ id, label, icon, disabled?, disabledReason?, loading? }` (action, `type` omitted or `'icon-button'`), `{ type: 'toggle', id, label, icon, pressedIcon?, pressed?, disabled?, disabledReason? }`, `{ type: 'menu', id, label, icon, options: { id, label, disabled?, disabledReason? }[], disabled?, disabledReason? }`. `disabledReason` says why a disabled item or option is unavailable; it has no effect while the item is enabled.

## Events

| Event    | Payload                                                                          | Notes                                                                 |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `click`  | `(event: MouseEvent \| KeyboardEvent, id: string)`                               | An action or a menu option was chosen (from the bar or the overflow). |
| `toggle` | `(event: MouseEvent \| KeyboardEvent, detail: { id: string; pressed: boolean })` | A toggle was activated; `pressed` is the new state to store.          |

## Slots

_No slots._ Items are data (`items`); the root has no slots.

## States

- Visual states per item: `default`, `hover`, `focus-visible`, `pressed` (toggle, `data-pressed`, `--bg-selected`), `loading` (action), `disabled`.
- Root data attributes: `data-variant`, `data-size`; each item `data-slot="button-group-item"` with `data-id="<id>"`.
- `contained`: the root draws the frame (`--border-default` border, `--bg-surface`, `--shape-button` corners) at the button height of `size`, border included (28, 32 or 40 px), with no gap; every child but the last draws one `--border-default` divider on its end side, so no line is doubled. The buttons inside render as `ghost`, take the inner height, and only the first and last keep rounded outer corners; the group does not wrap.
- Not applicable: group-level `disabled` and `loading` (set per item: an action takes `disabled` and `loading`, a toggle and a menu take `disabled`), `readonly`, `invalid`, `error`; with `items` empty the toolbar renders no buttons.
- Overflow: a toggle moved into the More actions menu is a `DropdownMenuItem type="checkbox"` (`menuitemcheckbox` with `aria-checked` from `pressed`, its check drawn by the menu), so its toggle role and its off state survive; choosing it keeps the menu open. A menu item becomes a labelled group of its options, which take its `disabled` and `disabledReason`. A loading action keeps its state: its row draws the spinner in place of its icon, carries `aria-busy` and cannot be chosen.

## Motion & Animations

_none_: tooltips, menus and the loading spinner bring their own motion with `motion-reduce` fallbacks.

## Tokens

| Region              | Token (TOKENS.md)                                                   |
| ------------------- | ------------------------------------------------------------------- |
| gap between buttons | `var(--spacing-2xs)`                                                |
| contained frame     | `var(--border-default)`, `var(--bg-surface)`, `var(--shape-button)` |
| contained divider   | `var(--border-default)`                                             |
| pressed fill / text | `var(--bg-selected)` / `var(--text-default)`                        |
| overflow check      | `var(--text-default)`                                               |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- `role="toolbar"` with `aria-orientation="horizontal"` and a mandatory accessible name: `aria-label` (static or bound) or `aria-labelledby`. `azion-ui/require-accessible-name` flags a ButtonGroup with neither, and an empty name renders no `aria-label` attribute.
- Keyboard map: one tab stop (the last focused item, else the first focusable); `ArrowRight` / `ArrowLeft` move and wrap (swapped under `dir="rtl"` through `logicalArrowKey`); `Home` / `End` jump to the ends; one of these keys pressed with `Alt`, `Ctrl` or `Meta` is left to the browser; `Enter` / `Space` activate; on a menu item `Enter`, `Space` or `ArrowDown` open the menu, `Escape` closes it and returns focus to its button.
- Each icon button's accessible name is its `label`; the tooltip shows the same text on hover and focus, followed by the `disabledReason` of a disabled item.
- Toggles expose `aria-pressed`; the pressed fill is backed by an outline in forced colors. In the overflow menu they are `menuitemcheckbox` items with `aria-checked`.
- A disabled item with no `disabledReason` leaves the roving order. With one it stays in the order as `aria-disabled`, carries the reason as its `title`, and its tooltip, which describes the button while open, reads the label and the reason; an overflow row carries the reason as its description. Loading actions keep focus and announce through the button's busy state.
- Visible focus: each button draws the `focus-ring-offset` ring of `IconButton` (2 px `--ring-color`, 2 px clear). The ring and its offset must not be clipped or covered by a neighbour inside the frame: the root sets no `overflow` clip, so `contained` draws its frame without hiding the ring.
- Contrast: icon buttons follow `IconButton` (≥ 3:1 for the glyph) and the focus ring needs ≥ 3:1 (non-text); documented pairs only: `--text-default` on `--bg-selected` for a pressed toggle, `--border-default` for the contained frame and dividers on `--bg-surface`.
- Touch target: 44 px minimum hit area on coarse pointers (see Responsive).
- Extension points: the root carries `data-slot="button-group"` and the `data-testid` fallback `button-group` (the consumer's `data-testid` wins; inner ids are `button-group__item`, `__menu`, `__overflow` and `__overflow-trigger`); each button carries `data-slot="button-group-item"` and `data-id`. A consumer `class` is merged onto the root. The typed surface is the exported `ButtonGroupProps`, `ButtonGroupVariant`, `ButtonGroupSize`, `ButtonGroupItem` and the item shapes (`ButtonGroupActionItem`, `ButtonGroupToggleItem`, `ButtonGroupMenuItem`, `ButtonGroupMenuOption`).
- WAI-ARIA patterns: `toolbar`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

| Key                       | English source | Override prop   |
| ------------------------- | -------------- | --------------- |
| `buttonGroup.moreActions` | `More actions` | `overflowLabel` |

- Item labels are consumer copy.

## Right-to-left

- Layout: the row follows the inline direction; the overflow button is always last (inline end).
- Icons: ButtonGroup adds no mirror class; a directional glyph in a slotted control is mirrored under `dir="rtl"` by the stylesheet.
- Keyboard: arrows follow the visual order under `dir="rtl"`.

## Responsive

- `ghost` and `outline` wrap (`flex-wrap`) instead of overflowing a narrow container.
- `contained` does not wrap (`flex-nowrap`): the frame is one box with dividers, so a second line would break it. In a container narrower than its buttons it overflows its column instead of wrapping; set `visibleCount` to keep it, like the other variants, on one line that fits.
- Touch: targets follow `IconButton` sizes; prefer `size="large"` on touch-first surfaces. The hit area is 44 px minimum on coarse pointers: inside the group each button's touch-target span grows only vertically (44 px tall), so a tap never lands on the neighbouring button, and each button is at least 44 px wide (`pointer-coarse:min-w-11`), so the row widens and every target is 44 × 44.
- No hover-only affordance: every label is the accessible name and is reachable by focus.

## Performance

- Bundle budget: 23.95 KB gzip (`.size-limit.json` entry `button-group`; DropdownMenu and Tooltip included).
- Runtime: renders `items.length` buttons; no observers or measurements.

## Examples

- Default: an editor toolbar: two actions, a toggle and a menu.
- Outline: `variant="outline"` for a toolbar that sits beside other outlined controls, such as the actions above a table.
- Sizes: the whole scale side by side: `small` (28px) in a card header or a dense row, `medium` (32px) beside medium fields, `large` (40px, the default) above a panel.
- WithOverflow: `visibleCount` with the rest in More actions, including a disabled action with its reason and a pressed toggle.
- Contained: `variant="contained"`: the actions in one framed box with dividers between them.

Justification: each example is the only one that shows its anatomy. Default is the `ghost` variant at `large`, WithOverflow is `outline` at `small`, so Contained is the only place `contained` appears: it changes the group's own frame (one box, dividers, no gap, no wrapping), which no button variant shows, and it is drawn at `medium`, so the three examples together cover the three variants and the three sizes. The overflow is a distinct anatomy the consumer must see.

## Decisions and open questions

- **Items as data, not slots.** The overflow menu re-renders hidden items as menu options, which needs their label, icon and state; a slot could not be moved into the menu.
- **Explicit `visibleCount`, no automatic measuring.** Measuring widths would need a ResizeObserver loop and reflow on every resize; Cloudscape's group also keeps a fixed visible set. Open: automatic overflow by width.
- **The consumer owns `pressed`.** Toggles emit the next state; the component stores none, so the source of truth stays in the page.
- **Design source.** The design sample's code editor toolbar (`FunctionCodeEditor.vue`): transparent icon buttons with tooltips in the panel header.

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
