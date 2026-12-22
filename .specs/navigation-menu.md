---
name: navigation-menu
category: navigation
structure: composition
status: implemented
spec_version: 19
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3374-6191
  node_id: 3374:6191
checksum: 12ea584126e9502b92e64f04cf9efc233146643b9e493c5290181ba19aeabcf3
created: 2026-05-22
last_updated: 2026-12-22
---

# Navigation Menu — Component Spec

## Purpose

The top bar of a site: a row of links and triggers whose items open large panels of grouped links (product and solution menus). The items share one hover-intent timing, one keyboard model and one animated popup that resizes and slides between panels, inside a `navigation` landmark.

## When to use

- Use NavigationMenu only to build a marketing top bar with hover panels; the site already gets one from SiteHeaderSection, and app navigation uses SidebarMenu.
- A horizontal top bar whose items open large panels of grouped links (product and solution mega-menus).
- A mix of panel triggers and plain links in one bar that shares hover-intent timing, keyboard navigation and a single animated popup.
- Panel entries need a title plus a muted description line, a leading icon, or a featured "see all" link.

## When NOT to use

- It is the persistent vertical navigation of an app: use `sidebar` with `sidebar-menu`.
- It is a list of actions or options opened from a button: use `dropdown-menu`.
- It shows where the current page sits in a hierarchy: use `breadcrumb`.
- It is the marketing site's whole navigation bar: use `site-header-section`, which already composes this menu.

## Related

- `site-header-section`: the marketing navigation band built on `app-header`, `brand` and `navigation-menu`.
- `app-header`: the bar layout this menu usually sits in.
- `dropdown-menu`: a single-trigger option menu, not a site-wide navigation bar.
- `sidebar-menu`: vertical, hierarchical navigation rows for a sidebar.

## Best practices

