---
name: accordion
category: content
structure: composition
status: implemented
spec_version: 12
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=480-876
  node_id: '480:876'
checksum: 95453b89f0662a9091aa19bb80fdd9e06b8e092c5eee0e53e206ef52eb56c43f
created: 2026-06-26
last_updated: 2026-12-22
---

# Accordion — Component Spec

## Purpose

A vertically stacked set of disclosure items: each item has a clickable header that expands or collapses its content panel. Use it to condense long content into scannable sections. Unlike `tabs` (mutually-exclusive panels shown in place), an accordion can keep one item open at a time (`type="single"`) or several at once (`type="multiple"`), and its content expands inline below each header.

## When to use

- Use Accordion for expandable sections in product UI; the marketing FAQ band is FaqSection.
- Long content splits into independent sections the reader scans by heading and opens on demand (settings groups, help topics, a details list).
- The reader may want one section open at a time (`type="single"`) or to compare several side by side (`type="multiple"`).
- Content should expand inline below its heading, pushing the rest of the page down.

## When NOT to use

- The panels are mutually exclusive views shown in the same place: use `tabs`.
- It is the frequently-asked-questions band of a marketing page: use `faq-section` (or `faq` for the band without the page-section wiring).
- It is hierarchical navigation with expandable rows: use `sidebar-menu`.

## Related

- `tabs`: switches between panels in place; one panel visible, headers in a row.
- `faq`: the marketing FAQ band that composes `accordion` with a heading column and hairline register.
- `sidebar-menu`: expanding rows for navigation, not for revealing content.

## Best practices

- Give every `Accordion.Item` a unique `value`; the open state is keyed by it, and `default-value` / `v-model` refer to it.
- Bind `v-model` to a string in `type="single"` and to an array in `type="multiple"`; set `collapsible` to `false` only when one item must always stay open.
- Set the trigger's `headingLevel` to fit the page outline (default `3`): each trigger is wrapped in a real heading.
- With `icon-position="leading"` the trigger's label keeps its content width but may shrink, so a long label (or a row of label and tags) wraps inside the trigger instead of running out of it on a narrow screen.
- `Accordion.Content` pads its body on the trigger's inset (`--accordion-inset`) with `--spacing-xs` above and `--spacing-md` below, so the answer starts on the question's left edge (after the chevron when `icon-position` is `leading`). Pass `:padded="false"` for edge-to-edge content (a `LogViewer`, a table) that owns its spacing.
- Set `size` and `icon-position` on the root, not per item: they are provided to every item through context.

## Usage

```vue
<script setup>
  import Accordion from '@aziontech/ui/accordion'
</script>

<template>
  <Accordion
    type="single"
    collapsible
    default-value="overview"
    size="medium"
    icon-position="trailing"
  >
    <Accordion.Item value="overview">
      <Accordion.Trigger>What is Azion?</Accordion.Trigger>
      <Accordion.Content>Azion runs your code at the edge, close to users.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="pricing">
      <Accordion.Trigger>How does pricing work?</Accordion.Trigger>
      <Accordion.Content>Pay only for what you use, with no upfront cost.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item
      value="support"
      disabled
    >
      <Accordion.Trigger>Enterprise support</Accordion.Trigger>
      <Accordion.Content>Available on Business and Enterprise plans.</Accordion.Content>
    </Accordion.Item>
  </Accordion>
</template>
```

Tree-shaking alternative: the same sub-components as standalone imports:

```vue
<script setup>
  import Accordion from '@aziontech/ui/accordion'
  import AccordionItem from '@aziontech/ui/accordion-item'
  import AccordionTrigger from '@aziontech/ui/accordion-trigger'
  import AccordionContent from '@aziontech/ui/accordion-content'
</script>
```

**Three ways in** (decision RV-K2-1, rule `azion-ui-content-channels`). Markdown writes `<AccordionGroup>` and `<Accordion>`, which render `DocAccordionGroup` (a docs piece). From the site's page JSON it is the `Accordion` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so no texture sits behind it); its items are the scene's `children`, each `AccordionItem` holding an `AccordionTrigger` and an `AccordionContent` whose text is a text child.

## Sub-components

