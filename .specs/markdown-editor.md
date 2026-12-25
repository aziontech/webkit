---
name: markdown-editor
category: input
structure: monolithic
status: implemented
checksum: e517d02b3086e7c7c5f561df3a46f32875256a3e942652e468e39690ad305cca
stability: preview
spec_version: 5
template: 2
created: 2026-11-23
last_updated: 2026-12-22
---

# MarkdownEditor — Component Spec

## Purpose

The text area of a reply composer: a person writes Markdown in a `Textarea`, formats it from a toolbar under the text, inside the same box (bold, italic, link, numbered list, bulleted list, quote, code, code block, divider), or with Ctrl/⌘+B, I and K, hides the formatting buttons with a Show formatting toggle, and mentions a teammate by typing `@`, which opens a filtered list of people with their avatars. The layout is the chat composer pattern (one bordered box: the text on top, one toolbar row under it with the formatting buttons and the host's actions from the `footer` slot); the content is the GitHub comment box pattern (decision SUP-02): plain Markdown text with helpers, never a rich-text (WYSIWYG) editor, so no editor library enters the package. The value is the Markdown string.

## When to use

- Write a reply to a support ticket, a customer or a teammate.
- Add an internal note or a comment that can carry bold text, links, lists, quotes and code.
- Let the writer mention a teammate with `@` so the app can notify them.
- Any long free-text field whose content is shown later as formatted Markdown (a release note, an incident update).

## When NOT to use

- Plain text that is never formatted (a description, a reason): use `textarea`.
- A question to an AI assistant, with send, model picker and attachments: use `prompt-input`.
- Code that people edit with highlighting and line numbers: use `code-editor`.
- Showing Markdown that nobody edits: use `streaming-response` (or `doc-markdown` on a docs page).

## Related

- `textarea`: the field this component is built on; every field prop (`placeholder`, `disabled`, `readonly`, `invalid`, `required`) means the same here.
- `prompt-input`: the AI prompt box; this component reuses its pure `findQuery` and `filterOptions` for the `@` token, and its `@` menu list (the private part `prompt-input/parts/prompt-input-menu-list.vue`, imported across components), filling the list's `leading` slot with an `Avatar` per person (the person's icon when the option has one and no avatar).
- `streaming-response`: the Markdown renderer a `readonly` editor uses; render the sent message with it so the note and the posted message match.
- `avatar`: each mention option shows the person's avatar (`size="small"`, `variant="circle"`), the image from `avatar` or the initials of `label`.

Changes this build makes to code it reuses, each with no public API change and its own test extended in the same commit:

- `prompt-input/composables/use-prompt-input-menu.ts` exports its pure `findQuery` and `filterOptions` (the `@` token before the caret, at the start of the text or after whitespace; case-insensitive match on label or value; at most eight), which the editor reuses. The editor keeps its own small pick and key handler, because it inserts `@value` (not the label) through the undo-friendly path and stops Escape from propagating.
- `streaming-response/streaming-response.vue` merges the consumer `class` with `cn`.
- `field`: wraps the editor with its label, description and error.

## Best practices

- Wrap it in a `Field` with a visible label ("Reply", "Internal note"); without one, the field is named by the built-in "Message" label.
- Pass `mentions` only with the people who can be mentioned in this ticket; the menu shows the first eight matches, so a long list is filtered by typing.
- Listen to `mention-select` to record who was mentioned; the inserted text is `@` plus the person's `value`, so `value` is a handle with no spaces (`jane.doe`).
- Put the send button and the attachment control in the `footer` slot: it renders on the toolbar row inside the box, after the formatting buttons; push the send group to the end with `ms-auto`.
- When Enter sends, listen to `keydown` on the editor (it reaches the field), skip it while `data-mention-state="open"` on the root, and say "Shift + Enter to add a new line" in a `Field.Description`.
- Give each mention an `avatar` image URL so the menu shows faces; without one it shows initials.
- Render the posted message with `StreamingResponse`.
- Keep `maxRows` so a long reply scrolls inside the field instead of pushing the page down.
- The preview and the posted message read `[1]` or `[2, 3]` as a citation chip (the `StreamingResponse` rule); write a bracketed number as `\[1]` when it is plain text.

## Usage

