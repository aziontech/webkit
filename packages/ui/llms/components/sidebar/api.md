# Sidebar API

> The sections of [Sidebar](../sidebar.md) this page holds in full: how it works, props, events and slots, the API of each part.

## Overview

It also owns **the rail gesture**: sizing the sidebar by dragging its trailing edge, and collapsing it out of the layout entirely. It belongs here, not in each shell: the interaction is not small (a pointer drag that crosses the collapse boundary continuously, a keyboard equivalent, token-derived bounds, a phase-aware transition, an affordance that brings a collapsed rail back), every app with a sidebar wants the same one, and two shells re-implementing it drift apart. Both halves are **opt-in and independent**: `resizable` adds the drag, `collapsible` adds the collapse trigger. The edge affordance that brings the rail back comes with either, because a drag past the minimum or a double-click on the handle collapses a `resizable` rail too. `collapsible="icon"` collapses to an **icon rail** instead of leaving the layout, `collapsible="column"` narrows the sidebar to nothing beside a bar its host keeps, and `shortcut` adds the Ctrl+B / Cmd+B toggle. With neither set the host owns the width, as before, so existing consumers are unaffected.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name for the navigation landmark. Empty uses the locale catalog (`Sidebar`). |
| `resizable` | `boolean` | `false` | Adds the drag handle on the trailing edge; dragging past the minimum collapses the rail. |
| `collapsible` | `boolean \| SidebarCollapsible` | `false` | How the sidebar collapses. `true` or `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back) and `'icon'` keeps an icon rail, both with a collapse trigger. `'column'` narrows it to nothing with no trigger of its own: the host toggles it. |
| `shortcut` | `boolean` | `false` | Lets Ctrl+B / Cmd+B toggle `open` while the sidebar is collapsible. Ignored while focus is in an editable field. |
| `minWidthToken` | `string` | `'--container-3xs'` | Theme container token the sized width is clamped up to, read off the document at runtime. |
| `maxWidthToken` | `string` | `'--container-sm'` | Theme container token the sized width is clamped down to, read off the document at runtime. |
| `collapseAriaLabel` | `string` | `''` | Accessible name for the collapse trigger. Empty uses the locale catalog (`Collapse sidebar`). |
| `expandAriaLabel` | `string` | `''` | Accessible name for the control and the grab bar that bring a collapsed rail back. Empty uses the locale catalog (`Expand sidebar`). |
| `resizeAriaLabel` | `string` | `''` | Accessible name for the drag handle separator. Empty uses the locale catalog (`Resize sidebar`). |

Two-way values (`v-model:open`, `v-model:width`) are in [v-model](../sidebar.md#v-model).

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | { rail: boolean } | The navigation. `rail` is true while the sidebar is collapsed to its icon rail. |
| `header` | { rail: boolean } | Named slot. Use `rail` to compact the content in the icon rail. |
| `secondary` | { rail: boolean } | Named slot. Pinned content between the navigation and the footer band, such as plan usage and announcements. It does not scroll with the navigation, so keep it short; use `rail` to swap it for a compact control in the icon rail. |
| `footer` | { rail: boolean } | Named slot. The collapse trigger renders after this content in the same row, under one full-width separator, so a profile block and the trigger read as one footer. In the icon rail the row stacks and the trigger becomes the expand button. |

The compound `@aziontech/ui/sidebar` (its `index.ts`) attaches every part for dot-notation: `Sidebar.Header`, `Sidebar.Footer`, and `@aziontech/ui/sidebar-root` is the standalone, tree-shakeable root with nothing attached. The flat sub-component paths below keep working.

`Sidebar` does not import `SidebarMenu` and `SidebarMenu` does not import `Sidebar`. Two things pass between them: the ring-offset surface below, and the sidebar context (`SidebarInjectionKey`, read with `inject(…, null)` so a `SidebarMenu` outside a sidebar is unaffected), which tells the menu rows whether the sidebar is an icon rail, which side their tooltips open on, the `Tooltip` component to wrap a rail row in (handed down so `SidebarMenu` bundles no tooltip of its own), and how to expand it.

`./sidebar` also exports `useSidebarContext` and the `SidebarContext` type, so an app can write its own rail-aware part; the composable throws outside `<Sidebar>`.

## Sidebar.Header

Import: `import SidebarHeader from '@aziontech/ui/sidebar-header'`

Public sub-component `sidebar-header`.

## Sidebar.Footer

Import: `import SidebarFooter from '@aziontech/ui/sidebar-footer'`

Public sub-component `sidebar-footer`.
