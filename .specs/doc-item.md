---
name: doc-item
category: docs
structure: monolithic
status: implemented
spec_version: 3
checksum: 6e3e8adc6dc4d2987d36abb9c16e5b0f53f45b8cd51739506b9a5ef06a6dfd23
created: 2026-08-22
last_updated: 2026-12-15
---

# DocItem — Component Spec

## Purpose

One row of the documentation's related-content list: a leading glyph in a framed 32px tile, the row's name, and the sentence that says what the thing is. When it has an `href` the title becomes an anchor stretched over the whole row (one tab stop, the full row as the hit area) closed by a trailing chevron, or a diagonal arrow when the destination leaves the documentation. The shell keeps `role="listitem"`, so a set of rows inside an `ItemList` is a real list to assistive technology.

## When to use

- The "Related products" band a page ends on: peer destinations where each entry needs a sentence to be understood.
- A one-column list of concepts or next steps, read at the page's own measure, with or without links.

## When NOT to use

- For a grid of scannable entries whose titles carry most of the meaning: use `DocCard` inside a `DocCardGroup`; a card claims a tile, a row claims one line.
- For an application resource list: compose `Item` and its parts directly; this row is documentation chrome.
- For a single call to action at the end of a page: that is a button, not a row.

## Related

- `DocCard`: the cell counterpart. A card claims a whole tile; this claims one line.
- `Item` / `ItemMedia` / `ItemContent` / `ItemTitle` / `ItemDescription` / `ItemActions`: the Azion UI anatomy this row composes.
- `RegistrationFrame` + `ItemList`: the documented group pattern: the page draws one framed surface holding an `ItemList`, and the list rules between the rows. There is no `DocItemGroup` in the package; the group is this composition.

## Best practices

- Keep the title to a noun phrase and let the sentence carry the verb; inline code in the sentence renders as the chip.
- Give every row of one list the same shape (all with glyphs or none, all linked or none) so the column reads as one object.
- Compose rows inside a `RegistrationFrame` (with a solid surface) holding an `ItemList`: the frame draws the single box and the list draws full-width dividers, and the `role="list"` parent is what makes each row's `role="listitem"` valid.

## Usage

```vue
<script setup>
  import DocItem from '@aziontech/ui/doc-item'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
  import ItemList from '@aziontech/ui/item-list'
</script>

<template>
  <RegistrationFrame class="w-full bg-(--bg-surface)">
    <ItemList>
      <DocItem
        title="Functions"
        icon="az az-code"
        href="/docs/functions"
      >
        Build serverless applications on Azion's global network.
      </DocItem>
      <DocItem
        title="SQL Database"
        icon="az az-database"
        href="/docs/edge-sql"
      >
        Store relational data across the network.
      </DocItem>
    </ItemList>
  </RegistrationFrame>
</template>
```

## Props

| Prop     | Type                  | Default   | Required | JSDoc                                                 |
| -------- | --------------------- | --------- | -------- | ----------------------------------------------------- |
| `title`  | `string`              | `''`      | false    | The row's name — what the reader is choosing.         |
| `icon`   | `string`              | `''`      | false    | Azion icon class for the leading glyph.               |
| `href`   | `string`              | `''`      | false    | Destination; when set the whole row becomes the link. |
| `target` | `'_self' \| '_blank'` | `'_self'` | false    | Where the link opens.                                 |
| `label`  | `string`              | `''`      | false    | Fallback copy when the default slot is empty.         |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                 |
| --------- | ----- | ----------------------------------------------------- |
| `default` | —     | The row's copy: one or two sentences of inline prose. |

## States

