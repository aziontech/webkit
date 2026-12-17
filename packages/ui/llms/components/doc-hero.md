# Doc Hero

> The masthead of a documentation home: a display-size `h1`, a deck capped at a readable measure, an action row (the primary `Get started`, then `CopyPromptButton`) and one muted note under it that says what the prompt does. It carries the air the home needs (`--spacing-2xl` above and below, `--spacing-xl` between the deck and the actions) so the front door reads as a front door and not as one more article. An article page uses `DocPageHeader` instead.

- Import: `import DocHero from '@aziontech/ui/doc-hero'`
- Category: docs · Surface: docs · Structure: monolithic
- API as JSON: [doc-hero.json](doc-hero.json)

## When to use

- Use DocHero only on the documentation home; marketing page openings use HeroSection.
- The top of a documentation home or a docs section landing (`shell/shell-docs`, variant `Landing`).

## Do

- Keep the title short (`Welcome to Azion Docs`) and the deck to one or two sentences.
- Put `Button variant="primary" size="large"` first and `CopyPromptButton` second in `#actions`; say what the prompt does in `#note`.
- Do not wrap it in `DocProse`; it is page chrome (`data-doc-chrome`).

## Don’t

- On an article or reference page: use `DocPageHeader` (breadcrumb, last updated, page actions).
- On the marketing site: use `Hero` or a page section.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocPageHeader`: the article masthead.
- `CopyPromptButton`: the second action of the row.
- `DocAgentCard`: the agent card that usually opens the first section under the hero.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `''` | false | The page title, set at display size as the page's `h1`. |
| `description` | `string` | `''` | false | The deck under the title: what the docs cover, in one or two sentences. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `title` |  | Replaces the title text, for a title that is more than a string. |
| `default` |  | Replaces the description text. |
| `actions` |  | The action row: the primary `Button` first, then `CopyPromptButton`. |
| `note` |  | One muted line under the actions that says what the prompt does. |

## States

- Static; renders only the parts it receives (no deck, no action row, no note when empty).
- Not applicable: `hover`, `focus`, `disabled`, `loading`, `empty`, `error`, `open`/`closed`.

## Accessibility

- A `<header>` holding the page's single `h1`; the deck and note are paragraphs.
- No interactive parts of its own; the actions bring their own roles and focus.
- Contrast: muted deck and note ≥ 4.5:1 on the canvas in both themes.

## Right-to-left

- Layout: block flow and `gap-` only; the action row starts at the inline start.

## Internationalization

| Key    | English source | Override prop |
| ------ | -------------- | ------------- |
| _none_ | —              | —             |

- All text is content passed in.

## Responsive

- The title steps 30 > 36 > 48 px with `.text-heading-2xl`; the top space is `--spacing-xl` on a phone and `--spacing-2xl` from `sm`.
- The action row wraps; at 390 px `CopyPromptButton` drops under `Get started`.
- Reflow: no horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it as the docs-home masthead: a display-size title with room above it, the deck at a readable measure, `Get started` then `CopyPromptButton`, and one muted line on what the prompt does.

File: `examples/doc-hero/default.vue`

### Title only

Use it on a section landing that needs a title and a deck and no actions; the parts it does not receive are not rendered.

File: `examples/doc-hero/title-only.vue`
