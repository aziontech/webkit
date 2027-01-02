---
name: doc-pager
category: docs
structure: monolithic
status: implemented
stability: preview
spec_version: 2
template: 2
created: 2026-12-17
last_updated: 2026-12-28
checksum: 8b4be6586f3a8cc8d92f56ec9c1123db2e2b70cdbe829315c532cba103521dc5
---

# DocPager — Component Spec

## Purpose

The compact previous / next pair for the header of a documentation page: two outline arrow buttons that sit on the title's line, each a link to the neighbouring page, each with a tooltip naming the destination. A side with no neighbour stays in place as a disabled arrow that says why, so the arrows never shift between pages. It is the header companion of `DocPreviousNext`, which closes the page with the destination titles written out.

## When to use

- In the `actions` slot of `DocPageHeader`, to step to the previous or next page of a docs section without scrolling to the foot of the page.
- On a component, block or reference page that sits in an ordered list (a sidebar group), where the neighbours are known.
- Next to a page title in any docs header that must keep the title and the arrows on one line, phone included.

## When NOT to use

- At the foot of a page, where the reader has finished and wants to see the next title: use `DocPreviousNext`.
- To page through rows of a data set: use `Pagination`, which owns a page number and a total.
- To move between the steps of a task or a form: use `Stepper` or `Wizard`.
- On a page with no reading order (a landing page, a search result): leave the header without arrows.

## Related

- `DocPreviousNext`: the pair at the foot of the page, with eyebrows and the destination titles shown; DocPager is its compact companion for the header and takes the same `DocPreviousNextLink` objects.
- `DocPageHeader`: the header whose `actions` slot holds DocPager on the title's line.
- `IconButton`: each arrow; DocPager fixes it to `variant="outline"`, `size="medium"`.
- `Tooltip`: names the destination of each enabled arrow on hover and focus.
- `Pagination`: the data counterpart, numbered pages over a collection.

## Best practices

- Pass the same `previous` and `next` objects to DocPager in the header and to `DocPreviousNext` at the foot, so both point at the same pages.
- Pass the destination's real title in `label`; it fills the accessible name and the tooltip (`Previous: <title>` / `Next: <title>`).
- To reword the arrows' names, pass `previousAriaLabel` / `nextAriaLabel` with a `{title}` placeholder; `previousLabel` / `nextLabel` on `DocPreviousNext` are its visible eyebrows, a different concept.
- Leave a side `null` at the ends of a list rather than looping around; the arrow stays in place, disabled, with its reason.
- Handle `navigate` when the app routes client-side; the `href` keeps the link real for everyone else.
- Do not add `rtl:rotate-180` or a mirror class to the arrows: the stylesheet already mirrors them in right-to-left.

## Usage

```vue
<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocPager from '@aziontech/ui/doc-pager'
</script>

<template>
  <DocPageHeader title="Button">
    <template #actions>
      <DocPager
        :previous="{ label: 'Avatar', href: '/components/avatar' }"
        :next="{ label: 'ButtonGroup', href: '/components/button-group' }"
        @navigate="(event, page) => router.push(page.href)"
      />
    </template>
  </DocPageHeader>
</template>
```

## Props

| Prop                | Type                          | Default | Required | JSDoc                                                                                                                                                   |
| ------------------- | ----------------------------- | ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `previous`          | `DocPreviousNextLink \| null` | `null`  | false    | The page before this one; `null` renders the previous arrow disabled.                                                                                   |
| `next`              | `DocPreviousNextLink \| null` | `null`  | false    | The page after this one; `null` renders the next arrow disabled.                                                                                        |
| `previousAriaLabel` | `string`                      | `''`    | false    | Accessible name and tooltip of the previous arrow; `{title}` is filled with the destination title. Empty uses the catalog (`Previous: {title}`).        |
| `nextAriaLabel`     | `string`                      | `''`    | false    | Accessible name and tooltip of the next arrow; `{title}` is filled with the destination title. Empty uses the catalog (`Next: {title}`).                |
| `ariaLabel`         | `string`                      | `''`    | false    | Accessible name of the `nav` landmark; write it as the aria-label attribute. Empty uses the catalog (`Previous and next pages`).                        |

`DocPreviousNextLink` is the type exported by `@aziontech/ui/doc-previous-next`: `{ label: string; href: string }`, `label` is the destination page title. DocPager imports it as a type and declares no link type of its own.

## Events

| Event      | Payload                                          | Notes                                                                                                                                      |
| ---------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `navigate` | `(event: MouseEvent, page: DocPreviousNextLink)` | Fired when an enabled arrow is activated; `page` is the side that was clicked. Event first, per `event-payloads.md`. Never fired by a disabled arrow. |

## Slots

| _none_ | — | — |

## States

- Visual states of each arrow come from `IconButton`: `default`, `hover`, `active`, `focus-visible`, `disabled`.
- A side with no neighbour (`null`) renders a disabled `IconButton` with `disabledReason` (`No previous page` / `No next page`): it stays focusable (`aria-disabled`), keeps its place and size, carries no tooltip and no `href`, and emits nothing.
- The pair never shrinks or wraps: the root is `inline-flex shrink-0` with a fixed `--spacing-sm` gap, so a title beside it gives way first.
- No `data-*` state on the root: the component holds no state of its own. Not applicable: `loading`, `empty`, `error`, `open`/`closed` (each `Tooltip` owns its own).

## Motion & Animations

| Trigger | Animation / Transition                                         | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback |
| ------- | -------------------------------------------------------------- | ------------------------------------------------------ | ----------------------- |
| _none_  | — (`IconButton` and `Tooltip` own their transitions and fallbacks) | —                                                      | —                       |