- Visual states: `default`, `hover` and `focus-visible`, the last two exist only when the row is a link, and both are driven off the single title anchor via the shell's `has-[a:hover]` / `has-[a:focus-visible]` variants; a row with no `href` is inert
- The anchor appears on data, not on a mode prop: the title wraps in an anchor when `href` is set, and the trailing glyph region renders only then
- An external destination (absolute URL, `mailto:`, or explicit `target="_blank"`) swaps the chevron for the diagonal arrow (mirrored in right-to-left, so it points up and toward the inline end and its hover nudge follows it) and, for `target="_blank"`, adds `rel="noopener noreferrer"`
- `data-doc-chrome` is the `DocProse` contract (prose rules stop at the row's edge)
- Inline code: the chip `DocProse` defines (`.text-label-code-sm`, one step under the 14px text around it, 2px block padding (`py-0.5`), `var(--spacing-2xs)` inline padding, outline as an `inset-ring` with a `border` only under `forced-colors`, `wrap-anywhere` + `box-decoration-clone`), so it is never taller than the `.text-body-sm` line and chips on consecutive wrapped lines keep at least a 1px gap; code inside `pre` never takes the chip (`src/test/inline-code.test.ts`)
- Below `sm` an internal link drops its chevron column (the whole row is already the link), so the text gets the row width; an external link keeps its new-tab arrow.

## Motion & Animations

| Trigger                     | Animation / Transition                                                 | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| --------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover on a linked row       | `transition-colors duration-moderate-01 ease-productive-entrance`      | inline (matches catalog)                               | `motion-reduce:transition-none` |
| hover on the trailing glyph | `transition-[translate] duration-moderate-02 ease-expressive-entrance` | semantic                                               | `motion-reduce:transition-none` |

## Tokens

| Region                           | Token (TOKENS.md)          |
| -------------------------------- | -------------------------- |
| typography (inline code)         | `.text-label-code-sm`      |
| text (glyph, title, inline code) | `var(--text-default)`      |
| text (trailing glyph)            | `var(--text-muted)`        |
| tile surface                     | `var(--bg-surface-raised)` |
| tile border                      | `var(--border-muted)`      |
| tile shape                       | `var(--shape-control)`     |
| row hover + inline-code surface  | `var(--bg-hover)`          |
| inline-code inset ring           | `var(--border-default)`    |
| inline-code shape                | `var(--shape-control)`     |
| inline-code inline padding       | `var(--spacing-2xs)`       |
| spacing (title to copy)          | `var(--spacing-2xs)`       |
| ring                             | `var(--ring-color)`        |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the shell draws `has-[a:focus-visible]:ring-2` with `var(--ring-color)`, inset, so the whole row lights when its one anchor is focused; the anchor itself suppresses its own outline.
- Keyboard map: `Tab` reaches a linked row's title anchor, one stop per row; `Enter` follows it. A row with no `href` is not focusable and not announced as interactive.
- ARIA: `role="listitem"` lives on the shell, never on the anchor (axe `aria-allowed-role` forbids it there), so rows inside an `ItemList` with `role="list"` form a valid list. The anchor wraps only the title text, so the accessible name is the row's name with no duplicated `aria-label`; the stretched after-pseudo makes the whole row the pointer hit area without changing the accessible structure. Both glyphs are decorative (`aria-hidden`).
- A row that leaves the documentation carries `rel="noopener noreferrer"` on `target="_blank"` and swaps the chevron for a diagonal arrow, so the destination change is visible and not colour-only.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- Touch target: the full row is the hit area, comfortably over 40×40 px.
- A link that opens a new tab (`target="_blank"`) carries a visually hidden ` (opens in a new tab)` (`common.newTab`) inside its accessible name, the same words `DocMarkdown` adds to external prose links.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the chevron mirrors; the external-link arrow does not, but its hover nudge moves toward the end edge (`rtl:` flips the `translate-x`).
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Examples

- Default — the documented pattern: a `RegistrationFrame` holding an `ItemList` of linked rows. Justified in writing here: a lone row is not the unit the page composes — `role="listitem"` requires a `role="list"` parent to be valid (axe `aria-required-parent`), so even the default render is the composed list rather than a single-row arg canvas.
- Variants — composite story covering the axes that change the anatomy: an external destination (diagonal arrow + `rel="noopener noreferrer"`), a row without a glyph, and inert rows with no `href` at all — where the anchor and the trailing glyph region disappear. Justified in writing here because the rendered structure itself changes with `href` and the destination, which no single-arg story can show.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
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
