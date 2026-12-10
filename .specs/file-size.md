---
name: file-size
category: content
structure: monolithic
status: implemented
stability: preview
spec_version: 4
checksum: 11bb4f57d4827170160accf5bfb4148407b0ad28e1f3559ee07704ff91b85adb
template: 2
created: 2026-12-10
last_updated: 2026-12-10
---

# FileSize — Component Spec

## Purpose

Shows a byte count as a short, readable size (`1.2 MB`) in the reader's locale, so every screen that lists files, objects or data transferred writes sizes the same way instead of formatting its own string. It wraps `formatFileSize` of `useLocale` (binary steps of 1024, one decimal from KB up) and adds what a bare call does not: one translated placeholder for an unknown size, the exact byte count in a machine-readable `value`, a size that never breaks between number and unit, and one tag a block template or a table cell writes. It renders inline text that takes the type of the text around it.

## When to use

- A file, object or bucket size in a table cell, a list row or a details list (Storage file browser, deployment assets, uploads).
- Data transferred or stored, stated as one figure inside a sentence or a key-value list.

## When NOT to use

- A size measured against a limit or a quota → use `meter`.
- A file shown as a card with its name, type and preview → use `file-preview`, which already prints the size.
- A size that is a headline metric with a trend → use `stat-tile`.

## Related

- `file-preview` — a whole file card; prints its size the same way.
- `meter` — a reading against a known limit (storage used of the plan).
- `currency-amount` — the same idea for money.
- `useLocale().formatFileSize` — the formatter this component wraps; call it directly only where a string is needed (an `aria-label`, a message parameter).

## Best practices

- Use it in an app (`app` channel) only. It is an inline text atom: a docs page writes a size as text and a site band states sizes in its copy, so it is not registered as a content component (`rules/azion-ui-content-channels.md`).
- Pass the raw byte count, never a preformatted string, so the locale and the unit step stay consistent.
- Leave the size empty when the source does not know it; the component prints its own placeholder.

## Usage

```vue
<script setup>
import FileSize from '@aziontech/ui/file-size'
</script>

<template>
  <FileSize :bytes="1258291" />
</template>
```

## Props

| Prop    | Type     | Default   | Required | JSDoc                                                                              |
| ------- | -------- | --------- | -------- | ---------------------------------------------------------------------------------- |
| `bytes` | `number` | undefined | false    | Byte count to show; left empty, the component prints its unknown-size placeholder. |

## Events

None.

## Slots

None.

## States

- Visual states: `default` (any finite count of zero or more; `0` prints `0 B`), `unknown` (no byte count, or a value that is not a finite number of zero or more)
- `data-unknown` is set when the size is unknown
- It owns no loading, error, disabled, readonly or invalid state: a table or card around it renders `Skeleton` while the size loads

## Motion & Animations

_none_

## Tokens

| Region         | Token (TOKENS.md)   |
| -------------- | ------------------- |
| text (unknown) | `var(--text-muted)` |

## Theme gaps

None.

## Accessibility (WCAG 2.1 AA)

- Not interactive and not focusable; no keyboard map.
- With a known size the root is a native `data` element whose `value` holds the exact byte count; with an unknown size it is a `span` (a `data` element needs a `value`). Screen readers read the visible text: the formatted size, or the placeholder.
- Extension points (`CODE_QUALITY.md` § 3.5): `data-slot="file-size"` and the `data-testid` fallback `file-size` on the root, a consumer `class` merged onto the root by Vue's attribute fallthrough (`cn` would add tailwind-merge, about 10 KB, to a 2 KB entry, and an inline atom has no utility a consumer needs to override), and the exported `FileSizeProps`.
- Contrast: the size inherits the surrounding text colour; the unknown placeholder uses `--text-muted`, a documented pair on every surface (`rules/azion-ui-tokens.md` § Contrast).

## Internationalization

| Key                | English source | Override prop |
| ------------------ | -------------- | ------------- |
| `fileSize.unknown` | `Unknown size` | —             |

- Formatting: `Intl.NumberFormat` with `style: 'unit'` through `formatFileSize` of `useLocale`, with the locale from `ConfigProvider`.

## Right-to-left

- Layout: inline text, no physical sides.
- Icons: none.
- Keyboard: none.
- User data: the root carries `dir="auto"`, so a size formatted with Latin digits and unit (`1.2 MB`) keeps its order inside right-to-left text, and a locale that formats with native digits takes its own direction (a fixed `dir="ltr"` would force Latin order on it).

## Responsive

- Container queries: none: inline text.
- Narrow (≤ 640 px or a narrow container): a known size does not wrap between the number and its unit (`whitespace-nowrap`) and uses tabular figures (`tabular-nums`), so sizes line up in a table column; the translated placeholder may wrap (the longest, pt-BR `Tamanho desconhecido`, is 20 characters).
- Touch: not interactive.
- Reflow: a known size is at most about ten characters and the placeholder wraps, so it never causes horizontal scroll at 320 px.

## Performance

- Bundle budget: 2.2 kB gzip for `./file-size` (measured 1.98 kB by `check:size`, `useLocale` included, plus about 10 %).
- Runtime budget: none: static.
- Heavy parts: none.

## Examples

- Default — the first example, file `default.vue`: a few sizes from bytes to gigabytes.
- Unknown — the unknown-size placeholder, file `unknown.vue`: the one state the component owns, so a reader sees the placeholder before meeting it in a table.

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
- Do not add examples beyond Default + Variants + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Variants/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
