# App setup

What the app entry holds, once: the styles, the icons, the Vite plugin, the provider, the toasts, the
theme and the router wiring. `create` and `init` write most of it; check what is there before adding.

## App entry

```ts main.ts
// src/main.ts
import './azion-ui.css' // the theme, the fonts and the Azion UI files this app imports
import '@aziontech/icons'
```

`src/azion-ui.css` imports `./azion-ui.sources.css`, one `@source` per Azion UI file the app imports, so
the stylesheet holds only the classes of the components you use. A bare `import '@aziontech/theme'`
compiles no component class: the components render unstyled.

```ts vite.config.ts
import vue from '@vitejs/plugin-vue'
import azionUi from '@aziontech/ui/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [vue(), azionUi()] })
```

`azionUi()` also keeps `@aziontech/ui` out of Vite's dev pre-bundle (`optimizeDeps.exclude`). The
package holds app-wide singletons (the toast store, the leave guard, the run store); a pre-bundled
second copy splits them, and a page's `toast.*` never reaches the `Toaster` the shell mounted. Without
the plugin, set `optimizeDeps: { exclude: ['@aziontech/ui'] }` yourself.

## Router wiring

```ts main.ts
import { installAsyncRuns } from '@aziontech/ui/use-async-run'
import { installLeaveGuard } from '@aziontech/ui/use-leave-guard'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({ history: createWebHistory(), routes: [] })
installLeaveGuard(router)
installAsyncRuns(router)
```

```vue App.vue
<script setup lang="ts">
  import { useRouterLinks } from '@aziontech/ui/use-router-links'

  useRouterLinks()
</script>
```

The two installs wire the app-wide leave guard and the long-run toasts to the router, and
`useRouterLinks()` in `App.vue` sends every in-app `href` the components render (`Button`,
`IconButton`, `Link`, a menu row, a plain `<a>`) through the router, so a link never reloads the page
and the leave guard runs. A modified click, `target="_blank"`, `download`, an external URL, a
`data-native` anchor and a click whose handler called `preventDefault()` stay with the browser
(skill `azion-ui-navigation`, `references/commit-navigation.md`).

## App-level setup (`setup` in the catalog)

A few components need **one-time wiring in the app entry before first use**: the catalog entry (and `get_component` on the MCP) carries it in a `setup` field. When `setup` is non-null, apply it BEFORE emitting code that uses the component, and check whether the project already has it (do not duplicate).

- **Toast**: fire-from-anywhere (`toast.success('Saved')`) only renders if a region is mounted. Wire the service once in the entry: `import { ToastPlugin } from '@aziontech/ui/toast'` and chain `.use(ToastPlugin)` onto `createApp()`; the plugin mounts the region automatically (options: `app.use(ToastPlugin, { duration: 6000 })`; leave `position` at its `bottom-end` default, where every app puts toasts). A manually mounted Toaster also counts: never add both blindly (the store keeps only the first region active, but one wiring is enough). `npx azion-ui doctor` flags toast usage with no wired region.

- **Theme (light or dark)**: with no `data-theme` the theme follows the device (`prefers-color-scheme`). An app that is always dark sets `data-theme="dark"` on `<html>` in `index.html` (`<html lang="en" data-theme="dark">`), so the first paint is dark, and an app that is always light sets `data-theme="light"`; a toggle writes `document.documentElement.dataset.theme` (`'dark'` / `'light'`), and a `.dark` class on an ancestor works too. Every token switches with it: never add per-theme classes (`/azion-ui-theming-dark-mode`).

- **ConfigProvider (languages)**: mount it once at the app root; pass `locale` when the user chose one, or leave it unset to follow the device locale (`en-US` on the server and until mount, then `navigator.language`). Every built-in string a component ships (close buttons, pagination, empty states, assistive labels) then reads from the locale's catalog, and dates, numbers, file sizes and plurals format with `Intl` for that locale; `dir` follows the locale (`ar`, `he`, `fa`, `ur` are right-to-left). English is built in; Portuguese and Spanish are opt-in: import them from `@aziontech/ui/locales/pt-BR` and `@aziontech/ui/locales/es` and pass them through `catalogs` (`{ 'pt-BR': ptBR, es }`), or the provider falls back to English and warns in development. With no provider every component formats for the device locale and reads English text. Only what people read follows the locale: send the `v-model` value to your server (DatePicker a `Date`, DateRangePicker ISO 8601 instants, TagEditor `key`/`value` pairs), never a printed label. A label prop you pass still wins over the catalog; `messages` renames a built-in string for the whole app. Import it as `import ConfigProvider from '@aziontech/ui/config-provider'`.

```vue App.vue
<!-- App.vue -->
<script setup>
  import { es } from '@aziontech/ui/locales/es'
  import { ptBR } from '@aziontech/ui/locales/pt-BR'
  import ConfigProvider from '@aziontech/ui/config-provider'

  const catalogs = { 'pt-BR': ptBR, es }
</script>

<template>
  <ConfigProvider
    :locale="user.locale"
    :catalogs="catalogs"
  >
    <RouterView />
  </ConfigProvider>
</template>
```

In your own components, `useLocale()` from `@aziontech/ui/use-locale` returns the active `locale`, `dir`, `t(key, params)` and the `Intl` helpers (`formatNumber`, `formatDate`, `formatRelativeTime`, `formatList`, `formatFileSize`, `plural`), so your numbers and dates match Azion UI's. `t` reads the provider's catalog; pass the English messages it should fall back to when no provider is mounted (`useLocale(en)`, with `en` from the same import).

### Do not translate instance by instance

Set the locale on `ConfigProvider`. Never pass a translated label to every instance
(`aria-label="Fechar"` on each close button).
