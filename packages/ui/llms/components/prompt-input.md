# Prompt Input

> The composer of a generative AI chat (ChatGPT, Claude.ai and Gemini composers, AI Elements PromptInput, Cloudscape prompt input): a text area that grows with the prompt up to `maxRows`, a toolbar under it, files attached by a button, by dropping them on the box or by pasting them, a model and mode picker, dictation, a voice-conversation control that stands in for Submit while the prompt is empty, a Submit control that becomes Stop while a response is generated, a secondary row under the box (a context picker, tools, links), an optional character limit with a counter, and constraint text under it all. Enter submits on a fine pointer; Shift+Enter adds a line; on a coarse pointer (a phone keyboard) Enter adds a line and Submit sends; an IME composition never submits. It is controlled: the owner holds the text and the files, receives `submit` with the trimmed prompt, its references and its files, and clears them. While `status` is `pending` or `streaming` the reader can keep typing the next prompt, but cannot submit it until the response ends or they press Stop. With `queueable` the owner keeps a queue of prompts to send after the response (TanStack AI `useChat` queues a `sendMessage` made while it streams): Submit then stays beside Stop, and Enter or Submit sends the next prompt into that queue while Stop still ends the response. The anatomy is composed by the app: the root draws the box, the text area, Submit / Stop / voice and the file tokens; the controls the app wants (attach, dictate, model, context, tools) are sub-components it places in the `actions`, `end` and `footer` slots. Each reads the composer through `provide` / `inject`, so the app wires nothing but its own values. At rest it is one floating bar (Attach `+`, the text, the `end` controls, Submit, voice or Stop) on a translucent raised surface with a shadow and a backdrop blur, so a thread can scroll under it. A second line, attached files or references, or an open shortcut menu stack it into two rows (text on its own row) until the prompt is cleared.

- Import: `import PromptInputRoot from '@aziontech/ui/prompt-input-root'`
- Compound import (dot notation, not tree-shakeable): `import PromptInput from '@aziontech/ui/prompt-input'`
- Category: ai · Surface: app · Structure: composition
- API as JSON: [prompt-input.json](prompt-input.json)

## When to use

- The input of any conversation with the generative AI assistant.
- A single "Ask about this page" box that opens a conversation.

## Do

- Placeholder is a suggested question with no end punctuation (`Ask a question`); never the only instruction.
- Put the disclaimer and the shortcuts in `hint`, not in the placeholder. Say why the composer is disabled with `disabledReason`, not in the placeholder or `hint`.
- Set `status` from the request so Submit turns into Stop; wire `stop` to abort it.
- Set `queueable` only when the owner queues what is sent while a response runs, and shows the
- Clear `v-model` and `v-model:files` in the `submit` handler and keep focus in the input.
- Use `maxLength` only when the backend has a limit; the counter is the warning, and it stays hidden
- Default to the full composer in blocks and new AI surfaces (`PromptInput.AttachButton` in `actions`, `PromptInput.ModelPicker` and `PromptInput.DictateButton` in `end`, `voice`, `PromptInput.ContextPicker` in `footer`, the tools in one place only, the "+" menu (`PromptInput.AttachButton` with `tools`) or `PromptInput.Tools` in `footer`, never both, since each lists the enabled tools as chips, and the disclaimer in `hint`); omit a control only when the product explicitly does not offer that capability. Attach goes first at the inline start; model, dictate and Submit at the inline end, in that order; the secondary row holds what is not about this prompt (where the chat lives, the tools, a link to the desktop app).
- Show the upload state on each file (`loading`, `progress`, `error`); Submit waits for them.
- Set `voice` only when the product has a voice conversation; Submit replaces it as soon as there is

## Don’t

