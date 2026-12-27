---
name: tag
category: content
structure: monolithic
status: implemented
spec_version: 13
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=476-940&vars=1
  node_id: 476:940
checksum: bdb3209458977c51bb43dc76604908efccc53a1ef9571e993f835245d0000498
created: 2026-05-22
last_updated: 2026-12-27
---

# Tag — Component Spec

## Purpose

Use Tag for a read-only category or outcome word on an item (Production, Beta, Allowed) that is not a lifecycle state. The state of a resource is a StatusIndicator, a number is a Badge, a removable or selectable token is a Chip, and a level on the critical to info scale is a SeverityTag.

A compact, read-only word on an item, colored by its brand look `variant` or its status colour `severity` so the category or outcome reads at a glance (Production in `variant="primary"`, Blocked in `severity="danger"`). It takes an optional leading icon and two sizes, and has one shape; it never counts, and it is static unless `href` makes it the link to the one record its word names: a version of a resource (`az az-tag` beside the resource name) that opens the resource at that version.

## When to use

- Label or categorize an item with a short descriptive text, optionally with a leading icon.
- Pick the colour from one of two sets, never both on one tag: `severity` when the word is an outcome or a status (`neutral`, `info`, `success`, `warning`, `danger`), `variant` when it is a category that needs emphasis (`primary`, `accent`, `contrast`). `severity` wins when both are set.

| Case                                                                | Prop and value       | Example                              |
| ------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| A plain category, an inactive or off value                          | `severity="neutral"` | Developer, Viewer, Inactive, Staging |
| A second category that has to stand apart from neutral              | `severity="info"`    | Admin, Preview                       |
| A good outcome                                                      | `severity="success"` | Active, Allowed, Verified            |
| Needs attention soon                                                | `severity="warning"` | Pending, Expiring                    |
| Failed or blocked                                                   | `severity="danger"`  | Blocked, Failed                      |
| The one value the screen singles out                                | `variant="primary"`  | Owner, Current, Recommended          |
| A category in the accent colour (an entity type next to others)     | `variant="accent"`   | Organization                         |
| A neutral label with the strongest contrast, on media or a busy row | `variant="contrast"` | Beta, New                            |

- The logo orange (`variant="primary"`) marks **one** value per list or card. When several values need emphasis, use `severity` or `accent`.

## When NOT to use

- It is purely a count: use `badge`. A live or resource status with its dot: use `status-indicator`.
- The user can select or remove it (filters, multi-select values): use `chip`.
- It opens a resource by its name (a service, a bucket, a domain): use `table-cell-link`. A Tag with `href` is only for a word that is itself a record of that resource, such as its version.

## Related

- `badge`: denser count indicator with no icon affordance.
- `chip`: interactive/removable token.

## Best practices

- Colour comes from `variant` or `severity`; the optional icon is decorative: keep it `aria-hidden`.
- Pick the colour by meaning with the table in When to use. Do not use `danger` for a state that is only off (Inactive): it reads as an error.
- Do not restyle a Tag with colour classes to get a tint; every tint is a `variant` or a `severity`.
- Start every word of the label with a capital letter: Last Used, Rate Limited, Shared by 3 Services. Short joining words (by, of, in, to, the) stay lowercase inside it, and a raw value (a prop value, a slug, a key) is not a tag: show it as code, or write its name (`app` reads App).
- Do not round a Tag into a pill with a class: every Tag has the one control shape, so tags in a row line up.

## Usage

```vue
<script setup>
  import Tag from '@aziontech/ui/tag'
</script>

<template>
  <Tag
    label="Label"
    variant="primary"
    size="medium"
  />
</template>
```

## Props

| Prop       | Type                                                        | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                  |
| ---------- | ----------------------------------------------------------- | ----------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`    | `string`                                                    | `''`        | false    | Fallback text when the default slot is empty.                                                                                                                                                                                                                                          |
| `variant`  | `'primary' \| 'accent' \| 'contrast'`                       | `'primary'` | false    | Emphasis look of the tag surface and label, used when `severity` is not set: `primary` (the logo orange, one value per list), `accent` and `contrast` (`var(--bg-contrast)` / `var(--text-contrast)`).                                                                                 |
| `severity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | —           | false    | Status colour of the tag surface and label, the shared `Severity` scale exported from this component; wins over `variant` when set.                                                                                                                                                    |
| `size`     | `'small' \| 'medium'`                                       | `'medium'`  | false    | Size token; `medium` is 24px tall, `small` is 20px.                                                                                                                                                                                                                                    |
| `icon`     | `string`                                                    | `''`        | false    | Azion icon class for the leading icon.                                                                                                                                                                                                                                                 |
| `href`     | `string`                                                    | `''`        | false    | Address of the record the tag names (a version of a resource); an in-app path (`/storage/web-app-assets?version=…`); set, the tag renders as an anchor that opens it, with a focus ring and an underline on hover. An address outside the app or an unsafe one renders the static tag. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes         |
| --------- | ----- | ------------- |
| `default` | —     | Main content. |