```vue
<script setup>
  import { ref } from 'vue'

  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import MarkdownEditor from '@aziontech/ui/markdown-editor'

  const reply = ref('')
  const people = [
    { value: 'jane.doe', label: 'Jane Doe', description: 'jane.doe@example.com' },
    { value: 'john.smith', label: 'John Smith', description: 'john.smith@example.com' }
  ]
</script>

<template>
  <Field>
    <Field.Label>Reply</Field.Label>
    <MarkdownEditor
      v-model="reply"
      placeholder="Write a reply"
      :mentions="people"
    >
      <template #footer>
        <Button label="Send reply" />
      </template>
    </MarkdownEditor>
  </Field>
</template>
```

## Props

| Prop          | Type                      | Default | Required | JSDoc                                                                                                                                                      |
| ------------- | ------------------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placeholder` | `string`                  | `''`    | false    | Placeholder shown in the empty field.                                                                                                                      |
| `ariaLabel`   | `string`                  | `''`    | false    | Accessible name of the field when no Field label or aria-labelledby names it; empty uses the built-in Message label. Write it as the aria-label attribute. |
| `disabled`    | `boolean`                 | `false` | false    | Disables the field, the toolbar and the mention menu.                                                                                                      |
| `readonly`    | `boolean`                 | `false` | false    | Shows the value without letting it change: renders the Markdown in place of the field, hides the toolbar and never opens the mention menu.                 |
| `invalid`     | `boolean`                 | `false` | false    | Applies the invalid border to the editor box and sets aria-invalid on the field.                                                                           |
| `required`    | `boolean`                 | `false` | false    | Marks the field as required and sets aria-required.                                                                                                        |
| `mentions`    | `MarkdownEditorMention[]` | `[]`    | false    | People the menu offers after `@`; each is `{ value, label, description?, icon?, avatar? }` and inserts `@` plus its `value`. Empty turns the menu off.     |
| `minRows`     | `number`                  | `4`     | false    | Lines the empty field shows; the field grows with its content from here.                                                                                   |
| `maxRows`     | `number`                  | `12`    | false    | Lines the field grows to before it scrolls; `0` sets no limit.                                                                                             |

`MarkdownEditorMention` and `MarkdownEditorProps` are exported types.

Attributes: the consumer `class` and `data-testid` go on the root; every other attribute (`id`, `name`, `aria-labelledby`, `aria-describedby`, `maxlength`, `spellcheck`) goes on the field (`inheritAttrs: false`). `ariaLabel` is bound to the field as `ariaLabel || undefined`, and the built-in label only applies when neither a `Field`, `ariaLabel`, `aria-labelledby` nor an `id` (a host `label for`) names it. The field is always a `Textarea` with `autoResize` on, so `minRows` and `maxRows` take effect.

## v-model

| Model     | Type     | Default | Emits               | Notes                                                                                    |
| --------- | -------- | ------- | ------------------- | ---------------------------------------------------------------------------------------- |
| `v-model` | `string` | `''`    | `update:modelValue` | The Markdown text via `defineModel`; updates on every input, toolbar action and mention. |

## Events

| Event            | Payload                                                                | Notes                                                                                                            |
| ---------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `mention-select` | `(event: MouseEvent \| KeyboardEvent, mention: MarkdownEditorMention)` | Fires when a person is picked from the `@` menu (click, Enter or Tab), after `@value` is inserted into the text. |

## Slots

| Slot     | Scope | Notes                                                                                                                                           |
| -------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `footer` | —     | Attachments and actions on the toolbar row under the field, after the formatting buttons (an attach button, a Send button); omitted when empty. |

## Exposed

| Method                                | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `focus()`                             | Moves focus to the field (the rendered note when `readonly`), for a host that opens the composer from a "Reply" button and wants the caret ready.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `insert(text: string): Promise<void>` | Inserts `text` at the caret, or in place of the selected text, for a host that adds a token from its own control (an Insert placeholder menu, a saved reply, a snippet). It closes the `@` menu, writes through the browser's editing command so Ctrl/⌘+Z undoes it in one step, updates `v-model`, and leaves focus in the field with the caret after the inserted text. The edit runs after the current task's focus changes settle, so a menu that returns focus to its trigger on select does not take it back; the promise resolves once the text is in. Where the text goes: the field's current selection; when the field has never had focus, the end of the value. Inserted text never opens the `@` menu. Empty `text`, `disabled` (the prop or a disabled wrapping `Field`) and `readonly` resolve the promise with no change and do not move focus; so does an editor unmounted before the edit runs. |

## States

- Visual states: `default`, `hover`, `focus`, `filled`, `disabled`, `readonly`, `invalid`, `required` (no visual change: the wrapping `Field` label carries the Required marker); the field's own states come from `Textarea`.
- Anatomy: one bordered box (`data-slot="box"`, the border, surface, hover border, focus ring and invalid border of a field) holding the field (or, when `readonly`, the rendered note) on top, an Expand / Collapse button at the top end of the field, and one actions row (`data-slot="actions"`) under it: the toolbar, then, when the `footer` slot is filled, a separator and the footer content (`data-slot="footer"`). The separator shows only when the actions row is at least `@2xl` wide, so a wrapped footer line never starts with it.
- `data-disabled`, `data-invalid` and `data-readonly` on the box mirror the root's.
- `data-disabled` and `data-invalid` on the root mirror the props or the wrapping `Field`'s state; `data-readonly` mirrors the `readonly` prop only (`Field` has no read-only state).
- Toolbar: the Show formatting toggle (`aria-pressed`, outline when pressed) leads the row; while pressed (the default) the formatting buttons follow it (`data-slot="formatting"`) in three groups, each drawn as a contained group (the look of `ButtonGroup variant="contained"`: one 32 px framed box, `--border-default`, a divider between its buttons): Bold, Italic | Link, Numbered list, Bulleted list | Quote, Code, Code block, Divider. Unpressed, only the toggle remains and the toolbar carries `data-state="closed"` (`open` while pressed); the formatting buttons grow in from the toggle and fold back into it (see Motion). Each button inserts its Markdown at the selection and returns focus to the field.
- Expand / Collapse: the button at the top end of the field raises the field's minimum to `maxRows` lines (three times `minRows` when `maxRows` is `0`) and lifts the scroll limit; Collapse returns to `minRows` and `maxRows`. Its label switches between Expand and Collapse.
- Mention menu: `data-mention-state="open|closed"` on the root. Open while the `@` token before the caret matches at least one person and the field is editable: the listbox renders above the field (or below it, when there is not enough room above and more below), the match count is spoken in the polite live region, and the field carries `aria-controls` (the listbox) and `aria-activedescendant` (the highlighted option). Closed: no listbox in the DOM, and the field carries neither attribute (`aria-autocomplete="list"` stays while `mentions` is not empty). No match, Escape, a pick, or the caret leaving the token closes it.
- `disabled`: field, toolbar buttons and the Expand button disabled, the box on `--bg-disabled`; the mention menu never opens.
- `readonly`: the box shows the rendered Markdown (`data-slot="preview"`, focusable) in place of the field; the toolbar is not rendered (nothing in it could act), the mention menu never opens; the actions row renders only for a filled `footer` slot. An empty value shows the muted text "Nothing to preview".
- Readonly loading: the renderer is a lazy chunk (see Performance). Until it arrives the preview box keeps its `minRows` height, carries `aria-busy="true"` and `data-loading`, and shows the muted text "Loading preview" (`markdownEditor.previewLoading`). If the chunk fails to load, the box shows the Markdown source as plain text (`whitespace-pre-wrap`), so the writer still reads what they wrote; there is no retry button.
- Empty: an empty value shows the muted "Nothing to preview" (`markdownEditor.emptyTitle`). A send error belongs to the host's `Field` error, not to the editor.
- Every insertion (toolbar buttons, Ctrl/⌘+B, I, K, a picked mention, and `insert()`) keeps the browser's undo history: text goes in through `document.execCommand('insertText')`; where that returns false the component falls back to `setRangeText` plus an `input` event, which is not undoable.
- What each action inserts (GitHub's markers), on the selection or at the caret:
  - Bold `**text**`, Italic `_text_`; with no selection the empty markers go in with the caret between them; a selection already wrapped in the markers is unwrapped.
  - Link `[text](url)` with `url` selected; with no selection `[](url)` with the caret between the brackets. The `url` word is the `markdownEditor.linkPlaceholder` string.
  - Bulleted list `- `, Numbered list `1. `, `2. `…, Quote `> `: the selection grows to whole lines and every line gets the prefix; when every line already has it, it is removed.
  - Code: a selection inside one line becomes `` `text` ``; a selection over several lines becomes a fenced block (three backticks on their own lines around it; text left on the line after the selection moves below the closing fence).
  - Code block: always a fenced block around the selection (or empty, with the caret inside).
  - Divider: `---` on its own line, after a blank line so it never turns the line above into a heading.
- The rendered note has the field's minimum height (`minRows` lines).
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, ⌘B, ⌘I and ⌘K do not format, the toolbar tooltips show the label alone and `aria-keyshortcuts` is dropped; the toolbar buttons and the mention menu keys keep working.

## Motion & Animations

| Trigger                   | Animation / Transition                                                                                                                                                                                                                                                                  | Token  | Reduced-motion fallback         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------- |
| box state change (border) | `transition-colors duration-moderate-01 ease-productive-entrance`                                                                                                                                                                                                                       | inline | `motion-reduce:transition-none` |
| Show formatting on        | Vue `Transition`: the formatting row's grid track `grid-cols-[0fr]` to `grid-cols-[1fr]` with `transition-all duration-moderate-01 ease-productive-entrance`, its content fading from `opacity-0` (`transition-opacity`, same tokens); clipped and kept on one line only while it moves | inline | `motion-reduce:transition-none` |
| Show formatting off       | the same, back to `grid-cols-[0fr]` and `opacity-0` with `duration-fast-02 ease-productive-exit`                                                                                                                                                                                        | inline | `motion-reduce:transition-none` |

The tooltips, buttons and field it composes carry their own transitions with their `motion-reduce:` fallbacks.

## Tokens

| Region                    | Token (TOKENS.md)       |
| ------------------------- | ----------------------- |
| gap (rows)                | `var(--spacing-xs)`     |
| gap (toolbar buttons)     | `var(--spacing-2xs)`    |
| actions row padding       | `var(--spacing-2xs)`    |
| wrapped line gap (coarse) | `var(--spacing-md)`     |
| box surface               | `var(--bg-surface)`     |
| box surface (disabled)    | `var(--bg-disabled)`    |
| box border                | `var(--border-input)`   |
| box border (hover)        | `var(--border-strong)`  |
| box border (invalid)      | `var(--danger-border)`  |
| box shape                 | `var(--shape-control)`  |
| box focus ring            | `var(--ring-color)`     |
| box focus ring offset     | `var(--bg-canvas)`      |
| separators                | `var(--border-default)` |
| formatting group frame    | `var(--border-default)` |
| formatting group shape    | `var(--shape-button)`   |
| note typography           | `.text-body-xs`         |
| note typography (coarse)  | `.text-body-md`         |
| note padding              | `var(--spacing-sm)`     |
| note text                 | `var(--text-default)`   |
| note empty text           | `var(--text-muted)`     |
| note text (disabled)      | `var(--text-disabled)`  |

The field inside the box drops its own border, surface and focus ring (`border-0! bg-transparent! focus:ring-0!`, `pe-11!` to clear the Expand button), so the box draws one border and one ring (`has-[[data-slot=textarea]:focus]`) around the field and the toolbar; focusing a toolbar button draws only that button's ring. Toolbar and footer buttons are `IconButton` size `medium` (32 px). The rendered note goes through `StreamingResponse`; headings keep its sizes, and its parser shifts every heading two levels down (`#` > `h3`), so a note that starts with `# Title` never puts an `h1` or `h2` inside the host page.

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| none           | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the box draws the field's focus ring while the field has focus; toolbar and footer buttons keep `IconButton`'s ring. A `readonly` note (`data-slot="preview"`, `tabindex="0"`) is one focus stop, and the box draws the ring while it has visible focus.
- Keyboard map:
  - Tab order: the field, the Expand button, the toolbar (one stop), then the controls in the `footer` slot. A `readonly` editor has the note, then the `footer` controls.
  - In the field: Ctrl+B (⌘B on Apple) bold, Ctrl+I (⌘I) italic, Ctrl+K (⌘K) link; each wraps the selection, or inserts the empty markers with the caret between them.
  - `@` opens the menu only at the start of the text or after whitespace, so an email address (`jane@example.com`) never opens it mid-word; the text typed after `@` up to the caret filters the people by label or value, case-insensitively.
  - With the mention menu open: ArrowDown / ArrowUp move the highlight (wrapping), Enter or Tab insert `@value` and a space, Escape closes the menu and stops there (a surrounding dialog stays open); typing keeps filtering; the menu closes when the caret leaves the `@` token.
  - Toolbar (`role="toolbar"`, WAI-ARIA toolbar pattern): Tab enters on one button (roving `tabindex`), ArrowRight / ArrowLeft move to the next / previous button (swapped under `dir="rtl"`), Home / End go to the first / last (the Show formatting toggle is the first); Enter or Space applies the format or flips the toggle and returns focus to the field with the new selection.
