---
name: doc-pager
category: docs
structure: monolithic
status: implemented
stability: preview
spec_version: 1
template: 2
created: 2026-12-17
last_updated: 2026-12-17
checksum: 25468274a483b5513928a56e2100bf76e0b016fae41bd0eb8727b2c927f502b2
---

# DocPager — Component Spec

## Purpose

The compact previous / next pair for the header of a documentation page: two outline arrow buttons that sit on the title's line, each a link to the neighbouring page, each with a tooltip naming the destination. A side with no neighbour stays in place as a disabled arrow that says why, so the arrows never shift between pages. It is the header companion of `DocPreviousNext`, which closes the page with the destination titles written out (decision OD-1217-9).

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
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: each arrow keeps `IconButton`'s `focus-ring-offset`; DocPager adds no focus style.
- Keyboard map: `Tab` reaches the previous arrow, then the next one (a disabled arrow stays in the tab order, `aria-disabled`, so its reason can be read); `Enter` follows an enabled arrow. Focus on an enabled arrow opens its tooltip; `Esc` closes it (owned by `Tooltip`). No arrow-key model.
- ARIA: the root is a `nav` named from the catalog (`Previous and next pages`), overridable with `aria-label`. The name differs from `DocPreviousNext`'s `Page navigation`, so a page that carries both keeps two unique landmarks (axe `landmark-unique`). Each enabled arrow is a link named `Previous: <title>` / `Next: <title>`; each disabled arrow is a button named `Previous page` / `Next page` (`docPager.previousPage` / `docPager.nextPage`) and described by its reason. The glyphs are decorative (`aria-hidden`, owned by `IconButton`). The tooltip content is the same string as the accessible name (`Previous: Avatar`): while open, `Tooltip` adds `aria-describedby` to the arrow, and a description equal to the name is not announced twice. The test asserts the name and that the description equals it.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state, and the APCA targets: only documented token pairs (`rules/azion-ui-tokens.md` § Contrast); the arrows use the outline button pair.
- `motion-reduce:` fallbacks are owned by `IconButton` and `Tooltip`; DocPager adds no motion.
- Touch target: each arrow is a 32 × 32 px medium `IconButton`, which carries the TT01 hit area (44 × 44 px on a coarse pointer, 6 px past each edge); the 12 px `--spacing-sm` gap keeps the two hit areas from overlapping (accessibility.md § Touch targets).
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

- Bundle budget: about 12.5 KB gzip for `./doc-pager` in `.size-limit.json` (includes `IconButton` and `Tooltip`); the exact limit is the measured size plus the usual headroom, set when the component lands.
- Runtime budget: none; static apart from the two tooltips.
- Heavy parts: none.

## Examples

- Default: both neighbours present, two enabled arrows with their tooltips; the usual middle-of-the-list page.
- FirstPage (`first-page.vue`): `previous` is `null`, so the previous arrow is disabled with `No previous page` and stays in place. Justified in writing here: the disabled side with its reason is the component's one state.
- LastPage (`last-page.vue`): `next` is `null`, so the next arrow is disabled with `No next page`. Justified in writing here: it shows the mirror end of the list, where the arrow at the inline end is the disabled one.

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
- Do not add examples beyond Default + Variants + Sizes + one example per state the component declares (`Loading`, `Disabled`, or another state its States section lists), unless the spec's "Examples" section explicitly justifies the addition. Do not split Variants/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
