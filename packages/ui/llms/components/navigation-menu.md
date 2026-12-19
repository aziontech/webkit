---
title: "Navigation Menu"
description: "The top bar of a site: a row of links and triggers whose items open large panels of grouped links (product and solution menus)."
import: "@aziontech/ui/navigation-menu"
structure: composition
stability: ga
url: https://design.azion.run/components/navigation-menu
md_url: https://design.azion.run/components/navigation-menu.md
json_url: https://design.azion.run/components/navigation-menu.json
---

# Navigation Menu

> The top bar of a site: a row of links and triggers whose items open large panels of grouped links (product and solution menus). The items share one hover-intent timing, one keyboard model and one animated popup that resizes and slides between panels, inside a `navigation` landmark.

- Import (dot notation): `import NavigationMenu from '@aziontech/ui/navigation-menu'`
- Root only (tree-shakeable): `import NavigationMenuRoot from '@aziontech/ui/navigation-menu-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [navigation-menu.json](navigation-menu.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Examples](#examples)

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

## When to use

- Use NavigationMenu only to build a marketing top bar with hover panels; the site already gets one from SiteHeaderSection, and app navigation uses SidebarMenu.
- A horizontal top bar whose items open large panels of grouped links (product and solution mega-menus).
- A mix of panel triggers and plain links in one bar that shares hover-intent timing, keyboard navigation and a single animated popup.
- Panel entries need a title plus a muted description line, a leading icon, or a featured "see all" link.

## When not to use

- It is the persistent vertical navigation of an app: use `sidebar` with `sidebar-menu`.
- It is a list of actions or options opened from a button: use `dropdown-menu`.
- It shows where the current page sits in a hierarchy: use `breadcrumb`.
- It is the marketing site's whole navigation bar: use `site-header-section`, which already composes this menu.

## Do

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

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `value` is now `modelValue`.
- `as` was removed: each NavigationMenu part renders a fixed element (nav, ul, li, a or button, div, span); wrap the part or style it instead of swapping its element.
- `highlight` is now `showHighlight`.
- `disableAnchorTracking` is now `trackAnchor`; values: `true` → `false`, `false` → `true`.
- `side` values: `left` → `start`, `right` → `end`.
- Event `@open-change-complete` is now `@open-transition-end`.
- On `NavigationMenu.List`: `highlight` is now `showHighlight`.
- On `NavigationMenu.Trigger`: `nativeButton` was removed: the trigger is always a button, or an anchor with href; delete the attribute.

## Related

- [site-header-section](site-header-section.md): the marketing navigation band built on `app-header`, `brand` and `navigation-menu`.
- [app-header](app-header.md): the bar layout this menu usually sits in.
- [dropdown-menu](dropdown-menu.md): a single-trigger option menu, not a site-wide navigation bar.
- [sidebar-menu](sidebar-menu.md): vertical, hierarchical navigation rows for a sidebar.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultValue` | `NavigationMenuValue` | `null` | Uncontrolled initial open item value. |
| `delay` | `number` | `50` | Hover-open delay in milliseconds. |
| `closeDelay` | `number` | `300` | Hover-close delay in milliseconds. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Menu orientation. |
| `ariaLabel` | `string` | `''` | Accessible name for the root navigation landmark. Empty uses the locale catalog (`Main`). |
| `activeKey` | `string` | `''` | Value of the item whose link is the current page. Empty leaves it to each link's `active`. |