## Tokens

| Region            | Token (TOKENS.md)                                                       |
| ----------------- | ----------------------------------------------------------------------- |
| gap between arrows | `var(--spacing-sm)` (12 px, so the two 44 px touch hit areas never overlap) |
| arrows            | `IconButton variant="outline" size="medium"` (its own tokens: `var(--border-default)`, `var(--bg-surface)`, `var(--text-default)`, `var(--shape-button)`, `var(--ring-color)`) |
| tooltip           | `Tooltip` (its own tokens)                                              |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: each arrow keeps `IconButton`'s `focus-ring-offset`; DocPager adds no focus style.
- Keyboard map: `Tab` reaches the previous arrow, then the next one (a disabled arrow stays in the tab order, `aria-disabled`, so its reason can be read); `Enter` follows an enabled arrow. Focus on an enabled arrow opens its tooltip; `Esc` closes it (owned by `Tooltip`). No arrow-key model.
- ARIA: the root is a `nav` named from the catalog (`Previous and next pages`), overridable with `aria-label`. The name differs from `DocPreviousNext`'s `Page navigation`, so a page that carries both keeps two unique landmarks (axe `landmark-unique`). Each enabled arrow is a link named `Previous: <title>` / `Next: <title>`; each disabled arrow is a button named `Previous page` / `Next page` (`docPager.previousPage` / `docPager.nextPage`) and described by its reason. The glyphs are decorative (`aria-hidden`, owned by `IconButton`). The tooltip content is the same string as the accessible name (`Previous: Avatar`): while open, `Tooltip` adds `aria-describedby` to the arrow, and a description equal to the name is not announced twice. The test asserts the name and that the description equals it.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state, and the APCA targets: only documented token pairs (`rules/azion-ui-tokens.md` § Contrast); the arrows use the outline button pair.
- `motion-reduce:` fallbacks are owned by `IconButton` and `Tooltip`; DocPager adds no motion.
- Touch target: each arrow is a 32 × 32 px medium `IconButton`, which carries the touch hit area (44 × 44 px on a coarse pointer, 6 px past each edge); the 12 px `--spacing-sm` gap keeps the two hit areas from overlapping (accessibility.md § Touch targets).
- Extension points (`contributing/docs/CODE_QUALITY.md` § 3.5): `data-slot="doc-pager"` and the `data-testid` fallback `doc-pager` on the root, inner parts `doc-pager__previous` / `doc-pager__next`; the exported `DocPagerProps`; a consumer `class` reaches the root `nav` through `$attrs` (Vue attribute fallthrough, no `cn`: no root utility is meant to be overridden).

## Internationalization

| Key                     | English source             | Override prop   |
| ----------------------- | -------------------------- | --------------- |
| `docPager.label`        | `Previous and next pages`  | `ariaLabel`     |
| `docPager.previous`     | `Previous: {title}`        | `previousAriaLabel` |
| `docPager.next`         | `Next: {title}`            | `nextAriaLabel`     |
| `docPager.previousPage` | `Previous page`            | —               |
| `docPager.nextPage`     | `Next page`                | —               |
| `docPager.noPrevious`   | `No previous page`         | —               |
| `docPager.noNext`       | `No next page`             | —               |

- New namespace `docPager`: `packages/ui/src/locales/en/doc-pager.ts`, wired into `en.ts` like `docPreviousNext`, and the same keys in `pt-BR.ts` and `es.ts`. `previousPage` / `nextPage` stay in `docPager`: every component that reads `common` bundles all of it, and only DocPager names a disabled page arrow (adding them to `common` pushed 28 budgets over).
- Formatting: none; `{title}` is filled with `useTranslate`'s `fill`, and the title is passed through as written.

## Right-to-left

- Layout: logical order only; the previous arrow sits at the inline start and the next arrow at the inline end, so the pair mirrors under `dir="rtl"`.
- Icons: `az-arrow-left` (previous) and `az-arrow-right` (next) are in `DIRECTIONAL_ICONS`, so the stylesheet mirrors them in right-to-left; DocPager adds no `rtl:rotate-180` or `rtl:-scale-x-100` (the `rtl-double-flip` check blocks it).
- Keyboard: no horizontal arrow-key logic.
- User data: the destination titles are plain text in the accessible name and the tooltip; no `<bdi>` needed beyond the tooltip's own rendering.

## Responsive

- Container queries: none; fixed size (two 32 px arrows and one 12 px `--spacing-sm` gap).
- Narrow (≤ 640 px or a narrow container): unchanged; the pair keeps its size and never wraps or shrinks, and the title beside it (in `DocPageHeader`) scrolls instead.
- Touch: targets ≥ 24 px (44 px on `pointer: coarse`) through `IconButton`'s hit area; the tooltip is a hover and focus aid only, and the accessible name carries the same title on touch.
- Reflow: no horizontal scroll at 320 px and 200 % zoom (WCAG 1.4.10, 1.4.12); the pair is about 76 px wide at every width.

## Performance

- Bundle budget: the `doc-pager` entry in `.size-limit.json` (includes `IconButton` and `Tooltip`).
- Runtime budget: none; static apart from the two tooltips.
- Heavy parts: none.

## Examples

- Default: both neighbours present, two enabled arrows with their tooltips; the usual middle-of-the-list page.
- FirstPage (`first-page.vue`): `previous` is `null`, so the previous arrow is disabled with `No previous page` and stays in place. Justified in writing here: the disabled side with its reason is the component's one state.
- LastPage (`last-page.vue`): `next` is `null`, so the next arrow is disabled with `No next page`. Justified in writing here: it shows the mirror end of the list, where the arrow at the inline end is the disabled one.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
