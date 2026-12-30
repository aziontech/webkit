---
surfaces: [app, site, docs]
---

# Rule: Azion UI in a Nuxt app

The `AGENTS.md` block and the skills describe a Vite single-page app: `src/main.ts`, `src/App.vue`,
`vite.config` and a router file. A Nuxt app meets the same contract in other files. Read this rule
when the project has a `nuxt.config`. `<src>` is the app's `srcDir`: `app/` in Nuxt 4, the project
root in Nuxt 3.

## Where each piece goes

| In a Vite app | In Nuxt |
| --- | --- |
| `App.vue` around `RouterView` | `<src>/app.vue`: `ConfigProvider` around `<NuxtLayout><NuxtPage /></NuxtLayout>`; the console layout is `<src>/layouts/default.vue`, with `<slot />` as the page body |
| A route outside the layout (create flows, auth) | a layout of its own per shell (`layouts/create.vue` headed by `top-bar/top-bar-creation`, `layouts/auth.vue`), each with its bar and `<main>`; the page picks it with `definePageMeta({ layout })` |
| A catch-all route and an error boundary | `<src>/error.vue` rendering `state/state-error-page` from `error.statusCode`; it replaces `app.vue`, so it mounts `ConfigProvider` and `<NuxtLayout>` itself to keep the shell |
| `src/main.ts`: `.use(ToastPlugin)`, the icons | a plugin in `<src>/plugins/`: `nuxtApp.vueApp.use(ToastPlugin)` and `import '@aziontech/icons'` |
| `src/azion-ui.css` imported at the entry | `<src>/azion-ui.css`, listed in `css` in `nuxt.config` (`'~/azion-ui.css'`) |
| `azionUi()` in `vite.config` | `vite.plugins` in `nuxt.config`: `tailwindcss()` from `@tailwindcss/vite` and `azionUi()`, plus `vite.ssr.noExternal: ['@aziontech/ui']`; the plugin writes `<src>/azion-ui.sources.css` |
| `add` into the views folder, then a route entry | `add <block-id>` copies into `<src>/views`, outside `pages/`; the file in `pages/` is the routed page that feeds the block, and file routing needs no route entry |
| `<html data-theme>`, the page language | `app.head.htmlAttrs` in `nuxt.config`, or `useHead({ htmlAttrs: { lang } })` when the locale can change; every page needs `lang` |
| `defineProps<T>()` with `T` from another file | import `T` by a relative path, never `~/` or `@/`: the SFC compiler cannot resolve the alias, so the component fails at run time while `vue-tsc` passes (`doctor` warns) |
| Focus on the `h1` or the first field on each page | one place for every route (a plugin on `page:finish`, or the layout), not an `onMounted` per page |

## Server rendering

- Leave `now` unset on `ConfigProvider`, or pass one fixed moment from the server. Never read
  `Date.now()` in setup.
- Pass `url: { adapter: routerAdapter(useRouter()) }` to `useCollection`.

## The commands

`init`, `add`, `css`, `doctor` and `check` find `nuxt.config`, resolve `<src>` and use the files in
the table. `init` adds its lines to a `nuxt.config` that is one plain object and prints the lines to
merge by hand otherwise; it also prints the icons plugin, which you create. The details are in
`node_modules/@aziontech/ui/docs/toolkit/CLI_SETUP.md`, "Nuxt".

## Don't

- Don't put a copied block under `pages/`: Nuxt would route it.
- Don't mount a second `ConfigProvider` or console layout in a page; `app.vue` and the layouts own
  them.