- ARIA: the toolbar carries `aria-label` "Formatting" and `aria-controls` the field; each button has its accessible name ("Bold") and `aria-keyshortcuts` (`Meta+B Control+B`) for the three with shortcuts; the Show formatting toggle carries `aria-pressed`; the separator before the footer is decorative. The Expand button carries `aria-controls` the field. Each mention avatar is `aria-hidden`, so an option reads as the name and the description. The field keeps its native textbox role (ARIA in HTML allows no `combobox` role on `textarea`) and takes the combobox attributes the role allows: `aria-autocomplete="list"`, `aria-controls` (the listbox, while open) and `aria-activedescendant` (the highlighted option). The menu is `role="listbox"` with `aria-label` "People"; options are `role="option"` with `aria-selected`. The match count is announced in a polite live region ("3 people").
- Accessible name: from the wrapping `Field` label, or `aria-label` / `aria-labelledby` passed to the editor (forwarded to the field); with neither, the built-in "Message". A `readonly` note is a `group` with the same name, id and description: the wrapping `Field` label through `aria-labelledby`, the Field description through `aria-describedby`.
- Contrast: only documented token pairs (`rules/azion-ui-tokens.md` § Contrast); the muted empty-note text is `--text-muted` on `--bg-surface`; the disabled note is `--text-disabled` on `--bg-disabled`, the pair `Textarea` uses (disabled text is outside the WCAG 1.4.3 minimum).
- Motion: the box border transition and the Show formatting reveal, each with `motion-reduce:transition-none` (see Motion).
- Touch targets: toolbar buttons are `IconButton` size `medium` (32 px) with its 44 × 44 px hit area on a coarse pointer (TT01); on a coarse pointer the wrapped lines of the formatting groups and of the actions row are `--spacing-md` apart, so the hit areas of two lines never overlap; menu options take `min-h-11` on a coarse pointer.
- WAI-ARIA patterns: `toolbar`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

