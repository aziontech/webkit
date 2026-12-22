---
name: link-directory
category: marketing
structure: composition
status: implemented
spec_version: 6
checksum: dbd8315cf4af46ae54d0c640cee7d6d908f2f8181086c3c0419bd0c47d651efe
created: 2026-09-24
last_updated: 2026-12-22
---

# Column Navigation — Component Spec

## Purpose

A directory of destinations laid out in columns on one set of shared hairlines: each column carries an overline heading over a rule, then its rows, a glyph, the destination's name, and one line of what it is. It is the page-level navigation band a marketing page closes a section with, so a reader who got that far can leave for anything the platform holds without going back to the bar.

## When to use

- Use LinkDirectory for a columned directory of destinations inside a marketing band.
- As the "everything on the platform" band of a product, solutions or pricing page, under a `module-header` and inside the page's frame.
- When a set of destinations is grouped and the group's name carries as much as the destinations under it.
- When each destination needs a glyph and one line of what it is, not just a label.
- When the same directory appears on several pages and has to read identically on every one.

## When NOT to use

- For the header's mega-menu: use `navigation-menu`, which owns the trigger, the panel, and the open/closed state this block deliberately has none of.
- For a set of claims rather than destinations: use `card-grid` with `feature-item`, or `bento-grid` when the claims are unequal.
- For the site-wide link directory at the foot of the page: use `footer`, which already lays its columns out.
- For a trail back up the current hierarchy: use `breadcrumb`.
- For the headings of the page currently being read: use `doc-table-of-contents`.

## Related

- `card-grid`: the equal-cell grid whose `divider` register draws its rules the same way; reach for it when the cells are cards rather than columns of links.
- `bento-grid`: unequal cells on the same shared rules.
- `navigation-menu`: the same anatomy inside an overlay, with a trigger and a panel.
- `footer`: the other place a directory of links is laid out in columns.
- `module` / `registration-frame`: the frame this block is normally dropped into.

## Best practices

- Name the block with `aria-label`. It is a `nav` landmark, and a page carrying more than one needs every one of them named.
- Let the grid draw the rules: a column paints the page canvas and the 1px gaps between columns are the hairlines, so a border added inside a column doubles them.
- Keep the column count and the number of groups in step: four groups in a three-column block wrap the fourth onto a row of its own, beside two tracks of bare canvas.
- Give every row in a column a `description`, or give none of them one; a single row without its line reads as a mistake rather than as brevity.
- Leave `href` empty for a destination that does not exist yet. The row still renders and still reads, and it does not answer the pointer or take focus.
- Inside a framed page column, set the surrounding `registration-frame` to `flush` so the column's rules stay one hairline each.

## Usage

```vue
<script setup>
  import LinkDirectory from '@aziontech/ui/link-directory'
</script>

<template>
  <LinkDirectory
    aria-label="Platform"
    :columns="4"
    :mobile-columns="2"
  >
    <LinkDirectory.Column title="Build">
      <LinkDirectory.Item
        icon="az az-workloads"
        title="Workloads"
        description="Put an application on a hostname, everywhere"
        href="/workloads"
      />
      <LinkDirectory.Item
        icon="az az-functions"
        title="Functions"
        description="Run serverless code at the edge"
        href="/functions"
      />
    </LinkDirectory.Column>
    <LinkDirectory.Column title="Store">
      <LinkDirectory.Item
        icon="az az-sql-database"
        title="SQL Database"
        description="A distributed SQL database"
        href="/sql-database"
      />
    </LinkDirectory.Column>
  </LinkDirectory>
</template>
```

## Sub-components

- `link-directory-column/link-directory-column.vue`: one column of the directory: its overline heading over a rule, then the rows it holds, as a list that heading names.
- `link-directory-item/link-directory-item.vue`: one destination row: a glyph, the destination's name, and one line of what it is.

Column props: `title` (`string`, default `''`), the column's overline heading, which also names its list for a screen reader. Column slot: `default`, the column's rows, composed as `LinkDirectory.Item` elements.

Item props: `icon` (`string`, default `''`), icon-font class for the glyph, e.g. `az az-workloads`; `title` (`string`, default `''`): the destination's name, the row's first line; `description` (`string`, default `''`): one line of what the destination is, omitted when empty; `href` (`string`, default `''`): the destination, where empty renders a row that is not a link and not focusable. Item event: `click`, `(event: MouseEvent, item: LinkDirectoryItemTarget)`, fired only by a row that has an `href`, with `item` carrying `{ title, href }` so a consuming app can `preventDefault()` and route the destination itself instead of reloading.

The compound `index.ts` annotates the `Object.assign` result with an explicit `typeof LinkDirectory & { Column: typeof LinkDirectoryColumn; Item: typeof LinkDirectoryItem }` type. Without it, declaration emit expands the root's private `Props` interface and `vue-tsc` fails with TS4082 ("default export of the module has or is using private name"). Do not simplify it back to a bare `Object.assign`.

## Props