The root ships a **compound API**: an `index.ts` (beside `accordion.vue`) attaches every sub-component to the root so `<Accordion.Item>` / `<Accordion.Trigger>` / `<Accordion.Content>` resolve from one import; the standalone imports above remain the tree-shaking path. The root is a disclosure component with `data-state="open|closed"`, so `Trigger` / `Content` are the correct anatomy names. Shared open-state flows through `provide`/`inject` (`injection-key.ts`), so the consumer wires nothing.

- `accordion-item/accordion-item.vue`: One disclosure row. Registers itself with the root through the shared `useItemRegistry` (document order for roving focus), derives its own open/closed state from the injected context, and groups a `Trigger` + a `Content`.
  - Props: `value: string` (**required**: unique identifier used by the open-state model), `disabled?: boolean` (default `false`, prevents this item from toggling; from the Figma component description).
  - Slot: `default`: the item's `Accordion.Trigger` and `Accordion.Content`.
- `accordion-trigger/accordion-trigger.vue`: The clickable header row (Figma "Header"): renders the title plus the `az az-chevron-down` glyph, toggles the item through the injected context, and exposes `aria-expanded` / `aria-controls`. To satisfy the ARIA accordion pattern, the `<button>` is wrapped in a heading element.
  - Props: `headingLevel?: 2 | 3 | 4 | 5 | 6` (default `3`: heading level of the wrapping `<h{headingLevel}>` for correct document outline).
  - Slot: `default`: header title content.