| Key                              | English source                               | Override prop |
| -------------------------------- | -------------------------------------------- | ------------- |
| `markdownEditor.label`           | `Message`                                    | `ariaLabel`   |
| `markdownEditor.toolbar`         | `Formatting`                                 | —             |
| `markdownEditor.showFormatting`  | `Show formatting`                            | —             |
| `markdownEditor.bold`            | `Bold`                                       | —             |
| `markdownEditor.italic`          | `Italic`                                     | —             |
| `markdownEditor.link`            | `Link`                                       | —             |
| `markdownEditor.bulletedList`    | `Bulleted list`                              | —             |
| `markdownEditor.numberedList`    | `Numbered list`                              | —             |
| `markdownEditor.quote`           | `Quote`                                      | —             |
| `markdownEditor.code`            | `Code`                                       | —             |
| `markdownEditor.codeBlock`       | `Code block`                                 | —             |
| `markdownEditor.rule`            | `Divider`                                    | —             |
| `markdownEditor.expand`          | `Expand`                                     | —             |
| `markdownEditor.collapse`        | `Collapse`                                   | —             |
| `markdownEditor.shortcut`        | `{label} ({keys})`                           | —             |
| `markdownEditor.linkPlaceholder` | `url`                                        | —             |
| `markdownEditor.emptyTitle`      | `Nothing to preview`                         | —             |
| `markdownEditor.previewLoading`  | `Loading preview`                            | —             |
| `markdownEditor.mentionMenu`     | `People`                                     | —             |
| `markdownEditor.mentionResults`  | one `{count} person`, other `{count} people` | —             |

