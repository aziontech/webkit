---
name: sources
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 12
checksum: 6b3ef1860df4ceeef54eed1067b6985c12d60f267f06bbe59f525f400fd8a8e5
template: 2
created: 2026-11-11
last_updated: 2026-12-25
---

# Sources — Component Spec

## Purpose

The sources a generative AI response drew on (ChatGPT's Sources, Cloudscape's sources section, AI
Elements Sources): a quiet toggle under the response, the stacked marks of up to three cited sources, `+N` for the rest
and `Sources` with a chevron, that opens the list in place below it, one link row per source. Sources the answer searched but did not cite (`cited: false`) are listed
under More, after the Citations. It sits in the message body, after the response and above
`ChatMessage.Actions`. Each mark is the site's favicon (`image`), its icon,
or its first letter on a colour of its own, so three sources never look alike.

## When to use

- A response is grounded in documents, pages or records the reader may want to open or verify.

## When NOT to use

- Related links that the response did not use: `help-panel` links or a plain list.
- A single source: cite it inline with `Citation`; a list of one is noise.

## Related

- `citation`: the inline chip whose numbers point at these items.
- `streaming-response`: renders the citations; pass it the same items.
- `chat-message`: the toggle goes in the message body, after the response and before the action row.
- `reasoning`: the same quiet toggle and in-place reveal.

## Best practices

- Order items as the response first cites them, so `[1]` is item 1; put uncited items (`cited: false`) last so the numbers stay aligned.
- Use the page title as the title and the site's own name as `site` (`Azion`, `GitHub`); without `site` the host of `href` shows.
- Pass `publisher` and `publishedAt` when you have them.
- Keep the list closed by default; the inline citations are the primary path.
- Give `image` the site's favicon URL when the app has one (from the search tool's result); otherwise `icon` for a site in the icon set, or nothing for the lettered mark.

## Usage

```vue
<script setup>
  import Sources from '@aziontech/ui/sources'
</script>

<template>
  <Sources
    :items="[
      {
        title: 'Real-Time Purge',
        href: 'https://www.azion.com/en/documentation/',
        description: 'Removes a cached object from every data center in a few seconds.',
        site: 'Azion',
        publisher: 'Azion Technologies',
        publishedAt: '2026-03-02'
      },
      {
        title: 'aziontech/azion',
        href: 'https://github.com/aziontech/azion',
        site: 'GitHub',
        image: 'https://github.com/favicon.ico'
      },
      { title: 'Cache-Control', href: 'https://www.w3.org/Protocols/', cited: false }
    ]"
  />
</template>
```

## Props

| Prop          | Type            | Default | Required | JSDoc                                                                                                             |
| ------------- | --------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `items`       | `SourcesItem[]` | `[]`    | false    | The sources behind the response, in citation order; item `n` is what `[n]` points at.                             |
| `title`       | `string`        | `''`    | false    | Label of the toggle that opens the list. Empty shows `Sources` and names the toggle with the count (`3 sources`). |
| `defaultOpen` | `boolean`       | `false` | false    | Initial open state when uncontrolled.                                                                             |

Data-driven: a source list is a record set the response already holds, like table rows.
Exports: `"./sources"`; exported type `SourcesItem` (`title`, `href?`, `description?`, `site?`,
`image?`, `icon?`, `publisher?`, `publishedAt?`, `cited?`) from `sources/types.ts`, shared with
`StreamingResponse` and `Citation`. Private parts: `parts/sources-mark.vue` draws one round mark
(stacked in the toggle and leading each row), and `parts/sources-link.vue` one row of the list, the same row the `Citation` card draws.
Composed DS components: none.

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                                    |
| -------------- | --------- | ----------- | ------------- | -------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | The list's open state, toggled by the toggle. Unbound, the state is local and starts from `defaultOpen`. |

## Events

_No events._

## Slots

_No slots._

## States

- `data-state="open|closed"` on the root, the toggle and its chevron; renders nothing when `items` is empty.
- Not applicable: `disabled`, `readonly`, `invalid`, `loading`, `error` (the list is data the response already holds) and `empty` (it renders nothing).
- The root is a full-width column: the toggle, then the list.
- Toggle: the marks of the first three cited items (all items when none is cited), overlapping by 8 px; `+N` (`sources.extra`) when more items follow; `title` or `Sources`; a chevron in a 16 px box that points to the inline end and turns down when open. The marks stay in place while the list is open. A mark is the site's favicon (`image`), else its logo (`icon`; the Azion glyph takes `text-(--primary)`), else its first letter on a colour of its own.
- List: the cited group, then More (`cited: false`) with a label over each when both exist; otherwise one unlabelled list. One `li` per source.
- Row: a link to `href` (a safe URL; `target="_blank"` for an external URL) holding the 20 px mark on the title's first line, the title on one line and a muted line under it, up to two lines tall: the `description` snippet, else `site · publisher · date` (medium date in the reader's locale; parts it lacks are left out; none, a one-line row). The title is cut with an ellipsis after one line, the text under it after two. Hover fills the row; the fill is inset 1 px top and bottom so two filled rows never touch. An unsafe `href` draws the row as plain text with no hover.
- Mark: favicon (`image`, a safe URL), else `icon`, else the first letter of the site on one of seven `--chart-series-*` colours picked by a stable hash of the host; a favicon that fails to load falls back to the letter.

## Motion & Animations

