---
name: tabs
category: navigation
structure: composition
status: implemented
spec_version: 19
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3374-6191
  node_id: 3374:6191
checksum: 18fe1235878f8bca1f12eb4be6e5bec0834b86c73875811bb82ed8db594b2eb0
created: 2026-05-22
last_updated: 2026-12-22
---

# Tab View — Component Spec

## Purpose

Switches between peer views of one page or panel, showing one at a time: Overview, Settings and Logs on a resource page. The tab row scrolls with edge fades when it outgrows its container, items can be closable or marked dirty, and the list follows the WAI-ARIA tabs pattern with arrow-key navigation.

## When to use

- Use Tabs to switch between peer views of one page or panel; for the second-level navigation strip of a resource detail page use PageTabs.
- A page or panel holds several peer views and only one is shown at a time (Overview / Settings / Logs on a resource page).
- The tab row may outgrow its container: `Tabs.List` scrolls horizontally with edge fades instead of wrapping.
- Alternative paths through one instruction in documentation (macOS / Linux / Windows, Console / CLI). There is no separate docs tabs component: inside `DocProse` put `data-doc-block` on `Tabs` so it takes the block step, and in Markdown write `<Tabs><Tab title>`, which `DocMarkdown` renders as `Tabs` (6.0 removed `DocTabs` / `DocTab`).
- Tabs that the user can close: set `closable` on the item and remove it from your data on `@close`.
- A tab whose form holds unsaved changes: set `dirty` on the item (bind it to `useUnsavedChanges().isDirty`) so the reader sees which section still needs a save.

## When NOT to use

- Several sections may need to be open at once, or the content should expand inline: use `accordion`.
- The tabs switch the media of a marketing band: use `media-tabs`.
- It moves the reader between pages of the app: use `navigation-menu` or `sidebar`.

## Related

- `accordion`: stacked disclosure sections; more than one can be open and content expands below each header.
- `media-tabs`: the marketing band that switches an illustration per tab.
- `breadcrumb`: location in a hierarchy, not sibling views.

## Best practices

- Give each `Tabs.Trigger` and its `Tabs.Content` the same `value`; the panel is linked to its tab by that value for `aria-labelledby` and visibility. `Tabs.Content` is the `role="tabpanel"`. The compound has exactly three parts, the shadcn / Radix names: `List`, `Trigger`, `Content` (6.0 removed the `Item`, `Panel` and `Root` members, synonyms of these).
- Any string or number is a valid `value`, spaces and punctuation included: the tab and panel ids are derived from it with every character outside `A-Z a-z 0-9 -` encoded, so `aria-controls` / `aria-labelledby` stay valid id tokens.
- Type a variable that holds the active tab or a list of tab definitions with the exported `TabsValue` (`ref<TabsValue>('overview')`), never `string | number` spelled out or a cast.
- Drive the active tab with `v-model` on the root, or seed it with `default-value`; with neither, the first enabled tab is selected as it is created, so the server HTML already shows that tab active (`tabindex="0"`) and its panel visible, and hydration changes nothing. A `v-model` that starts at `null` gets the first enabled tab through one `update:modelValue`; its server HTML shows no active tab, so give it an initial value on a server-rendered page. Triggers and panels register during setup, in render order, not on mount.
- `closable` only emits `close` with `(event, value)`: remove the tab and its panel from your data yourself; when the active tab unmounts, an uncontrolled root moves to the first enabled tab, also after the reader picked tabs in it, and a controlled root (`v-model`) emits nothing, so a route-bound value never turns into `null` (the app picks the next tab in its `close` handler).
- `dirty` only marks the tab (a dot after the label, "Unsaved changes" for screen readers); guard the switch itself with `useUnsavedChanges().confirmLeave()` in the setter of the root's `v-model` when leaving must ask first.
- The selection always comes from the root's value. A row of pressed / unpressed pills outside a `Tabs` root is a `ToggleGroup`, not loose `Tabs.Trigger`s (6.0 removed the item's `selected` prop).
- Add no spacing between the list and the panels: every `Tabs.Content` starts one group step below the strip (`pt-(--layout-group-gap)`, 16 px), the rule every tab strip in Azion UI follows (a Markdown `<Tabs>` rendered by `DocMarkdown` is a `Tabs` too). A consumer `class` can still override it (`pt-0` for a panel that butts against a framed strip). It always renders the panel and needs a `value` (6.0 removed its wrapper mode).
- Centre the tab row with `<Tabs.List align="center">`, never with a `justify-center` class or a centring wrapper; keep the default `start` for tabs that head a resource page or a settings form.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Tabs from '@aziontech/ui/tabs'

  const active = ref('overview')
