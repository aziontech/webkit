# Sidebar

> Helps users move between views or sections. Composable application sidebar with optional header and footer regions; navigation content scrolls inside a built-in `ScrollArea`. It also owns **the rail gesture**: sizing the sidebar by dragging its trailing edge, and collapsing it out of the layout entirely. That belongs here rather than in each shell: the interaction is not a small one (a pointer drag that crosses the collapse boundary continuously, a keyboard equivalent, token-derived bounds, a phase-aware transition, and an affordance that brings a collapsed rail back), and every app that has a sidebar wants the same one. Two shells re-implementing it is how the two drift apart. Both halves are **opt-in and independent**: `resizable` adds the drag, `collapsible` adds the collapse trigger and the edge affordance. `collapsible="icon"` collapses to an **icon rail** instead of leaving the layout, `collapsible="column"` narrows the sidebar to nothing beside a bar its host keeps, and `shortcut` adds the Ctrl+B / Cmd+B toggle. With neither set the component renders exactly as it always has, with the host owning the width: every existing consumer is unaffected.

- Import: `import SidebarRoot from '@aziontech/ui/sidebar-root'`
- Compound import (dot notation, not tree-shakeable): `import Sidebar from '@aziontech/ui/sidebar'`
- Category: layout · Surface: app · Structure: composition
- API as JSON: [sidebar.json](sidebar.json)

## When to use

- Use Sidebar only when not using ConsoleLayout, which already renders the rail; put a SidebarMenu inside it.
- The persistent navigation column of an app shell, with an optional header (brand, workspace switcher) and footer (profile, settings) around a scrolling `SidebarMenu`.
- The user should be able to resize the rail by dragging its trailing edge (`resizable`) or take it out of the layout and bring it back (`collapsible`).
- Wide work surfaces where the navigation should shrink to its icons rather than disappear (`collapsible="icon"`), so a destination stays one click away.
- The second level of a two-bar navigation, beside an icon bar that never collapses (`collapsible="column"`): the bar holds the toggle, the sidebar only narrows away and comes back.
- The rail's size or collapsed state must survive navigation or reloads: bind `v-model:width` and `v-model:open` and persist them in the app.

## Do

- Put a `SidebarMenu` with `role="presentation"` in the default slot; the sidebar already renders the `nav` landmark and its `aria-label` (default `'Sidebar'`) names the region.
- Group the rows with `SidebarMenu.Group`; the sidebar has no group part of its own.
- Without `resizable` or `collapsible`, size the rail with a width class on the root; with either set, the sidebar owns the width and clamps it between `min-width-token` and `max-width-token`.
- When the sidebar is revealed after mount (for example leaving a mobile layout where it was hidden), call the exposed `measure()` so the rail does not keep a zero width.
- Keep the profile block in the `footer` slot; with `collapsible`, the collapse trigger renders in the same footer row.
- With `collapsible="icon"`, give every top-level `SidebarMenu.Item` and drill `SidebarMenu.SubTrigger` an icon: rows without one (and inline sub-menus) step aside in the rail. Use the `{ rail }` slot scope to compact header and footer content (an avatar without the name).
- Turn on `shortcut` for one sidebar per page only; Ctrl+B / Cmd+B is a page-wide key.

## Don’t