- Every key is in `en.ts`, `pt-BR.ts` and `es.ts`; a `ConfigProvider` message override replaces any of them.
- The Ctrl key name in a tooltip comes from the shared `kbd.ctrl` key; on Apple platforms the tooltip prints ⌘.
- Formatting: `Intl.PluralRules` (through `useTranslate`) for `mentionResults`; no dates or numbers.
- The Markdown markers (`**`, `_`, `- `, `1. `, `> `, backticks) are syntax, not text, and are never translated.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `justify-between`); the Expand button sits at the top end of the field, the toolbar at the start of the actions row and the host's send group, pushed with `ms-auto`, at its end.
- Icons: bold, italic, link, lists, quote and code glyphs, and the pencil, terminal and minus, are not directional and do not mirror.
- Keyboard: in the toolbar, ArrowLeft moves to the next button and ArrowRight to the previous under `dir="rtl"`.
- User data: the field keeps `Textarea`'s `dir="auto"`, so a reply in Arabic or Hebrew sets its own direction; the readonly note carries `dir="auto"` too; each mention option's label and description render with `dir="auto"`, so a name in another script is isolated.

## Responsive

- Container queries: the actions row is `@container/markdown-editor-actions`; the separator before the footer shows from `@2xl` only.
- Narrow container: the actions row wraps by content width (no breakpoint): the toolbar buttons wrap first, and the footer content (one non-wrapping group, at least its content wide) moves to its own line when it no longer fits beside them; the field and the note take the full width; the mention menu spans the field's width. At 390 px the default composer reads as two toolbar lines and one footer line, with no horizontal scroll.
- The mention menu is positioned with CSS only (`absolute` against the field wrapper, no teleport, no positioning library): it opens above the field and moves below it when there is not enough room above and more room below (`data-side=top|bottom`). Inside an `overflow: hidden` or scrolling parent (a dialog body) it can be clipped like any in-flow popup; the host leaves room under the composer, as for `PromptInput`.
- Touch: toolbar buttons keep `IconButton`'s 44 × 44 px hit area and menu options are 44 px tall on `pointer: coarse`; the tooltips are hover/focus extras, every button still has its accessible name and does its job with a tap.
- Reflow: no horizontal scroll at 320 px and 200 % zoom (WCAG 1.4.10); a long line in the field wraps; a code block in the note scrolls inside its own box.