- A text field in a form: `textarea` inside `field`.
- Search over a list: `input` with a search icon or `property-filter`.
- A command palette: `command`.
- A file upload form: `file-dropzone` with `file-token-group` in a `field`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [textarea](textarea.md): the form control; this one has no visible label and submits on Enter.
- [conversation](conversation.md): the log above it; only the log scrolls.
- [suggestion-group](suggestion-group.md): prompts the reader can send without typing.
- [file-token-group](file-token-group.md): the list of files in a form or a dropzone; the composer does not render through it (its own one-line files part, see Decisions), but takes its item type (`FileTokenGroupItem`) and its `fileTokenGroup` messages.
- [file-dropzone](file-dropzone.md): the drop target for a page-wide drop; the composer box is its own drop target.
- [dropdown-menu](dropdown-menu.md): what the context picker, the tools and the "+" menu open.
- [popover](popover.md): what the model picker and the access picker open (a `dialog` on a narrow composer for the model picker).
- [select](select.md) (`variant="ghost"`): a plain single choice the app adds to the toolbar itself.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | `string` | `''` | false | Hint shown while empty, a suggested question with no end punctuation. Empty uses the locale catalog (`Ask a question`). |
| `ariaLabel` | `string` | `''` | false | Accessible name of the text area; the input has no visible label. Empty uses the locale catalog (`Prompt`). |
| `maxLength` | `number` | `0` | false | Character limit; an `n/max` counter shows from 80% of it and submit is blocked over it. `0` means no limit. |
| `minRows` | `number` | `1` | false | Rows shown while empty. |
| `maxRows` | `number` | `6` | false | Rows the text area grows to before it scrolls. |
| `status` | `'ready' \| 'pending' \| 'streaming'` | `'ready'` | false | Request lifecycle: `pending` and `streaming` swap Submit for Stop and block another submit (unless `queueable`); typing stays allowed. |
| `disabled` | `boolean` | `false` | false | Disables the submit control and every control in the slots' rows, and the text area too unless `disabledReason` is set (then the text area is `aria-disabled` and read-only). |
| `disabledReason` | `string` | `''` | false | Why the composer is disabled, shown as a line under the box while `disabled` is `true`; the text area then stays focusable (`aria-disabled`, read-only) and is described by it. Empty keeps the text area natively disabled. |
| `menus` | `PromptInputMenu[]` | `[]` | false | Shortcut menus opened by a trigger character at the start of a word: `/` for commands, `@` for things to reference. Choosing an option inserts `<trigger><label>` and adds it to `references`. |
| `accept` | `string` | `''` | false | File filter in the native accept syntax (extensions, MIME types, wildcards) for picked, dropped and pasted files. Empty accepts every file. |
| `maxFiles` | `number` | `0` | false | Most files attached at once; files past it are rejected. `0` means no limit. |
| `maxFileSize` | `number` | `0` | false | Largest file in bytes; larger files are rejected. `0` means no limit. |
| `voice` | `boolean` | `false` | false | Shows a Start voice conversation control in place of Submit while there is nothing to send; it emits `voice-start`. |
| `voiceActive` | `boolean` | `false` | false | Marks a live voice conversation as active: swaps the voice control to End voice conversation (`voice-end`) and disables `PromptInput.DictateButton` with a muted microphone icon. |
| `queueable` | `boolean` | `false` | false | While `status` is `pending` or `streaming`, keeps Submit beside Stop and lets Enter submit, so the owner queues the prompt for after the response. |
| `modelValue` | `string` | `''` | false | Two-way value (`v-model`). |
| `references` | `PromptInputReference[]` | `() => []` | false | Two-way value (`v-model:references`). |
| `files` | `PromptInputFile[]` | `() => []` | false | Two-way value (`v-model:files`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `submit` | `(event: MouseEvent \| KeyboardEvent, payload: { value: string; references: PromptInputReference[]; files: PromptInputFile[] })` |  |
| `stop` | `(event: MouseEvent)` |  |
| `voice-start` | `(event: MouseEvent)` |  |
| `voice-end` | `(event: MouseEvent)` |  |
| `reject` | `(event: Event, payload: { files: File[]; reason: PromptInputRejectReason })` |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `attachments` | — | Attached context the app draws itself, above the text, before the file tokens and the references. |
| `actions` | — | Controls at the inline start of the bar (`PromptInput.AttachButton`); inside a `fieldset` disabled with the input. |
| `end` | — | Controls at the inline end of the bar, before Submit (`PromptInput.ModelPicker`, `PromptInput.DictateButton`); disabled with the input. |
| `footer` | — | A secondary row under the bar (`PromptInput.ContextPicker`, `PromptInput.Tools`, links); one line that never wraps and scrolls sideways with faded edges when its controls do not fit; disabled with the input. Optional: for the single-bar look, place the pickers in `actions` / `end` instead. |
| `hint` | — | Constraint text under everything; referenced by `aria-describedby`. |

## Sub-component imports

- `@aziontech/ui/prompt-input-attach-button`
- `@aziontech/ui/prompt-input-dictate-button`
- `@aziontech/ui/prompt-input-model-picker`
- `@aziontech/ui/prompt-input-context-picker`
- `@aziontech/ui/prompt-input-access-picker`
- `@aziontech/ui/prompt-input-tools`

## Sub-components

Compound API through `index.ts` (`PromptInput.AttachButton`, `PromptInput.DictateButton`,
`PromptInput.ModelPicker`, `PromptInput.ContextPicker`, `PromptInput.Tools`, `PromptInput.AccessPicker`); standalone entries
`prompt-input-root`, `prompt-input-attach-button`, `prompt-input-dictate-button`,
`prompt-input-model-picker`, `prompt-input-context-picker`, `prompt-input-tools`, `prompt-input-access-picker`. The root provides
the composer context (`injection-key.ts`): `disabled`, `voiceActive`, `accept`, `maxFiles`, `maxFileSize`,
`fileCount`, the text (read and write), `appendFiles`, `reject`, `setRejection`, `setDragging`,
`registerAttach(handlers)`, `setChips(count)`, `focus()`. `usePromptInputContext()` throws outside a `PromptInput`;
`./prompt-input` exports it and the `PromptInputContext` type, so an app can write its own control (`CODE_QUALITY.md` § 3.5).
Every part disables with the composer. The compound attaches the three pickers as async
components, so `@aziontech/ui/prompt-input` does not carry `DropdownMenu` until a picker
renders; their standalone paths are static.

- `prompt-input-attach-button/prompt-input-attach-button.vue`: the attach control: a ghost
  `IconButton` (`az az-plus`) that opens a hidden `input type="file"` with the root's `accept` and
  `multiple` unless `maxFiles` is `1`. Its presence turns on dropping and pasting files into the box:
  it registers drag and paste handlers with the root on setup and takes them back on dispose, sorts
  every picked, dropped or pasted batch against `accept`, `maxFileSize` and `maxFiles`, appends the
  accepted files and reports the rest through the root (`reject`, the line under the box). A
  composer that offers no way to attach does not take files silently. With `tools` the control is
  the composer's "+" menu: after mount it loads a private part (`parts/prompt-input-add-menu.vue`,
  a lazy chunk with `DropdownMenu` and `Chip`) whose `DropdownMenu` opens above the control with an
  `Add` group (Camera on coarse pointers, Photos while `accept` takes images, Files) and a `Tools`
  group of checkbox options. Camera opens a file input with `accept="image/*"` and
  `capture="environment"`, Photos one with `accept="image/*"`, Files the control's own input; every
  pick goes through the same sorting against `accept`, `maxFileSize` and `maxFiles`. The turned-on
  tools follow the control as removable `Chip`s (their icon before the label) in a list named
  `Enabled tools`, and while one shows the box stacks (the root's `setChips`), so the text keeps the
  full width. Until the part has loaded the control is the plain attach `IconButton`.
  - Props: `ariaLabel?: string` (default `''`: empty uses `Attach files`); `icon?: string` (default `''`: empty uses `az az-plus`); `tools?: PromptInputMenuOption[]` (default `[]`: given, the control opens the "+" menu). It takes no `disabledReason`: it is disabled only with the whole composer, whose `fieldset` disables every control natively, so the composer's `disabledReason` says why (R1-W2-AI-3, R4-AS-1).
  - v-model: `v-model` `string[]` (default `[]`; emits `update:modelValue`): the turned-on tools, in `tools` order.
  - Events: _none_ (picked files go through the root: `update:files` / `reject`).
  - Slots: _none_.
  - `data-testid` fallback: `prompt-input-attach-button`.
- `prompt-input-dictate-button/prompt-input-dictate-button.vue`: dictation. With `transcriber`
  `browser` it uses the Web Speech API (`SpeechRecognition`, `webkitSpeechRecognition`) where the
  browser has it and renders nothing where it does not (checked after mount, so the server HTML
  never shows a control that will not work). While listening the transcript is written into the
  prompt after the text that was there, interim words included, and the control turns into Stop
  dictation. Its name changes with the action (`Dictate` / `Stop dictation`); it carries no
  `aria-pressed`. Errors end dictation: `not-allowed` reads `Microphone access is blocked`,
  `no-speech` and `aborted` read `Dictation stopped`, anything else `Dictation stopped. Try again`. With `transcriber` `app` the control only toggles `v-model:listening`; the app records
  and writes the text into the root's `v-model` itself (its own speech-to-text service).
  - Props: `ariaLabel?: string` (default `''`: empty uses `Dictate` / `Stop dictation`); `lang?: string` (default `''`: empty uses the provider locale); `transcriber?: 'browser' | 'app'` (default `'browser'`); `disabledReason?: string` (default `''`: why dictation is unavailable during a voice conversation: the control then stays focusable, `aria-disabled`, and carries the reason as its description, through `IconButton`'s `disabledReason`; while the whole composer is disabled its `fieldset` disables the control natively and the composer's own `disabledReason` says why).
  - v-model: `v-model:listening` `boolean` (default `false`; emits `update:listening`): whether dictation is on.
  - Events: _none_.
  - Slots: _none_.
  - `data-testid` fallback: `prompt-input-dictate-button`.
- `prompt-input-model-picker/prompt-input-model-picker.vue`: the model and mode picker: a ghost
  small `Button` showing the selected model's provider icon (when set), the model's label and the
  mode's label (muted), with a trailing `az az-chevron-down`, that opens a `Popover` above it
  (aligned to the end; `large` with providers, modes or toggles, `medium` otherwise). The panel
  holds an optional vertical provider filter rail (`providers`, named `Providers`), a search input
  (`Search models`), a scrollable list of model rows and, with `modes` or `toggles`, a 192 px
  settings column. A row is a full-width ghost `Button` (`aria-pressed`, provider icon, label,
  check on the chosen model, which carries `data-autofocus`) followed by a star `IconButton`
  (`aria-pressed`, a lazy `Tooltip`) that toggles the model in `favoriteKeys` and shows on row
  hover or focus, on a coarse pointer and while starred, then the shortcut or the muted
  description. Rows are 32 px (44 px on a coarse pointer) with a 2 px gap between their fills;
  `Ctrl+D` (`Cmd+D` on a Mac) on a focused row stars it and announces the change, and is dropped
  with the keyboard shortcuts. The rail's first button filters to the favorites (`No favorites
  yet. Star a model to keep it here.` when none), a provider button to that provider, with a 2 px
  `--primary` bar on the active one; pressing it again shows every model; a search with no match
  reads `No matches`. The settings column shows the mode label and the model's name, the
  `modeDescription` (the mode list's description), one row per mode (label, its `description` as a
  note with the option's `severity` and `icon`, check on the chosen one) and one `Switch` row per
  toggle. With the `footer` slot the panel ends in a bar under its columns (`border-t`, wraps; its
  last control sits at the inline end), for `PromptInput.AccessPicker` or a toggle. The panel stays
  open on a choice; Escape or an outside click closes it. In a composer narrower than 752 px the
  trigger is a small icon-only `IconButton` (the model's icon) that opens a `Dialog`, loaded on
  first open: `Favorites`, then one section per provider, the modes as a `ToggleGroup` with the
  chosen mode's note, the toggles as `Switch` rows, the `footer` slot, and the search in its footer.
  With no `models` the control is disabled; a `v-model` that matches no model shows `Model`, and a
  mode that matches none shows no mode label.
  - Props: `models?: PromptInputMenuOption[]` (default `[]`); `providers?: PromptInputMenuOption[]` (default `[]`: optional provider rail at the inline start and the sections of the dialog); `modes?: PromptInputMenuOption[]` (default `[]`); `modeLabel?: string` (default `''`: empty uses `Mode`; the mode column's label, such as `Thinking Level` or `Effort`); `modeDescription?: string` (default `''`: a sentence at the top of the modes); `toggles?: PromptInputMenuOption[]` (default `[]`: on/off settings drawn as `Switch` rows).
  - v-model: `v-model` `string` (default `''`; emits `update:modelValue`): the model; `v-model:mode` `string` (default `''`; emits `update:mode`); `v-model:favoriteKeys` `string[]` (default `[]`; emits `update:favoriteKeys`): the starred models' values, in the order they were starred; `v-model:toggleKeys` `string[]` (default `[]`; emits `update:toggleKeys`): the toggles that are on.
  - Events: _none_.
  - Slots: `footer`: a bar under the panel's columns.
  - `data-testid` fallback: `prompt-input-model-picker`.
- `prompt-input-access-picker/prompt-input-access-picker.vue`: the access-mode picker (what the
  agent may do without asking, such as Supervised, Auto-accept edits, Auto or Full access): a ghost
  small `Button` with the chosen mode's icon and label and a trailing `az az-chevron-up` (named
  `<title>: <label>`), that opens a `small` `Popover` above it, aligned to the end, holding the
  `title` (`.text-label-sm`, muted, `Permissions` by default), a small fluid icon-only `ToggleGroup`
  (`showLabels` false) of the modes, and the chosen mode's label (`.text-label-md`) and description
  (`.text-body-xs`, muted), all on `var(--spacing-xs)` padding and gaps (a change by arrow key
  announces them through `useAnnouncer`). An option without `icon` uses `az az-shield`. It sits in the model picker's
  `footer` or in the composer's `footer`. With no `options` the control is disabled.
  - Props: `options?: PromptInputMenuOption[]` (default `[]`: each with `icon`, `label` and `description`); `title?: string` (default `''`: empty uses `Permissions`).
  - v-model: `v-model` `string` (default `''`; emits `update:modelValue`): the chosen mode.
  - Events: _none_.
  - Slots: _none_.
  - `data-testid` fallback: `prompt-input-access-picker`.
- `prompt-input-context-picker/prompt-input-context-picker.vue`: the context picker ("Choose
  project"): a ghost small `Button` with the option's icon (else `icon`) and the chosen label (else
  the placeholder) that opens a `DropdownMenu` of options (the chosen one checked; a choice closes
  the panel) and, once one is chosen, a `Remove context` action. With no `options` the control is
  disabled and shows the placeholder.
  - Props: `options?: PromptInputMenuOption[]` (default `[]`); `placeholder?: string` (default `''`: empty uses `Choose context`); `icon?: string` (default `''`: empty uses `az az-folder`).
  - v-model: `v-model` `string` (default `''`; emits `update:modelValue`): the chosen option; `''` is none.
  - Events: _none_.
  - Slots: _none_.
  - `data-testid` fallback: `prompt-input-context-picker`.
- `prompt-input-tools/prompt-input-tools.vue`: the tools menu ("Plugins"): a ghost small `Button`
  (`az az-wrench`, `label` else `Tools`) that opens a `DropdownMenu` of checkbox options, followed by
  the enabled tools as removable `Chip`s in a list named `Enabled tools`.
  - Props: `tools?: PromptInputMenuOption[]` (default `[]`); `label?: string` (default `''`: empty uses `Tools`).
  - v-model: `v-model` `string[]` (default `[]`; emits `update:modelValue`): the enabled tools, in `tools` order.
  - Events: _none_.
  - Slots: _none_.
  - `data-testid` fallback: `prompt-input-tools`.

Exported types: `PromptInputStatus`, `PromptInputMenu`, `PromptInputMenuOption`,
`PromptInputReference`, `PromptInputFile`, `PromptInputRejectReason`,
`PromptInputDictateTranscriber`. Composed DS components: `icon-button` (Submit, Stop, voice,
attach, dictate), `button`, `dropdown-menu`, `popover`, `dialog`, `toggle-group`, `switch`,
`input`, `spinner`, `tooltip`, `chip`. The attached files render in the private part
`parts/prompt-input-files.vue` (loaded on first file), not in `FileTokenGroup`: it keeps
`FileTokenGroup`'s item type, its `fileTokenGroup` messages (`label`, `remove`, `cancelUpload`,
`uploadProgress`) and `formatFileSize`, and draws its own token (see Decisions for why).

Extension points (`CODE_QUALITY.md` § 3.5): every exported part carries `data-slot` on its root
with its own name (`prompt-input`, `prompt-input-footer`, `prompt-input-attach-button`,
`prompt-input-dictate-button`, `prompt-input-model-picker`, `prompt-input-access-picker`,
`prompt-input-context-picker`, `prompt-input-tools`), and the private files part marks its list
`prompt-input-files`, each token `prompt-input-file` and its name `prompt-input-file-name`, so an
app can style any of them from outside. The root takes a consumer `class` (and every attribute) on
its own element through `inheritAttrs: false` and `v-bind="$attrs"`; `class` is never a prop. The
types are exported from `./prompt-input`: `PromptInputProps` and the parts' `PromptInputAttachButtonProps`,
`PromptInputDictateButtonProps`, `PromptInputModelPickerProps`, `PromptInputAccessPickerProps`,
`PromptInputContextPickerProps` and `PromptInputToolsProps`, next to `usePromptInputContext` and
`PromptInputContext`.

```
packages/ui/src/components/ai/prompt-input/
├── prompt-input.vue
├── prompt-input.test.ts
├── index.ts
├── injection-key.ts
├── composables/use-prompt-input-context.ts
├── composables/use-prompt-input-fade.ts
├── parts/prompt-input-references.vue
├── parts/prompt-input-add-menu.vue
├── parts/prompt-input-files.vue
├── parts/prompt-input-model-dialog.vue
├── prompt-input-attach-button/prompt-input-attach-button.vue
├── prompt-input-dictate-button/prompt-input-dictate-button.vue
├── prompt-input-model-picker/prompt-input-model-picker.vue
├── prompt-input-access-picker/prompt-input-access-picker.vue
├── prompt-input-context-picker/prompt-input-context-picker.vue
└── prompt-input-tools/prompt-input-tools.vue
```

## v-model

| Model                | Type                     | Default | Emits               | Notes                                                                                                                                                                                                                                       |
| -------------------- | ------------------------ | ------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model`            | `string`                 | `''`    | `update:modelValue` | The prompt being written, via `defineModel`. The owner clears it in its `submit` handler.                                                                                                                                                   |
| `v-model:references` | `PromptInputReference[]` | `[]`    | `update:references` | What the prompt references, added by the menus and shown as removable chips above the text; removing a chip also removes its `<trigger><label>` text.                                                                                       |
| `v-model:files`      | `PromptInputFile[]`      | `[]`    | `update:files`      | The attached files, shown as removable tokens above the text. Accepted picks, drops and pastes are appended as `{ file }`; the owner adds `loading`, `progress`, `error` while it uploads them and clears the list in its `submit` handler. |

## States

- `data-status` mirrors `status`; `data-disabled`; `data-invalid` while over `maxLength`; `data-dragging` on the box while files are dragged over it (only with an `AttachButton`).
- `data-multiline` on the root and the box while the composer is stacked (text on its own row): the prompt took a second line (kept until it is cleared), `minRows` is above 1, files, references, the `attachments` slot or a turned-on tool chip of the `AttachButton` are shown. An open shortcut menu does not stack it, so typing `/` or `@` never moves the text or adds a line. Absent, it is the single bar.
- `ready`: Submit (primary `IconButton`, large, `az az-arrow-up`), disabled while there is nothing to send, the prompt is over the limit, a file is loading or failed, or `disabled`. With `voice` and nothing to send (no text, no files), Start voice conversation (secondary `IconButton`, `az az-audio-lines`) takes its place. While `voiceActive` is `true` and there is nothing to send, End voice conversation (primary `IconButton`, `az az-x`) takes its place and `PromptInput.DictateButton` is disabled with `az az-microphone-off`.
- `pending` / `streaming`: Stop (secondary `IconButton`, `az az-stop-fill`) replaces Submit; Enter does nothing.
- `pending` / `streaming` with `queueable`: Stop stays, and Submit (primary, after Stop at the inline end) shows beside it while there is something to send; Enter and Submit emit `submit` as in `ready`. With nothing to send only Stop shows, and the voice control never does.
- Near the limit (the prompt holds 80% of `maxLength` or more): the `n/max` counter shows before Submit and the text area is described by it; below 80% it is not rendered.
- Over the limit: border turns `--danger-border`, the counter turns danger, `aria-invalid="true"`, and the page's one polite live region (`useAnnouncer`) says how many characters are over.
- Dragging files over the box: a dashed `--border-selected` panel on `--bg-selected` covers the box and reads `Drop files to attach`.
- Files (`v-model:files`): one line of 32 px tokens above the text, each a 24 px thumbnail (an image preview, a type glyph, or a `Spinner` while uploading), the name truncated to fit (the token's content is at most 176 px; the full name is in its tooltip) and the size or upload percentage, then a small ghost remove `IconButton`; the line scrolls sideways with fading edges instead of wrapping (`data-overflow`). The token carries `data-status` (`idle`, `loading`, `warning`, `error`). A failed file (`error`) keeps its name, in `--text-danger`, after an `az-circle-x` glyph in `--danger-mark`, with a `--danger-border` (the error treatment of `FileTokenGroup`); it drops the size, keeps its place in the line, and its message is the tooltip and the remove button's accessible description; a `warning` file keeps its name with a `--warning-border`.
- Rejected files: a danger line under the box says how many were not added and why (`not an accepted type`, `larger than 10 MB`, `up to 3 files`), also announced through the page's one polite live region (`useAnnouncer`); it clears on the next accepted file, a removal or a submit.
- Dictating (`DictateButton`): the control is a secondary `IconButton` named `Stop dictation` (`az az-stop-fill`); a polite status reads `Listening` when it starts and `Dictation stopped` (or `Microphone access is blocked`, or `Dictation stopped. Try again`) when it ends.
- Disabled with a reason (`disabled` and `disabledReason`): the reason shows under the box in `--text-muted` (`data-testid` `__disabled-reason`); the text area is `aria-disabled="true"` and `readonly` instead of `disabled`, so it stays in the tab order and the reason is its first description; typing, paste, drop, Enter and the menus do nothing; Submit, the voice control and every control in the slots' rows stay natively disabled, so the text area is the one place that explains it. Without a reason, `disabled` disables the text area natively.
- No `loading` or `readonly` prop on the composer: upload state is per file (`v-model:files`), a composer that cannot be used is `disabled`, and the text area is read-only only as part of `disabled` with a `disabledReason`.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, the model picker does not draw an option's `shortcut` hint (its `description` shows instead). `Enter` still sends, and a menu trigger typed at the start of a word still opens its menu: they are the composer's own keys, not shortcuts.

## Accessibility

- Visible focus: the container shows `focus-within:ring-2 focus-within:ring-(--ring-color)`.
- Keyboard map: `Enter` submits on a fine pointer (while a response runs only with `queueable`), and adds a line on a coarse pointer, where Submit sends; `Shift+Enter` new line; `Tab` moves through the attachments, the toolbar start controls, the toolbar end controls, Submit / Stop / voice, then the footer row; the footer row is one line that scrolls sideways, and a control past its edge is reached with `Tab` (the browser scrolls the focused control into view; a wheel or a trackpad also scrolls it). On a focused model row of the model picker, `Ctrl+D` (`Cmd+D` on a Mac) stars or unstars the model and announces it (`Terra 6.1 added to favorites`) through the page's one polite live region; the row carries `aria-keyshortcuts` (`Control+D` / `Meta+D`) only while keyboard shortcuts are on, and under a `ConfigProvider` with `keyboardShortcuts` set to `false` the key is not handled and the attribute is dropped (the star button is the way then). The key is taken only while a model row has focus, where `preventDefault` stops the browser's bookmark action. IME composition (`isComposing`, or between `compositionstart` and `compositionend`) never submits.
- Shortcut menus (`menus`): typing a trigger at the start of a word opens a listbox above the input with up to eight options matching what follows it. Focus stays in the text area, which points at the list with `aria-controls` and at the highlighted option with `aria-activedescendant` (a `textarea` cannot take `role="combobox"` or `aria-expanded`, so it carries `aria-autocomplete="list"` while `menus` is set); `ArrowDown`/`ArrowUp` move, `Enter` or `Tab` choose, `Escape` closes, and Enter does not submit while the list is open. The page's one polite live region (`useAnnouncer`) reads `3 suggestions` or `No matches`. The text area lists the triggers in `aria-keyshortcuts`. References are a list named `References` of removable `Chip`s.
- Files: the tokens are a `list` named `Files` with a remove button each, named `Remove <name>` (`Cancel upload of <name>` while uploading) and described by the file's error or warning message; a failed token keeps its name visible, and its message is in the tooltip. The drop panel is decorative (`aria-hidden`); the attach button is the keyboard path. Rejections are announced politely and shown as text.
- "+" menu (`AttachButton` with `tools`): a `DropdownMenu` like the pickers; Camera, Photos and Files are `menuitem`s that open the system picker, the tools `menuitemcheckbox`es that keep the menu open. The trigger keeps the name `Attach files`.
- Pickers: the context picker and the tools open a `DropdownMenu` (`menu` with `menuitemradio` / `menuitemcheckbox`), so arrows, typeahead, `Escape` and focus return come from it. The model picker opens a `Popover` (`aria-haspopup="dialog"`, named `Model: <model>, <mode>`, or `Model: <model>` with no mode): focus starts on the chosen model (`data-autofocus`), `Tab` moves through the rail, the search, the model rows (`button` with `aria-pressed`) and their stars, the modes and the switches; `Enter` or `Space` chooses; `Escape` closes and returns focus to the trigger. The mode list is named by the mode label and described by `modeDescription`. Enabled tools are a list named `Enabled tools` of removable `Chip`s.
- Dictation: the control's name says what pressing it does (`Dictate` / `Stop dictation`), with no `aria-pressed`; the listening status is announced through the page's one polite live region (`useAnnouncer`). Where the browser has no speech recognition the control is not rendered.
- Queue: with `queueable`, Stop and Submit are two named buttons in tab order (Stop first); the owner announces the queued prompt through `PromptQueue`'s list, so the composer adds no live region of its own.
- Focus: Submit, Stop and Start voice conversation share one place, except with `queueable` while `pending` / `streaming`, when Stop and Submit sit side by side. When the control that has focus is swapped, removed or disabled (the owner clears the prompt after a submit, which hides a queue Submit; a request starts or ends), focus moves to the text area instead of falling to the page.
- ARIA: the `<textarea>` is named by `aria-label` (no visible label, as Cloudscape allows for an input with an action button), described by the disabled reason (while it shows), the counter (while it shows) and the hint, in that order, `aria-invalid` over the limit; Submit, Stop and Start voice conversation are named icon buttons.
- The placeholder never carries required information (it disappears on typing); why the composer is disabled goes in `disabledReason`, never in the placeholder.
- Disabled with a reason: one tab stop (the text area, `aria-disabled`, read-only) carries the reason through `aria-describedby`, before the counter and the hint; the reason is visible text, so it also reaches sighted touch and pointer users, and it is not announced when it appears (the app announces a change of availability if it needs to).
- Touch target: `IconButton` medium (44 px on coarse pointers); the small picker `Button`s get the 44 px hit area on coarse pointers from `Button`; the text area is at least 44 px tall on coarse pointers.
- Model picker favorites: each star is a `button` with `aria-pressed`, named with its model (`Add to favorites: Gemini 4 Neon`; `Remove from favorites: <model>` once starred), reachable by `Tab` and shown while focused. The rail group is `Providers`.
- Model picker on a phone: the trigger is named `Model: <model>, <mode>`; the `Dialog` starts focus on the chosen model.
- Access picker: the trigger is named `Permissions: <mode>`; the modes are a `radiogroup` named by the title, each radio named by its label (visually hidden text); a change announces the chosen label and description through the page's one polite live region (`useAnnouncer`).

## Right-to-left

- Layout: logical utilities; actions at the inline start, the end slot and Submit at the inline end (`ms-auto` when stacked); the footer row starts at the inline start.
- Icons: the arrow-up, stop-fill, plus, microphone, microphone-off, audio-lines, folder, wrench, camera, image, paperclip and chevron glyphs are not mirrored.
- Keyboard: arrows move in the shortcut menu only while it is open; vertical, so not mirrored. The context picker's and the tools' arrow keys come from `DropdownMenu`; the model panel is in `Tab` order.
- User data: the text area follows the document direction; mixed prompts render with the browser's bidi. File names render in a `<bdi>` inside each file token. The scrolling rows fade on their logical edges (`to left` under `rtl`).

## Internationalization

| Key                            | English source                                             | Override prop                 |
| ------------------------------ | ---------------------------------------------------------- | ----------------------------- |
| `promptInput.label`            | `Prompt`                                                   | `ariaLabel`                   |
| `promptInput.placeholder`      | `Ask a question`                                           | `placeholder`                 |
| `promptInput.submit`           | `Submit`                                                   | —                             |
| `promptInput.stop`             | `Stop generating`                                          | —                             |
| `promptInput.count`            | `{count}/{max}`                                            | —                             |
| `promptInput.overLimit`        | `{count} characters over the limit`                        | —                             |
| `promptInput.menuResults`      | `{count} suggestion(s)` (plural)                           | —                             |
| `promptInput.noMatch`          | `No matches`                                               | —                             |
| `promptInput.menuReferences`   | `References`                                               | —                             |
| `promptInput.voice`            | `Start voice conversation`                                 | —                             |
| `promptInput.voiceEnd`         | `End voice conversation`                                   | —                             |
| `promptInput.attach`           | `Attach files`                                             | `ariaLabel` (AttachButton)    |
| `promptInput.drop`             | `Drop files to attach`                                     | —                             |
| `promptInput.rejectedAccept`   | `{count} file(s) not added: not an accepted type` (plural) | —                             |
| `promptInput.rejectedSize`     | `{count} file(s) not added: larger than {size}` (plural)   | —                             |
| `promptInput.rejectedCount`    | `{count} file(s) not added: up to {max} files` (plural)    | —                             |
| `promptInput.dictate`          | `Dictate`                                                  | `ariaLabel` (DictateButton)   |
| `promptInput.dictateStop`      | `Stop dictation`                                           | —                             |
| `promptInput.listening`        | `Listening`                                                | —                             |
| `promptInput.dictationEnded`   | `Dictation stopped`                                        | —                             |
| `promptInput.dictationBlocked` | `Microphone access is blocked`                             | —                             |
| `promptInput.dictationFailed`  | `Dictation stopped. Try again`                             | —                             |
| `promptInput.model`            | `Model`                                                    | —                             |
| `promptInput.mode`             | `Mode`                                                     | `modeLabel` (ModelPicker)     |
| `promptInput.searchModels`     | `Search models`                                            | —                             |
| `promptInput.providers`        | `Providers`                                                | —                             |
| `promptInput.favorites`        | `Favorites`                                                | —                             |
| `promptInput.addFavorite`      | `Add to favorites`                                         | —                             |
| `promptInput.removeFavorite`   | `Remove from favorites`                                    | —                             |
| `promptInput.addFavoriteFor`   | `Add to favorites: {model}`                                | —                             |
| `promptInput.removeFavoriteFor` | `Remove from favorites: {model}`                          | —                             |
| `promptInput.favoriteAdded`    | `{model} added to favorites`                               | —                             |
| `promptInput.favoriteRemoved`  | `{model} removed from favorites`                           | —                             |
| `promptInput.modelTrigger`     | `Model: {model}`                                           | —                             |
| `promptInput.modelTriggerMode` | `Model: {model}, {mode}`                                   | —                             |
| `promptInput.accessTrigger`    | `{title}: {mode}` (`Permissions: Full access`)             | —                             |
| `promptInput.noFavorites`      | `No favorites yet. Star a model to keep it here.`          | —                             |
| `promptInput.access`           | `Permissions`                                              | `title` (AccessPicker)        |
| `promptInput.context`          | `Choose context`                                           | `placeholder` (ContextPicker) |
| `promptInput.contextRemove`    | `Remove context`                                           | —                             |
| `promptInput.tools`            | `Tools`                                                    | `label` (Tools)               |
| `promptInput.toolsEnabled`     | `Enabled tools`                                            | —                             |
| `promptInput.addMenu`          | `Add`                                                      | —                             |
| `promptInput.camera`           | `Camera`                                                   | —                             |
| `promptInput.photos`           | `Photos`                                                   | —                             |
| `promptInput.files`            | `Files`                                                    | —                             |

- Borrowed from `FileTokenGroup`'s catalog by the files part: `fileTokenGroup.label` (`Files`), `fileTokenGroup.remove` (`Remove {name}`), `fileTokenGroup.cancelUpload` (`Cancel upload of {name}`) and `fileTokenGroup.uploadProgress` (`{percent}%`).
- Names that join a label and a value (the model trigger, the access trigger, the star buttons, the favorites announcement) are message templates with placeholders, never a concatenation, so a language can order them as it needs.
- Formatting: counts go through `Intl.NumberFormat` (the `t()` number formatting); the size limit through `formatFileSize` from `useLocale`.
- Dictation listens in `lang`, else the provider locale.

## Responsive

- Container queries: the root is the query container `@container/prompt-input` and the box
  `@container/prompt-input-box`. Below a 752 px composer (`@max-2xl/prompt-input`, the `2xl`
  container size) the toolbar folds into the stacked grid and the model picker turns into its
  icon-only trigger; from 752 px the toolbar is one row with the model picker at its inline end.
  The switch reads the composer's own width, not the viewport, so a composer in a drawer or a split
  pane gets the narrow layout on a desktop.
- Footer row: never wraps. It is one row that scrolls sideways (no scrollbar) when its controls do
  not fit, and fades the edge that has more to show (`--prompt-input-fade-start`,
  `--prompt-input-fade-end`, measured on scroll and resize, at most 24 px each); so no width leaves
  a control, the model picker included, alone on a second row. Measured at every width from 320 to
  1280 px in 20 px steps: one row. A row that scrolls sideways is hard to reach with a wheel
  alone, so the hidden controls are reached with `Tab` (the focused control scrolls into view) and
  by touch or trackpad scroll; the faded edge says there is more.
- Narrow: Submit stays at the inline end; once the text wraps the composer stacks, so the text gets the full width. With `queueable` while busy, Stop and Submit stay together at the inline end and never wrap onto separate lines; each keeps the 44 px target on coarse pointers.
- Files: one line of tokens that scrolls sideways with the same fading edges; names truncate instead of wrapping.
- Shortcut menu (`/`, `@`): opens above the box, and below it when the space above the box in the visible viewport (the on-screen keyboard excluded) is shorter than the list and the space below is larger, so a composer at the top of a page or a panel never draws its list off-screen; the list carries `data-side="top|bottom"`.
- Height: the text area measures its height again whenever its own width changes (a resize observer, released when the component unmounts), so a composer mounted in a pane that starts near zero width (a split view opening on a phone) settles to one row once the pane has its width.
- Touch: `enterkeyhint="send"` on a fine pointer and `enterkeyhint="enter"` on a coarse pointer, where Enter adds a line so a multi-line prompt can be typed on a soft keyboard; targets 44 px on coarse pointers, shortcut menu rows included.
- Narrow composer (below 752 px): the model picker is icon-only and opens a dialog; the switch is a CSS container query, so server and client HTML match.
- Model list rows: the model name keeps its width and the muted description takes only the space left beside it (`flex-[100_100_0%]`, at most `max-w-36`), so the description truncates or disappears before the name does.
- Reflow: no horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use as the composer of a full assistant: attach files (pick, drop or paste), dictation, a voice-conversation control that becomes Submit once there is something to send, and a row under the box with a project picker, files, plugins, the access mode, a desktop-app link and the model picker. The model panel filters by provider or favorites from its rail, searches, stars a model (Ctrl+D or Cmd+D) and sets the effort and the switches; under 752px of width the composer stacks and the model picker opens as a dialog. The row scrolls instead of wrapping. Enter submits, Shift+Enter adds a line.

File: `examples/prompt-input/default.vue`

### Statuses

#### Streaming

Use `status="streaming"` while the response is generated: the Submit control becomes Stop, and the reader can keep typing but cannot send until it ends or they stop it. After a submit the composer is `pending` first, with the same Stop, until the first tokens arrive.

File: `examples/prompt-input/streaming.vue`

### States

#### Disabled

Use while the assistant is unavailable: `disabledReason` shows why under the box and keeps the text area focusable and described by it, while the voice control and every composed part are disabled.

File: `examples/prompt-input/disabled.vue`

### Content

#### Attachments and actions

Use when the reader may send files with the prompt: `v-model:files` with `accept`, `maxFiles` and `maxFileSize`. Picked, dropped or pasted files appear on one line as tokens with a thumbnail, a truncated name and the size or upload progress, and the line scrolls when it runs out of room. A failed upload shrinks to its icon with a danger border, keeps the message in its tooltip and accessible description, and blocks Submit until it is removed; files past the limits are refused with the reason under the box and through `reject`.

File: `examples/prompt-input/attachments-and-actions.vue`

#### Model picker

Use `PromptInput.ModelPicker` with its `footer` slot when the model panel needs settings of its own: providers on the rail, a favorite, a description instead of a shortcut, a switch and `PromptInput.AccessPicker` with its own `title` in the footer. The composer starts at `minRows` 2 and grows to `maxRows` 6; its footer holds `PromptInput.ContextPicker` to choose the project.

File: `examples/prompt-input/model-picker.vue`

### Behavior

#### Character limit

Use `maxLength` when the model or the channel takes a limited prompt, here 280 characters: the counter appears once the prompt reaches 80% of it (224 characters) and shows how many are used, and over the limit the frame and counter turn danger and Submit disables. A short prompt shows no counter.

File: `examples/prompt-input/character-limit.vue`

#### Shortcut menus

Use `menus` when the reader may run commands or point at resources, here `/` for commands and `@` for resources: typing a trigger at the start of a word opens a filtered list above the input (arrows, Enter or Tab, Escape); a choice inserts `@checkout-web` and adds it to `v-model:references`, shown as removable chips; `submit` receives the text and the references still in it.

File: `examples/prompt-input/shortcut-menus.vue`

#### Queue

Use `queueable` when the reader may send more while a response streams: Stop and Submit sit side by side, and Enter or Submit adds the prompt to the `PromptQueue` above the composer, where the reader can remove it before it is sent.

File: `examples/prompt-input/queue.vue`