- Adjacent work areas the reader resizes (editor beside a preview, a terminal under it): use `resizable`.
- Horizontal top-level navigation with dropdown panels: use `navigation-menu`.
- A temporary panel that slides over the page: use `drawer`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [sidebar-menu](sidebar-menu.md): the navigation rows, groups and drill levels that go in the sidebar's default slot.
- [resizable](resizable.md): draggable splits between content regions; the sidebar's rail gesture is for navigation only.
- [app-header](app-header.md): the top bar that usually sits above the sidebar in an app shell.
- [console-layout](console-layout.md): the console layout template that composes the header, the sidebar and the page.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | false | Accessible name for the navigation landmark. Empty uses the locale catalog (`Sidebar`). |
| `resizable` | `boolean` | `false` | false | Adds the drag handle on the trailing edge; dragging past the minimum collapses the rail. |
| `collapsible` | `boolean \| SidebarCollapsible` | `false` | false | How the sidebar collapses. `true` or `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back) and `'icon'` keeps an icon rail, both with a collapse trigger. `'column'` narrows it to nothing with no trigger of its own: the host toggles it. |
| `shortcut` | `boolean` | `false` | false | Lets Ctrl+B / Cmd+B toggle `open` while the sidebar is collapsible. Ignored while focus is in an editable field. |
| `minWidthToken` | `string` | `'--container-3xs'` | false | Theme container token the sized width is clamped up to, read off the document at runtime. |
| `maxWidthToken` | `string` | `'--container-sm'` | false | Theme container token the sized width is clamped down to, read off the document at runtime. |
| `collapseAriaLabel` | `string` | `''` | false | Accessible name for the collapse trigger. Empty uses the locale catalog (`Collapse sidebar`). |
| `expandAriaLabel` | `string` | `''` | false | Accessible name for the control and the grab bar that bring a collapsed rail back. Empty uses the locale catalog (`Expand sidebar`). |
| `resizeAriaLabel` | `string` | `''` | false | Accessible name for the drag handle separator. Empty uses the locale catalog (`Resize sidebar`). |
| `open` | `boolean` | `true` | false | Two-way value (`v-model:open`). |
| `width` | `number \| null` | `null` | false | Two-way value (`v-model:width`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | { rail: boolean } | The navigation. `rail` is true while the sidebar is collapsed to its icon rail. |
| `header` | { rail: boolean } | Named slot. Use `rail` to compact the content in the icon rail. |
| `secondary` | { rail: boolean } | Named slot. Pinned content between the navigation and the footer band, such as plan usage and announcements. It does not scroll with the navigation, so keep it short; use `rail` to swap it for a compact control in the icon rail. |
| `footer` | { rail: boolean } | Named slot. The collapse trigger renders after this content in the same row, under one full-width separator, so a profile block and the trigger read as one footer. In the icon rail the row stacks and the trigger becomes the expand button. |

## Sub-component imports

- `@aziontech/ui/sidebar-header`
- `@aziontech/ui/sidebar-footer`

## Sub-components

The compound `@aziontech/ui/sidebar` (its `index.ts`) attaches every part for dot-notation:
`Sidebar.Header`, `Sidebar.Footer`, and `@aziontech/ui/sidebar-root` is the
standalone, tree-shakeable root with nothing attached. The flat sub-component paths below keep
working.

- `sidebar-footer.vue`: Public sub-component `sidebar-footer`.
- `sidebar-header.vue`: Public sub-component `sidebar-header`.

`Sidebar` does not import `SidebarMenu` and `SidebarMenu` does not import `Sidebar`. Two things pass between
them: the ring-offset surface below, and the sidebar context (`SidebarInjectionKey`, read with
`inject(…, null)` so a `SidebarMenu` outside a sidebar is unaffected), which tells the menu rows whether
the sidebar is an icon rail, which side their tooltips open on, the `Tooltip` component to wrap a rail row in (handed down so
`SidebarMenu` bundles no tooltip of its own), and how to expand it.

`./sidebar` also exports `useSidebarContext` and the `SidebarContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own rail-aware part; the composable throws outside `<Sidebar>`.

## v-model

| Model           | Type             | Default | Emits          | Notes                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------- | ---------------- | ------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open`  | `boolean`        | `true`  | `update:open`  | Whether the rail is in the layout. `false` collapses it: out of the layout (`collapsible` `true` / `'offcanvas'`), down to its icon rail (`'icon'`) or to a column of zero width (`'column'`) — by the trigger, the drag crossing the snap boundary, the keyboard nudge, or a double-click on the handle. Same name as shadcn's Sidebar `open`; the layouts that compose it call the same state `navigationOpen`. |
| `v-model:width` | `number \| null` | `null`  | `update:width` | The sized width in px, already clamped to the token bounds and emitted continuously during a drag. `null` means _not sized yet_: the sidebar seeds it from its own natural width on mount, after which the gesture owns it. px is the model's native unit because it is the outcome of a pointer gesture; the **bounds** come from tokens (`minWidthToken` / `maxWidthToken`).                                    |

Every model is inert unless `resizable` or `collapsible` is set. With neither, no inline width is
applied and the host's own `class="w-[280px]"` governs exactly as before. The models are declared
with `defineModel`, so their `update:*` events are not hand-declared.

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state="closed"` on the root while the rail is collapsed (out of the layout, or down to the icon rail), `data-state="open"` otherwise
- `data-rail` on the root, the panel and the `secondary` region while `collapsible="icon"` and
  collapsed; the rail stays in the layout with a `var(--size-14)` content column beside its 1px
  border, is **not** `inert` or `aria-hidden`, renders no edge affordance, and its footer
  trigger becomes `__expand` (`Expand sidebar`, `medium` in the rail). Menu rows inside it
  carry `data-rail` too: labels become screen-reader-only and move into a `Tooltip`, tags and group
  labels step aside, rows without an icon and inline sub-menus are hidden. `data-rail` lags the
  model on a collapse: it is set once the column has finished narrowing, so the full layout fades
  out before the rail layout takes its place, and it is cleared at once on an expand.
