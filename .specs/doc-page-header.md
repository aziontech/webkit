---
name: doc-page-header
category: docs
structure: monolithic
status: implemented
spec_version: 10
checksum: 6ddc2788d1e6e362e251992e80dea49c89242e618d9ef5d05204a417223573c1
created: 2026-08-22
last_updated: 2026-12-22
---

# DocPageHeader — Component Spec

## Purpose

The masthead of a documentation page: where the reader is (the breadcrumb), what the page is (the title), what they can do with it (a Copy Page control that hands the page to an AI tool: or, through the `actions` slot, the consumer's own menu; the trail is likewise slottable, for an application whose crumbs route rather than navigate), the deck that says what they will have by the end, and when the content last changed. It closes on a rule spanning the column, which is what gives every `h2` below it something to be subordinate to.

## When to use

- Use DocPageHeader only on documentation pages; console pages use PageHeader.
- At the top of any documentation or changelog page, above `DocProse`.

## When NOT to use

- For an application screen's title: that is `PageHeader`, which carries console actions rather than a Copy Page control.
- For a section heading inside a page: the content's own `h2` does that, and the masthead's `h1` is chrome.
- The documentation home: use `DocHero` (display title, `Get started` and `CopyPromptButton`), then `DocAgentCard`.

## Related

- `DocProse`: the body below it. The masthead's `h1` is chrome, so authored content starts at `h2`.
- `DocTableOfContents`: the rail beside the body, which lists those `h2`s.
- `DocPager`: the compact previous / next arrows a component page puts in the `actions` slot, on the title's line (decision OD-1217-9). Its pair at the foot of the page is `DocPreviousNext`.
- `Button` / `Tooltip` / `Separator`: the meta line's entries: a quiet `text` button (an anchor when the entry has an `href`), the sentence its label has no room for, and the rule between two of them.

## Best practices

- Give every `metaActions` entry a `tip`: two or three words name a control, and only a sentence says what it does.
- Give an entry an `href` when it has a destination, so it is a real link: then prevent the default in `action-click` if the app routes in-page.
- Let `lastUpdated` come from the page's own frontmatter. It is the author's claim that the content changed, not the file's mtime.
- Put the current page last in `breadcrumbs`; it is marked `active` for you.
- Use `title` and `details` for a page ABOUT something (a tool, a product): its mark and maker are a title, and its facts belong between the deck and the meta line.
- Put a page's status (a Preview `Tag`) in the `title-trailing` slot, never inside the `title` slot: inside the title it scrolls away with a long name on a phone, outside it stays in view.
- Put the title's line controls (a `DocPager`, one icon button) in the `actions` slot and keep them compact: they never shrink, so every pixel they take is a pixel the title scrolls under on a phone.
- Fill the `description` slot only when the deck needs markup: a command the reader copies (`npx @aziontech/ui add <id>`) sits in `code`, a reference is a link. A plain sentence stays the `description` prop.

## Usage

```vue
<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
</script>

<template>
  <DocPageHeader
    title="Deploy an application"
    description="Go from a template to a live application in a few clicks."
    :breadcrumbs="[{ label: 'Docs', href: '/docs' }, { label: 'Deploy an application' }]"
    last-updated="2026-06-30"
    :meta-actions="[
      {
        value: 'copy',
        label: 'Copy as Markdown',
        icon: 'az az-copy',
        tip: 'Copy this page as Markdown, ready to paste into an assistant.'
      },
      {
        value: 'agent',
        label: 'Agent setup',
        icon: 'az az-microchip-ai',
        href: '/docs/agent-setup',
        tip: 'Set up your coding agent to build on Azion.'
      }
    ]"
    @action-click="(event, item) => onPageAction(event, item)"
  />
</template>
```

A component page with previous / next arrows on the title's line: the title keeps one line and scrolls under the arrows when it does not fit.

```vue
<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocPager from '@aziontech/ui/doc-pager'
</script>

<template>
  <DocPageHeader
    title="ConsoleShowcaseSection"
    :breadcrumbs="[{ label: 'Components', href: '/components' }, { label: 'ConsoleShowcaseSection' }]"
  >
    <template #actions>
      <DocPager
        :previous="{ label: 'CompetitorComparisonSection', href: '/components/competitor-comparison-section' }"
        :next="{ label: 'ContactFormSection', href: '/components/contact-form-section' }"
      />
    </template>
  </DocPageHeader>
</template>
```

## Props

| Prop          | Type                    | Default | Required | JSDoc                                                                   |
| ------------- | ----------------------- | ------- | -------- | ----------------------------------------------------------------------- |
| `title`       | `string`                | `''`    | false    | The page title.                                                         |
| `description` | `string`                | `''`    | false    | The deck under the title; plain-text fallback for the description slot. |
| `breadcrumbs` | `BreadcrumbItemData[]`  | `[]`    | false    | Ancestor trail, current page last.                                      |
| `lastUpdated` | `string`                | `''`    | false    | When the page's content last changed. ISO date, or a ready-made string. |
| `metaActions` | `DocPageHeaderAction[]` | `[]`    | false    | The controls on the meta line, in reading order.                        |

## Events

| Event          | Payload                                          | Notes                                                                                                                                                                                        |
| -------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action-click` | `(event: MouseEvent, item: DocPageHeaderAction)` | Fired when a meta-line control is activated; `item` is the entry that was picked. Event first, per `event-payloads.md`. A link's default navigation is the consumer's to keep or to prevent. |

## Slots

| Slot             | Scope | Notes                                                                                                                                                                                                                                |
| ---------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `breadcrumbs`    | —     | The trail; replaces the built-in `Breadcrumb` fed by the `breadcrumbs` prop.                                                                                                                                                         |
| `title`          | —     | The page's name; replaces the built-in `h1`, for a title that is more than a string.                                                                                                                                                 |
| `description`    | —     | Rich deck content (a link, an inline command in `code`); the `description` prop is its plain-text fallback.                                                                                                                          |
| `title-trailing` | —     | A short fact beside the name, such as a Preview `Tag`. It sits outside the title scroller, so it never scrolls away: right after the name while the name fits, pinned at the strip's end before the `actions` once the name scrolls. |
| `actions`        | —     | A control on the title's line (a `DocPager`); filled, the title keeps one line beside it at every width. Empty by default; the meta line carries the page's actions.                                                                 |
| `details`        | —     | Rows between the deck and the meta line — a page's own facts, tags or references.                                                                                                                                                    |

## States

- Visual states: `default`. The masthead holds no interactive state of its own apart from the title scroller below; each meta-line entry owns its own hover, focus and tooltip.
- Each region renders only when it has content: no breadcrumb, deck, or meta line appears empty. An unfilled slot with a `v-if`-ed fallback renders no element, so a masthead with no trail pays no gap for the region; an empty `metaActions` with no date renders no meta line at all.
- `data-undated` on the meta line when there is no date: the line then starts with a `text` button, whose label sits one spacing step inside its own box, so the row is pulled left by exactly that padding to keep the ink on the column.
- The rules between entries render from `md` up only. Below that the line wraps per entry, and a rule at the end of a wrapped line has nothing after it.
- Without the `actions` slot the title region is as before: the `h1` (or the `title` slot) takes the line and wraps. With `title-trailing` filled and no `actions`, the region is a wrapping row (`data-trailing`): the name, then the trailing content `--spacing-sm` after it, moving under the name when the line is too narrow.
- `title-trailing` renders in its own wrapper (`${testId}__title-trailing`, `shrink-0`) outside the title scroller, so it is never scrolled, clipped or faded. With `actions` filled, the row holds the scroller, the trailing wrapper and the actions, in that order, `--spacing-sm` apart: the scroller sizes to its title (`flex-initial`) and only shrinks when the line is full, so on a wide screen the trailing content sits right after the name, and on a phone it stays pinned at the strip's end, before the actions, while the name scrolls under it. The actions sit at the line's end (`ms-auto`, plus `--spacing-2xs`), never shrink, and keep `--spacing-md` from the content before them.
- With the `actions` slot filled, the title region and the actions share ONE line at every width, phone included (decision OD-1217-9). The actions sit at the line's end at their natural width and never shrink (`shrink-0`); the title region sits in a scroller (`data-slot="doc-page-header-title"`, `min-w-0 flex-initial`, `overflow-x-auto`, `whitespace-nowrap`, no visible scrollbar, `py-(--spacing-2xs)` with an equal negative block margin so the descenders of a line-height-1 heading are not clipped while the row keeps its height) that keeps the built-in `h1` or the `title` slot on one line and scrolls it sideways when it does not fit, passing under the actions' edge.
- The scroller is a private part (`parts/`, not exported) that the root renders only while the `actions` slot is filled. Its first child is the title content, sized to its text (`w-max`), so a longer or shorter title resizes it.
- `data-overflow-end` on the scroller while text is hidden past its inline end edge; `data-overflow-start` while it is scrolled away from its inline start. Measured in script (`scrollWidth` against `clientWidth`, and the scroll position) through the shared `useScrollEdges` composable, called in the part's own setup: its `ResizeObserver` watches the scroller and the `w-max` title content, and is created when the part mounts and removed on scope dispose when it unmounts. A hidden run of 4 px or less counts as none, so a title that fits to the pixel never fades.
- If the `actions` slot is filled only after the header mounted, the part mounts then and starts measuring; if the slot empties, the part unmounts, its observer is disconnected and the title wraps again.
- A change of `title` (the next page of a single-page app, same header instance) resets the scroller to its inline start (`scrollLeft = 0`) and measures again, so the new title opens at its beginning with fresh attributes. A change of the `title` slot content that resizes it is caught by the `ResizeObserver` on the `w-max` content; one that keeps the same width keeps its scroll position.
- The fade is one CSS mask on the scroller: a single `linear-gradient` from transparent to opaque over `var(--doc-page-header-title-fade-start)` at the start and back to transparent over `var(--doc-page-header-title-fade-end)` at the end. The scroller declares both variables at `0%`; `data-[overflow-start]:` and `data-[overflow-end]:` each set only their own variable to `var(--spacing-lg)`, so the two edges compose in the one gradient instead of overriding each other's `mask-image`: the edge with hidden text runs from opaque to transparent over `--spacing-lg`, the last letters before the actions visibly fade while more of the title is hidden, and both edges fade at once while the title is scrolled to its middle. With neither attribute both widths are 0 and nothing fades. No class preset, no `:class` ternary.
- The faded letters are a deliberate overflow cue, not text that has to meet contrast: the full title is the `h1`'s text, read whole by assistive technology, and reached by scrolling.
- Below `md` the last-updated line takes its own row and the meta actions wrap under it, each row pulled `-ms-(--spacing-xs)` so every action's glyph starts on the date's edge. A meta action with `target="_blank"` ends with the `az-arrow-up-right` glyph (mirrored in right-to-left; hidden from assistive technology; the new-tab text is in its accessible name).

## Motion & Animations

_none_

## Tokens

| Region                    | Token (TOKENS.md)                                                    |
| ------------------------- | -------------------------------------------------------------------- |
| typography (title)        | `.text-heading-2xl` / `sm:.text-heading-xl`                          |
| typography (deck)         | `.text-body-md`                                                      |
| typography (deck `code`)  | `.text-label-code-md` on `--bg-hover`, `--border-default` inset ring |
| typography (last updated) | `.text-label-sm`                                                     |
| typography (meta entry)   | `Button` `variant="ghost"` `size="small"`                            |
| text                      | `var(--text-default)`                                                |
| text (last updated)       | `var(--text-muted)`                                                  |
| border (the closing rule) | `var(--border-default)`                                              |
| border (entry separator)  | `Separator` `orientation="vertical"`                                 |
| spacing                   | `var(--spacing-lg)` / `var(--spacing-2xs)`                           |
| title fade (mask width)   | `var(--spacing-lg)`                                                  |
| focus (title scroller)    | `focus-ring-inset`                                                   |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: inherited from `Breadcrumb`, `Button` and `Tooltip`; the title scroller, while it is focusable, draws `focus-ring-inset` (it sits flush with the line, so an outer ring would be clipped) and draws its mask only while it is not focused (`not-focus-visible:`), because the mask would fade the ring over the faded edges; the ring then marks the scroller's edges, and the fade returns on blur.
- Keyboard map: `Tab` reaches the breadcrumb links, then the title scroller only while its title overflows (`tabindex="0"` then, no `tabindex` otherwise, so a title that fits is not a tab stop), then the `actions` controls, then each meta-line entry in reading order; on the focused scroller `ArrowLeft` / `ArrowRight` scroll the title natively, so a keyboard reader reaches the hidden end (WCAG 2.1.1, axe `scrollable-region-focusable`); there is no key handler, and `Home` / `End` are not part of the map (on a sideways-only scroller they scroll the page, not the title). The scroller has no role and no name of its own: it holds the `h1`, which names itself, and it is not a landmark. A `tip` opens on focus, not on hover alone, so a definition is never pointer-only. The separators are `aria-hidden`: three announced separators on the way to three controls is noise.
- ARIA: the root is a `header`. The title is the page's single `h1`, so authored content must start at `h2`. The "last updated" glyph is decorative (`aria-hidden`) because the words "Last updated" sit beside it, and an ISO date is wrapped in `<time datetime>` after the words "Last updated" so the machine-readable value survives formatting; a ready-made string ("Updated this morning") renders alone, with neither the prefix nor a `time` element.
- The ISO date is parsed and rendered in **UTC** on purpose: read as local time, a bare `2026-06-30` becomes the 29th for every reader west of Greenwich.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- Touch target: each meta-line entry is a standard `small` button (28px) with its own hover surface; the title scroller pans with a finger (it is not a control and has no minimum size); the `actions` controls own their targets. On a coarse pointer wrapped entries sit `--spacing-md` apart, so each keeps its 44 px target.
- The fade is a mask, never a colour: it reveals the canvas behind it, so it matches both themes, and under forced colours the text stays readable with no gradient painted over it.
- Extension points: `data-slot="doc-page-header"` and the `data-testid` fallback `doc-page-header` on the root, `data-slot="doc-page-header-title"` and `${testId}__title` on the scroller, the exported `DocPageHeaderProps`; a consumer `class` reaches the root through `$attrs`.
- An action with `target: '_blank'` gets an `aria-label` of its label plus ` (opens in a new tab)` (`common.newTab`), so it announces that it opens a new tab.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`); the actions sit at the line's inline end, so they move to the left in right-to-left and the title scrolls under them from the other side.
- Mask: a CSS gradient has no logical direction, so each fade carries its `rtl:` counterpart (`to right` in left-to-right, `to left` under `rtl:`); `data-overflow-end` always fades the edge the actions sit on, `data-overflow-start` the edge the title starts from. The measuring reads `Math.abs(scrollLeft)`, so the negative scroll positions of right-to-left give the same attributes.
- Icons: the meta line's `az-arrow-up-right` is mirrored as today; the `az-history` glyph is not directional.
- Keyboard: on the focused scroller the arrow keys scroll in the browser's own direction for `rtl` (native scrolling, no key handler).
- User data: none; the title is the page's own text.

