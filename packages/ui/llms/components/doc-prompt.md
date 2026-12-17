# Doc Prompt

> DocPrompt renders text the reader is meant to **run, not read**: the block a documentation page uses when the next step is "say this to your agent". It is the one component in this layer whose payload is addressed to a machine, so it is the one that ships an affordance for handing it to one: a copy control wired to the exact string on screen. It is deliberately **not** a code block: a prompt is a sentence, so it carries no language, no gutter, and no syntax highlighting, and it is set in the mono face only to say "this is the literal text, copy it as it stands".

- Import: `import DocPrompt from '@aziontech/ui/doc-prompt'`
- Category: docs · Surface: docs · Structure: monolithic
- API as JSON: [doc-prompt.json](doc-prompt.json)

## When to use

- Use DocPrompt to show a prompt the reader pastes into an agent, with its copy control.
- A documentation step, onboarding screen, or empty state whose next action is "paste this into your agent".
- A short list of example prompts a reader can try, under a heading that has already said what they are.
- Anywhere a literal string must be copied verbatim and the reader is the one who decides where it goes.

## Do

- Write the prompt once, in the default slot. It is both the visible text and the copied string, so the two cannot drift.
- Give `title` only when the surrounding page has not already said what the block is. Three one-line prompts under a "Prompts to try" heading want the bare shape.
- Use `variant="line"` for a single instruction and `variant="block"` for a priming paragraph. A one-sentence prompt broken across three lines reads as three instructions.
- Keep the prompt in the imperative and free of placeholders the reader must fill silently: if a value must be substituted, name it in the prose above.

## Don’t

- The payload is source code, a shell command, or configuration: use a code viewer, which owns languages, gutters, and highlighting; a prompt has none of them.
- The payload is a short inline token (a key, a flag, a variable name): use `kbd` or inline code in prose.
- The block needs to run the prompt itself, or route it to a named vendor: out of scope; this component only puts the text on the clipboard.
- The "Copy prompt" action of a docs home hero or agent card, where the prompt is copied and not shown: use `CopyPromptButton` (inside `DocHero` or `DocAgentCard`).
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [copy-button](copy-button.md): the control DocPrompt composes. Reach for it directly when the value being copied has no block of its own.
- `DocCallout`: draws attention to prose the reader should _read_; DocPrompt is for text the reader should _use_.
- `DocProse`: the contract around it. The prompt marks itself `data-doc-chrome`, so prose rules stop at its edge, and `data-doc-block`, so it takes the block rung of the ladder.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'block' \| 'line'` | `'block'` | false | Wrapping paragraph capped at four lines, or one line that scrolls sideways. |
| `title` | `string` | `''` | false | What the block is, in a word or two. Renders as a titled row above the prompt. |
| `icon` | `string` | `'az az-sparkles'` | false | Azion icon class for the glyph beside the title. |
| `label` | `string` | `''` | false | Fallback prompt text when the default slot is empty. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The prompt itself: one or more sentences of literal text, drawn without the whitespace that opens and closes the slot: the wrapping prompt is `white-space: pre-line`, which drops the spaces at the start and end of each line in the server markup too, and the DOM text is trimmed after mount (never by reading the slot vnodes), so the copied and announced text matches (R2-E3-4). Also the string the copy control carries. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, `focus-visible` (on the `line` shape, which is a scroll container)
- `data-variant` mirrors the `variant` prop: `block` | `line`
- `data-state`: `open` | `closed` on the prompt text of a capped `block`: `open` once the reader has opened it
- `data-capped`: present on the root when a `block` prompt is taller than its four-line cap; absent when it fits, so a prompt that fits earns no disclosure control
- Narrow container: below the `sm` container width (`@container/doc-prompt`) the `line` shape wraps instead of scrolling, so on a phone the reader sees the whole prompt the Copy button sends; it then has no overflow and draws no fades.
- `data-overflow`: on the `line` shape: `start` | `end` | `both`, whichever edge has text scrolled behind it; absent when the line fits
- `data-single-line`: on the prompt row when the prompt occupies exactly one line (`line` always; a `block` whose sentence fits its column). The row then centres the prompt against the copy control instead of top-aligning it: the control is 28px and one line of the prompt face is 19.5px, so a top-aligned pair leaves the sentence 4.25px above the control's middle. Absent the moment the prompt wraps.
- `data-doc-block` + `data-doc-chrome` are the `DocProse` contract (block rung; prose stops here)
- Empty: an empty slot with an empty `label` renders the shell with no prompt text and no copy control

## Accessibility

- Visible focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)` on the `line` shape
- Keyboard map: the `line` shape takes a tab stop because it is a scroll container, a scroll container holding no focusable child is unreachable by keyboard (and an axe `scrollable-region-focusable` violation); arrow keys then scroll it. The `block` shape scrolls nothing, so it takes no tab stop. `Tab` reaches the copy control, then the disclosure control, which sits in a full-width row under the prompt and the copy control, so focus order matches reading order; `Enter` / `Space` activate them.
- ARIA: the full prompt text is in the DOM in every state, so the cap hides nothing from a screen reader, the disclosure is a visual convenience and the state it reports is the change in its own label (`Show more` / `Show less`). Every fade gradient is `aria-hidden="true"`; the title glyph is `aria-hidden="true"`. The copy control carries its own accessible name.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the prompt is `--text-default`, not the muted body ink, because the prompt IS the payload and everything around it is chrome
- `motion-reduce:transition-none` on the cap fade; the disclosure itself does not move
- Touch target ≥40×40 px on both controls (both are `size="small"` Azion UI controls, which meet the floor)

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Edge fades: the horizontal fades of a `line` prompt follow the prompt's own resolved direction (the fade row takes that `dir`, and each fade, `<testid>__fade-start` / `<testid>__fade-end`, draws its gradient toward the text), not the page's, so an English prompt in a right-to-left page fades on its real clipped edge.
- Keyboard: no horizontal arrow-key logic.
- User data: the prompt paragraph is `dir="auto"`: an English prompt runs left to right (its period stays at the end, the `line` shape opens on its first words) and an Arabic prompt still runs right to left.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use it for a prompt the reader copies into an assistant: `variant="block"`, the default, under a row naming what the block is, beside its copy control. A `block` wraps at the measure, and its copy control sits at the top of the block.

File: `examples/doc-prompt/default.vue`

#### Line

`variant="line"` for a single instruction. It refuses to wrap, because a single instruction broken across three lines reads as three instructions, and scrolls sideways instead, fading whichever edge has text behind it. The copy control is centred against a `line`, not topped as in a `block`: the control is 28px and one line of the prompt face is 19.5px, so a shape that never grows downward has nothing to top-align to.

File: `examples/doc-prompt/line.vue`

### Content

#### Bare

Leave `title` out for a "Prompts to try" list, where the heading above has already said what these are and a framed title on each of three one-line prompts would be three times the chrome of the content. With no `title` the block is the bare line. Each prompt is exactly one line, so the copy control is centred against it rather than hung from the top of the row.

File: `examples/doc-prompt/bare.vue`

### Behavior

#### Capped

A long `block` prompt is capped past four lines rather than shown whole, because a nine-line prompt above the step it belongs to pushes that step off the screen. The cut is a fade into the block's own surface plus a Show more control, never an ellipsis: an ellipsis says text was removed, and nothing here was. The cap is measured, so a prompt that fits earns no control, and the full text is in the DOM either way.

File: `examples/doc-prompt/capped.vue`