- `data-collapsing` on the root and the panel while an icon rail narrows, before `data-rail` lands,
  and while a column (`collapsible="column"`) narrows to nothing: internal only (see Motion &
  Animations); not a documented consumer styling hook.
- Column (`collapsible="column"`): collapsed, the root is `data-state="closed"`, `inert` and zero
  wide, with no trailing border once the column has closed; it never carries `data-rail`. No
  `__collapse`, `__expand` button or footer band is rendered. With `resizable`, `__expand-handle` is a
  `role="separator"` on the collapsed edge, a sibling of the root, rendered only while collapsed.
- `data-entering` on the panel while the layout that just took over (the rail after a collapse, the
  full layout after an expand) fades in: internal only; not a documented consumer styling hook.
- `data-resizing` on the root and on the handle while a pointer drag is in flight
- `data-preview` on the collapsed edge zone while it is showing the rail's preview sliver
- `data-state` / `data-resizing` / `data-preview` are **reported state, not the motion
  driver**: the collapse/expand animation itself runs off the panel's own `data-state` (see
  Motion & Animations), so these attributes exist for consumer styling hooks and for tests, not
  because the component's own CSS depends on them for that transition.
- `data-hydrated` on the root once Vue has mounted: internal only (switches the native
  `resize: horizontal` pre-hydration fallback back off in favor of the JS-driven handle); not a
  documented consumer styling hook.
- `data-settled` on the root and on the panel two frames after mount: internal only (gates the
  rail's motion off until then, so a state restored at mount lands in place; see Motion &
  Animations); not a documented consumer styling hook.
- `data-leaving` on the root while an off-canvas rail's panel slides out, before the width drops:
  internal only (see Motion & Animations); not a documented consumer styling hook.
- `data-state="closed"` on the panel (`__panel`) whenever the rail is collapsed (`!open`), **including
  during a drag**, `data-state="open"` otherwise; absent when the rail can neither collapse nor resize.
  It is the motion driver; the root's `data-state` is the committed, reported state (gated on
  `!resizing`, like `inert`).