- Give every panel item a stable `value` on `NavigationMenu.Item`; `v-model` and `default-value` refer to it, and an omitted value is auto-generated and cannot be controlled.
- A top-level item with no panel is a `NavigationMenu.Trigger` with an `href`; inside panels use `NavigationMenu.Item` with `layout="entry"`, an `href`, an optional `description` and `close-on-click`.
- Render one `NavigationMenu.Viewport` per root, after the list (the shadcn shape). It holds the whole overlay: it teleports, positions the popup on the active trigger, sizes it and hosts every panel. Each `Content` is moved into it, so a menu without a `Viewport` renders no panel.
- The `Viewport` teleports to `container` when set and to `body` otherwise, passing the selector through so the server renders the same tree the client hydrates.
- Pin a wide panel to the page column with the viewport's `collision-padding`, not with override classes on the popup.
- Set `aria-label` on the root (default `'Main'`) when the page has more than one navigation landmark.
- Test ids: root fallback `navigation-menu` (its own name); every part uses its own name (`navigation-menu-list`, `navigation-menu-item`, `navigation-menu-trigger` with its chevron `navigation-menu-trigger__icon` (a consumer id carries to it as `<id>__icon`), `navigation-menu-link`, `navigation-menu-content`, `navigation-menu-viewport` and the viewport's inner `__portal`, `__positioner`, `__popup`, `__arrow`, `__backdrop`), and a consumer `data-testid` wins on every part; one set on the `Viewport` lands on its popup.
- Attributes on the root (`id`, `aria-labelledby`, `data-*`, listeners) land on the `nav` landmark.
- The compound has the shadcn parts only: `List`, `Item`, `Trigger`, `Content`, `Link`, `Viewport`. 6.0 folded the Base UI overlay chain (`Portal`, `Positioner`, `Popup`, `Arrow`, `Backdrop`) into `Viewport` props, and the `Icon` part into the trigger, which renders its own chevron.
- `NavigationMenu.Trigger` always renders a `button` (or an anchor with `href`); 6.0 removed its `native-button` prop.

## Usage

```vue
<script setup>
  import NavigationMenu from '@aziontech/ui/navigation-menu'
</script>

<template>
  <NavigationMenu
    aria-label="Primary"
    active-key="pricing"
    :delay="50"
    :close-delay="300"
  >
    <NavigationMenu.List>
      <NavigationMenu.Item value="products">
        <NavigationMenu.Trigger> Products </NavigationMenu.Trigger>
        <NavigationMenu.Content>
          <NavigationMenu.List label="Build">
            <NavigationMenu.Item
              layout="entry"
              href="/products/functions"
              description="Run serverless functions"
              close-on-click
            >
              <template #icon>
                <i class="az az-functions" />
              </template>
              Functions
            </NavigationMenu.Item>
            <NavigationMenu.Item
              layout="entry"
              href="/products"
              featured
              close-on-click
            >
              See all products
            </NavigationMenu.Item>
          </NavigationMenu.List>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
      <NavigationMenu.Item value="pricing">
        <NavigationMenu.Link href="/pricing">Pricing</NavigationMenu.Link>
      </NavigationMenu.Item>
    </NavigationMenu.List>

    <NavigationMenu.Viewport
      side="bottom"
      align="start"
      :side-offset="12"
      arrow
      backdrop
    />
  </NavigationMenu>
</template>
```

## Sub-components

Every part is attached to the compound (`NavigationMenu.List`, …) and importable on its own as `@aziontech/ui/navigation-menu-<part>`; `@aziontech/ui/navigation-menu-root` is the root file (`navigation-menu.vue`) alone.

- `navigation-menu-list.vue`: Public sub-component `navigation-menu-list`; `show-highlight` (default `true`) shows the sliding highlight on the root horizontal list; the highlight measures its item again when the list or one of its items resizes, an item is added or removed, or the text direction of its subtree changes, so it stays on its item after a switch to right-to-left. At rest it sits on the current page's link (`active` or `activeKey`): it returns there when the pointer leaves the bar or a panel closes, and hides when no link of the list is current.
- `navigation-menu-item.vue`: Public sub-component `navigation-menu-item`. Its `value` is the item's key: the panel it opens, and the current page when it equals the root's `activeKey`; then its `Link` (a root item) or its own anchor (`layout="entry"`) gets `aria-current="page"` and `data-active`, as with `active`. Each item compares its own `value`, so moving `activeKey` re-renders only the item that loses the current page and the one that gets it (F12-NV-1). A `Content` hides the key of its item from the links inside it, so the links of a panel never take the current page from the panel's item.
- `navigation-menu-trigger.vue`: Public sub-component `navigation-menu-trigger`. A panel trigger (no `href`) renders a trailing `az az-chevron-down` in an `aria-hidden` span (`__icon`) whose `data-state="open|closed"` follows its panel and turns 180° when open; a link trigger (`href`) has no chevron.
- `navigation-menu-content.vue`: Public sub-component `navigation-menu-content`.
- `navigation-menu-link.vue`: Public sub-component `navigation-menu-link`, reached as `NavigationMenu.Link`: a top-level link of the bar (`href`, `active`, `close-on-click`) that renders the same anchor as a trigger with an `href`. Attributes it does not declare still flow to the trigger it renders, so a `NavigationMenu.Link` written as a panel trigger keeps working.
- `navigation-menu-viewport.vue`: Public sub-component `navigation-menu-viewport`, the one overlay that hosts every panel. It teleports (`container`, default `body`; `keep-mounted`, default `true`), places the popup on the active trigger and renders the popup surface with the shared panel frame. Props: `side?: NavigationMenuSide` (`top | bottom | start | end`, logical: `start`/`end` follow the reading direction; default `'bottom'`), `align?: NavigationMenuAlign` (`start | center | end`, default `'center'`; on `top`/`bottom`, `start`/`end` follow the reading direction too), `sideOffset?: number` (default `8`), `alignOffset?: number` (default `0`), `arrowPadding?: number` (default `8`), `collisionPadding?: NavigationMenuCollisionPadding` (default `8`), `sticky?: boolean` (default `false`), `trackAnchor?: boolean` (default `true`, keeps the popup on the active trigger; `false` keeps it on the trigger it first opened from until it closes), `variant?: NavigationMenuPopoverVariant` (`default | contrast`, default `'default'`, the popup surface), `arrow?: boolean` (default `false`, an arrow pointing at the trigger), `backdrop?: boolean` (default `false`, a dimmed layer behind the popup; a click on it closes the menu), `container?: object | string` (default `undefined`), `keepMounted?: boolean` (default `true`). Attributes it does not declare (`id`, `data-*`, `aria-*`, listeners, `style`) land on the popup.
- `parts/`: private, not exported: `navigation-menu-portal.vue`, `navigation-menu-positioner.vue`, `navigation-menu-popover.vue`, `navigation-menu-arrow.vue`, `navigation-menu-backdrop.vue` and `navigation-menu-viewport-frame.vue`, the pieces the `Viewport` composes. A root list writes the position of its sliding highlight from a watcher, not from its render, so hovering a trigger or moving the active link never re-renders the list and its items (F12-PF-1).

`./navigation-menu` also exports `useNavigationMenuContext` (with its `UseNavigationMenuContextReturn` type) and the `NavigationMenuContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own part that opens, closes or reads the menu; the composable throws outside `<NavigationMenu>`. Triggers and plain links register with the shared item registry (`useItemRegistry`), which keeps the bar in document order for the arrow keys.

## Props

| Prop           | Type                        | Default        | Required | JSDoc                                                                                      |
| -------------- | --------------------------- | -------------- | -------- | ------------------------------------------------------------------------------------------ |
| `defaultValue` | `NavigationMenuValue`       | `null`         | false    | Uncontrolled initial open item value.                                                      |
| `delay`        | `number`                    | `50`           | false    | Hover-open delay in milliseconds.                                                          |
| `closeDelay`   | `number`                    | `300`          | false    | Hover-close delay in milliseconds.                                                         |
| `orientation`  | `NavigationMenuOrientation` | `'horizontal'` | false    | Menu orientation.                                                                          |
| `ariaLabel`    | `string`                    | `''`           | false    | Accessible name for the root navigation landmark. Empty uses the locale catalog (`Main`).  |
| `activeKey`    | `string`                    | `''`           | false    | Value of the item whose link is the current page. Empty leaves it to each link's `active`. |

## v-model

| Model     | Type                               | Default     | Emits               | Notes                                                                                                                                                                                                                                       |
| --------- | ---------------------------------- | ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `NavigationMenuValue \| undefined` | `undefined` | `update:modelValue` | Open item via `defineModel`; `null` closes every panel. While unbound (`undefined`) the menu is uncontrolled and starts at `defaultValue`. The event carries a second argument, `eventDetails: unknown`, describing what caused the change. |

## Events

| Event                 | Payload         | Notes                                                                                                               |
| --------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------- |
| `open-transition-end` | `open: boolean` | Fires when the popup finishes its open or close transition; a transition cut off by the opposite one fires nothing. |

## Slots

| Slot      | Scope | Notes |
| --------- | ----- | ----- |
| `default` | —     | —     |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values: `open` | `closed`, on the root, the list, each trigger chevron, the content, the popup and the backdrop (no `data-open` / `data-closed`)
- `data-side` on the viewport's positioner and arrow: `top` | `bottom` | `start` | `end`, the side after flipping
- `data-align` on the viewport's positioner and arrow: `start` | `center` | `end`

## Motion & Animations

The menu **opens out of its trigger**: the popup is placed at the trigger before
its first paint and scales up from `--popup-origin`, the trigger's centre. It
never animates into place from elsewhere.

Switching panels is a **morph**, not a re-open: the popup keeps an explicit pixel
size for its whole open lifetime, so a switch writes one new size and the browser
interpolates from the current one. Box size and placement share a duration and
curve so they read as a single object moving and reshaping. Each panel is pinned
to its own width (`--viewport-width`) so it never re-wraps mid-morph: the box
reveals and crops a panel that is already laid out, while the two panels
cross-fade over a shorter duration, sliding in from the side the new item sits on.

**`scale` and `translate` are separate CSS properties from `transform`.** The
`scale-*` / `translate-*` utilities write `scale:` / `translate:`, so a transition
list must name those properties; naming `transform` does not cover them and the
animation silently snaps. Only the positioner, whose placement is an inline
`transform: translate3d(...)`, transitions `transform`.

| Trigger                             | Animation / Transition                                                                   | Token                                               | Reduced-motion fallback         |
| ----------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------- |
| trigger / entry hover, focus, press | `transition-colors`                                                                      | `duration-moderate-02` · `ease-productive-entrance` | `motion-reduce:transition-none` |
| popup open / close                  | `transition` — fade + `scale-95`, origin `--popup-origin` (the active trigger)           | `duration-moderate-02` · `ease-productive-entrance` | `motion-reduce:transition-none` |
| popup box resizes between panels    | none: the box takes `--popup-width` / `--popup-height` at once (no layout transition)    | `duration-moderate-02` · `ease-productive-entrance` | `motion-reduce:transition-none` |
| positioner move between triggers    | `transition-transform` (placement is a `translate3d`); suppressed on the first placement | `duration-moderate-02` · `ease-productive-entrance` | `motion-reduce:transition-none` |
| panel content swap                  | `transition`, directional 24px slide keyed on `data-activation-direction`                | `duration-moderate-01` · `ease-productive-entrance` | `motion-reduce:transition-none` |
| trigger chevron                     | `transition-transform` (180° on open)                                                    | `duration-moderate-02` · `ease-productive-entrance` | `motion-reduce:transition-none` |
| list sliding highlight              | `transition-all` (placed with `translate` from the list's top left)                      | `duration-moderate-02` · `ease-productive-entrance` | `motion-reduce:transition-none` |

## Tokens

| Region     | Token (TOKENS.md)      |
| ---------- | ---------------------- |
| typography | .text-body-sm          |
| surface    | `var(--bg-surface)`    |
| text       | `var(--text-default)`  |
| spacing    | `var(--spacing-3)`     |
| shape      | `var(--shape-control)` |
| ring       | `var(--ring-color)`    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset`
- Keyboard map: `Tab` moves between triggers and links of the bar. On a trigger, `Enter`/`Space` toggle its panel; `ArrowRight`/`ArrowLeft` move to the next/previous trigger and wrap (swapped under RTL), and `Home`/`End` move to the first/last item of the bar; on a closed bar they only move focus, and while a panel is open it moves with them to the trigger they land on (a plain link closes it); `ArrowDown` opens the panel and focuses its first entry; `Escape` closes an open panel, also one opened by hover while focus is elsewhere on the page, where focus stays (WCAG 1.4.13). Inside a panel, `ArrowDown`/`ArrowUp` move between entries and wrap and `Home`/`End` jump to the first/last entry, except in a field (a text input, textarea, select, combobox or spinbutton), which keeps its own keys; `Tab` on the trigger of an open panel moves into it, `Shift+Tab` on the first entry returns to the trigger, `Tab` on the last entry closes the panel and moves on to the next trigger, and `Escape` closes the panel and returns focus to its trigger. Focus moving to anything outside the menu and its panel closes the open panel. An arrow, `Home` or `End` pressed with `Alt`, `Ctrl` or `Meta` is left to the browser (`Alt+ArrowLeft` is Back). Tests: `navigation-menu.test.ts` › keyboard map (spec); `use-navigation-menu-keyboard.test.ts` › R2-A-5.
- ARIA: the root is a `nav` landmark. The popup is a plain element with no role, so an open panel adds no second navigation landmark; a consumer who names it with `aria-label` on the Viewport passes a `role` too. `Content` forwards its attributes to the panel, except `id` and `aria-labelledby`, which the component owns. A panel trigger is a disclosure button: `aria-expanded` reflects its panel and, while open, `aria-controls` names the panel (`role="region"`, labelled by its trigger through `aria-labelledby`); it carries no `aria-haspopup`, since the panel is navigation, not a menu. A link trigger carries `aria-current="page"` when `active`. Tests: `navigation-menu.test.ts` › axe on the closed bar, the open panel and the vertical menu.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Pointer input: a mouse hovers to open (hover-intent `delay`, `close-delay`) and a click on a trigger opened by hover keeps its panel open, as with Radix. A touch or pen press ignores every hover handler of the triggers and the panel (`pointerenter` and `pointerleave` fire on touch too), so a tap on a panel trigger toggles its panel open and closed, a tap on another trigger switches, and a tap outside or on a panel link closes it. A press on the open trigger is not an outside press.
- Touch target: a `Trigger` grows to 44 px tall on a coarse pointer (`pointer-coarse:min-h-11`), like `Tabs.Trigger` and the `SidebarMenu` rows.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the trigger caret points down and does not mirror.
- Arrow: the popup arrow is a rotated square that hides two of its borders through logical utilities (`border-e-0`, `border-s-0`); under `rtl` it also flips on its inline axis (`rtl:-scale-x-100`), so the visible corner still points at the trigger.
- Keyboard: on a horizontal menu `ArrowRight`/`ArrowLeft` move to the next/previous trigger, swapped under `dir="rtl"` (`useDirection` passed to the root composable); vertical menus keep `ArrowDown`/`ArrowUp`.
- Motion: the content slides in from the side the pointer came from; the forward/back direction is computed in reading order, so under `rtl` moving to a later trigger slides from the start edge.
- Placement: the shared `usePlacement` engine resolves `side` and `align` against the direction, so under `rtl` `side="start"` opens on the right and `align="start"` lines the popup up with the trigger's right edge; `alignOffset` moves away from the aligned edge in both directions.
- User data: none.
- Teleported content: the `NavigationMenu.Viewport` portal binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.

## Examples

- Default
- ActivePage: `activeKey` on the root marks the link of the current page (`aria-current="page"`, `data-active`) with no `active` on the link.
- FromData: the same bar rendered with `v-for` from a menu model (menus with their entries, plus plain links).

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