## Responsive

- Container queries: none; the title's line holds one row at every width once `actions` is filled.
- Narrow (≤ 640 px): the title and the actions stay on one line; a title too long for it scrolls sideways and fades at its edges instead of wrapping. The `title-trailing` content stays on that line too, pinned before the actions, so a status such as Preview is always in view. Without `actions` the title wraps as before. The meta line wraps per entry below `md`, as before.
- Touch: the scroller pans with a finger; the hidden scrollbar is never the only way to reach the text, because the fade marks that more text is there. The `actions` controls keep their own 44 px coarse-pointer targets.
- Reflow: no horizontal page scroll at 320 px and 200 % zoom (WCAG 1.4.10); the title's sideways scroll stays inside its own scroller. A one-line page title that scrolls sideways is the owner's decision OD-1217-9, not an exception WCAG grants; the reader still gets the whole title without scrolling it: the `h1` text is read whole by assistive technology, the page's document title carries it, and the breadcrumb's last crumb names the same page. Without the `actions` slot the title wraps, as before.

## Performance

- Bundle budget: the `doc-page-header` entry of `.size-limit.json` (43.55 KB gzip today, entry only). `useScrollEdges` is already shared with `Table` and `DataGrid`; any raise is named in a `Budget-raise:` line for this change.
- Runtime budget: one `ResizeObserver` (from `useScrollEdges`) and one passive `scroll` listener, `@scroll.passive="measure"` on the scroller, both living only while the scroller part is mounted (the `actions` slot is filled), the listener removed with the element and the observer on scope dispose.
- Outside the render: `useScrollEdges` returns refs that change on every pixel of the first 24 px of scroll, so none of them is bound in a template. A `watchEffect` over `start` and `end` writes `data-overflow-start`, `data-overflow-end` and `tabindex="0"` (present only while the title overflows) on the scroller through its template ref (`scrollerEl`, `toggleAttribute` / `setAttribute`), with no template bindings; scrolling therefore re-renders neither DocPageHeader nor the part, and never runs the breadcrumbs, title, actions, description or details slots again (`slots.md`, frequently changing style outside the render).
- Heavy parts: none; the meta-line tooltips stay lazy (`LazyTooltip`).

## Examples

- Default: the full masthead: breadcrumb, title, deck and the meta line.
- Actions: composite story of the belt's entry shapes in one line: a button, an in-app link, and an external link. Justified in writing here because the shapes differ only by the entry's own fields, which no single-arg story shows.
- WrittenDate: `lastUpdated` as a ready-made string, printed alone with no `time` element.
- WithoutDate: the meta line with no date, which is the only way to see the left compensation that keeps the first label on the column.
- WithoutMeta: no date and no entries, so the meta line renders no element.
- WithTitleTrailing: a Preview `Tag` in the `title-trailing` slot beside a component title with a `DocPager`, which is the only way to show the tag staying in view at the strip's end while the title scrolls on a phone. File `with-title-trailing.vue`, group Content; justified in writing here because the slot has no other example.
- WithPager: a long component title with a `DocPager` in the `actions` slot, which is what shows the title and the arrows on one line, the title scrolling under the arrows and the fade at its clipped end (and at its start once scrolled). File `with-pager.vue`, group Compositions; justified in writing here because the one-line title only exists when the `actions` slot is filled.
- CustomRegions: the `title` and `details` regions carrying an identity card, which is what those slots exist for, and a `description` slot whose deck holds the install command in `code`.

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
