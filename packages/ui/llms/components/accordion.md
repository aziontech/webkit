# Accordion

> A vertically stacked set of disclosure items: each item has a clickable header that expands or collapses its content panel. Use it to condense long content into scannable sections. Unlike `tabs` (mutually-exclusive panels shown in place), an accordion can keep one item open at a time (`type="single"`) or several at once (`type="multiple"`), and its content expands inline below each header.

- Import: `import AccordionRoot from '@aziontech/ui/accordion-root'`
- Compound import (dot notation, not tree-shakeable): `import Accordion from '@aziontech/ui/accordion'`
- Category: content · Surface: app · Structure: composition
- API as JSON: [accordion.json](accordion.json)

## When to use

- Use Accordion for expandable sections in product UI; the marketing FAQ band is FaqSection.
- Long content splits into independent sections the reader scans by heading and opens on demand (settings groups, help topics, a details list).
- The reader may want one section open at a time (`type="single"`) or to compare several side by side (`type="multiple"`).
- Content should expand inline below its heading, pushing the rest of the page down.

## Do

- Give every `Accordion.Item` a unique `value`; the open state is keyed by it, and `default-value` / `v-model` refer to it.
- Bind `v-model` to a string in `type="single"` and to an array in `type="multiple"`; set `collapsible` to `false` only when one item must always stay open.
- Set the trigger's `headingLevel` to fit the page outline (default `3`): each trigger is wrapped in a real heading.
- With `icon-position="leading"` the trigger's label keeps its content width but may shrink, so a long label (or a row of label and tags) wraps inside the trigger instead of running out of it on a narrow screen.
- `Accordion.Content` pads its body on the trigger's inset (`--accordion-inset`) with `--spacing-xs` above and `--spacing-md` below, so the answer starts on the question's left edge (after the chevron when `icon-position` is `leading`). Pass `:padded="false"` for edge-to-edge content (a `LogViewer`, a table) that owns its spacing.
- Set `size` and `icon-position` on the root, not per item: they are provided to every item through context.

## Don’t