| Prop            | Type                         | Default | Required | JSDoc                                                                                                |
| --------------- | ---------------------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------- |
| `ariaLabel`     | `string`                     | `''`    | false    | Accessible name for the navigation landmark; a page carrying more than one needs each of them named. |
| `columns`       | `LinkDirectoryColumns`       | `4`     | false    | How many columns the directory fans out to at the large breakpoint.                                  |
| `mobileColumns` | `LinkDirectoryMobileColumns` | `1`     | false    | How many columns the directory holds below the small breakpoint.                                     |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                      |
| --------- | ----- | -------------------------------------------------------------------------- |
| `default` | —     | The columns, composed as `LinkDirectory.Column` elements in reading order. |

## States

- Visual states: `default`, `hover`, `focus-visible`
- `data-columns` and `data-mobile-columns` on the block mirror the track counts it lays out at each breakpoint
- `data-linked` on a row mirrors a non-empty `href`; it is what gates the row's hover and focus plate (inset 1px from each edge, so two lit rows never touch) and its brand glyph, so a row with nowhere to go never answers the pointer
- Below the small breakpoint the block holds `mobileColumns` tracks and every column claims one of them
- While the grid holds two tracks (a three- or four-column block between the small and large breakpoints, or `mobileColumns` `2`), a last column left alone on its row spans both tracks, so no empty cell shows the divider fill
- At the large breakpoint, a three- or four-column block whose last row is not full keeps its columns one track wide and fills the free tracks with one canvas cell
- Empty: a block with no columns draws no rules, so an unfilled block leaves no hairline on the page

## Motion & Animations

| Trigger                                       | Animation / Transition                                        | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| --------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| row hover / focus (plate surface)             | `transition-colors duration-fast-02 ease-productive-entrance` | semantic duration + easing                             | `motion-reduce:transition-none` |
| row hover / focus (glyph takes the brand ink) | `transition-colors duration-fast-02 ease-productive-entrance` | semantic duration + easing                             | `motion-reduce:transition-none` |

## Tokens

| Region                              | Token (TOKENS.md)                                                           |
| ----------------------------------- | --------------------------------------------------------------------------- |
| block rules (the grid's gaps)       | `var(--border-default)`                                                     |
| column surface                      | `var(--bg-canvas)`                                                          |
| column heading rule                 | `var(--border-default)`                                                     |
| typography (column heading)         | `.text-overline-md`                                                         |
| column heading ink                  | `var(--primary)`, the logo orange (owner-accepted exception in light, EB-2) |
| typography (row title)              | `.text-label-md`                                                            |
| row title ink                       | `var(--text-default)`                                                       |
| typography (row description)        | `.text-body-sm`                                                             |
| row description ink                 | `var(--text-muted)`                                                         |
| typography (row glyph)              | `text-(length:--size-5)`                                                    |
| row glyph box                       | `var(--size-5)`                                                             |
| row hover / focus plate             | `var(--bg-hover)`                                                           |
| row hover glyph ink                 | `var(--primary)`                                                            |
| shape (row hover plate)             | `var(--shape-card)`                                                         |
| spacing (column inset)              | `var(--spacing-lg)`                                                         |
| spacing (glyph to text)             | `calc(var(--spacing-md) + var(--spacing-2xs))`                              |
| spacing (row plate padding, inline) | `var(--spacing-md)`                                                         |
| spacing (row plate padding, block)  | `var(--spacing-sm)`                                                         |
| spacing (title to description)      | `calc(var(--spacing-2xs) / 2)`                                              |
| ring                                | `var(--ring-color)`                                                         |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: a row with an `href` takes the shared linked-cell look (roadmap 2.13): keyboard focus fills it with the same `var(--bg-hover)` plate as hover and draws `focus-ring-inset` inside that plate, so the ring never spills onto the neighbouring rows; a row with nowhere to go is not a link and is not focusable.
- Keyboard map: `Tab` moves through the rows in DOM order and `Enter` follows one. The block is a set of links, not a composite widget, so it declares no arrow-key model and traps nothing.
- ARIA: the block is a `nav` landmark named by `ariaLabel`; each column's rows are a list named by that column's heading through `aria-labelledby` (id from `useId`), so the group and its length are announced before the rows; the glyph is `aria-hidden`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the row's title is `var(--text-default)` and its description `var(--text-muted)` on `var(--bg-canvas)`, and the hover plate keeps both on `var(--bg-hover)`.
- `motion-reduce:transition-none` on the row's hover transition, on the same class string.
- Touch target: a row is at least 44 px tall and spans the column's full width, and its hover plate is pulled past the text on both sides so the target is the row, not the words.

## Examples

- Default
- Unlinked: a column of destinations with no `href` beside one of linked rows (justified: a row with nowhere to go is a rendered state that does not show on the default block).
- WithoutDescription: rows with no `description`, one line each (justified: the one-line row is a rendered state that does not show on the default block).
- Columns: the same directory at two, three and four tracks (justified: `columns` is the block's only layout axis (it declares no `variant` and no `size`), an ordered scale shown as one comparison, and the fan-out is invisible on a single default block).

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