Two-way values (`v-model`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `open-transition-end` | `open: boolean` | Fires when the popup finishes its open or close transition. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | — |

Every part is attached to the compound (`NavigationMenu.List`, …) and importable on its own as `@aziontech/ui/navigation-menu-<part>`; `@aziontech/ui/navigation-menu-root` is the root file (`navigation-menu.vue`) alone.

- `parts/`: private, not exported: `navigation-menu-portal.vue`, `navigation-menu-positioner.vue`, `navigation-menu-popover.vue`, `navigation-menu-arrow.vue`, `navigation-menu-backdrop.vue` and `navigation-menu-viewport-frame.vue`, the pieces the `Viewport` composes. A root list writes the position of its sliding highlight from a watcher, not from its render, so hovering a trigger or moving the active link never re-renders the list and its items.

`./navigation-menu` also exports `useNavigationMenuContext` (with its `UseNavigationMenuContextReturn` type) and the `NavigationMenuContext` type, so an app can write its own part that opens, closes or reads the menu; the composable throws outside `<NavigationMenu>`. Triggers and plain links register with the shared item registry (`useItemRegistry`), which keeps the bar in document order for the arrow keys.

### NavigationMenu.List

Import: `import NavigationMenuList from '@aziontech/ui/navigation-menu-list'`

Public sub-component `navigation-menu-list`; `show-highlight` (default `true`) shows the sliding highlight on the root horizontal list; the highlight measures its item again when the list resizes or the text direction of its subtree changes, so it stays on its item after a switch to right-to-left.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `undefined` | Group heading for column lists inside content panels. |
| `prefix` | `string` | `''` | Optional marker rendered before the group heading. |
| `href` | `string` | `''` | When set, the group heading is itself a link to the section's own page. |
| `showHighlight` | `boolean` | `true` | Shows the sliding highlight on the root horizontal list. |

### NavigationMenu.Item

Import: `import NavigationMenuItem from '@aziontech/ui/navigation-menu-item'`

Public sub-component `navigation-menu-item`. Its `value` is the item's key: the panel it opens, and the current page when it equals the root's `activeKey`; then its `Link` (a root item) or its own anchor (`layout="entry"`) gets `aria-current="page"` and `data-active`, as with `active`. Each item compares its own `value`, so moving `activeKey` re-renders only the item that loses the current page and the one that gets it. A `Content` hides the key of its item from the links inside it, so the links of a panel never take the current page from the panel's item.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `layout` | `'root' \| 'entry'` | `'root'` | Root submenu item vs panel entry row. |
| `href` | `string` | `undefined` | Entry link URL when `layout="entry"`. |
| `description` | `string` | `undefined` | Muted secondary line for entry rows. |
| `featured` | `boolean` | `false` | Brand link styling for featured entries. |
| `closeOnClick` | `boolean` | `false` | Closes the menu when the entry is clicked. |
| `active` | `boolean` | `false` | Marks the entry as the current page. |
| `value` | `string \| number` | `undefined` | Item key: the submenu it opens, and the page it links to when it matches the root `activeKey` (auto-generated when omitted). |

### NavigationMenu.Trigger

Import: `import NavigationMenuTrigger from '@aziontech/ui/navigation-menu-trigger'`

Public sub-component `navigation-menu-trigger`. A panel trigger (no `href`) renders a trailing `az az-chevron-down` in an `aria-hidden` span (`__icon`) whose `data-state="open|closed"` follows its panel and turns 180° when open; a link trigger (`href`) has no chevron.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | `''` | Renders as a plain link when set. |
| `active` | `boolean` | `false` | Marks the link as the current page. |
| `closeOnClick` | `boolean` | `false` | Closes the menu when the link is clicked. |

### NavigationMenu.Content

Import: `import NavigationMenuContent from '@aziontech/ui/navigation-menu-content'`

Public sub-component `navigation-menu-content`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `keepMounted` | `boolean` | `false` | Keeps content mounted when closed. |

### NavigationMenu.Link

Import: `import NavigationMenuLink from '@aziontech/ui/navigation-menu-link'`

Public sub-component `navigation-menu-link`, reached as `NavigationMenu.Link`: a top-level link of the bar (`href`, `active`, `close-on-click`) that renders the same anchor as a trigger with an `href`. Attributes it does not declare still flow to the trigger it renders, so a `NavigationMenu.Link` written as a panel trigger keeps working.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | `''` | Destination URL of the link. |
| `active` | `boolean` | `false` | Marks the link as the current page. |
| `closeOnClick` | `boolean` | `false` | Closes the menu when the link is clicked. |

### NavigationMenu.Viewport

Import: `import NavigationMenuViewport from '@aziontech/ui/navigation-menu-viewport'`

Public sub-component `navigation-menu-viewport`, the one overlay that hosts every panel. It teleports (`container`, default `body`; `keep-mounted`, default `true`), places the popup on the active trigger and renders the popup surface with the shared panel frame. Props: `side?: NavigationMenuSide` (`top | bottom | start | end`, logical: `start`/`end` follow the reading direction; default `'bottom'`), `align?: NavigationMenuAlign` (`start | center | end`, default `'center'`; on `top`/`bottom`, `start`/`end` follow the reading direction too), `sideOffset?: number` (default `8`), `alignOffset?: number` (default `0`), `arrowPadding?: number` (default `8`), `collisionPadding?: NavigationMenuCollisionPadding` (default `8`), `sticky?: boolean` (default `false`), `trackAnchor?: boolean` (default `true`, keeps the popup on the active trigger), `kind?: NavigationMenuPopoverVariant` (`default | contrast`, default `'default'`, the popup surface), `arrow?: boolean` (default `false`, an arrow pointing at the trigger), `backdrop?: boolean` (default `false`, a dimmed layer behind the popup; a click on it closes the menu), `container?: object | string` (default `undefined`), `keepMounted?: boolean` (default `true`). Attributes it does not declare land on the popup.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'start' \| 'end'` | `'bottom'` | Preferred placement relative to the active trigger. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment along the anchor edge. |
| `sideOffset` | `number` | `8` | Offset from the anchor on the side axis (px). |
| `alignOffset` | `number` | `0` | Offset along the alignment axis (px). |
| `arrowPadding` | `number` | `8` | Padding reserved for the arrow (px). |
| `collisionPadding` | `NavigationMenuCollisionPadding` | `8` | Distance kept from the boundary edges (px); an object insets each axis on its own. |
| `sticky` | `boolean` | `false` | Sticky positioning while scrolling. |
| `trackAnchor` | `boolean` | `true` | Tracks the active trigger as the anchor; false keeps the popup where it first opened. |
| `variant` | `'default' \| 'contrast'` | `'default'` | Surface treatment of the popup. |
| `arrow` | `boolean` | `false` | Shows an arrow that points at the active trigger. |
| `backdrop` | `boolean` | `false` | Dims the page behind the open popup; a click on it closes the menu. |
| `container` | `object \| string` | `undefined` | Teleport container element or selector. |
| `keepMounted` | `boolean` | `true` | Keeps the popup mounted while it is closed. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `NavigationMenuValue \| undefined` | `undefined` | `update:modelValue` | Open item via `defineModel`; `null` closes every panel. While unbound (`undefined`) the menu is uncontrolled and starts at `defaultValue`. The event carries a second argument, `eventDetails: unknown`, describing what caused the change. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values: `open` | `closed`, on the root, the list, each trigger chevron, the content, the popup and the backdrop (no `data-open` / `data-closed`)
- `data-side` on the viewport's positioner and arrow: `top` | `bottom` | `start` | `end`, the side after flipping
- `data-align` on the viewport's positioner and arrow: `start` | `center` | `end`

## Accessibility

- Keyboard map: `Tab` moves between triggers and links of the bar. On a trigger, `Enter`/`Space` toggle its panel; `ArrowRight`/`ArrowLeft` move to the next/previous trigger and wrap (swapped under RTL), and `Home`/`End` move to the first/last item of the bar; on a closed bar they only move focus, and while a panel is open it moves with them to the trigger they land on (a plain link closes it); `ArrowDown` opens the panel and focuses its first entry; `Escape` closes an open panel. Inside a panel, `ArrowDown`/`ArrowUp` move between entries and wrap and `Home`/`End` jump to the first/last entry, except in a field (a text input, textarea, select, combobox or spinbutton), which keeps its own keys; `Tab` on the trigger of an open panel moves into it, `Shift+Tab` on the first entry returns to the trigger, `Tab` on the last entry closes the panel and moves on to the next trigger, and `Escape` closes the panel and returns focus to its trigger. Focus moving to anything outside the menu and its panel closes the open panel. An arrow, `Home` or `End` pressed with `Alt`, `Ctrl` or `Meta` is left to the browser (`Alt+ArrowLeft` is Back).
- ARIA: the root is a `nav` landmark. A panel trigger is a disclosure button: `aria-expanded` reflects its panel and, while open, `aria-controls` names the panel (`role="region"`, labelled by its trigger through `aria-labelledby`); it carries no `aria-haspopup`, since the panel is navigation, not a menu. A link trigger carries `aria-current="page"` when `active`.
- Pointer input: a mouse hovers to open (hover-intent `delay`, `close-delay`) and a click on a trigger opened by hover keeps its panel open, as with Radix. A touch or pen press ignores every hover handler of the triggers and the panel (`pointerenter` and `pointerleave` fire on touch too), so a tap on a panel trigger toggles its panel open and closed, a tap on another trigger switches, and a tap outside or on a panel link closes it. A press on the open trigger is not an outside press.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the trigger caret points down and does not mirror.
- Arrow: the popup arrow is a rotated square that hides two of its borders through logical utilities (`border-e-0`, `border-s-0`); under `rtl` it also flips on its inline axis (`rtl:-scale-x-100`), so the visible corner still points at the trigger.
- Keyboard: on a horizontal menu `ArrowRight`/`ArrowLeft` move to the next/previous trigger, swapped under `dir="rtl"` (`useDirection` passed to the root composable); vertical menus keep `ArrowDown`/`ArrowUp`.
- Motion: the content slides in from the side the pointer came from; the forward/back direction is computed in reading order, so under `rtl` moving to a later trigger slides from the start edge.
- Placement: the shared `usePlacement` engine resolves `side` and `align` against the direction, so under `rtl` `side="start"` opens on the right and `align="start"` lines the popup up with the trigger's right edge; `alignOffset` moves away from the aligned edge in both directions.
- Teleported content: the `NavigationMenu.Viewport` portal binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the main navigation of a site, composed from the primitives in a site bar: "Solutions" and "Products" open their panels in the shared portal viewport, laid out in columns of entries with an icon, a title and a description, and "Pricing" and "Contact" are plain link triggers. Hover, tap or focus a trigger to open it; on a touch screen a tap opens the panel and a second tap closes it. Below the sm breakpoint (40rem) "Contact" moves from the bar into the "Products" panel, so the row never wraps and the link stays one tap away.

File: `examples/navigation-menu/default.vue`

### States

#### Active page

Use `active-key` on the root to mark the page you are on: "Pricing" carries `aria-current="page"` and the active look, with no `active` prop on its link. Moving `active-key` to "functions" would mark that entry inside the Products panel instead; each item compares its own value, so only the two items that change re-render.

File: `examples/navigation-menu/active-page.vue`

### Compositions

#### From data

Use it when the menu comes from data: an array of menus, each with a value, a label and its entries, and an array of plain links. A `v-for` renders each menu as an item with a trigger and a panel of entries, and each link as a link trigger, so adding an entry is a line in the array.

File: `examples/navigation-menu/from-data.vue`