- The panels are mutually exclusive views shown in the same place: use `tabs`.
- It is the frequently-asked-questions band of a marketing page: use `faq-section` (or `faq` for the band without the page-section wiring).
- It is hierarchical navigation with expandable rows: use `sidebar-menu`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [tabs](tabs.md): switches between panels in place; one panel visible, headers in a row.
- [faq](faq.md): the marketing FAQ band that composes `accordion` with a heading column and hairline register.
- [sidebar-menu](sidebar-menu.md): expanding rows for navigation, not for revealing content.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `type` | `'single' \| 'multiple'` | `'single'` | false | Whether one or multiple items can be open at the same time. |
| `defaultValue` | `string \| string[] \| null` | `null` | false | Initial open item(s) when uncontrolled. |
| `collapsible` | `boolean` | `true` | false | In single mode, lets the open item collapse so that no item is open. |
| `size` | `'medium' \| 'large'` | `'medium'` | false | Size token; affects header height, padding, and typography. Provided to every item via context. |
| `iconPosition` | `'leading' \| 'trailing'` | `'trailing'` | false | Side of the header the chevron sits on. Provided to every item via context. |
| `modelValue` | `AccordionValue \| undefined` | `undefined` | false | Two-way value (`v-model`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The `Accordion.Item` children. Each sub-component's own `default` slot is documented in the Sub-components section. |

## Sub-component imports

- `@aziontech/ui/accordion-item`
- `@aziontech/ui/accordion-trigger`
- `@aziontech/ui/accordion-content`

## Sub-components

The root ships a **compound API**: an `index.ts` (beside `accordion.vue`) attaches every sub-component to the root so `<Accordion.Item>` / `<Accordion.Trigger>` / `<Accordion.Content>` resolve from one import; the standalone imports above remain the tree-shaking path. The root is a disclosure component with `data-state="open|closed"`, so `Trigger` / `Content` are the correct anatomy names. Shared open-state flows through `provide`/`inject` (`injection-key.ts`), so the consumer wires nothing.

- `accordion-item/accordion-item.vue`: One disclosure row. Registers itself with the root through the shared `useItemRegistry` (document order for roving focus), derives its own open/closed state from the injected context, and groups a `Trigger` + a `Content`.
  - Props: `value: string` (**required**: unique identifier used by the open-state model), `disabled?: boolean` (default `false`, prevents this item from toggling; from the Figma component description).
  - Slot: `default`: the item's `Accordion.Trigger` and `Accordion.Content`.
- `accordion-trigger/accordion-trigger.vue`: The clickable header row (Figma "Header"): renders the title plus the `az az-chevron-down` glyph, toggles the item through the injected context, and exposes `aria-expanded` / `aria-controls`. To satisfy the ARIA accordion pattern, the `<button>` is wrapped in a heading element.
  - Props: `headingLevel?: 2 | 3 | 4 | 5 | 6` (default `3`: heading level of the wrapping `<h{headingLevel}>` for correct document outline).
  - Slot: `default`: header title content.
- `accordion-content/accordion-content.vue`: The collapsible panel. Mounts only when its item is open, reads the content/trigger ids from context, and exposes `role="region"` + `aria-labelledby`. The panel is a one-column grid whose clipping wrapper holds the padded body, so the height reveal closes to zero.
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

## v-model

| Model     | Type                                      | Default     | Emits               | Notes                                                                                                                                                                                                                          |
| --------- | ----------------------------------------- | ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model` | `string \| string[] \| null \| undefined` | `undefined` | `update:modelValue` | Open item(s) via `defineModel`: a single `value` string in single mode, an array of values in multiple mode, `null` when none is open. While unbound (`undefined`) the accordion is uncontrolled and starts at `defaultValue`. |

`./accordion` and `./accordion-root` export the type `AccordionValue` (`string | string[] | null`), the model's value without its unbound `undefined`.

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values: `open` | `closed`, on the item, the trigger, and the content
- Closed content stays in the page: `Accordion.Content` always renders its region and, once it has collapsed, carries `hidden="until-found"`, so the browser's find in page searches it. A match fires `beforematch` on the region, which opens its item (the same toggle as a click, emitting `update:modelValue`), with the reveal transition skipped (`data-revealed`) so the browser scrolls to the match at its final position. A disabled item's closed region is plain `hidden`, out of find in page. A browser without `until-found` reads it as plain `hidden` too, so closed content stays hidden there
- `data-disabled` mirrors the per-item `disabled` prop
- `data-orientation`: `vertical`
- `data-slot="accordion"` on the root (each part carries its own name), so an app can style any part from outside
- Reflow: the trigger label region is `min-w-0`, so long trigger content truncates or wraps instead of overflowing a narrow box.

## Accessibility

- Visible focus (Figma has no focus variant; we own it): `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` on each `Accordion.Trigger`.
- Keyboard map: `Tab` / `Shift+Tab` move between triggers and into open content; `Enter` / `Space` toggle the focused item; `Arrow Down` / `Arrow Up` move focus to the next / previous trigger; `Home` / `End` move focus to the first / last trigger. The order is the document order of the items, and an item disabled after mount drops out of it at once. When a panel that holds focus closes (a controlled close, a button inside it), focus returns to its trigger.
- ARIA: each trigger is a `<button>` with `aria-expanded` reflecting open state and `aria-controls` referencing its content; the trigger button is wrapped in a heading element (`<h{headingLevel}>`, default `h3`); the content panel has `role="region"` and `aria-labelledby` referencing its trigger. A closed panel is `hidden="until-found"`, which keeps it out of the accessibility tree and the tab order like an unmounted one, while find in page still reaches its text. A `disabled` item sets `disabled` + `aria-disabled` on its trigger.
- Contrast ≥4.5:1 for text (title `--text-default`, body `--text-muted` on the surface) / ≥3:1 for the chevron glyph, including the disabled state (`--text-disabled`).
- `motion-reduce:transition-none motion-reduce:animate-none` on the chevron rotation and content reveal.
- Touch target: the `large` header is 40px tall and the full-width header row is the hit area (≥40×40). The `medium` header is 32px tall on a fine pointer, matching the Figma `medium` size token; on a coarse pointer every header is at least 44px tall (`pointer-coarse:min-h-11`). It grows instead of carrying an invisible hit area because stacked headers would overlap each other's.
- WAI-ARIA patterns: `accordion`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Questions and answers, or any list of sections a reader opens one at a time: single mode, with one item open via `default-value` and the chevron trailing.

File: `examples/accordion/default.vue`

### Sizes

#### Sizes

The whole scale side by side: `medium` (the default) and `large`. `size` sets the header height and the type size of every item.

File: `examples/accordion/sizes.vue`

### States

#### Disabled

An item that cannot open yet: the middle item carries the per-item `disabled` prop and cannot toggle.

File: `examples/accordion/disabled.vue`

### Icons

#### Leading chevron

`icon-position="leading"` puts the chevron before the title of every item. `trailing` is the default, shown in Default.

File: `examples/accordion/leading-chevron.vue`

### Behavior

#### Multiple

`type="multiple"` when readers compare sections: items open independently, here two at once via an array `default-value`.

File: `examples/accordion/multiple.vue`

### Compositions

#### With log viewer

A list of runs, each opening onto its own detail: the `Accordion.Content` slot takes any component. Here each deploy item wraps a full `LogViewer` (header and content) over a deploy log.

File: `examples/accordion/with-log-viewer.vue`

#### Page JSON

To put the same content in the marketing site's page JSON: `Accordion` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so nothing is painted behind it) and `SitePage` renders the entry with no code. Its items are the scene's `children`: each `AccordionItem` holds an `AccordionTrigger` and an `AccordionContent`, and their text is a text child.

File: `examples/accordion/page-entry.vue`
