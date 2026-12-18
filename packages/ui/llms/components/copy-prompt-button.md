# Copy Prompt Button

> The "Copy prompt" button of a docs or product home: one outline chip that copies a ready-made prompt for a coding agent and, before its label, shows the marks of the agents it works with (Claude, ChatGPT, Gemini and Cursor by default), each in a small framed tile, the tiles overlapping. It has the look of the copy prompt in the console sidebar: the page's surface with a `--border-default` frame, the hover and pressed state layers of an outline `Button`, a press that shrinks the content slightly, and a copied state that blurs the label out and the check with `Copied` in, in the same place. It follows the page theme, so it sits beside a primary button as the quieter second action, and a tooltip says what it does. The marks are decorative: an agent given as an `az-color` icon glyph keeps its brand colours, and an agent given as a `logo` file is drawn by `ThirdPartyLogo` flattened to the label's ink; their names reach screen readers as the button's description ("Works with Claude, ChatGPT, Gemini, and Cursor", the names joined as a list in the locale with `Intl.ListFormat`). With `closable` a dismiss button sits inside the chip's end edge, shown on hover and focus, and dismissing removes the chip from the layout.

- Import: `import CopyPromptButton from '@aziontech/ui/copy-prompt-button'`
- Category: action · Surface: app · Structure: monolithic
- API as JSON: [copy-prompt-button.json](copy-prompt-button.json)

## When to use

- Use CopyPromptButton to copy a ready-made agent prompt without showing its text; a visible value gets a CopyButton.
- The hero of a documentation home or a product landing, beside the primary action (`Get started`), when the page hands its reader a prompt for their agent.
- Inside `DocAgentCard`, the "Your AI agent, fluent in Azion" card of a docs home (it renders this button by default).

## Do