| Trigger              | Animation / Transition                                                                                                                                                                                                                                                                                               | Token                                               | Reduced-motion fallback         |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------- |
| toggle and row hover | `transition-colors duration-fast-02 ease-productive-entrance`                                                                                                                                                                                                                                                        | `fast-02`                                           | `motion-reduce:transition-none` |
| list open/close      | Vue `Transition` on the list: `grid-rows-[0fr]` ↔ `grid-rows-[1fr]`, its child fading `opacity-0` ↔ `opacity-100` with `*:transition-opacity`; enter `transition-all duration-fast-02 ease-productive-entrance`, leave the same with `ease-productive-exit` (one class string per state, the shared disclosure form) | `fast-02`, `productive-entrance`, `productive-exit` | `motion-reduce:transition-none` |
| chevron              | `transition-transform duration-fast-02 ease-productive-entrance`, `data-[state=open]:rotate-90`, `rtl:data-[state=open]:-rotate-90`                                                                                                                                                                                  | `fast-02`                                           | `motion-reduce:transition-none` |

## Tokens

| Region      | Token                                                                                                                                                                                                                                  |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| toggle      | `.text-body-sm`, `var(--text-muted)`, hover `var(--text-default)`, `var(--shape-control)`, at least 32 px tall; `var(--spacing-xs)` between marks, count, label and chevron                                                            |
| mark        | 20 px circles; favicon or icon on `var(--bg-surface-raised)` with `var(--border-default)`; a letter on `var(--chart-series-n)` mixed 30% into `var(--bg-surface-raised)`, ringed in the series colour; overlap ring `var(--bg-canvas)` |
| row         | `var(--spacing-2xs)` inline and `var(--spacing-xs)` block padding, `var(--spacing-xs)` gap, `var(--shape-control)`, hover `var(--bg-hover)`; title `.text-label-md` `var(--text-default)`; line `.text-body-xs` `var(--text-muted)`    |
| group label | `.text-label-sm`, `var(--text-muted)`                                                                                                                                                                                                  |

## Theme gaps

_None._

## Accessibility (WCAG 2.1 AA)

- Visible focus: the toggle shows the `focus-ring` theme utility; the rows show `focus-ring-inset`, so the ring is not clipped by the list's `overflow-hidden` reveal. Both draw the ring token `--ring-color`.
- Keyboard map: `Tab` reaches the toggle, `Enter` / `Space` opens or closes the list; `Tab` then walks the links in order.
- ARIA: the toggle is a `button` with `aria-expanded` and `aria-controls` on the list, named `3 sources` (it holds the visible `Sources`, WCAG 2.5.3) or by `title`; the marks and `+N` are `aria-hidden`, and `+N` is drawn as generated content (`data-extra`, like a letter mark's `data-letter`), so the toggle's visible text stays the word inside its name (axe `label-content-name-mismatch`); each group is a `ul`, labelled Citations or More when both exist; each source is a link named by its title and its line.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.
- Touch: the toggle grows to 44 px on coarse pointers.
- External links open in a new tab (`target="_blank"`, `rel`, and the `common.newTab` hint for screen readers).
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): a plain row; an unsafe `image` is dropped.
- Contrast, documented pairs only: the toggle is `--text-muted` on the message surface (`--text-default` on hover); the title is `--text-default` and the line `--text-muted` on `--bg-surface` or `--bg-canvas`, with the row's `--bg-hover` fill; the letter is `--text-default` on a 30% tint; the series ring is a solid mark (Lc 30).
- Extension points (`CODE_QUALITY.md` § 3.5): the root carries `data-slot="sources"` and the `data-testid` fallback `sources` (a consumer `data-testid` wins; the toggle is `__trigger`); a consumer `class` and every attribute reach the root through `$attrs`. `SourcesProps` and `SourcesItem` are exported from `./sources`.

## Internationalization

| Key             | English source               | Override prop |
| --------------- | ---------------------------- | ------------- |
| `sources.cited` | `Citations`                  | —             |
| `sources.count` | `{count} source(s)` (plural) | `title`       |
| `sources.extra` | `+{count}`                   | —             |
| `sources.label` | `Sources`                    | `title`       |
| `sources.more`  | `More`                       | —             |
| `common.newTab` | `(opens in a new tab)`       | —             |

- `common.newTab` is the one shared string: it is read (visually hidden) after the title of a row that opens in a new tab; there is no override prop.
- Formatting: `Intl.PluralRules` and `Intl.NumberFormat` through `t()`; `publishedAt` with `Intl.DateTimeFormat` (`dateStyle: 'medium'`), a date-only string kept on its day.

## Right-to-left

- Layout: logical utilities; the marks overlap toward the inline end (`-ms`); rows start at the inline start.
- Icons: site glyphs and favicons are not mirrored; the chevron is (it points to the inline end and turns down when open).
- Keyboard: none.
- Hidden count: `+N` is `dir="ltr"`, so its plus stays before the number.
- User data: site names, titles and snippets render with the document direction.

## Responsive

- Container queries: none.
- Narrow: titles and lines cut with an ellipsis on one line each.
- Touch: the toggle grows to 44 px on coarse pointers.
- Reflow: no horizontal scroll.

## Performance

- Bundle budget: see `.size-limit.json` (`sources`).
- Runtime budget: the list is rendered once and shown with `v-show`; favicons load lazily.
- Heavy parts: none.

## Examples

_Examples in `packages/ui/examples/sources/`: Default (the toggle, closed, with `+N`, under an answer; a site icon, a colour favicon from the icon set and letter marks; one source under More), Open (the list open with `default-open`), WithTitle (justified: the only render of the `title` prop, which replaces the count name `Sources` and its `3 sources` accessible name, and of `v-model:open` bound to the parent)._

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
