# Doc Accordion Group

> The FAQ and "expand for detail" block of a documentation page. Each `DocAccordion` child renders its own trigger from its `title` and its body in the panel, inside the group's `Accordion`, so an author writes only titles and prose; the group never reads its slot (`CODE_QUALITY.md` § 3.6). It always ships as a card (surface, outer rule, radius) so a run of rows reads as one closed group in an open prose column. Built on `Accordion` at `size="large"`.

- Import: `import DocAccordionGroup from '@aziontech/ui/doc-accordion-group'`
- Category: docs · Surface: docs · Structure: monolithic
- API as JSON: [doc-accordion-group.json](doc-accordion-group.json)

## When to use

- Use DocAccordionGroup only inside documentation pages (Markdown AccordionGroup); product UI uses Accordion.
- A list of questions with answers at the end of a guide.
- Optional detail that would interrupt the main path of a page (edge cases, troubleshooting).

## Do

- Write each title as the full question the reader would ask.
- Keep answers short; link out for anything longer than a few paragraphs.
- Open at most one entry by default.

## Don’t

- For steps the reader must follow in order: use `DocSteps`.
- For alternative paths through the same instruction: use `Tabs`.
- Inside an application screen: use `Accordion` directly.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocAccordion`: the entry it holds.
- `Accordion`: the design-system surface it renders on.
- `Faq`: the marketing FAQ band.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `type` | `'single' \| 'multiple'` | `'single'` | false | Whether one or several entries can be open at once. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The `DocAccordion` children, in order. Each child renders its own entry from its `title` and `defaultOpen`. |

## States

- Each row mirrors `Accordion` `data-state=open|closed`.
- The last row drops its own bottom rule while closed so it does not double the card edge.
- `data-doc-block` puts the group on the block rung of `DocProse`.

## Accessibility

- Each trigger is a button inside an `h3`, with `aria-expanded` and `aria-controls` from `Accordion`.
- Keyboard: `Tab` between triggers, `Enter`/`Space` toggles (from `Accordion`).
- The focus ring is drawn inside the button (`ring-inset`) so the card clipping does not cut it.
- Contrast: `--text-default` on `--bg-surface` in both themes.

## Right-to-left

- Layout: logical utilities only.
- Icons: none mirrored.
- Keyboard: unchanged (the underlying component handles arrow direction).

## Internationalization

- Built-in strings: none. Every visible string is content and arrives through props or slots, so the page supplies it in its own language.

## Responsive

- Fills its column; triggers wrap with `text-wrap-style: pretty` so a wrapped question keeps its chevron at the inline end.
- Reflow: no horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use a group for the questions of a docs page, here three in one card with the first open. The group reads each item's title for the trigger and renders its body in the panel.

File: `examples/doc-accordion-group/default.vue`

### Behavior

#### Multiple

Use `type="multiple"` when the reader may keep several answers open to compare them.

File: `examples/doc-accordion-group/multiple.vue`

### Compositions

#### Markdown

Use the Markdown tags in a docs page: `DocMarkdown` turns an `<AccordionGroup>` with `<Accordion title>` items into `DocAccordionGroup` and `DocAccordion`, so docs authors write the tags and never import the components.

File: `examples/doc-accordion-group/markdown.vue`