</script>

<template>
  <Tabs v-model="active">
    <Tabs.List>
      <Tabs.Trigger
        value="overview"
        label="Overview"
      />
      <Tabs.Trigger
        value="settings"
        label="Settings"
      />
      <Tabs.Trigger
        value="logs"
        label="Logs"
        disabled
      />
    </Tabs.List>
    <Tabs.Content value="overview">Overview content</Tabs.Content>
    <Tabs.Content value="settings">Settings content</Tabs.Content>
    <Tabs.Content value="logs">Logs content</Tabs.Content>
  </Tabs>
</template>
```

## Sub-components

- `tabs-trigger.vue`: Public sub-component `tabs-trigger` (`@aziontech/ui/tabs-trigger`), attached as `Tabs.Trigger`. Props: `value?: TabsValue`, `label?: string`, `disabled?: boolean`, `closable?: boolean`, `dirty?: boolean`. `label` defaults to `''` (an item with neither `label` nor default slot renders an empty label). It has no selection of its own: the root's value selects it. The disabled state is read reactively: toggling `disabled` after mount updates the arrow-key path. Props include `dirty: boolean` (default `false`): a `size-1.5` `var(--warning-mark)` dot after the label (`aria-hidden`, `CanvasText` under forced colors) plus a `sr-only` "Unsaved changes" from the `tabs.unsaved` catalog key, and `data-dirty` on the tab.
- `tabs-list.vue`: Public sub-component `tabs-list` (`@aziontech/ui/tabs-list`), attached as `Tabs.List`. Prop `align?: 'start' | 'center'` (default `'start'`): `center` centres the tabs in the row (`data-align="center"`, `justify-center-safe`, so a row that overflows still scrolls from its first tab), for a page whose content below is centred, such as a catalog of cards. Anatomy of the row: a `relative` frame holding the tablist, with a scroll button laid over each edge. The two scroll buttons are `IconButton` (`variant="ghost"`, `size="small"`, 28 px, centred on the tab row) with `az az-chevron-left` / `az az-chevron-right` and the catalog keys `tabs.previous` ("Previous tabs") and `tabs.next` ("Next tabs"), in every locale. They add no public prop and no event. A button is in the page only while the list can scroll toward its side: at rest there is no previous button, at the end there is no next button, and a list that fits has neither; it is never drawn disabled. They float over the strip, so one appearing never moves a tab, and the list masks its own tabs under them, so a button never covers a visible label. Their testids derive from the list's (`<testId>__previous`, `<testId>__next`).
- `tabs-content.vue`: Public sub-component `tabs-content` (`@aziontech/ui/tabs-content`), attached as `Tabs.Content`. Prop `value: TabsValue` (required). It renders the `role="tabpanel"` for that tab, attributes forwarded to it; its testid is its own name, `tabs-content`; it starts one group step (`--layout-group-gap`) below the strip.
- The root file is `tabs.vue`; `@aziontech/ui/tabs-root` resolves to it with no part attached (the tree-shaking path).
- Every part spreads the consumer's attributes (`id`, `aria-*`, `dir`, `data-*`, listeners) on its own root element (`inheritAttrs: false` + `v-bind="$attrs"`), with `class` merged through `cn`.

`./tabs` also exports `useTabsContext` and the `TabsContext` and `TabsTabRegistration` types (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part; the composable throws outside `<Tabs>`. Triggers register with the shared item registry (`useItemRegistry`), which keeps them in document order for the arrow keys.

## Props

| Prop             | Type                      | Default       | Required | JSDoc                                                                                                                                                                                  |
| ---------------- | ------------------------- | ------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultValue`   | `TabsValue \| null`       | `null`        | false    | Initial active tab when uncontrolled.                                                                                                                                                  |
| `activationMode` | `'automatic' \| 'manual'` | `'automatic'` | false    | `automatic` selects a tab as the arrow keys focus it; `manual` only moves focus, and `Enter` or `Space` selects (APG tabs with manual activation, for panels that are slow to render). |