- `accordion-content/accordion-content.vue`: The collapsible panel. Always rendered, with `hidden="until-found"` while its item is closed (plain `hidden` when the item is disabled); reads the content/trigger ids from context, and exposes `role="region"` + `aria-labelledby`. The panel is a one-column grid whose clipping wrapper holds the padded body, so the height reveal closes to zero.
  - Props: `padded?: boolean` (default `true`: pads the body on the trigger's inset, after the chevron when it leads, with `--spacing-xs` above and `--spacing-md` below; set false for edge-to-edge content such as a `LogViewer` or table rows).
  - Slot: `default`: panel body content.

Resulting layout (no per-component `package.json`: dropped repo-wide; the root `packages/ui/package.json#exports` resolves every path; `.d.ts` is generated at publish time, never committed):

```
packages/ui/src/components/content/accordion/
├── accordion.vue                 (root; owns type/modelValue/size/iconPosition, provides context)
├── index.ts                      (compound: attaches Item / Trigger / Content to the root)
├── injection-key.ts              (shared AccordionContext and AccordionItemContext)
├── composables/
│   ├── use-accordion-context.ts       (useAccordionContext; throws outside the root)
│   └── use-accordion-item-context.ts  (useAccordionItemContext; throws outside an item)
├── accordion-item/
│   └── accordion-item.vue
├── accordion-trigger/
│   └── accordion-trigger.vue
└── accordion-content/
    └── accordion-content.vue
```

Exports to add to `packages/ui/package.json#exports` (flat public names; category lives in the folder only):

```jsonc
"./accordion": "./src/components/content/accordion/index.ts",
"./accordion-item": "./src/components/content/accordion/accordion-item/accordion-item.vue",
"./accordion-trigger": "./src/components/content/accordion/accordion-trigger/accordion-trigger.vue",
"./accordion-content": "./src/components/content/accordion/accordion-content/accordion-content.vue"
```

## Props

Props below belong to the root `Accordion`. Sub-component props are documented in the **Sub-components** section above.

| Prop           | Type                         | Default      | Required | JSDoc                                                                                           |
| -------------- | ---------------------------- | ------------ | -------- | ----------------------------------------------------------------------------------------------- |
| `type`         | `'single' \| 'multiple'`     | `'single'`   | false    | Whether one or multiple items can be open at the same time.                                     |
| `defaultValue` | `string \| string[] \| null` | `null`       | false    | Initial open item(s) when uncontrolled.                                                         |
| `collapsible`  | `boolean`                    | `true`       | false    | In single mode, lets the open item collapse so that no item is open.                            |
| `size`         | `'medium' \| 'large'`        | `'medium'`   | false    | Size token; affects header height, padding, and typography. Provided to every item via context. |
| `iconPosition` | `'leading' \| 'trailing'`    | `'trailing'` | false    | Side of the header the chevron sits on. Provided to every item via context.                     |

## v-model

| Model     | Type                                      | Default     | Emits               | Notes                                                                                                                                                                                                                          |
| --------- | ----------------------------------------- | ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model` | `string \| string[] \| null \| undefined` | `undefined` | `update:modelValue` | Open item(s) via `defineModel`: a single `value` string in single mode, an array of values in multiple mode, `null` when none is open. While unbound (`undefined`) the accordion is uncontrolled and starts at `defaultValue`. |

`./accordion` and `./accordion-root` export the type `AccordionValue` (`string | string[] | null`), the model's value without its unbound `undefined`.

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                                               |
| --------- | ----- | ------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | The `Accordion.Item` children. Each sub-component's own `default` slot is documented in the Sub-components section. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values: `open` | `closed`, on the item, the trigger, and the content
- Closed content stays in the page: `Accordion.Content` always renders its region and, once it has collapsed, carries `hidden="until-found"`, so the browser's find in page searches it. A match fires `beforematch` on the region, which opens its item (the same toggle as a click, emitting `update:modelValue`), with the reveal transition skipped (`data-revealed`) so the browser scrolls to the match at its final position. A disabled item's closed region is plain `hidden`, out of find in page. A browser without `until-found` reads it as plain `hidden` too, so closed content stays hidden there
- `data-disabled` mirrors the per-item `disabled` prop
- `data-orientation`: `vertical`
- `data-slot="accordion"` on the root (each part carries its own name), so an app can style any part from outside
- Reflow: the trigger label region is `min-w-0`, so long trigger content truncates or wraps instead of overflowing a narrow box.

## Motion & Animations

| Trigger                                              | Animation / Transition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Token (see `contributing/docs/TOKENS.md` § Animations)                                            | Reduced-motion fallback                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| chevron rotate on open                               | `transition-transform duration-moderate-01 ease-out` + `data-[state=open]:rotate-180`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | inline (matches catalog)                                                                          | `motion-reduce:transition-none`                |
| content reveal on open (on `Accordion.Content` only) | `data-state` classes on the always-rendered region: `transition-all`, closed `grid-rows-[0fr] opacity-0 duration-fast-02 ease-productive-exit`, open `grid-rows-[1fr] opacity-100 duration-moderate-01 ease-productive-entrance`; the region takes `hidden="until-found"` when the close transition ends (`transitionend`), at once when no transition runs, and `data-revealed` turns the transition off for a find-in-page reveal. The panel is a `grid` with one implicit row at rest, so content keeps its own height (a `LogViewer` with an explicit height is not constrained); the clipping wrapper is `min-h-0 overflow-hidden` and the padding sits one layer inside it. No inline style is set, so a consumer class can override the timing. | `duration-moderate-01` · `duration-fast-02` · `ease-productive-entrance` · `ease-productive-exit` | `motion-reduce:transition-none` on both phases |
| header hover state change                            | `transition-colors duration-moderate-01 ease-out`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | inline (matches catalog)                                                                          | `motion-reduce:transition-none`                |

> Figma declares no motion spec for this component (the open/closed/hover states are static variants). The chevron pattern mirrors `select-trigger.vue` (`data-[state=open]:rotate-180`). The content reveal grows the panel from zero to its height and fades it in, the same pattern as `StepperStep`: `grid-template-rows` 0fr → 1fr is the expanding-region transition the `layout-property-transition` check allows, and the grid's rows are only set during the transition, so at rest the content keeps its own height. No component-local `@keyframes`; no shared `animate-*` utility.

## Tokens

| Region                                   | Token (TOKENS.md)                                                                                                                                                      |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| header title typography (large / medium) | `.text-body-md` / `.text-body-sm`                                                                                                                                      |
| content body typography (large / medium) | `.text-body-sm` / `.text-body-sm`                                                                                                                                      |
| header title text                        | `var(--text-default)`                                                                                                                                                  |
| content body text                        | `var(--text-muted)`                                                                                                                                                    |
| disabled text                            | `var(--text-disabled)`                                                                                                                                                 |
| item divider                             | `var(--border-default)` under every item but the last, open or closed (no line between a trigger and its content)                                                      |
| header padding-x                         | `--accordion-inset`, default `var(--spacing-md)`                                                                                                                       |
| content padding (`padded`)               | `--accordion-inset` inline (default `var(--spacing-md)`), plus the chevron and `var(--spacing-xs)` when it leads; `var(--spacing-xs)` above, `var(--spacing-md)` below |
| header gap (icon trailing / leading)     | `var(--spacing-sm)` / `var(--spacing-xs)`                                                                                                                              |
| focus ring / ring offset                 | `var(--ring-color)` / `var(--bg-canvas)`                                                                                                                               |

## Theme gaps

| Figma variable                                                                          | Temporary primitive                                                                              | Follow-up                                                                                                 |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `Heading/xss` · `Heading/xs` (Rubik Regular, line-height 1.4) used for the header title | `.text-body-sm` · `.text-body-md` (line-height 1.5, same 14px / 16px sizes, same Regular weight) | `TODO: decide whether to surface text-heading-xs/2xs in TOKENS.md, or keep the body family for the title` |
| `Hover=True` variant (delta not resolvable via the Figma MCP bound-variable API)        | `hover:bg-(--bg-hover)` on the trigger                                                           | `TODO: confirm the header hover treatment with design`                                                    |
| `--border-width-default` (0.8px header / item divider)                                  | `border-b` (1px)                                                                                 | `TODO: tokenize the sub-pixel border width if it must match exactly`                                      |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset` on each `Accordion.Trigger`.
- Keyboard map: `Tab` / `Shift+Tab` move between triggers and into open content; `Enter` / `Space` toggle the focused item through the button's native click, so holding a key never flips it repeatedly and a `click` listener on the trigger hears the keyboard too; `Arrow Down` / `Arrow Up` move focus to the next / previous trigger; `Home` / `End` move focus to the first / last trigger. The order is the document order of the items, and an item disabled after mount drops out of it at once. When a panel that holds focus closes (a controlled close, a button inside it), focus returns to its trigger.
- ARIA: each trigger is a `<button>` with `aria-expanded` reflecting open state and `aria-controls` referencing its content; the trigger button is wrapped in a heading element (`<h{headingLevel}>`, default `h3`); the content panel has `role="region"` and `aria-labelledby` referencing its trigger. A closed panel is `hidden="until-found"`, which keeps it out of the accessibility tree and the tab order like an unmounted one, while find in page still reaches its text. A `disabled` item sets `disabled` + `aria-disabled` on its trigger.
- Contrast ≥4.5:1 for text (title `--text-default`, body `--text-muted` on the surface) / ≥3:1 for the chevron glyph, including the disabled state (`--text-disabled`).
- `motion-reduce:transition-none motion-reduce:animate-none` on the chevron rotation and content reveal.
- Touch target: the `large` header is 40px tall and the full-width header row is the hit area. The `medium` header is 32px tall on a fine pointer, matching the Figma `medium` size token; on a coarse pointer every header is at least 44px tall (`pointer-coarse:min-h-11`). It grows instead of carrying an invisible hit area because stacked headers would overlap each other's.
- WAI-ARIA patterns: `accordion`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

- **Default**: a single-mode accordion with a few items, one open via `default-value`; each answer starts on its question's left edge.
- **Sizes**: composite story rendering `medium` and `large` side by side.
- **Disabled**: an accordion whose middle item carries the per-item `disabled` prop, demonstrating the non-toggling state.
- LeadingChevron: `icon-position="leading"` puts the chevron before the title of every item.
- **Multiple**: an accordion with `type="multiple"` and two items open at once. _Justification:_ single-vs-multiple is the component's core behavioral contract (called out in the Figma component description) and is the one mode the single-mode Default story cannot show.
- WithLogViewer: a list of runs, each opening onto its own detail: the `Accordion.Content` slot takes any component.
- Page JSON: the three Default questions as an `Accordion` scene with nested `children` in a `console-showcase-section` entry with `texture: "none"`, rendered by `SitePage`, with the JSON shown. Justified: the site channel (RV-K2-1).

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
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export and the root `package.json` main/module point at `index.ts`, `types` at `index.d.ts`. Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