## Performance

- Bundle budget: at most 33.6 KB gzip for the entry and its static imports (`entryOnly`; the `.size-limit.json` entry is the size measured at build plus a small headroom, under that ceiling); the preview renderer (`StreamingResponse` with its code highlighter) is a lazy chunk loaded only by a `readonly` editor; the mention list (with `Avatar`) is a lazy chunk loaded the first time the menu opens.
- Runtime budget: a keystroke or a toolbar action updates the value without re-rendering the toolbar; filtering 500 mentions on each keystroke stays under 16 ms (the menu shows at most eight).
- Heavy parts: the note renderer and the mention list, lazy as above; no virtualization (the menu is capped at eight options).

## Examples

Canonical layout: state examples change only the prop they demonstrate.

- Default: the first example, file `default.vue`: the full chat composer in a `Field` labelled "Reply to Acme Inc.": mentions with avatars, the `footer` slot holding attach, add a reaction (through `insert()`), a schedule menu and a primary send `IconButton`; Enter sends (skipped while the mention menu is open), Shift+Enter adds a line, the hint "Shift + Enter to add a new line" sits under the box in a `Field.Description`, and sent replies render above with `StreamingResponse`.
- Disabled: `disabled.vue`: the same editor with `disabled` and a short value.
- Readonly: `readonly.vue`: the same editor with `readonly` and a value that uses every format, so the rendered note shows them.
- Invalid: `invalid.vue`: inside a `Field` with an error message ("Write a reply before sending.") and `invalid`.
- With footer: `with-footer.vue`: an internal note whose `footer` slot holds only a line of muted text ("Only your team sees internal notes") at the end of the toolbar row. Justified because the slot is the editor's one extension point and the docs must show where its content goes, apart from the full composer of Default.

## Constraints — DO NOT

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
