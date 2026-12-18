# Copy Button

> Icon-only control that copies a string to the clipboard and briefly confirms success. Composes `IconButton` for visuals and interaction tokens, and `Tooltip` for its name: an icon-only button is silent to a pointer user until hovered, so the glyph is always labelled on hover/focus. The tooltip text is the same string as the accessible name (`ariaLabel` while idle, `copiedLabel` for the two seconds after a write) so the confirmation is seen as well as announced. It is suppressed with `disabled`.

- Import: `import CopyButton from '@aziontech/ui/copy-button'`
- Category: action · Surface: app · Structure: monolithic
- API as JSON: [copy-button.json](copy-button.json)

## When to use

- Use CopyButton next to any value (API key, ID, snippet) to copy it; to copy a ready-made agent prompt without showing it use CopyPromptButton.
- Next to a value the user will paste elsewhere: an ID, a domain, a token, a CLI command.
- Inside key/value rows, terminal mocks and code samples that need a one-click copy.

## Do

- Pass the exact text in `value`; an empty `value` makes the click a no-op.
- Localize `ariaLabel` and `copiedLabel`: each is both the accessible name and the tooltip text.
- Listen to `copy` for analytics or a toast; it fires only after the clipboard write succeeds.
- The click stops propagation, so it is safe inside clickable rows and cards.
- Set `size="small"` in dense rows; the default is `large`, the house size of an action.

## Don’t

- The action is anything other than copying: use `icon-button`.
- A labelled "Copy" action in a form or dialog footer: use `button`.
- A full code sample with its own copy control: use `code-block`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [icon-button](icon-button.md): the control it composes; `variant` and `size` are forwarded to it.
- [tooltip](tooltip.md): composed to show `ariaLabel` and then `copiedLabel` on hover and focus.
- [code-block](code-block.md): already embeds a copy-button for its content.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | `—` | true | Text copied to the clipboard on activation. |
| `ariaLabel` | `string` | `''` | false | Accessible name while idle. Empty uses the locale catalog (`Copy`). |
| `copiedLabel` | `string` | `''` | false | Accessible name while the copied state is shown. Empty uses the locale catalog (`Copied`). |
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `'ghost'` | false | Visual variant forwarded to `IconButton`. |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | false | Size token forwarded to `IconButton`. |
| `disabled` | `boolean` | `false` | false | Disables interaction and applies disabled tokens. |
| `disabledReason` | `string` | `''` | false | Why the copy is unavailable. While `disabled`, the button stays focusable and carries this text as its title. |
| `icon` | `string` | `'az az-copy'` | false | Idle glyph; `az az-link` when the value is a link to a section. The check glyph replaces it after a copy. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `copy` | `(event: MouseEvent, value: string)` | Emitted after a successful clipboard write; `value` is the copied text. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `idle`, `copied`, `disabled`
- `data-state` mirrors `idle` or `copied`
- `data-disabled` mirrors the `disabled` prop
- The composed `Tooltip` carries its own `data-state` (`open` | `closed`) and is disabled with the button
- Not applicable: `loading`, `empty`, `readonly` and `invalid` (the button holds no data, value or validation); a refused clipboard write opens the manual-copy popover below, it is not an error state.
- Fallback: the button first writes with `navigator.clipboard.writeText`; when that API is missing (a page served over plain `http`) or rejects, it copies silently through a hidden selected field, the browser's older copy path, and confirms as usual. Only when both fail (permission denied, unfocused document) does the button load a small `Popover` anchored to itself (lazily, through `defineAsyncComponent`, so entries that copy do not grow): the title `Copy manually`, the value in a read-only small `Input` labelled `Value to copy`, focused and selected, and `Press Ctrl+C to copy.` (`⌘C` on macOS); on a coarse pointer (a phone or tablet, which has neither key) the hint is `Touch and hold the text, then choose Copy.` instead. The field is focused through its own component ref, never a document query, so two buttons that share a `data-testid` focus their own field. `copy` is not emitted and the state stays `idle`. `Esc` or a click outside closes it and returns focus to the button. Strings come from `copyButton.fallbackTitle`, `fallbackField`, `fallbackHint` and `fallbackHintTouch`.

## Accessibility

