# Languages (internationalization)

> Built-in strings in en, pt-BR and es, the provider, useLocale and locale-aware formatting.

Azion UI ships every built-in string in three catalogs: `en` (built into the provider), `pt-BR` and `es` (opt-in entries `@aziontech/ui/locales/pt-BR` and `@aziontech/ui/locales/es`). Wrap the app in `ConfigProvider` with a `locale` and the catalogs it offers (`:catalogs="{ 'pt-BR': ptBR, es }"`) and every component follows it; `useLocale()` from `@aziontech/ui/use-locale` gives your own code the same `t`, `dir` and `Intl` formatters.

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

Azion UI components carry their own interface text: close buttons, pagination, empty states,
calendar fields, keycaps, wizard steps, screen-reader labels. Each one is read from a locale
catalog (`en`, `pt-BR`, `es`) through `useLocale`, so it follows the language set on
`ConfigProvider`. A string typed by hand next to the component, or passed into a prop to repeat the
default, is stuck in one language and drifts from the rest of the product.

## Do

- Leave a component's built-in text alone. `<Pagination>` already says "Previous page" and
  "Página anterior"; `<Dialog>` already names its close button; `<Kbd key-name="escape" />` prints
  `Esc` from the catalog.
- Set the language once, at the app root: `<ConfigProvider locale="pt-BR" :catalogs="{ 'pt-BR': ptBR }">`,
  with `ptBR` from `@aziontech/ui/locales/pt-BR` (`es` from `/locales/es`; English is built
  in). Every component below it switches, dates and numbers included (`Intl` through the same
  locale).
- Let people change the language with `LanguageSelect` (`@aziontech/ui/language-select`)
  bound to the same `locale` the provider reads: `<LanguageSelect v-model="locale" variant="ghost" />`
  in a header, a toolbar or a footer (a round flag and the language tag, `EN` or `PT-BR`), and the default full field
  `<LanguageSelect v-model="locale" />` on a settings page or in a form. Name every option with a
  BCP 47 tag: the bare language for its main variant (`en`, `es`) and the ISO 3166-1 region for a
  regional one (`pt-BR`, `en-GB`, never `en-UK`). A regional variant reads its language's catalog
  (`en-GB` → `en`) unless you register one under its own tag. Your own
  screen copy follows it too: read `useLocale().locale` and pick the text from a table keyed by
  locale, as the `auth/auth-sign-in` block does.
- Rename a built-in string for the whole app with `messages` on `ConfigProvider`:
  `:messages="{ wizard: { submit: 'Deploy' }, kbd: { ctrl: 'Strg' } }"`. The keys are the
  catalog's (`group.key`): `group` is the component's camelCase name (`sidebarMenu`,
  `feedbackReasonDialog`) and strings several components share are in `common` (`common.copy`,
  `common.newTab`); anything you leave out keeps the built-in text.
- Pass a prop only when the text is product copy specific to that screen (a dialog title, a field
  label, the action of this form), and write it by the `azion-ui-microcopy` skill: sentence case, one
  word per concept, no em dash.
- Format dates, numbers, file sizes, relative times and lists with `useLocale()`
  (`formatDate`, `formatNumber`, `formatFileSize`, `formatRelativeTime`, `formatList`), not with
  string concatenation.

## Don't

- Re-type a built-in string into a prop to "make sure": `close-label="Close"`,
  `placeholder="Select a Date Range"`, `next-label="Next"`. It freezes the English text and stops
  the provider's locale from reaching it.
- Fork a component, or wrap it, only to change one of its words: use `messages`.
- Hard-code key names (`Ctrl`, `Esc`, `Enter`) next to a `Kbd`: use its modifier props and
  `key-name`; `⌘`, `⌥` and `⇧` stay symbols on macOS.
- Build a sentence from fragments (`'Step ' + n + ' of ' + total`): plural rules and word order
  differ by language. Azion UI's catalog keys take parameters (`Step {step} of {total}`).
- Pass a plural message a named count that differs from the plural count. With vue-i18n,
  `t('upload', { n: files.length }, files.length)` picks the form and prints the number from the
  same value; a named `n` left at another value prints "Upload 1 files". A label with no item
  ("Upload files" before anything is picked) is its own key, never the plural at 0.

## Example

```vue create-page.vue
<script setup lang="ts">
  import { ptBR } from '@aziontech/ui/locales/pt-BR'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Wizard from '@aziontech/ui/wizard'
  import { ref } from 'vue'

  const step = ref(0)
  const messages = { wizard: { submit: 'Implantar' } }
</script>

<template>
  <ConfigProvider
    locale="pt-BR"
    :catalogs="{ 'pt-BR': ptBR }"
    :messages="messages"
  >
    <Wizard
      v-model="step"
      aria-label="Criar aplicação"
    >
      <Wizard.Step title="Configurar">…</Wizard.Step>
      <Wizard.Step title="Revisar">…</Wizard.Step>
    </Wizard>
  </ConfigProvider>
</template>
```

## Notes

- A `scope: general` standard: it applies to any screen in an app that uses Azion UI, not only to
  Azion UI's own components.
- Inside the package the same check runs at write time (the authoring hook) and in CI
  (`scripts/check-authoring.mjs`): a literal UI string in a component template attribute, or an
  English prop default, is blocked; the text goes to `src/locales/*.ts`.
- Product copy, the text no component ships, follows the `azion-ui-microcopy` skill.
