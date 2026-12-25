# Navigation Menu API

> The sections of [Navigation Menu](../navigation-menu.md) this page holds in full: the API of each part.

Every part is attached to the compound (`NavigationMenu.List`, …) and importable on its own as `@aziontech/ui/navigation-menu-<part>`; `@aziontech/ui/navigation-menu-root` is the root file (`navigation-menu.vue`) alone.

- `parts/`: private, not exported: `navigation-menu-portal.vue`, `navigation-menu-positioner.vue`, `navigation-menu-popover.vue`, `navigation-menu-arrow.vue`, `navigation-menu-backdrop.vue` and `navigation-menu-viewport-frame.vue`, the pieces the `Viewport` composes. A root list writes the position of its sliding highlight from a watcher, not from its render, so hovering a trigger or moving the active link never re-renders the list and its items.

`./navigation-menu` also exports `useNavigationMenuContext` (with its `UseNavigationMenuContextReturn` type) and the `NavigationMenuContext` type, so an app can write its own part that opens, closes or reads the menu; the composable throws outside `<NavigationMenu>`. Triggers and plain links register with the shared item registry (`useItemRegistry`), which keeps the bar in document order for the arrow keys.

## NavigationMenu.List

Import: `import NavigationMenuList from '@aziontech/ui/navigation-menu-list'`

Public sub-component `navigation-menu-list`; `show-highlight` (default `true`) shows the sliding highlight on the root horizontal list; the highlight measures its item again when the list or one of its items resizes, an item is added or removed, or the text direction of its subtree changes, so it stays on its item after a switch to right-to-left. At rest it sits on the current page's link (`active` or `activeKey`): it returns there when the pointer leaves the bar or a panel closes, and hides when no link of the list is current.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `undefined` | Group heading for column lists inside content panels. |
| `prefix` | `string` | `''` | Optional marker rendered before the group heading. |
| `href` | `string` | `''` | When set, the group heading is itself a link to the section's own page. |
| `showHighlight` | `boolean` | `true` | Shows the sliding highlight on the root horizontal list. |

## NavigationMenu.Item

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

## NavigationMenu.Trigger

Import: `import NavigationMenuTrigger from '@aziontech/ui/navigation-menu-trigger'`

Public sub-component `navigation-menu-trigger`. A panel trigger (no `href`) renders a trailing `az az-chevron-down` in an `aria-hidden` span (`__icon`) whose `data-state="open|closed"` follows its panel and turns 180° when open; a link trigger (`href`) has no chevron.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | `''` | Renders as a plain link when set. |
| `active` | `boolean` | `false` | Marks the link as the current page. |
| `closeOnClick` | `boolean` | `false` | Closes the menu when the link is clicked. |

## NavigationMenu.Content

Import: `import NavigationMenuContent from '@aziontech/ui/navigation-menu-content'`

Public sub-component `navigation-menu-content`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `keepMounted` | `boolean` | `false` | Keeps content mounted when closed. |

## NavigationMenu.Link

Import: `import NavigationMenuLink from '@aziontech/ui/navigation-menu-link'`

Public sub-component `navigation-menu-link`, reached as `NavigationMenu.Link`: a top-level link of the bar (`href`, `active`, `close-on-click`) that renders the same anchor as a trigger with an `href`. Attributes it does not declare still flow to the trigger it renders, so a `NavigationMenu.Link` written as a panel trigger keeps working.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | `''` | Destination URL of the link. |
| `active` | `boolean` | `false` | Marks the link as the current page. |
| `closeOnClick` | `boolean` | `false` | Closes the menu when the link is clicked. |

## NavigationMenu.Viewport

Import: `import NavigationMenuViewport from '@aziontech/ui/navigation-menu-viewport'`

Public sub-component `navigation-menu-viewport`, the one overlay that hosts every panel. It teleports (`container`, default `body`; `keep-mounted`, default `true`), places the popup on the active trigger and renders the popup surface with the shared panel frame. Props: `side?: NavigationMenuSide` (`top | bottom | start | end`, logical: `start`/`end` follow the reading direction; default `'bottom'`), `align?: NavigationMenuAlign` (`start | center | end`, default `'center'`; on `top`/`bottom`, `start`/`end` follow the reading direction too), `sideOffset?: number` (default `8`), `alignOffset?: number` (default `0`), `arrowPadding?: number` (default `8`), `collisionPadding?: NavigationMenuCollisionPadding` (default `8`), `sticky?: boolean` (default `false`), `trackAnchor?: boolean` (default `true`, keeps the popup on the active trigger; `false` keeps it on the trigger it first opened from until it closes), `variant?: NavigationMenuPopoverVariant` (`default | contrast`, default `'default'`, the popup surface), `arrow?: boolean` (default `false`, an arrow pointing at the trigger), `backdrop?: boolean` (default `false`, a dimmed layer behind the popup; a click on it closes the menu), `container?: object | string` (default `undefined`), `keepMounted?: boolean` (default `true`). Attributes it does not declare (`id`, `data-*`, `aria-*`, listeners, `style`) land on the popup.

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
