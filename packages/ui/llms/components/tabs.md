# Tabs

> Switches between peer views of one page or panel, showing one at a time: Overview, Settings and Logs on a resource page. The tab row scrolls with edge fades when it outgrows its container, items can be closable or marked dirty, and the list follows the WAI-ARIA tabs pattern with arrow-key navigation.

- Import: `import TabsRoot from '@aziontech/ui/tabs-root'`
- Compound import (dot notation, not tree-shakeable): `import Tabs from '@aziontech/ui/tabs'`
- Category: navigation · Surface: app · Structure: composition
- API as JSON: [tabs.json](tabs.json)

## When to use

- Use Tabs to switch between peer views of one page or panel; for the second-level navigation strip of a resource detail page use PageTabs.
- A page or panel holds several peer views and only one is shown at a time (Overview / Settings / Logs on a resource page).
- The tab row may outgrow its container: `Tabs.List` scrolls horizontally with edge fades instead of wrapping.
- Alternative paths through one instruction in documentation (macOS / Linux / Windows, Console / CLI). There is no separate docs tabs component: inside `DocProse` put `data-doc-block` on `Tabs` so it takes the block step, and in Markdown write `<Tabs><Tab title>`, which `DocMarkdown` renders as `Tabs` (6.0 removed `DocTabs` / `DocTab`).
- Tabs that the user can close: set `closable` on the item and remove it from your data on `@close`.
- A tab whose form holds unsaved changes: set `dirty` on the item (bind it to `useUnsavedChanges().isDirty`) so the reader sees which section still needs a save.

## Do

- Give each `Tabs.Trigger` and its `Tabs.Content` the same `value`; the panel is linked to its tab by that value for `aria-labelledby` and visibility. `Tabs.Content` is the `role="tabpanel"`. The compound has exactly three parts, the shadcn / Radix names: `List`, `Trigger`, `Content` (6.0 removed the `Item`, `Panel` and `Root` members, synonyms of these).
- Any string or number is a valid `value`, spaces and punctuation included: the tab and panel ids are derived from it with every character outside `A-Z a-z 0-9 -` encoded, so `aria-controls` / `aria-labelledby` stay valid id tokens.
- Type a variable that holds the active tab or a list of tab definitions with the exported `TabsValue` (`ref<TabsValue>('overview')`), never `string | number` spelled out or a cast.
- Drive the active tab with `v-model` on the root, or seed it with `default-value`; with neither, the first enabled tab is selected as it is created, so the server HTML already shows that tab active (`tabindex="0"`) and its panel visible, and hydration changes nothing. Triggers and panels register during setup, in render order, not on mount.
- `closable` only emits `close` with `(event, value)`: remove the tab and its panel from your data yourself; when the active tab unmounts, an uncontrolled root moves to the first enabled tab, and a controlled root (`v-model`) emits nothing, so a route-bound value never turns into `null` (the app picks the next tab in its `close` handler).
- `dirty` only marks the tab (a dot after the label, "Unsaved changes" for screen readers); guard the switch itself with `useUnsavedChanges().confirmLeave()` in the setter of the root's `v-model` when leaving must ask first.
- The selection always comes from the root's value. A row of pressed / unpressed pills outside a `Tabs` root is a `ToggleGroup`, not loose `Tabs.Trigger`s (6.0 removed the item's `selected` prop).
- Add no spacing between the list and the panels: every `Tabs.Content` starts one group step below the strip (`pt-(--layout-group-gap)`, 16 px), the rule every tab strip in Azion UI follows (a Markdown `<Tabs>` rendered by `DocMarkdown` is a `Tabs` too). A consumer `class` can still override it (`pt-0` for a panel that butts against a framed strip). It always renders the panel and needs a `value` (6.0 removed its wrapper mode).
- On a surface other than the canvas (a `Card`, a `Drawer`, a raised panel), set `--tabs-fade-background` to that surface on your own element around the tabs (`<div class="[--tabs-fade-background:var(--bg-surface)]">`; the variable inherits), so the scroll fades do not paint a canvas band at the overflowing edge.
- Centre the tab row with `<Tabs.List align="center">`, never with a `justify-center` class or a centring wrapper; keep the default `start` for tabs that head a resource page or a settings form.

## Don’t