Types (exported from `@aziontech/ui/tabs`): `TabsValue = string | number`, `TabsActivationMode = 'automatic' | 'manual'`, the value of a tab and of its panel; `TabsListAlign = 'start' | 'center'`. The compound is typed from `index.ts` (`Tabs`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Content`), so a wrong prop on a part is a type error.

## v-model

| Model     | Type                             | Default     | Emits               | Notes                                                                                                                                        |
| --------- | -------------------------------- | ----------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `TabsValue \| null \| undefined` | `undefined` | `update:modelValue` | Active tab via `defineModel`. While unbound (`undefined`) the root is uncontrolled: it starts at `defaultValue`, else the first enabled tab. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes |
| --------- | ----- | ----- |
| `default` | —     | —     |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values on panels: `active` | `inactive`
- Root: `data-tabs-root` (and the legacy `data-tab-view-root`, kept for selectors written against the v5 name).
- Panel motion: the incoming panel's inner element plays `content-enter` once on a tab switch, while it carries `data-entering` (set on the switch, cleared on `animationend`).
- Inactive panels stay in the page: every `Tabs.Content` renders its content, and an inactive panel carries `hidden="until-found"`, so the browser's find in page searches it. A match fires `beforematch` on the panel, which selects its tab (the same `setValue` as a click, emitting `update:modelValue`) with no enter motion, so the browser scrolls to the match at its final position. The panel of a disabled tab is plain `hidden`, out of find in page; a browser without `until-found` reads it as plain `hidden` too.
- Dirty: `data-dirty` on a `Tabs.Trigger` with `dirty`; the dot is not the only cue for assistive tech (a hidden "Unsaved changes" joins the tab's name).
- Responsive: the tab list (`Tabs.List`) scrolls **horizontally** when the tabs exceed the available width (mobile / narrow viewports) instead of overflowing or wrapping; the scrollbar is visually hidden and the active indicator stays aligned while scrolling. The indicator always sits exactly on the active tab: it is measured in the list's own layout pixels (the on-screen box divided by the list's scale), so a list inside a CSS-scaled or transformed container (a console mock-up drawn at a scale) keeps it on its label, and it re-measures whenever the list or any tab changes size (late web fonts, a label change, a resize). Tabs keep their intrinsic width (`shrink-0`). The scroll buttons (see `tabs-list.vue` above) show only on a side the list can still scroll to; a click scrolls the list by its unmasked width toward that side (`scrollBy`, smooth, instant when `prefers-reduced-motion: reduce`), so the tab cut at one edge opens the next page, toward the logical start or end so right-to-left follows the text direction. On each scrollable side (mirrored on `data-fade-start` / `data-fade-end`) the list masks its tabs: fully under the button (`var(--size-7)`), then a fade of the same width, which hints at off-screen tabs. It is a CSS mask, so it suits any surface the tabs sit on, and an edge with nothing past it has no mask, so the first / last tab is never covered at rest. On mount and whenever the value changes, the list scrolls itself (never the page) so the active tab is in view, clear of the edge fade; a page that opens on its eighth tab on a phone shows that tab. A tab that takes focus (the arrow keys in `manual` activation, or `Tab`) is scrolled clear of the edge fade the same way. Tests: `tabs.test.ts` › scrolls the active tab into the strip, keeps a tab reached with the arrow keys clear of the end fade.

## Motion & Animations

| Trigger                | Animation / Transition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Token                                                                                                  | Reduced-motion fallback         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------- |
| scroll button appears  | `animate-fade-in`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | semantic                                                                                               | `motion-reduce:animate-none`    |
| state change           | `transition-colors duration-moderate-01 ease-productive-entrance`                                                                                                                                                                                                                                                                                                                                                                                                                                                | inline                                                                                                 | `motion-reduce:transition-none` |
| active highlight moves | `transition-transform duration-moderate-02 ease-productive-entrance` on the `Tabs.List` highlight (it slides with `transform`; its width and height take the new tab size at once, as the NavigationMenu highlight does, so no frame lays the page out again), as utilities on the element (never an inline `transition`, which would beat `motion-reduce:`)                                                                                                                                                     | `duration['moderate-02']` + `curve['productive-entrance']` from the theme animation catalog            | `motion-reduce:transition-none` |
| panel change           | `animate-content-enter-from-end` after a later tab and `animate-content-enter-from-start` after an earlier one, on the incoming panel's inner element while it carries `data-entering`, picked by `data-enter-from` (`useEnterFrom`); `animate-content-enter` when neither side is known. The panel active at first render is still (also on the server, without JS), and so is a panel revealed by find in page, so the motion runs only on a tab switch. No leave transition: the outgoing panel hides at once | `content-enter-from-end`, `content-enter-from-start`, `content-enter` from the theme animation catalog | `motion-reduce:animate-none`    |

## Tokens

| Region            | Token (TOKENS.md)                                                              |
| ----------------- | ------------------------------------------------------------------------------ |
| typography        | .text-body-sm                                                                  |
| surface           | `var(--bg-surface)`                                                            |
| text              | `var(--text-default)`                                                          |
| spacing           | `var(--spacing-xs)` (tab padding and gap)                                      |
| panel top step    | `var(--layout-group-gap)` on `Tabs.Content`                                    |
| height (tab item) | `var(--size-8)` — 32 px, applied as `h-(--size-8)`                             |
| shape             | `var(--shape-control)`                                                         |
| ring              | `var(--ring-color)`                                                            |
| dirty dot         | `var(--warning-mark)`                                                          |
| edge mask         | `var(--size-7)` hidden under the button, then a fade of `var(--size-7)`        |
| scroll buttons    | `IconButton` ghost, small (`var(--size-7)`, 28 px), over the edge of the strip |

## Theme gaps

| Figma variable                                              | Temporary primitive                                      | Follow-up                          |
| ----------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------- |
| content-enter-from-end, content-enter-from-start animations | added to primitives/animations/animate.js + keyframes.js | done (this change, decision NAV-3) |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring`, drawn inset (`focus-visible:ring-inset`). The ring is drawn inside the trigger because `Tabs.List` scrolls (`overflow-x: auto` clips the block axis too), so an outset ring would be cut to two side arcs.
- Keyboard map (inside `Tabs.List`): `Tab` moves into the list onto the selected tab and out of it to the panel (roving `tabindex`: only the selected tab is `0`; when the selected tab is disabled, the first enabled tab is `0`, so the list never loses its tab stop). The active panel is a tab stop itself (`tabindex="0"`) only while it holds nothing focusable; a panel with a field, a link or a button `Tab` reaches (not one with a negative `tabindex`, inside a closed `<details>`, or hidden by CSS, through the shared `use-holds-tabbable`) drops it, so `Tab` goes from the tab straight to that control (in the server HTML every panel starts at `tabindex="0"`). Tests: `tabs.test.ts` › tab stops (R2-A-5); `ArrowRight`/`ArrowLeft` select and focus the next/previous enabled tab in DOM order (a tab inserted later with `v-if`, or moved by a keyed list, takes its rendered place) and wrap, swapped under `dir="rtl"` (`useDirection`); `Home`/`End` select the first/last enabled tab; `Enter`/`Space` activate the focused tab; with `activationMode="manual"` the arrow keys and `Home`/`End` move focus only, from the focused tab (also with automatic activation when focus sits on the fallback tab stop), and the selection changes on `Enter`/`Space` or a click; `Delete` on a `closable` tab emits `close` (the tab carries `aria-keyshortcuts="Delete"`). Focus after a close is the consumer's call (the neighbouring tab, as `split-view#Sessions` does). An arrow pressed with `Alt`, `Ctrl` or `Meta` is left to the browser.
- Scroll buttons: the previous / next `IconButton`s sit outside `role="tablist"` (siblings of it), so the tablist keeps only `tab` children (axe `aria-required-children`). They carry `tabindex="-1"`: the tabs keyboard model already scrolls the list (an arrow key focuses the next tab and reveals it, `Home` / `End` jump to the ends), so a keyboard user needs no extra stop and the roving tab order is unchanged, while pointer, touch and screen-reader (browse-mode) users get a visible, named control. Names come from the `tabs.previous` / `tabs.next` catalog keys; the chevrons are directional glyphs the stylesheet mirrors under `dir="rtl"` (no `rtl:` utility). A press does not move focus to them (`mousedown` is prevented), so focus is never lost when one leaves at the end of the list. The scroll honours `prefers-reduced-motion` (instant, no smooth scroll). Tests: `tabs.test.ts` › scroll buttons.
- Close control: the `closable` glyph is a pointer target only (`aria-hidden="true"`, no role, no `tabindex`, a `title` with "Close tab"); keyboard and screen-reader users close with `Delete`, the WAI-ARIA tabs pattern. The glyph box is 14 px (`size-3.5`) on a fine pointer and 24 px (`pointer-coarse:size-6`) on a coarse pointer, so a touch user, who has no `Delete` key, gets a WCAG 2.5.8 target inside the 44 px tab. A focusable close button cannot sit next to the tab: anything focusable inside `role="tablist"` that is not a `tab` fails axe `aria-required-children` (unallowed child), and inside the tab it is `nested-interactive`.
- ARIA: inside `Tabs.List` each item is `role="tab"` with `aria-selected` and `aria-controls` (when its panel exists); a `Tabs.Trigger` belongs inside a `Tabs.List` only (a toggle on its own is `ToggleGroup`). `Tabs.Content` is `role="tabpanel"` labelled by its tab. An inactive panel's `hidden="until-found"` keeps it out of the accessibility tree and the tab order, as `hidden` did, while find in page still reaches its text.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state. The dirty dot is `var(--warning-mark)`, the status mark on a surface (≥3:1 on the canvas in both themes) and the tab's accessible name carries "Unsaved changes", so colour is never the only cue.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: the tab item is 32 px tall (`var(--size-8)`) on a fine pointer, matching the Figma tab-item size token, and at least 44×44 px (`pointer-coarse:min-h-11 pointer-coarse:min-w-11`) on a coarse pointer, so a tab with a short label ("All") is wide enough to tap. It grows instead of carrying an invisible hit area because the scrolling tab list clips anything outside its box. The close glyph of a `closable` tab grows the same way, to 24 px (`pointer-coarse:size-6`).
- WAI-ARIA patterns: `tabs`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the scroll buttons' chevrons are directional glyphs the icon stylesheet mirrors under `dir="rtl"`; the previous button then sits at the physical right and scrolls toward the logical start (`scrollLeft` is negative).
- Keyboard: `ArrowRight`/`ArrowLeft` move to the next/previous tab, swapped under `dir="rtl"` (`logicalArrowKey`); the indicator is anchored with a physical `left: 0` and moved by the tab's offset from the list's left padding edge plus `scrollLeft` (negative under `rtl`); the edge mask turns its gradient angle under `rtl:` and the scroll state reads `Math.abs(scrollLeft)`.
- Motion: the panel slides in from the side of the tab it came from; `content-enter-from-end` and `content-enter-from-start` scale their shift by `--direction-sign`, so in right to left a later tab's panel enters from the left.
- User data: none.

## Examples

- Default
- Scrollable: many tabs in a width-constrained container; justified because the horizontal-scroll (mobile) behavior of `Tabs.List` is a distinct rendered state that the Default story (few tabs, no overflow) does not exercise.
- Centered: `Tabs.List align="center"` over a centred catalog; justified because `align` is a distinct rendered state of the list.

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
- Do not add examples beyond Default + per `variant` + per `size` + Disabled, unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