- Match `size` to the row: `large` beside a large primary `Button` in a hero, `medium` inside a console card or beside other 32px controls; never mix two heights in one row.
- Put it second, after the primary `Button` (`Get started`), and explain what the prompt does in one line below the row (`DocHero`'s `note` slot).
- Keep the default agents unless the product supports a different set; pass `:agents="[]"` to draw the label alone.
- Pass the exact prompt in `value`; the button copies it as it stands.
- One rule for the marks: an `icon` agent (`az-color az-claude`) keeps its brand colours; a `logo` agent (`@aziontech/ui/assets/claude-symbol-color.svg`) goes through `ThirdPartyLogo`, which flattens it to the label's ink, so pick `icon` for colour and `logo` for a single-colour mark.
- Set `closable` where the chip is guidance the reader can put away (a first-use overview), not where it is part of a page's composition (a hero). Bind `v-model:open` to remember or restore the choice (`close` still fires with the click).

## Don’t

- To show the prompt text itself on the page: use `DocPrompt` (it renders the text with its own copy control).
- To copy a value, a token or a code snippet: use `CopyButton`.
- As a generic dark button: use `Button variant="secondary"`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocPrompt`: the prompt rendered in full, with a copy control.
- `DocAgentCard`: the docs-home card that places this button in its left column.
- `DocHero`: the docs-home masthead whose `actions` slot holds `Get started` and this button.
- `CopyButton`: the icon-only copy control; this button shares its clipboard fallback.
- `HighlightButton`: the AI-flow button with the glow and gradient; this chip stays an outline control so the two do not repeat each other.
- `ThirdPartyLogo`: draws an agent mark from its asset file in the chip's ink.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | `—` | true | The prompt copied to the clipboard on activation. |
| `label` | `string` | `''` | false | Visible text and accessible name while idle; empty uses the catalog's `Copy prompt`. |
| `copiedLabel` | `string` | `''` | false | Visible text announced after a copy; empty uses the catalog's `Copied`. |
| `agents` | `CopyPromptButtonAgent[]` | `Claude, ChatGPT, Gemini, Cursor` | false | The agents whose marks lead the label, in order; each is `{ name, icon?, logo? }`, drawn from `logo` through `ThirdPartyLogo` when set and from the `icon` glyph otherwise (the default marks are `az` glyphs; `az-color` icons keep their brand colour); an empty list draws no marks. |
| `size` | ``CopyPromptButtonSize` \| `'large'` \| false` | `Size token, the steps of `Button`: `large` (40px) beside a large primary action, `medium` (32px) in a console card or toolbar, `small` (28px) in a dense row. `CopyPromptButtonSize` is `'small'` | 'medium' | 'large'`. |
| `disabled` | `boolean` | `false` | false | Disables the button; `copy` is not emitted. |
| `disabledReason` | `string` | `''` | false | Why the copy is unavailable. While `disabled`, the button stays focusable and carries this text as its title. |
| `closable` | `boolean` | `false` | false | Shows a dismiss button inside the chip's end edge, on hover and focus; activating it removes the chip from the layout and emits `close`. |
| `open` | `boolean` | `true` | false | Two-way value (`v-model:open`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `copy` | `(event: MouseEvent, value: string)` | Fires with the click and `value` after the clipboard write succeeds (the async clipboard, or the copy-command fallback of `@aziontech/ui/utils/clipboard` on an insecure origin). When both are refused, the copy fallback popover opens instead. |
| `close` | `MouseEvent` | Fires with the click on the dismiss button (`closable`), after the chip removes itself; whether it stays away is the page's decision. |

## v-model

| Model          | Type      | Default | Emits         | Notes                                                                                                                                                                             |
| -------------- | --------- | ------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `true`  | `update:open` | Whether the chip is shown, via `defineModel('open')`. The dismiss button sets it to `false`; set it back to `true` to show the chip again. Unbound, the chip keeps its own state. |

## States

- Visual states: `idle`, `hover` (the `--bg-mask` layer fades in, as on an outline `Button`), `active` (pressed: the `--bg-hover` layer adds one step, and the content shrinks to 97 %, except under reduced motion), `focus-visible` (ring), `copied` (for two seconds the idle label and marks blur out and lift 4px while the check and `Copied` blur in from 4px below, both in one grid cell, so the width does not change; the check grows from half size; each state is centred in the cell, so the shorter copied label sits in the middle of the chip), `disabled` (the frame drops to `--border-muted` and the label and any `logo` mark to `--text-disabled`; the cursor is `not-allowed` and there is no hover, press or shrink; the `az-color` glyphs are background-image SVGs with fixed colours, so they keep their brand colours when disabled), `dismissed` (`open` is false: the chip and its dismiss button unmount).
- `data-size` on the button mirrors `size` and switches its height, label type, padding, gap and mark tiles.
- `data-state` on the button is `idle` or `copied`, and it alone drives both label states: the idle label is shown and the copied one hidden while `idle`, and the reverse while `copied`; the hidden one rests above (idle label) or below (copied), is `opacity-0`, `pointer-events-none` and `aria-hidden`. `data-disabled` mirrors `disabled`.
- Not applicable: `loading`, `empty`, `error`, `readonly`, `invalid`, `open`/`closed` (the tooltip owns its own open state).

## Accessibility

- Pattern: a WAI-ARIA APG **button** (`<button type="button">`); its accessible name is the label (`Copy prompt`, then `Copied` while the copied state shows). A `Tooltip` on hover and focus says what it does (`Copies a setup prompt for your AI coding tool`).
- With `closable`, the dismiss control is a separate `IconButton` laid over the chip's end edge (a sibling of the chip's button, never nested in it), named `Dismiss`; it fades in on hover and focus inside the frame and stays visible on a coarse pointer; dismissing unmounts both, so neither stays in the tab order. When focus was inside (the dismiss was pressed from the keyboard), it moves to the next tabbable element after the chip, else the last one before it, else the chip's container (given `tabindex="-1"`), never to `body`.
- The agent marks are `aria-hidden`; their names form the description through `aria-describedby` ("Works with Claude, ChatGPT, Gemini, and Cursor"; the names are joined with `Intl.ListFormat` in the locale, so pt-BR reads "Claude, ChatGPT, Gemini e Cursor").
- After a successful copy, `Copied` is announced through the shared `useAnnouncer` region (one polite live region per page, `CODE_QUALITY.md` 3.8); the button renders no live region of its own.
- Disabled with a reason: with `disabledReason` on a `disabled` chip, the button carries `aria-disabled` instead of the native `disabled` attribute, keeps its tab stop, shows the disabled look (`data-disabled`) and the reason as its `title`; nothing is copied and `copy` is not emitted.
- Keyboard map: `Tab` focuses the chip, then the dismiss button when `closable`; `Enter` and `Space` copy on the chip and dismiss on the dismiss button; `Esc` closes an open tooltip (owned by `Tooltip`).
- Visible focus: the `focus-ring-offset` theme utility (a 2px `--ring-color` ring, offset on `--bg-canvas`).
- Contrast: the label is `--text-default` on `--bg-surface`, a documented passing pair in both themes, and the hover and pressed layers stay translucent enough to keep it above 4.5:1. The marks are decorative brand logos on a `--bg-surface-raised` tile and carry no text.
- Touch target: 40, 32 or 28 px tall by `size`; `pointer-coarse:min-h-11` raises every size to 44 px.
- Extension points: the inner button carries `data-slot="copy-prompt-button"` and the `data-testid` fallback `copy-prompt-button` (the consumer's `data-testid` wins; the frame, label, agents, tooltip, close button and fallback popover derive `copy-prompt-button__frame`, `__label`, `__agents`, `__tooltip`, `__close` and `__fallback` from it). Consumer attributes and `class` land on the inner button, not on the frame span; the frame is not a styling surface. The typed surface is the exported `CopyPromptButtonProps`, `CopyPromptButtonSize` and `CopyPromptButtonAgent`.
- `motion-reduce:transition-none` on every transition: under reduced motion the label swaps at once and nothing scales (the pressed content keeps `scale-100` with `motion-reduce:`).

## Right-to-left

- Layout: logical utilities only (`ps-`/`pe-`, `gap-`); the marks lead at the inline start, the label follows them and the dismiss button sits at the inline end. The state layers are symmetric, and the copied swap moves only on the block axis.
- Icons: brand marks and the dismiss `×` are not mirrored.
- Keyboard: no arrow keys.

## Internationalization

| Key                          | English source                                  | Override prop         |
| ---------------------------- | ----------------------------------------------- | --------------------- |
| `copyPromptButton.label`     | `Copy prompt`                                   | `label`               |
| `copyPromptButton.copied`    | `Copied`                                        | `copiedLabel`         |
| `copyPromptButton.worksWith` | `Works with {agents}`                           | `agents`              |
| `copyPromptButton.tooltip`   | `Copies a setup prompt for your AI coding tool` | — (provider messages) |
| `copyPromptButton.dismiss`   | `Dismiss`                                       | — (provider messages) |
| `copyButton.fallbackTitle`   | `Copy manually`                                 | — (provider messages) |
| `copyButton.fallbackField`   | `Value to copy`                                 | — (provider messages) |
| `copyButton.fallbackHint`    | `Press Ctrl+C to copy.` (`Press ⌘C to copy.` on macOS) | — (provider messages) |
| `copyButton.fallbackHintTouch` | `Touch and hold the text, then choose Copy.`  | — (provider messages) |

- Agent names are brand names and are not translated.

## Responsive

- The chip keeps its intrinsic width; the label truncates with an ellipsis before the marks shrink when the row is narrower than the chip.
- Touch: 40, 32 or 28 px tall by `size`, 44 px on `pointer: coarse`.
- Reflow: no horizontal scroll at 320 px; the chip wraps to its own line inside a wrapping action row.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

The outline chip beside the primary action of a docs home: the marks of the agents the prompt works with in small framed tiles, then the label. It follows the page theme, so it reads as the quieter second action next to `Get started`; the agent names reach screen readers as the description.

File: `examples/copy-prompt-button/default.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` (28px) in a dense row, `medium` (32px) inside a console card or beside other 32px controls, and `large` (40px, the default) beside a large primary action in a hero; the steps of `Button`.

File: `examples/copy-prompt-button/sizes.vue`

### States

#### Disabled

The prompt cannot be copied yet: `disabled` turns the frame and the label to the disabled tokens (the `az-color` marks keep their colours) and it copies nothing. When the person can fix the cause, give the reason with `disabled-reason` instead.

File: `examples/copy-prompt-button/disabled.vue`

#### Disabled reason

`disabled-reason` says why the prompt is unavailable: the chip stays focusable, carries the reason as its title and copies nothing, and the reason is also shown beside it so keyboard and touch users can read it.

File: `examples/copy-prompt-button/disabled-reason.vue`

### Content

#### Agents

Use when the prompt works with other agents than the default four: pass your own list in `agents`. An `az-color` glyph keeps its brand colours and a `logo` file is flattened to the label's ink; the marks are decorative and their names reach screen readers as the description.

File: `examples/copy-prompt-button/agents.vue`

#### Label only

Use where agent marks would crowd the row: `:agents="[]"` leaves the label alone, with no description.

File: `examples/copy-prompt-button/label-only.vue`

### Behavior

#### Closable

Use on a page the person returns to, so they can put the chip away. `closable` puts a dismiss button inside the chip's end edge, shown on hover and focus; activating it removes the chip, moves focus to the next stop and sets `v-model:open` to false; a Show again button sets it back and focuses the chip. The agent marks are drawn from their asset files through `ThirdPartyLogo`, flattened to the label's ink.

File: `examples/copy-prompt-button/closable.vue`
