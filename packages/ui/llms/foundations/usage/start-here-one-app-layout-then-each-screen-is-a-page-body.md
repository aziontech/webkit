# Using Azion UI in an app: Start here: one app layout, then each screen is a page body

> Part of [Using Azion UI in an app](../usage.md).

The chrome is composed **once**, in `App.vue` around `RouterView` (or in the one parent route component around the routes that share it, when sign-in or a focused create renders without it, as the `create --template app` starter's `console-shell-page.vue` does), from the layout of the surface:

```vue App.vue
<script setup>
  import ConsoleLayoutRoot from '@aziontech/ui/console-layout-root'
  import { navigation } from './navigation'
</script>

<template>
  <ConsoleLayoutRoot
    :navigation="navigation"
    :breadcrumbs="$route.meta.breadcrumbs ?? []"
    :account="{ name: 'Jane Doe', email: 'jane.doe@example.com' }"
  >
    <RouterView />
  </ConsoleLayoutRoot>
</template>
```

- **Console:** `ConsoleLayout`: navigation rows `{ id, label, icon, href }` (an in-app `href` is followed with the app's router, no `@navigate` wiring needed) and the active row follows the route; `actions`, `account-menu`, `search`, `header-leading`, `breadcrumbs`, `notifications` and `tools` slots. A page opens the shared palette with `useConsoleLayout().openSearch()` (`@aziontech/ui/use-console-layout`); a body that also renders on its own calls `useConsoleLayout({ optional: true })`, which returns `null` outside a layout. Bind `v-model:navigation-open` to persist the rail or to offer `Collapse sidebar` in the palette (`search` slot + `@search-select`). A page sets its own trail, control crumb included, with `ConsoleLayout.Breadcrumb`, and a full-height workspace puts `data-layout-fill` on its root (never `calc(100dvh - …)`).
- **Site:** `SiteLayout`: `navigation` and `footer` are the `SiteHeaderSection` and `SiteFooterSection` data. The site is dark: `<html data-theme="dark">`. `SiteFooterSection` binds its language select (the compact `LanguageSelect`, round flag and language tag; `languages` are BCP 47 tags) with `v-model:language`; switch the locale from that value.
- **Docs:** `DocLayout`: the docs tree, section links, `outline-groups`, and `actions`, `navigation-footer`, `aside`, `footer` slots. The document scrolls. The page feeds the "On this page" rail by itself: every `DocHeading` with an `anchor` (level 2 or 3) and every `DocChangelogEntry` registers with the layout, in document order, so App.vue passes nothing per page and a page never renders `DocLayout`; a page with no anchored heading (the docs home) shows no outline rail and no `aside`. A drill row (`type: 'drill'`) opens in place and the rail's Back reads `Back to Docs` (`rootLabel` renames it); never add a hand-made Back row.

The shell blocks (`shell/shell-console`, `shell/shell-site`, `shell/shell-docs`) are these layouts with the real navigation. Keep the copy where `npx @aziontech/ui add shell/shell-console` writes it, and as it is (`check --strict` fails a moved or edited copy): render it once from `App.vue` (or from one parent route component), pass your navigation and account through its props, and put `<RouterView />` in its default slot. A demo flow already does this in its `console-shell-page.vue`. A page never renders its own `<main>`, `AppLayout`, `Sidebar`, `AppHeader`, `SiteHeaderSection`, `SiteFooterSection` or `Command`. Every platform block is a page body; the one exception is a screen with no rail: a create flow (`create/*`, headed by the `top-bar/top-bar-creation` bar) or a signed-out screen (`auth/auth-sign-in`): route it outside the layout (a route meta `App.vue` reads), and it keeps its own bar and `<main>` (`azion-ui-navigation`). An app with two surfaces (a marketing site and its docs) does the same: `App.vue` picks `SiteLayout` or `DocLayout` from a route meta (`meta: { layout: 'docs' }`) around one `RouterView`, and every page stays a body. The `shell/shell-docs` variants are such bodies: `azion-ui add shell/shell-docs --variant Article` copies the shell (your App.vue or docs layout) and the page side by side.