- Region testids derived from the root: `__panel` (the fixed-width inner panel), `__header`, `__nav`, `__scroll`, `__secondary`, `__footer`, `__collapse` (the
  trigger), `__handle` (the drag separator), `__expand-zone` (the collapsed
  off-canvas edge), `__expand` (the expand button, in the zone or the icon rail's footer) and
  `__expand-handle` (the separator on a collapsed column's edge)
- A collapsed offcanvas rail carries `inert`, which also removes it from the accessibility tree, so it holds no tab stops while it is out; an icon rail keeps its rows reachable
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, `shortcut` does nothing: Ctrl+B / Cmd+B is not bound and `aria-keyshortcuts` is dropped; the toggle buttons and the resize handle's arrow keys keep working.

## Accessibility

- Landmarks: the root is the `<nav>` landmark, named by `ariaLabel` (default `Sidebar`), so the header (brand, workspace switcher), the scrolling navigation, the footer (account, collapse) and the resize handle all sit inside one landmark and axe's `region` rule finds nothing outside it (F12-KF-3); the scroll region inside it (`__nav`) is a plain `div`. While an `offcanvas` rail is collapsed, the strip that brings it back is a `<nav>` with the same name (the rail itself is `inert` then, so only one is in the accessibility tree). The sidebar never adds an unnamed or duplicate `complementary` landmark.
- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable.
  The **scroll viewport is not a tab stop** (`tabindex="-1"` on the built-in `ScrollArea`): a scroll
  region needs one only when nothing inside it is focusable, and this one holds a `SidebarMenu` of rows,
  so `Tab` reaches the first row directly instead of the box around it.
  The region also keeps `var(--spacing-2xs)` of padding (and the same as `scroll-padding`) inside
  the clip, because the first row's focus ring (`ring-2` over `ring-offset-2`) reaches 4 px past the
  row and a viewport flush against it would cut the ring off.
  The **drag handle is a focusable `role="separator"`** with an inset focus ring (`focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--ring-color)`), inset because the rail clips anything drawn past its edge, so the gesture has a keyboard equivalent:
  `ArrowLeft` / `ArrowRight` nudge the width, `ArrowLeft` past the snap boundary collapses, and
  `ArrowRight` from the collapsed splitter brings the rail back. Pointer-wise that same collapsed
  splitter is click-to-restore as well as drag-to-size, so the edge is never a drag-only control.
  The same holds for an icon rail: a click on its handle expands the sidebar, and a press that
  moves less than 3px counts as that click, not as a drag.
  Right-to-left: the rail sits on the inline start, so in an `rtl` subtree the keys and the drag
  mirror (`ArrowLeft` and a leftward drag widen it, `ArrowRight` narrows it), the expand affordance
  slides in from the right, and its tooltip opens on the left.
- **Shortcut** (`shortcut`): Ctrl+B / Cmd+B toggles `open` from anywhere on the page, except
  while focus is in an input, a textarea, a select or a contenteditable host, and not when another
  handler already called `preventDefault`. The collapse and expand triggers announce it with
  `aria-keyshortcuts="Control+B Meta+B"`.
- **Icon rail** (`collapsible="icon"`): every row keeps its label as its accessible name (visually
  hidden, not removed) and shows it in a `Tooltip` on hover and focus, opening toward the inline
  end (`right`, `left` under `rtl`). Activating a drill row in the rail expands the sidebar first.
- **Column** (`collapsible="column"`): the collapsed sidebar is `inert`, and the host's own toggle
  is the control that brings it back, so it carries the name and `aria-expanded`. With `resizable`
  the separator on the collapsed edge is focusable, named `Expand sidebar by dragging`, reports
  `aria-valuenow="0"`, and expands on `ArrowRight` or a press, so the pull is never drag-only.
- ARIA: root uses appropriate roles (`button`, `dialog`, `status`, etc.) per sub-component. Each
  separator is named (`resizeAriaLabel` / `expandAriaLabel`) because a bare separator announces
  nothing about what it sizes; the collapse trigger is named by `collapseAriaLabel`.
- A focusable `role="separator"` is a **window splitter**, so both separators report their position:
  `aria-valuenow` (the sized width in px, `0` while collapsed), `aria-valuemin="0"` and
  `aria-valuemax` (the resolved `maxWidthToken`). `aria-valuemin` is `0` rather than the minimum
  width token because collapsed is a real position of this splitter: the rail never rests between
  1 px and the minimum, and reporting the token bound would put the collapsed position outside the
  range the control announces. Without these, `axe` reports `aria-required-attr` and a screen reader
  announces a separator carrying no information at all.
- A **collapsed rail carries `inert`**, which also removes it from the accessibility tree: the content is still mounted so its width
  can animate, and it must not be reachable while it is out of the layout. That is why the control
  that brings it back is a sibling of the rail rather than inside it.
- The collapsed state that drives the motion is a `data-state` attribute on the panel, not a form
  control, so the rail holds no hidden input for a screen reader or a form to find; the one control
  is the `IconButton` trigger.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states; the width /
  transform / opacity transition is dropped entirely under `prefers-reduced-motion`.
- Touch target ≥40×40 px where the control is interactive. The drag handle is a **justified
  deviation**: it is a `var(--spacing-xs)`-wide edge strip, which is the target a pointer resize
  wants, and it is not the only route: the trigger, the keyboard nudge, and double-click all reach
  the same state, so no capability depends on hitting it.

## Right-to-left

- The sidebar sits on the inline start; logical utilities (`border-e`, `start-0`, `ps-`/`pe-`) mirror
  it under `dir="rtl"`.
- The drag and the arrow keys mirror (`logicalArrowKey`); the expand affordance slides in from the
  right, and every tooltip (the expand button, the icon-rail rows) opens on the left.
- The collapse / expand glyphs (`az-panel-left-close` / `az-panel-left-open`, a framed side panel
  with a chevron toward where it moves) are directional icons: `@aziontech/ui/styles` mirrors them
  under `dir="rtl"`, so the chevron still points to the inline start when collapsing.

## Internationalization

- All strings come from the locale catalog (`sidebar.label`, `sidebar.collapse`, `sidebar.expand`,
  `sidebar.resize`, `sidebar.expandByDragging`) and each has an `*AriaLabel` prop override. The icon
  rail adds no string: its tooltips show the consumer's own row labels.
- Labels truncate with an ellipsis at full width; in the rail the label lives in the tooltip, which
  wraps at `--container-3xs`.

## Responsive

- The sidebar is a column of an app shell; below `md` the shell hides it or turns it into a drawer
  (`app-layout` / `console-layout` own that, not the sidebar). Call `measure()` when it is revealed
  after mount.
- The icon rail is a fixed `var(--size-14)` column at every width; resizing is suspended while it is
  collapsed and the drag from the rail grows it back past the minimum.
- A column (`collapsible="column"`) is zero wide while collapsed at every width; in a drawer the
  host turns the mode off (`collapsible` `false`), as it does for the other modes.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for the navigation rail of a console: a header whose `SearchTrigger` opens a ⌘K palette, grouped navigation composed with `SidebarMenu`, and a footer carrying the account identity and its menu. The navigation scrolls inside the built-in `ScrollArea` while the header and footer stay put. `SidebarMenu` takes `role="presentation"` because the sidebar is already the `<nav>` landmark; it drops its accessible name with the role, so the region has exactly one name. Expand "Functions" for a level that opens in place behind the indent rail; activate "Settings" for a drill level that replaces the menu.

File: `examples/sidebar/default.vue`

### Content

#### With secondary

Use the `secondary` slot for content that must stay in view however long the menu is, such as a usage card with a progress bar and an upgrade action: it is pinned between the navigation and the footer band and does not scroll with the navigation. The slot receives `{ rail }`: in the icon rail the card gives way to one button whose tooltip carries the same figure. Collapse the sidebar (Ctrl+B or Cmd+B) to see the column narrow while the full layout fades out and the rail fades in.

File: `examples/sidebar/with-secondary.vue`

### Behavior

#### Resizable

Use `resizable` with `collapsible` when the reader should size the rail or hide it. Drag the trailing edge to size it between `--container-3xs` and `--container-sm`; keep pulling past the minimum and it drops out of the layout, keeping the width it had for when it comes back. The handle is a focusable separator that reports its position, so arrows nudge it and `ArrowLeft` past the boundary collapses; double-click does too. The collapse trigger sits at the bottom, trailing the account row so the two read as one footer. While collapsed the rail is `inert` and `aria-hidden` (it stays mounted so its width can animate), which is exactly why the way back is a sibling. Collapse it, then rest the pointer on the left edge: the rail previews itself back in to `--size-10` and the page morphs with it, with the grab bar and the expand button on top of the sliver. The zone grows to the sliver so it never slips out from under the pointer, and the sliver stays `inert`: it shows you the way back, the button takes it. The rail sits in `AppLayout`: when the layout is narrower than 768px it moves into a navigation drawer that the header's menu button opens, with the gesture off.

File: `examples/sidebar/resizable.vue`

#### Icon rail

Use `collapsible="icon"` when a collapsed sidebar should stay in the layout as a `--size-14` icon rail instead of leaving it. Each row keeps its icon, its label moves into a `Tooltip` on hover and focus (and stays the accessible name), group labels and rows without an icon step aside, and the footer trigger turns into the expand button. `shortcut` lets Ctrl+B or Cmd+B toggle the rail; the slots receive `{ rail }` so the footer drops the account name while collapsed. The rail sits in `AppLayout`: when the layout is narrower than 768px it moves into a navigation drawer that the header's menu button opens, with the gesture off.

File: `examples/sidebar/icon-rail.vue`

#### Column

Use `collapsible="column"` when the sidebar is the second level beside a bar its host keeps: collapsed, its column narrows to nothing while the content fades, and it renders no trigger and no edge preview of its own, so the host toggles `v-model:open` (here a button in the bar). With `resizable`, dragging the edge below the minimum keeps following the pointer while the content fades, past the threshold a release collapses it, and a separator stays on the collapsed edge: drag it to pull the sidebar back out, or press it, or `ArrowRight` on it, to expand. Give the sidebar a positioned wrapper (`relative`), which is where that separator sits.

File: `examples/sidebar/column.vue`
