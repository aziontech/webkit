---
name: doc-prose
category: docs
structure: monolithic
status: implemented
spec_version: 11
checksum: 280ec4d8bb0b031e7c3dcf4ada426544592c26454145539a28bb33defcd241da
created: 2026-08-21
last_updated: 2026-12-22
---

# DocProse — Component Spec

## Purpose

The typography contract every documentation page inherits. A markdown or MDX pipeline compiles text to plain semantic HTML (`h2`, `p`, `ul`, `table`, `a`, `code`) and this container is what gives that HTML the Azion type scale, the semantic colors and the vertical rhythm, so an author writes markdown and never a class. It styles **descendants** rather than itself, so it works the same over any renderer's output, a slot of hand-written markup, or raw HTML from a CMS.

## When to use

- Wrapping the body of a documentation or changelog page, whatever produced its HTML.
- Giving authored prose inside a documentation block (a step's body, a tab's panel) the same type contract as the page around it.

## When NOT to use

- To cap the whole column: `DocProse` caps only running text (see the reading measure under Tokens). The consumer sets the column width with `.layout-column-content` (`--layout-measure-content`, 876px).
- To style an Azion UI component's internals. Those are chrome and are excluded by design; restyle nothing from here.
- For a single run of body copy in an application screen: use the `text-body-*` tokens directly.

## Related

- `DocPageHeader`: the page masthead above this container; its `h1` is chrome, so authored content starts at `h2`.
- `DocCallout` / `DocCard` / `DocSteps`: blocks that sit inside prose and mark themselves `data-doc-chrome` so the contract stops at their edge.

## Best practices

- Mark a documentation component's root `data-doc-chrome` so prose rules stop there, and `data-doc-block` so it takes the block rung of the ladder. A callout is both.
- Do not add per-page overrides. If a rung is wrong, it is wrong for every page and belongs in this contract.
- Keep the consumer's column cap outside this component; it is typography, not layout.

## Usage

```vue
<script setup>
  import DocProse from '@aziontech/ui/doc-prose'
</script>

<template>
  <article class="layout-column-content">
    <DocProse>
      <h2>Deploy an application</h2>
      <p>Templates are ready-made projects that go live in a few clicks.</p>
      <ul>
        <li>A workload bound to its own domain</li>
        <li>A certificate issued and renewed for you</li>
      </ul>
    </DocProse>
  </article>
</template>
```

## Props

| Prop      | Type                  | Default    | Required | Description                                                                                                                                                                                                               |
| --------- | --------------------- | ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `size`    | `'small' \| 'medium'` | `'medium'` | false    | Running text size: `medium` for a documentation page, `small` for prose inside a drawer, a card or a panel.                                                                                                               |
| `variant` | `'page' \| 'answer'`  | `'page'`   | false    | Look of the running text: `page` sets paragraphs and list items in muted text under default headings, as on a documentation page; `answer` sets them in default text, for an assistant's answer read as the main content. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                             |
| --------- | ----- | ----------------------------------------------------------------- |
| `default` | —     | The document body: markdown-rendered HTML or hand-written markup. |

## States