- Several sections may need to be open at once, or the content should expand inline: use `accordion`.
- The tabs switch the media of a marketing band: use `media-tabs`.
- It moves the reader between pages of the app: use `navigation-menu` or `sidebar`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [accordion](accordion.md): stacked disclosure sections; more than one can be open and content expands below each header.
- [media-tabs](media-tabs.md): the marketing band that switches an illustration per tab.
- [breadcrumb](breadcrumb.md): location in a hierarchy, not sibling views.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `defaultValue` | `TabsValue \| null` | `null` | false | Initial active tab when uncontrolled. |
| `activationMode` | `'automatic' \| 'manual'` | `'automatic'` | false | `automatic` selects a tab as the arrow keys focus it; `manual` only moves focus, and `Enter` or `Space` selects (APG tabs with manual activation, for panels that are slow to render). |
| `modelValue` | `TabsValue \| null \| undefined` | `undefined` | false | Two-way value (`v-model`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | — |

## Sub-component imports

- `@aziontech/ui/tabs-list`
- `@aziontech/ui/tabs-trigger`
- `@aziontech/ui/tabs-content`

## Sub-components

- `tabs-trigger.vue`: Public sub-component `tabs-trigger` (`@aziontech/ui/tabs-trigger`), attached as `Tabs.Trigger`. Props: `value?: TabsValue`, `label?: string`, `disabled?: boolean`, `closable?: boolean`, `dirty?: boolean`. `label` defaults to `''` (an item with neither `label` nor default slot renders an empty label). It has no selection of its own: the root's value selects it. The disabled state is read reactively: toggling `disabled` after mount updates the arrow-key path. Props include `dirty: boolean` (default `false`): a `size-1.5` `var(--warning-foreground)` dot after the label (`aria-hidden`, `CanvasText` under forced colors) plus a `sr-only` "Unsaved changes" from the `tabs.unsaved` catalog key, and `data-dirty` on the tab.
- `tabs-list.vue`: Public sub-component `tabs-list` (`@aziontech/ui/tabs-list`), attached as `Tabs.List`. Prop `align?: 'start' | 'center'` (default `'start'`): `center` centres the tabs in the row (`data-align="center"`, `justify-center-safe`, so a row that overflows still scrolls from its first tab), for a page whose content below is centred, such as a catalog of cards. Anatomy of the row: `[previous button] [viewport: tablist + edge fades] [next button]` in one flex row (`gap-(--spacing-2xs)`). The two scroll buttons are `IconButton` (`variant="ghost"`, `size="small"`, 28 px, centred on the 32 px tab row) with `az az-chevron-left` / `az az-chevron-right` and the catalog keys `tabs.previous` ("Previous tabs") and `tabs.next` ("Next tabs"), in every locale. They add no public prop and no event: both render only while the list overflows, and the button whose side has nothing left to scroll is `disabled`, so the strip never shifts as the reader scrolls; the viewport between them takes their width and neither button ever covers a tab or an edge fade (the fades sit inside the viewport). Their testids derive from the list's (`<testId>__previous`, `<testId>__next`).
- `tabs-content.vue`: Public sub-component `tabs-content` (`@aziontech/ui/tabs-content`), attached as `Tabs.Content`. Prop `value: TabsValue` (required). It renders the `role="tabpanel"` for that tab, attributes forwarded to it; its testid derives from the root's (`<testId>__panel`); it starts one group step (`--layout-group-gap`) below the strip.
- The root file is `tabs.vue`; `@aziontech/ui/tabs-root` resolves to it with no part attached (the tree-shaking path).
- Every part spreads the consumer's attributes (`id`, `aria-*`, `dir`, `data-*`, listeners) on its own root element (`inheritAttrs: false` + `v-bind="$attrs"`), with `class` merged through `cn`.

`./tabs` also exports `useTabsContext` and the `TabsContext` and `TabsTabRegistration` types (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part; the composable throws outside `<Tabs>`. Triggers register with the shared item registry (`useItemRegistry`), which keeps them in document order for the arrow keys.

## v-model

| Model     | Type                             | Default     | Emits               | Notes                                                                                                                                        |
| --------- | -------------------------------- | ----------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `TabsValue \| null \| undefined` | `undefined` | `update:modelValue` | Active tab via `defineModel`. While unbound (`undefined`) the root is uncontrolled: it starts at `defaultValue`, else the first enabled tab. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values on panels: `active` | `inactive`
- Root: `data-tabs-root` (and the legacy `data-tab-view-root`, kept for selectors written against the v5 name).
- Panel motion: the incoming panel's inner element plays `content-enter` once on a tab switch, while it carries `data-entering` (set on the switch, cleared on `animationend`).
- Inactive panels stay in the page: every `Tabs.Content` renders its content, and an inactive panel carries `hidden="until-found"`, so the browser's find in page searches it. A match fires `beforematch` on the panel, which selects its tab (the same `setValue` as a click, emitting `update:modelValue`) with no enter motion, so the browser scrolls to the match at its final position. The panel of a disabled tab is plain `hidden`, out of find in page; a browser without `until-found` reads it as plain `hidden` too.
- Dirty: `data-dirty` on a `Tabs.Trigger` with `dirty`; the dot is not the only cue for assistive tech (a hidden "Unsaved changes" joins the tab's name).
- Responsive: the tab list (`Tabs.List`) scrolls **horizontally** when the tabs exceed the available width (mobile / narrow viewports) instead of overflowing or wrapping; the scrollbar is visually hidden and the active indicator stays aligned while scrolling. The indicator always sits exactly on the active tab: it is measured in the list's own layout pixels (the on-screen box divided by the list's scale), so a list inside a CSS-scaled or transformed container (a console mock-up drawn at a scale) keeps it on its label, and it re-measures whenever the list or any tab changes size (late web fonts, a label change, a resize). Tabs keep their intrinsic width (`shrink-0`). The scroll buttons (see `tabs-list.vue` above) sit at either end of the row while the list overflows, each enabled only while the list can still scroll that way; a click scrolls the list by 80 % of its viewport width toward that side (`scrollBy`, smooth, instant when `prefers-reduced-motion: reduce`), toward the logical start or end so right-to-left follows the text direction. A gradient edge-fade overlay (`var(--size-6)` wide, from `--tabs-fade-background`, which falls back to `--bg-canvas`) on the scrollable side(s) (mirrored on `data-fade-start` / `data-fade-end`) hints at off-screen tabs; it fades in / out with the semantic `animate-fade-in` / `animate-fade-out` utilities, and a non-scrollable edge renders no overlay so the first / last tab is never covered at rest. On mount and whenever the value changes, the list scrolls itself (never the page) so the active tab is in view, clear of the edge fade; a page that opens on its eighth tab on a phone shows that tab. A tab that takes focus (the arrow keys in `manual` activation, or `Tab`) is scrolled clear of the edge fade the same way. Tests: `tabs.test.ts` › scrolls the active tab into the strip, keeps a tab reached with the arrow keys clear of the end fade.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-inset`. The ring is drawn inside the trigger because `Tabs.List` scrolls (`overflow-x: auto` clips the block axis too), so an outset ring would be cut to two side arcs.
- Keyboard map (inside `Tabs.List`): `Tab` moves into the list onto the selected tab and out of it to the panel (roving `tabindex`: only the selected tab is `0`; when the selected tab is disabled, the first enabled tab is `0`, so the list never loses its tab stop). The active panel is a tab stop itself (`tabindex="0"`) only while it holds nothing focusable; a panel with a field, a link or a button `Tab` reaches (not one with a negative `tabindex`, inside a closed `<details>`, or hidden by CSS, through the shared `use-holds-tabbable`) drops it, so `Tab` goes from the tab straight to that control (in the server HTML every panel starts at `tabindex="0"`). Tests: `tabs.test.ts` › tab stops (R2-A-5); `ArrowRight`/`ArrowLeft` select and focus the next/previous enabled tab in DOM order (a tab inserted later with `v-if`, or moved by a keyed list, takes its rendered place) and wrap, swapped under `dir="rtl"` (`useDirection`); `Home`/`End` select the first/last enabled tab; `Enter`/`Space` activate the focused tab; with `activationMode="manual"` the arrow keys and `Home`/`End` move focus only, from the focused tab (also with automatic activation when focus sits on the fallback tab stop), and the selection changes on `Enter`/`Space` or a click; `Delete` on a `closable` tab emits `close` (the tab carries `aria-keyshortcuts="Delete"`). Focus after a close is the consumer's call (the neighbouring tab, as `split-view#Sessions` does). An arrow pressed with `Alt`, `Ctrl` or `Meta` is left to the browser.
- Scroll buttons: the previous / next `IconButton`s sit outside `role="tablist"` (siblings of it), so the tablist keeps only `tab` children (axe `aria-required-children`). They carry `tabindex="-1"`: the tabs keyboard model already scrolls the list (an arrow key focuses the next tab and reveals it, `Home` / `End` jump to the ends), so a keyboard user needs no extra stop and the roving tab order is unchanged, while pointer, touch and screen-reader (browse-mode) users get a visible, named control. Names come from the `tabs.previous` / `tabs.next` catalog keys; the chevrons are directional glyphs the stylesheet mirrors under `dir="rtl"` (no `rtl:` utility). The scroll honours `prefers-reduced-motion` (instant, no smooth scroll). Tests: `tabs.test.ts` › scroll buttons.
- Close control: the `closable` glyph is a pointer target only (`aria-hidden="true"`, no role, no `tabindex`, a `title` with "Close tab"); keyboard and screen-reader users close with `Delete`, the WAI-ARIA tabs pattern. The glyph box is 14 px (`size-3.5`) on a fine pointer and 24 px (`pointer-coarse:size-6`) on a coarse pointer, so a touch user, who has no `Delete` key, gets a WCAG 2.5.8 target inside the 44 px tab. A focusable close button cannot sit next to the tab: anything focusable inside `role="tablist"` that is not a `tab` fails axe `aria-required-children` (unallowed child), and inside the tab it is `nested-interactive`.
- ARIA: inside `Tabs.List` each item is `role="tab"` with `aria-selected` and `aria-controls` (when its panel exists); a `Tabs.Trigger` rendered on its own, outside any `Tabs`, is a toggle `<button>` with `aria-pressed` and no `tab` role, because a `tab` outside a `tablist` fails `aria-required-parent`. `Tabs.Content` is `role="tabpanel"` labelled by its tab. An inactive panel's `hidden="until-found"` keeps it out of the accessibility tree and the tab order, as `hidden` did, while find in page still reaches its text.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state. The dirty dot is `var(--warning-mark)`, the status mark on a surface (≥3:1 on the canvas in both themes) and the tab's accessible name carries "Unsaved changes", so colour is never the only cue.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: the tab item is 32 px tall (`var(--size-8)`) on a fine pointer, matching the Figma tab-item size token, and 44 px (`pointer-coarse:min-h-11`) on a coarse pointer. It grows instead of carrying an invisible hit area because the scrolling tab list clips anything outside its box. The close glyph of a `closable` tab grows the same way, to 24 px (`pointer-coarse:size-6`).
- WAI-ARIA patterns: `tabs`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the scroll buttons' chevrons are directional glyphs the icon stylesheet mirrors under `dir="rtl"`; the previous button then sits at the physical right and scrolls toward the logical start (`scrollLeft` is negative).
- Keyboard: `ArrowRight`/`ArrowLeft` move to the next/previous tab, swapped under `dir="rtl"` (`logicalArrowKey`); the indicator is anchored with a physical `left: 0` and moved by the tab's offset from the list's left padding edge plus `scrollLeft` (negative under `rtl`); scroll fades pair `bg-gradient-to-r` with `rtl:bg-gradient-to-l` and read `Math.abs(scrollLeft)`.
- Motion: the panel slides in from the side of the tab it came from; `content-enter-from-end` and `content-enter-from-start` scale their shift by `--direction-sign`, so in right to left a later tab's panel enters from the left.
- User data: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a few views of one subject that share a page. The active tab is held in `v-model`; a click or the Arrow, Home and End keys change it, a sliding indicator follows the active tab and the panels slide sideways as they change.

File: `examples/tabs/default.vue`

### Layout

#### Centered

Use `Tabs.List align="center"` to centre the tabs over a centred catalog, as the Marketplace page does. When the row overflows it still scrolls from its first tab.

File: `examples/tabs/centered.vue`

#### Scrollable

Use it when there are more tabs than fit the container: on narrow (mobile) widths the tab bar scrolls sideways instead of overflowing or wrapping, its scrollbar is hidden, and the active indicator stays aligned while it scrolls. While the row overflows, a previous button at its start and a next button at its end scroll it by a page; each is enabled only while there is more to see on its side.

File: `examples/tabs/scrollable.vue`
