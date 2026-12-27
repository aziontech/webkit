---
name: config-provider
category: layout
structure: monolithic
status: implemented
style_seam: true
checksum: 618f3d23fd47c9b3ad287377c17ee754553c0566ab102562f6cecef9a244381c
spec_version: 10
template: 2
created: 2026-11-11
last_updated: 2026-12-27
---

# ConfigProvider — Component Spec

## Purpose

Sets the language, text direction, reference clock, time zone and keyboard-shortcuts preference of every Azion UI component below it. It wraps the app once, at the root, with the user's BCP 47 locale: components then read their built-in strings (close buttons, pagination, empty states, assistive labels) from the locale catalog and format dates, numbers, file sizes, relative times and plurals with `Intl` for that locale. English is built in; Portuguese (`@aziontech/ui/locales/pt-BR`) and Spanish (`@aziontech/ui/locales/es`) are separate entries the app imports and passes through `catalogs`, so an English-only app does not ship them. The catalogs are static imports, so the server and the client render the same strings and hydration never flips after the first render. Digits are Latin unless the tag picks a numbering system (`ar-u-nu-arab`): engines ship different CLDR defaults (Node and Chromium format `ar` with Latin digits, Safari with Arabic-Indic ones), so every `Intl` formatter receives the tag through `intlLocale`, and server and client render the same text. By default everything follows the person's device: an unset `locale` (and every component with no provider mounted) uses the device locale (`navigator.language`) for the `Intl` formats and picks its catalog when one is registered, falling back to English text. The server cannot know the device, so the server render and the hydrating client render `en-US`, and the device locale applies right after mount; an explicit `locale` (the user's saved choice) renders the same on both from the start. Only what people read follows the device: values that components hand back through `v-model` stay unambiguous (Calendar a `Date`, DateRangePicker ISO 8601 instants, TagEditor `key`/`value` pairs). It also carries the user's keyboard-shortcuts preference (`keyboardShortcuts`): the Azion Console stores it through the user preferences API and passes it here, and while it is off no component, block or composable below listens for a shortcut, announces one through `aria-keyshortcuts` or draws a `Kbd` hint. It also carries the reference time of relative times (`now`), so a page that must render the same text on the server and the client, or an example, fixes it once instead of on every cell. The element it renders carries `lang` and `dir`.

## When to use

- Once at the root of every app, with the catalogs of the languages the app offers; pass `locale` when the user chose one (`pt-BR`, `en`, `es`), leave it unset to follow the device.
- Around one region that must read in another language than the rest of the page (a preview of an email in the customer's language).
- To rename a built-in string for the whole app (`messages`), instead of passing the same label prop to every instance.

## When NOT to use

- Translating your own product copy (titles, descriptions, button labels you pass in): keep it in your app's own i18n; the provider only covers the strings Azion UI ships.
- Changing one instance's label: pass the component's label prop (`aria-label`, `confirm-label`); a prop always wins over the catalog.
- Only flipping the layout for a right-to-left language: still use the provider with that locale; `dir` follows it.

## Related

- `use-locale`: the composable components use to read the active locale, translate a key and format with `Intl`; use it in your own components to match Azion UI's formatting.
- `pagination`: reads its labels and the "Showing x to y of z" line from the catalog.
- `confirm-dialog`: reads Confirm and Cancel from the catalog when no label is passed.

## Best practices

- Mount one `ConfigProvider` at the app root and pass the locale the user chose, or leave it unset to follow the device; do not nest one per page.
- A nested provider changes only what it sets: every prop it leaves unset (`locale`, `catalogs`, `messages`, `now`, `timeZone`, `dir`) comes from the provider above it, and at the root from the device and the page. A provider placed only for `now` (a fixed sample clock) keeps the app's language, catalogs, overrides and time zone; `catalogs` adds to the ones above and `messages` merges over the overrides above.
- Register every language the app offers in `catalogs` (`{ 'pt-BR': ptBR, es }`), imported from `@aziontech/ui/locales/<tag>`; a `pt-BR` or `es` locale with no registered catalog falls back to English and warns once in development.
- Use a full BCP 47 tag (`pt-BR`, not `pt`); a tag with no registered catalog falls back to the same language, then to English.
- Pass the user's saved keyboard-shortcuts preference to `keyboard-shortcuts` at the root (the Azion Console reads it from the user preferences API). Off turns off every shortcut (`/`, `?`, `⌘ K`, `⌘ S`, `⌘ Enter`, `⌘ B`, menu commands, the composer and editor shortcuts) and hides every `Kbd` hint; keys that operate the focused control (arrows, `Enter`, `Escape`, `Tab`, `Delete`) keep working. A nested provider can turn shortcuts off for its subtree but cannot turn them back on under a provider that turned them off. Your own shortcuts follow the switch when you register them with `useShortcuts`; a listener of your own reads `useShortcutsEnabled()` from `@aziontech/ui/use-shortcuts`.
- Override built-in strings through `messages` (partial, deep-merged), not by forking components.
- Leave `dir` on `auto`: Arabic, Hebrew, Persian and Urdu locales turn the subtree right-to-left (a device locale does so only when its catalog is registered, so English text never reads right-to-left). With no `locale` and `dir` on `auto` the provider sets no direction of its own: its root carries no `dir`, so a provider placed only for `now` or `timeZone` keeps the direction of the page or the provider around it, and its components read that provider's direction.
- Leave `now` unset in an app: relative times then read the real clock and `TableCellTime` re-renders every minute. Set it to a fixed moment where the text must not depend on when it renders: an example or a test (`const NOW = Date.UTC(2026, 10, 10, 12)`, sample dates counted back from it), or a server render whose markup the browser hydrates. Never compute that moment from `Date.now()` / `new Date()` in setup: the server and the browser read different clocks.

## Usage

```vue
<script setup>
  import { ptBR } from '@aziontech/ui/locales/pt-BR'
  import Pagination from '@aziontech/ui/pagination'
  import ConfigProvider from '@aziontech/ui/config-provider'
</script>

<template>
  <ConfigProvider
    locale="pt-BR"
    :catalogs="{ 'pt-BR': ptBR }"
  >
    <Pagination :total="120" />
  </ConfigProvider>
</template>
```

## Props

| Prop                | Type                       | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                                         |
| ------------------- | -------------------------- | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locale`            | `string`                   | `''`        | false    | BCP 47 locale of everything below the provider; picks the catalog from `catalogs` (English is built in) and the `Intl` formats. Empty inherits the provider above; at the root it follows the device locale, `en-US` on the server and until mount.                                                                           |
| `catalogs`          | `Record<string, Messages>` | `undefined` | false    | Extra catalogs keyed by locale tag, imported from `@aziontech/ui/locales/<tag>` (`{ 'pt-BR': ptBR, es }`), added to those of the provider above; a locale with no catalog falls back to English.                                                                                                                              |
| `messages`          | `PartialMessages`          | `undefined` | false    | Partial catalog deep-merged over the built-in one and the provider above's overrides, keyed by component group (`{ pagination: { next: 'Seguinte' } }`).                                                                                                                                                                      |
| `dir`               | `'ltr' \| 'rtl' \| 'auto'` | `'auto'`    | false    | Text direction of the subtree; `auto` derives it from `locale` (`ar`, `he`, `fa`, `ur` are right-to-left), and with no `locale` inherits the direction around the provider.                                                                                                                                                   |
| `now`               | `string \| number \| Date` | `undefined` | false    | Reference time for every relative time below the provider (`TableCellTime`, `useLocale().formatRelativeTime`, the day groups of `ConversationHistory`, the relative ranges of `DateRangePicker` when their own `now` is unset); unset inherits the provider above, and at the root reads the real clock, ticking each minute. |
| `timeZone`          | `string`                   | `''`        | false    | IANA time zone every `Timestamp` below the provider shows its local time in, and every `DateRangePicker` with no `v-model:time-zone` formats in (`America/New_York`, `UTC`), for an app-wide time zone picker; empty inherits the provider above, and at the root reads the browser's zone.                                   |
| `keyboardShortcuts` | `boolean`                  | `true`      | false    | The user's keyboard-shortcuts preference. Off, no component, block or composable below registers or reacts to a shortcut, `aria-keyshortcuts` is dropped and every `Kbd` hint is hidden; keys that operate the focused control stay. A nested provider can only turn them off: below a provider set to `false` they stay off. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                               |
| --------- | ----- | --------------------------------------------------- |
| `default` | —     | The app, or the part of it that shares this locale. |

## States

- No visual states; the root carries `lang` (the locale) and `dir` (`ltr` | `rtl`) whenever `dir` or `locale` is set; with neither it carries no `dir` and inherits.
- Direction with neither `dir` nor `locale`: a nested provider takes the direction of the provider above; a root provider takes the page's. The page's direction is read after mount from the nearest `dir` around the provider's element, and again when a `dir` attribute changes; the server render and hydration read `ltr` for `useLocale().dir` and write no `dir` anywhere, so the markup never changes on hydration.
- Nested: each unset prop comes from the provider above (`locale`, `dir`, `now`, `timeZone`), `catalogs` add to the ones above and `messages` merge over the overrides above; an explicit prop always wins.
- `locale` unset: `lang` and the formats are `en-US` in the server render and during hydration, then the device locale after mount.
- `now` set: every relative time below reads it instead of the real clock; changing it re-renders them. An empty or unparseable value reads the real clock.
- `keyboardShortcuts` off: every shortcut below does nothing, `useShortcutList()` is empty, `aria-keyshortcuts` is dropped and `Kbd` renders nothing; on again, they come back without a remount.
- `timeZone` set: every `Timestamp` below shows its local time in that zone and renders it on the server too, and every `DateRangePicker` without its own `timeZone` formats and edits its range in it; `useLocale().formatDate` and the other formatters are unchanged. Empty reads the browser's zone after mount.

## Motion & Animations

_none_

## Tokens

| Region | Token (TOKENS.md) |
| ------ | ----------------- |
| _none_ | —                 |

## Theme gaps

_none_

## Accessibility (WCAG 2.1 AA)

- `lang` on the root lets screen readers pick the right voice and pronunciation (WCAG 3.1.1 / 3.1.2).
- `dir` on the root mirrors reading order for right-to-left languages.
- Overlays that teleport to `body` (Dialog, Drawer, Popover, Tooltip, DropdownMenu, Select, MultiSelect, Toaster, DatePicker, DateRangePicker, PropertyFilter, NavigationMenu.Viewport, the doc overlays) read the provider through `usePortalLocale()` (`@aziontech/ui/use-locale`) and set the same `dir` and `lang` on their teleported root, so they do not fall back to the document's direction and language. When no provider in the chain sets a direction (no `dir`, no `locale`, no registered right-to-left device locale), `usePortalLocale()` returns no `dir`, and the teleported root inherits the page's direction from `body` (a Drawer with `side="end"` under `<html dir="rtl">` opens on the left). A consumer's own `<Teleport>` does the same with `v-bind="usePortalLocale().value"` on its root.
- Every assistive label Azion UI ships (close buttons, pagination, sort state, empty states) is read in the provider's language.
- No focusable element of its own; it adds no role and no landmark.

## Internationalization

No built-in strings: the provider renders none. It is the source of the locale, the catalogs and the `Intl` formats every other component reads (`useLocale()`).

| Key | English source | Override prop |
| --- | -------------- | ------------- |
| —   | —              | —             |

- Formatting: none of its own; it hands the locale (`intlLocale`, Latin digits unless the tag picks a numbering system) to every `Intl` formatter below it.

## Right-to-left

- Layout: renders one block `div` with no styling of its own; it sets `dir` on it only when `dir` or `locale` asks for one, otherwise the subtree keeps the direction around it.
- Icons: none.
- Keyboard: none of its own; `keyboardShortcuts` turns the shortcuts of everything below on or off. Components below read `useLocale().dir` (the resolved direction, the page's after mount when no provider sets one) to swap ArrowLeft and ArrowRight.
- User data: none.

## Responsive

- Container queries: none: the root is an unstyled block wrapper.
- Narrow (≤ 640 px or a narrow container): no change.
- Touch: no interactive element.
- Reflow: adds no width of its own; consumer classes (`class="min-w-0 flex-1"`) reach the root.

## Performance

- Bundle budget: the `config-provider` entry in `.size-limit.json` (the English catalog included).
- Runtime budget: none: one provide per provider; the page's direction is one shared `MutationObserver` on `dir` attributes.
- Heavy parts: none; the pt-BR and es catalogs are separate entries the app imports.

## Examples

- Default: interactive controls for `locale`, `timeZone` and `dir` with a fixed `now`, updating `Timestamp`, `Pagination` and `ConfirmDialog` together.
- CustomMessages: `messages` overrides one built-in string; justified because the override is the provider's second job.
- Rtl: `locale="ar"` turns the subtree right-to-left; justified because `dir` is derived from the locale.
- DeviceLocale: no `locale`: a DateRangePicker prints dates in the device's language and format while its `v-model` keeps ISO 8601 instants; justified because following the device is the provider's default.
- KeyboardShortcuts: a switch bound to `keyboardShortcuts` around a SearchTrigger, a SaveBar and a DropdownMenu: off, `⌘ K` and `⌘ S` do nothing and the key hints disappear; justified because the preference is a provider setting.
- `now` is shown by `table/cell-presets` (a fixed reference around a table whose `TableCellTime` cells count back from it), not by a provider example of its own.
- `timeZone` is shown by `timestamp/time-zone` (a time zone picker bound to the provider around a few timestamps), not by a provider example of its own.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