## States

- Visual states: `default`. A tag is static text: it takes no focus and has no hover or active state. With `href` it is a link: `data-link` is set, the label underlines on hover and the focus ring shows on keyboard focus.
- `data-severity` mirrors `severity` when it is set; otherwise `data-variant` mirrors `variant`.
- In a selected row: the neutral fill (`--bg-selected`, TAG-1) is the fill of a selected row, so inside a selected row (any ancestor with `aria-selected="true"` that is not a `tab`: a selected `Table.Row`, tree row, transfer-list row, or `Select` and `Combobox` option; or the active row of a navigation list, which carries `aria-current="page"` with the selected fill: a `ConversationHistory` or `SidebarMenu` row) a neutral tag draws on `--bg-surface` with a `--border-default` hairline and keeps its pill. `Countdown`, which renders a neutral tag, follows. The other severities and variants keep their fill.

## Motion & Animations

_none_

## Tokens

| Region                    | Token (TOKENS.md)                                                      |
| ------------------------- | ---------------------------------------------------------------------- |
| typography (medium)       | `.text-tag-md` + `leading-none` (Figma Typography/Tag/md, 12px)        |
| typography (small)        | `.text-tag-sm` + `leading-none` (Figma Typography/Tag/sm, 11px)        |
| spacing (medium)          | `var(--spacing-xs)` horizontal padding and icon gap                    |
| spacing (small)           | `var(--spacing-2xs)` horizontal padding and icon gap                   |
| shape                     | `var(--shape-control)`, the one shape of every tag                     |
| surface (primary)         | `var(--primary)` / `var(--primary-foreground)`, WCAG AA in both themes |
| surface (contrast)        | `var(--bg-contrast)` / `var(--text-contrast)`                          |
| surface (neutral)         | `var(--bg-selected)` / `var(--text-default)`                           |
| neutral in a selected row | `var(--bg-surface)` + `var(--border-default)` hairline                 |
| ring                      | `var(--ring-color)`                                                    |

## Theme gaps

_none_

## Accessibility (WCAG 2.1 AA)

- Visible focus: none on a static tag, which is not focusable. With `href` the anchor takes `Tab` and draws the `var(--ring-color)` ring with a 2px offset; give it an `aria-label` that names the resource and the version (`Version 20261209172725 of web-app-assets`) when the word alone does not.
- Keyboard map: none on a static tag. With `href`, `Tab` focuses the link and `Enter` follows it.
- ARIA: no role on a static tag, a `span` read as text; with `href` the root is a native anchor.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state; the `primary` label is `--primary-foreground` on the logo orange fill (6.7:1).
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: with `href` the link answers across 44 px on a coarse pointer, through an `after` layer that grows downwards only, so it never covers the name it follows when it wraps under it; otherwise the tag is not interactive.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (the `DIRECTIONAL_ICONS` set) is mirrored under `dir="rtl"` by the stylesheet; Tag adds no mirror class of its own.
- Keyboard: no horizontal arrow-key logic.
- Isolation: the label renders `dir="auto"`, so a value in another script (a domain, an ID) keeps its own direction inside right-to-left UI; a label with no letter (a count, `+10.5%`, `#1024`) renders `dir="ltr"`, so its sign and unit stay in order in every engine.

## Examples

- Default
- Accent: `variant="accent"`, the emphasis look for an entity type.
- Contrast: `variant="contrast"`, the strongest neutral label.
- Neutral: `severity="neutral"` for a plain category.
- Info: `severity="info"` for a second category beside neutral ones.
- Success: `severity="success"` for a good outcome, such as an allowed request.
- Warning: `severity="warning"` for an outcome that needs attention, such as a rate-limited request.
- Danger: `severity="danger"` for a bad outcome, such as a blocked request.
- Sizes
- WithIcon
- Link: a version tag (`az az-tag`, neutral) beside a resource name that opens the resource at that version; justified because a version is the one tag that is itself a record to open.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=label]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