- Visual states: `default`, plus `hover` and `focus-visible` on descendant links, and `hover` on an authored inline `code` chip (a ring, and a tooltip offering the copy)
- No `data-state`: the container is static and holds no state of its own
- Variant: `data-variant` mirrors `variant`. `answer` sets paragraphs and list items in `var(--text-default)` instead of `var(--text-muted)`; a paragraph inside a blockquote stays muted, and everything else (headings, code, links, tables, rules) is the same in both (`StreamingResponse` uses `answer`)
- Size: `data-size` mirrors `size`. `small` sets paragraphs and list items in `.text-body-sm` (14px), the body size of the drawer, card or panel around it, so a README inside a drawer is not set larger than the drawer's own text (A7-149); headings, code and tables keep their sizes
- Reflow: an inline `code` chip wraps at any character (`wrap-anywhere`, with `box-decoration-clone` so each line keeps the chip's outline and padding), so a long path or URL never widens the column at 320px or at 200% zoom. Code inside `pre` keeps its lines
- Inline code chip: `.text-label-code-md` (14px, one step under the 16px paragraph) in a paragraph or list item, `.text-label-code-sm` (12px) in a table cell and at `size="small"`, so the chip always reads one step under the text around it; 2px of block padding (`py-0.5`) around the 14px chip and 1px (`py-px`) around the 12px chip (0.5px in Firefox, whose 12px text box is 1px taller, so the chip is 18px tall in every browser), an inline padding of `var(--spacing-2xs)`, and its outline drawn inside the box (`inset-ring`, a real `border` only under `forced-colors`), so the chip sits inside the line box of the text around it and chips on consecutive wrapped lines keep at least a 1px gap. It wraps at any character (`wrap-anywhere` + `box-decoration-clone`, so each line keeps its own outline and padding). In a table cell the chip stays on one line (`whitespace-nowrap`), so a class or token name never breaks at its hyphens; the table scrolls sideways instead. The same chip renders in `DocProse`, `DocCallout` and `DocItem`. The chip is for inline code only: its selector excludes `code` inside `pre`, so a fenced code block never gets the outline, the fill, the per-line box or the copy ring and keeps the plain code-block look. `src/test/inline-code.test.ts` measures the gap and checks a `pre code` block stays plain, in a styled suite.
- Clicking an authored inline `code` chip copies its text (a chip inside a link is the link: no copy ring, no tooltip, the click follows the link); the tooltip reads `Copy`, then `Copied`, and falls back to `Press ⌘C to copy` on macOS (`Press Ctrl+C to copy` elsewhere, the modifier from the `kbd` catalog) with the chip selected when the clipboard is refused. A chip inside `pre`, inside a link, or generated by a component (it carries a `data-testid`, or holds child elements) is excluded
- A chip marked as a command (`<code data-command>`) is also a control: on mount it gets `role="button"`, `tabindex="0"` and the name `Copy {value}` (the `copyText.copy` key), `Enter` or `Space` copies it, focus shows the same tooltip, and a focus ring (`var(--ring-color)`) marks it. Only commands become tab stops; a plain chip keeps its look and stays a pointer shortcut. Every copy selects the whole chip and announces the result (`Copied`, or the manual shortcut) through the page announcer (`useAnnouncer`, one polite live region per page). The behaviour is the shared `useInlineCodeCopy` composable; a chip is handled by its nearest `data-code-copy` root only, so a DocCallout inside DocProse copies once.
- Reads two descendant contracts: `data-doc-chrome` (every prose rule stops there) and `data-doc-block` (takes the block rung of the ladder; a block that opens a tab panel takes no top margin, the panel's own gap is the only one)

## Motion & Animations

| Trigger                     | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| --------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| descendant link hover/focus | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |
| copy tooltip enter/leave    | `animate-popup-scale-in` / `animate-popup-scale-out`              | `popup-scale-in` / `popup-scale-out`                   | `motion-reduce:animate-none`    |

## Tokens

| Region                                     | Token (TOKENS.md)                                                                                                                                                       |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| typography (h1)                            | `.text-heading-2xl` / `sm:.text-heading-xl`                                                                                                                             |
| typography (h2)                            | `.text-heading-xl` / `sm:.text-heading-md`                                                                                                                              |
| typography (h3)                            | `.text-heading-lg` / `md:.text-heading-sm`                                                                                                                              |
| typography (h4, h5, h6)                    | `.text-heading-xs`                                                                                                                                                      |
| typography (body, list item)               | `.text-body-prose-md`; `size="small"`: `.text-body-sm`                                                                                                                  |
| typography (inline code)                   | `.text-label-code-md`; `.text-label-code-sm` in a table cell and at `small`                                                                                             |
| text (heading, strong, code)               | `var(--text-default)`                                                                                                                                                   |
| text (body, list item)                     | `var(--text-muted)`; `var(--text-default)` at `variant="answer"`                                                                                                        |
| text (blockquote, list marker)             | `var(--text-muted)`                                                                                                                                                     |
| link                                       | `var(--text-link)`                                                                                                                                                      |
| link.hover                                 | `var(--text-link-hover)`                                                                                                                                                |
| surface (inline code)                      | `var(--bg-hover)`                                                                                                                                                       |
| border (inline code, inset ring; hr)       | `var(--border-default)`                                                                                                                                                 |
| spacing (inline code)                      | `var(--spacing-2xs)` inline, 2px (`py-0.5`) block, 1px (`py-px`) for the 12px chip                                                                                      |
| border (blockquote rule)                   | `var(--border-strong)`                                                                                                                                                  |
| shape (inline code)                        | `var(--shape-control)`                                                                                                                                                  |
| surface (copy tooltip)                     | `var(--bg-contrast)` / `var(--text-contrast)`                                                                                                                           |
| focus (command chip)                       | `var(--ring-color)`                                                                                                                                                     |
| spacing (section step)                     | `var(--spacing-14)` (open, 56) / `var(--spacing-12)` (close, 48)                                                                                                        |
| spacing (block, indent)                    | `var(--spacing-lg)`                                                                                                                                                     |
| spacing (base rung)                        | `var(--spacing-md)`                                                                                                                                                     |
| spacing (tightened rungs)                  | `var(--spacing-sm)` / `var(--spacing-xs)`                                                                                                                               |
| ring                                       | `var(--ring-color)`                                                                                                                                                     |
| reading measure (p, ul, ol, blockquote)    | `max-w-(--container-xl)` (644px, about 75 to 80 characters of 16px text); code, tables, frames and other `[data-doc-block]` blocks keep the full width                  |
| table                                      | block, `max-w-full`, `overflow-x-auto` (scrolls sideways when wider than the page); `tabindex="0"` and a 2px `--ring-color` focus ring, so it scrolls from the keyboard |
| typography (table cell)                    | `.text-body-sm`                                                                                                                                                         |
| text (th / td)                             | `var(--text-default)` / `var(--text-muted)`                                                                                                                             |
| border (table row)                         | `var(--border-default)`                                                                                                                                                 |
| spacing (table cell)                       | `var(--spacing-xs)` block / `var(--spacing-sm)` inline                                                                                                                  |
| spacing (before a table or a fenced block) | `var(--spacing-md)` — two framed blocks never touch, so their rules never stack                                                                                         |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: descendant links take `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)`.
- Keyboard map: `Tab` moves through descendant links, command chips and prose tables; `Enter` / `Space` on a command chip copies it; arrow keys scroll a focused table that is wider than the page; the container itself is not focusable. After mount (and when the slot content changes) `DocProse` gives every prose table outside `[data-doc-chrome]` `tabindex="0"` unless it already has one, the same as the docs markdown renderer, so a table that scrolls sideways is reachable from the keyboard (axe `scrollable-region-focusable`).
- ARIA: none: the container adds no role. The semantics are the author's HTML (`h2`, `ul`, `blockquote`), which is the point of the contract.
- Contrast: headings, `strong` and inline `code` are `--text-default` (≥14.7:1). **Body copy and list items are `--text-muted`, which is 3.78:1 on canvas and 3.95:1 on surface in light mode: under the 4.5:1 AA needs for body text** (dark is fine at 5.32:1 / 5.01:1). The contract carries that gap knowingly and in one place; closing it means a documentation body ink one step darker (`#737373` reads the same and clears AA at 4.54:1), not a per-page override.
- A plain chip copy adds **no tab stops**: it is a pointer shortcut over text that stays selectable the ordinary way, so a page of thirty chips does not become thirty stops. A command chip (`data-command`) is the exception, a `role="button"` stop that `Enter` / `Space` copies, because a reader runs a command and should reach it from the keyboard. The tooltip is `role="tooltip"` and `pointer-events-none`; the result is announced in a polite live region.
- `motion-reduce:transition-none` on the descendant link transition.
- Touch target: not applicable; the container is not interactive.
- Teleported content: the teleported copy tip binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.

## Examples

- Default: the full ladder over the semantic HTML a Markdown source renders to: headings, paragraphs, links, inline code, both list kinds, a blockquote and an `hr`. The source goes through `DocMarkdown`, the way a documentation page reaches `DocProse`; the Chrome boundary example keeps hand-written markup, which shows the contract is not tied to that renderer.
- Sizes: the same short README at `medium` and at `small`, the size for prose inside a drawer, card or panel.
- Answer: a short answer at `variant="answer"` (default running text, the quote still muted); `page` (muted running text) is the Default.
- Chrome boundary: the same prose wrapping a subtree marked `data-doc-chrome`, whose headings and paragraphs keep their own styling. Justified in writing here because "styles descendants, but stops at a component's edge" is the component's other core promise, and it is invisible in the Default story.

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