- Visible focus: inherited from `IconButton`, the `focus-ring-offset` theme utility (a 2px `--ring-color` ring, offset on `--bg-canvas`).
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates copy.
- Disabled with a reason: with `disabledReason` on a `disabled` button, the `IconButton` carries `aria-disabled` instead of the native `disabled` attribute, keeps its tab stop and shows the reason as its `title`; nothing is copied and `copy` is not emitted.
- ARIA: `aria-label` toggles between `ariaLabel` and `copiedLabel` when copied, and the copied label is announced through the shared `useAnnouncer` region (one polite live region per page, `CODE_QUALITY.md` 3.8), since a name change on the focused button is not announced by most screen readers. The button renders no live region of its own.
- Attributes: consumer `class`, `id`, `aria-describedby` and listeners land on the root `span` (`inheritAttrs: false` + `v-bind="$attrs"`).
- Fallback popover: `role="dialog"` named by its title and described by the key hint; focus moves into the selected read-only field and returns to the button on close.
- Contrast on documented pairs only: the glyph is `--text-default` on the page surface (ghost) or on `--bg-surface` (outline), `--text-disabled` on the same surface when disabled; the tooltip is `--text-contrast` on `--bg-contrast`.
- `motion-reduce:transition-none` on animated states (the icon swap comes from IconButton).
- Touch target: 28 / 32 / 40 px drawn by `size`, and 44 × 44 px on a coarse pointer through `IconButton`'s `[data-slot=touch-target]` span.
- Extension points: the root `span` carries `data-slot="copy-button"` and the `data-testid` fallback `copy-button` (the consumer's `data-testid` wins; the tooltip and fallback popover derive `copy-button__tooltip` and `copy-button__fallback` from it); consumer `class` and attributes land on the root `span`, not on the inner button. The typed surface is the exported `CopyButtonProps`.

## Right-to-left

- Layout: a single icon button; nothing to mirror. The copy, link and check glyphs do not mirror.
- Keyboard: no arrow-key logic.
- User data: the copied value is not rendered.

## Internationalization

| Key             | English source | Override prop |
| --------------- | -------------- | ------------- |
| `common.copy`   | `Copy`         | `ariaLabel`   |
| `common.copied` | `Copied`       | `copiedLabel` |
| `copyButton.fallbackTitle` | `Copy manually` | none (provider messages) |
| `copyButton.fallbackField` | `Value to copy` | none (provider messages) |
| `copyButton.fallbackHint` | `Press Ctrl+C to copy.` (`Press ⌘C to copy.` on macOS) | none (provider messages) |
| `copyButton.fallbackHintTouch` | `Touch and hold the text, then choose Copy.` | none (provider messages) |

## Responsive

- Size follows `size` (IconButton 28 / 32 / 40 px) with IconButton's 44 px coarse-pointer target.
- The tooltip opens on focus as well as hover.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Next to a value the person pastes elsewhere, such as a URL: `variant="ghost"` at `size="large"`, the defaults. Activating it writes the value to the clipboard and briefly confirms success; the tooltip shows the same name as `aria-label`.

File: `examples/copy-button/default.vue`

#### Outline

Beside outlined controls in a toolbar or next to a CLI command, where a ghost button would read as plain text.

File: `examples/copy-button/outline.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` (28px) in dense rows such as key-value lists and tables, `medium` (32px) beside medium fields, `large` (40px, the default) on its own.

File: `examples/copy-button/sizes.vue`

### States

#### Disabled

Copying is unavailable: interaction is blocked and disabled tokens are applied. When the person can fix the cause, give the reason with `disabled-reason` instead.

File: `examples/copy-button/disabled.vue`

#### Disabled reason

`disabled-reason` says why copying is unavailable: the button stays focusable, carries the reason as its title, and the reason is also shown beside it so keyboard and touch users can read it.

File: `examples/copy-button/disabled-reason.vue`

### Icons

#### With link icon

Use when the value is a link to a section, such as a heading anchor: `icon="az az-link"` replaces the copy glyph. The check glyph still confirms a copy.

File: `examples/copy-button/with-link-icon.vue`

### Compositions

#### Beside value

A value with its copy action in a key-value row or a table cell: the value in the code body style, then a `small` CopyButton named after what it copies.

File: `examples/copy-button/beside-value.vue`
