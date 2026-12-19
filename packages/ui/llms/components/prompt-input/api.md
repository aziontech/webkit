# Prompt Input API

> The sections of [Prompt Input](../prompt-input.md) this page holds in full: how it works, props, events and slots, the API of each part, Internationalization, Right-to-left, Responsive.

On this page: [Overview](#overview) · [Props](#props) · [Events](#events) · [Slots](#slots) · [PromptInput.AttachButton](#promptinputattachbutton) · [PromptInput.DictateButton](#promptinputdictatebutton) · [PromptInputModelPicker](#promptinputmodelpicker) · [PromptInputContextPicker](#promptinputcontextpicker) · [PromptInputAccessPicker](#promptinputaccesspicker) · [PromptInputTools](#promptinputtools) · [Internationalization](#internationalization) · [Right-to-left](#right-to-left) · [Responsive](#responsive)

## Overview

Enter submits on a fine pointer; Shift+Enter adds a line; on a coarse pointer (a phone keyboard) Enter adds a line and Submit sends; an IME composition never submits. It is controlled: the owner holds the text and the files, receives `submit` with the trimmed prompt, its references and its files, and clears them. While `status` is `pending` or `streaming` the reader can keep typing the next prompt, but cannot submit it until the response ends or they press Stop. With `queueable` the owner keeps a queue of prompts to send after the response (TanStack AI `useChat` queues a `sendMessage` made while it streams): Submit then stays beside Stop, and Enter or Submit sends the next prompt into that queue while Stop still ends the response. The anatomy is composed by the app: the root draws the box, the text area, Submit / Stop / voice and the file tokens; the controls the app wants (attach, dictate, model, context, tools) are sub-components it places in the `actions`, `end` and `footer` slots. Each reads the composer through `provide` / `inject`, so the app wires nothing but its own values. At rest it is one floating bar (Attach `+`, the text, the `end` controls, Submit, voice or Stop) on a translucent raised surface with a shadow and a backdrop blur, so a thread can scroll under it. A second line, attached files or references, or an open shortcut menu stack it into two rows (text on its own row) until the prompt is cleared.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `''` | Hint shown while empty, a suggested question with no end punctuation. Empty uses the locale catalog (`Ask a question`). |
| `ariaLabel` | `string` | `''` | Accessible name of the text area; the input has no visible label. Empty uses the locale catalog (`Prompt`). |
| `maxLength` | `number` | `0` | Character limit; an `n/max` counter shows from 80% of it and submit is blocked over it. `0` means no limit. |
| `minRows` | `number` | `1` | Rows shown while empty. |
| `maxRows` | `number` | `6` | Rows the text area grows to before it scrolls. |
| `status` | `'ready' \| 'pending' \| 'streaming'` | `'ready'` | Request lifecycle: `pending` and `streaming` swap Submit for Stop and block another submit (unless `queueable`); typing stays allowed. |
| `disabled` | `boolean` | `false` | Disables the submit control and every control in the slots' rows, and the text area too unless `disabledReason` is set (then the text area is `aria-disabled` and read-only). |
| `disabledReason` | `string` | `''` | Why the composer is disabled, shown as a line under the box while `disabled` is `true`; the text area then stays focusable (`aria-disabled`, read-only) and is described by it. Empty keeps the text area natively disabled. |
| `menus` | `PromptInputMenu[]` | `[]` | Shortcut menus opened by a trigger character at the start of a word: `/` for commands, `@` for things to reference. Choosing an option inserts `<trigger><label>` and adds it to `references`. |
| `accept` | `string` | `''` | File filter in the native accept syntax (extensions, MIME types, wildcards) for picked, dropped and pasted files. Empty accepts every file. |
| `maxFiles` | `number` | `0` | Most files attached at once; files past it are rejected. `0` means no limit. |
| `maxFileSize` | `number` | `0` | Largest file in bytes; larger files are rejected. `0` means no limit. |
| `voice` | `boolean` | `false` | Shows a Start voice conversation control in place of Submit while there is nothing to send; it emits `voice-start`. |
| `voiceActive` | `boolean` | `false` | Marks a live voice conversation as active: swaps the voice control to End voice conversation (`voice-end`) and disables `PromptInput.DictateButton` with a muted microphone icon. |
| `queueable` | `boolean` | `false` | While `status` is `pending` or `streaming`, keeps Submit beside Stop and lets Enter submit, so the owner queues the prompt for after the response. |

Two-way values (`v-model`, `v-model:references`, `v-model:files`) are in [v-model](#v-model).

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

Compound API through `index.ts` (`PromptInput.AttachButton`, `PromptInput.DictateButton`, `PromptInput.ModelPicker`, `PromptInput.ContextPicker`, `PromptInput.Tools`, `PromptInput.AccessPicker`); standalone entries `prompt-input-root`, `prompt-input-attach-button`, `prompt-input-dictate-button`, `prompt-input-model-picker`, `prompt-input-context-picker`, `prompt-input-tools`, `prompt-input-access-picker`. The root provides the composer context (`injection-key.ts`): `disabled`, `voiceActive`, `accept`, `maxFiles`, `maxFileSize`, `fileCount`, the text (read and write), `appendFiles`, `reject`, `setRejection`, `setDragging`, `registerAttach(handlers)`, `setChips(count)`, `focus`. `usePromptInputContext` throws outside a `PromptInput`; `./prompt-input` exports it and the `PromptInputContext` type, so an app can write its own control. Every part disables with the composer. The compound attaches the three pickers as async components, so `@aziontech/ui/prompt-input` does not carry `DropdownMenu` until a picker renders; their standalone paths are static.

Exported types: `PromptInputStatus`, `PromptInputMenu`, `PromptInputMenuOption`, `PromptInputReference`, `PromptInputFile`, `PromptInputRejectReason`, `PromptInputDictateTranscriber`. Composed DS components: `icon-button` (Submit, Stop, voice, attach, dictate), `button`, `dropdown-menu`, `popover`, `dialog`, `toggle-group`, `switch`, `input`, `spinner`, `tooltip`, `chip`. The attached files render in the private part `parts/prompt-input-files.vue` (loaded on first file), not in `FileTokenGroup`: it keeps `FileTokenGroup`'s item type, its `fileTokenGroup` messages (`label`, `remove`, `cancelUpload`, `uploadProgress`) and `formatFileSize`, and draws its own token.

Extension points: every exported part carries `data-slot` on its root with its own name (`prompt-input`, `prompt-input-footer`, `prompt-input-attach-button`, `prompt-input-dictate-button`, `prompt-input-model-picker`, `prompt-input-access-picker`, `prompt-input-context-picker`, `prompt-input-tools`), and the private files part marks its list `prompt-input-files`, each token `prompt-input-file` and its name `prompt-input-file-name`, so an app can style any of them from outside. The root takes a consumer `class` (and every attribute) on its own element through `inheritAttrs: false` and `v-bind="$attrs"`; `class` is never a prop. The types are exported from `./prompt-input`: `PromptInputProps` and the parts' `PromptInputAttachButtonProps`, `PromptInputDictateButtonProps`, `PromptInputModelPickerProps`, `PromptInputAccessPickerProps`, `PromptInputContextPickerProps` and `PromptInputToolsProps`, next to `usePromptInputContext` and `PromptInputContext`.

## PromptInput.AttachButton

Import: `import PromptInputAttachButton from '@aziontech/ui/prompt-input-attach-button'`

the attach control: a ghost `IconButton` (`az az-plus`) that opens a hidden `input type="file"` with the root's `accept` and `multiple` unless `maxFiles` is `1`. Its presence turns on dropping and pasting files into the box: it registers drag and paste handlers with the root on setup and takes them back on dispose, sorts every picked, dropped or pasted batch against `accept`, `maxFileSize` and `maxFiles`, appends the accepted files and reports the rest through the root (`reject`, the line under the box). A composer that offers no way to attach does not take files silently. With `tools` the control is the composer's "+" menu: after mount it loads a private part (`parts/prompt-input-add-menu.vue`, a lazy chunk with `DropdownMenu` and `Chip`) whose `DropdownMenu` opens above the control with an `Add` group (Camera on coarse pointers, Photos while `accept` takes images, Files) and a `Tools` group of checkbox options. Camera opens a file input with `accept="image/*"` and `capture="environment"`, Photos one with `accept="image/*"`, Files the control's own input; every pick goes through the same sorting against `accept`, `maxFileSize` and `maxFiles`. The turned-on tools follow the control as removable `Chip`s (their icon before the label) in a list named `Enabled tools`, and while one shows the box stacks (the root's `setChips`), so the text keeps the full width. Until the part has loaded the control is the plain attach `IconButton`.
- Props: `ariaLabel?: string` (default `''`: empty uses `Attach files`); `icon?: string` (default `''`: empty uses `az az-plus`); `tools?: PromptInputMenuOption[]` (default `[]`: given, the control opens the "+" menu). It takes no `disabledReason`: it is disabled only with the whole composer, whose `fieldset` disables every control natively, so the composer's `disabledReason` says why.
- v-model: `v-model` `string[]` (default `[]`; emits `update:modelValue`): the turned-on tools, in `tools` order.
- Events: _none_ (picked files go through the root: `update:files` / `reject`).
- Slots: _none_.
- `data-testid` fallback: `prompt-input-attach-button`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name of the control. Empty uses the locale catalog (`Attach files`). |
| `icon` | `string` | `''` | Azion icon class of the glyph. Empty uses `az az-plus`. |
| `tools` | `PromptInputMenuOption[]` | `[]` | Tools the reader can turn on for the next prompt, such as web search. Given, the control opens a menu of Camera (touch screens), Photos and Files, then these tools. |
| `modelValue` | `string[]` | `() => []` | Two-way value (`v-model`). |

## PromptInput.DictateButton

Import: `import PromptInputDictateButton from '@aziontech/ui/prompt-input-dictate-button'`

dictation. With `transcriber` `browser` it uses the Web Speech API (`SpeechRecognition`, `webkitSpeechRecognition`) where the browser has it and renders nothing where it does not (checked after mount, so the server HTML never shows a control that will not work). While listening the transcript is written into the prompt after the text that was there, interim words included, and the control turns into Stop dictation. Its name changes with the action (`Dictate` / `Stop dictation`); it carries no `aria-pressed`. Errors end dictation: `not-allowed` reads `Microphone access is blocked`, `no-speech` and `aborted` read `Dictation stopped`, anything else `Dictation stopped. Try again`. With `transcriber` `app` the control only toggles `v-model:listening`; the app records and writes the text into the root's `v-model` itself (its own speech-to-text service).
- Props: `ariaLabel?: string` (default `''`: empty uses `Dictate` / `Stop dictation`); `lang?: string` (default `''`: empty uses the provider locale); `transcriber?: 'browser' | 'app'` (default `'browser'`); `disabledReason?: string` (default `''`: why dictation is unavailable during a voice conversation: the control then stays focusable, `aria-disabled`, and carries the reason as its description, through `IconButton`'s `disabledReason`; while the whole composer is disabled its `fieldset` disables the control natively and the composer's own `disabledReason` says why).
- v-model: `v-model:listening` `boolean` (default `false`; emits `update:listening`): whether dictation is on.
- Events: _none_.
- Slots: _none_.
- `data-testid` fallback: `prompt-input-dictate-button`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name while idle. Empty uses the locale catalog (`Dictate`). |
| `lang` | `string` | `''` | Language to listen in, a BCP 47 tag. Empty uses the provider locale. |
| `transcriber` | `'browser' \| 'app'` | `'browser'` | `browser` uses the Web Speech API and hides the control where it is missing; `app` only toggles `listening` and the app writes the text. |
| `disabledReason` | `string` | `''` | Why dictation is unavailable during a voice conversation. The control then stays focusable and carries this text as its description. |
| `listening` | `boolean` | `false` | Two-way value (`v-model:listening`). |

## PromptInputModelPicker

Import: `import PromptInputModelPicker from '@aziontech/ui/prompt-input-model-picker'` (companion part: import it on its own, it is not attached to the compound)

the model and mode picker: a ghost small `Button` showing the selected model's provider icon (when set), the model's label and the mode's label (muted), with a trailing `az az-chevron-down`, that opens a `Popover` above it (aligned to the end; `large` with providers, modes or toggles, `medium` otherwise). The panel holds an optional vertical provider filter rail (`providers`, named `Providers`), a search input (`Search models`), a scrollable list of model rows and, with `modes` or `toggles`, a 192 px settings column. A row is a full-width ghost `Button` (`aria-pressed`, provider icon, label, check on the chosen model, which carries `data-autofocus`) followed by a star `IconButton` (`aria-pressed`, a lazy `Tooltip`) that toggles the model in `favoriteKeys` and shows on row hover or focus, on a coarse pointer and while starred, then the shortcut or the muted description. Rows are 32 px (44 px on a coarse pointer) with a 2 px gap between their fills; `Ctrl+D` (`Cmd+D` on a Mac) on a focused row stars it and announces the change, and is dropped with the keyboard shortcuts. The rail's first button filters to the favorites (`No favorites yet. Star a model to keep it here.` when none), a provider button to that provider, with a 2 px `--primary` bar on the active one; pressing it again shows every model; a search with no match reads `No matches`. The settings column shows the mode label and the model's name, the `modeDescription` (the mode list's description), one row per mode (label, its `description` as a note with the option's `severity` and `icon`, check on the chosen one) and one `Switch` row per toggle. With the `footer` slot the panel ends in a bar under its columns (`border-t`, wraps; its last control sits at the inline end), for `PromptInput.AccessPicker` or a toggle. The panel stays open on a choice; Escape or an outside click closes it. In a composer narrower than 752 px the trigger is a small icon-only `IconButton` (the model's icon) that opens a `Dialog`, loaded on first open: `Favorites`, then one section per provider, the modes as a `ToggleGroup` with the chosen mode's note, the toggles as `Switch` rows, the `footer` slot, and the search in its footer. With no `models` the control is disabled; a `v-model` that matches no model shows `Model`, and a mode that matches none shows no mode label.
- Props: `models?: PromptInputMenuOption[]` (default `[]`); `providers?: PromptInputMenuOption[]` (default `[]`: optional provider rail at the inline start and the sections of the dialog); `modes?: PromptInputMenuOption[]` (default `[]`); `modeLabel?: string` (default `''`: empty uses `Mode`; the mode column's label, such as `Thinking Level` or `Effort`); `modeDescription?: string` (default `''`: a sentence at the top of the modes); `toggles?: PromptInputMenuOption[]` (default `[]`: on/off settings drawn as `Switch` rows).
- v-model: `v-model` `string` (default `''`; emits `update:modelValue`): the model; `v-model:mode` `string` (default `''`; emits `update:mode`); `v-model:favoriteKeys` `string[]` (default `[]`; emits `update:favoriteKeys`): the starred models' values, in the order they were starred; `v-model:toggleKeys` `string[]` (default `[]`; emits `update:toggleKeys`): the toggles that are on.
- Events: _none_.
- Slots: `footer`: a bar under the panel's columns.
- `data-testid` fallback: `prompt-input-model-picker`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `models` | `PromptInputMenuOption[]` | `[]` | The models to choose from, each with an optional provider, icon, shortcut or description. |
| `providers` | `PromptInputMenuOption[]` | `[]` | Providers shown as a filter rail at the inline start of the panel and as the sections of the phone dialog. |
| `modes` | `PromptInputMenuOption[]` | `[]` | The modes of the chosen model, such as thinking level or reasoning effort. Empty hides the mode column. |
| `modeLabel` | `string` | `''` | Label of the mode column, such as `Thinking Level` or `Effort`. Empty uses the locale catalog (`Mode`). |
| `modeDescription` | `string` | `''` | A sentence at the top of the mode column that says what the modes trade off. |
| `toggles` | `PromptInputMenuOption[]` | `[]` | On/off settings drawn as switch rows under the modes, such as Ultracode or Fast mode. |
| `modelValue` | `string` | `''` | Two-way value (`v-model`). |
| `mode` | `string` | `''` | Two-way value (`v-model:mode`). |
| `favoriteKeys` | `string[]` | `() => []` | Two-way value (`v-model:favoriteKeys`). |
| `toggleKeys` | `string[]` | `() => []` | Two-way value (`v-model:toggleKeys`). |

## PromptInputContextPicker

Import: `import PromptInputContextPicker from '@aziontech/ui/prompt-input-context-picker'` (companion part: import it on its own, it is not attached to the compound)

the context picker ("Choose project"): a ghost small `Button` with the option's icon (else `icon`) and the chosen label (else the placeholder) that opens a `DropdownMenu` of options (the chosen one checked; a choice closes the panel) and, once one is chosen, a `Remove context` action. With no `options` the control is disabled and shows the placeholder.
- Props: `options?: PromptInputMenuOption[]` (default `[]`); `placeholder?: string` (default `''`: empty uses `Choose context`); `icon?: string` (default `''`: empty uses `az az-folder`).
- v-model: `v-model` `string` (default `''`; emits `update:modelValue`): the chosen option; `''` is none.
- Events: _none_.
- Slots: _none_.
- `data-testid` fallback: `prompt-input-context-picker`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `PromptInputMenuOption[]` | `[]` | The contexts to choose from, such as projects or folders. |
| `placeholder` | `string` | `''` | Text shown while nothing is chosen, such as `Choose project`. Empty uses the locale catalog (`Choose context`). |
| `icon` | `string` | `''` | Azion icon class shown when the chosen option has none. Empty uses `az az-folder`. |
| `modelValue` | `string` | `''` | Two-way value (`v-model`). |

## PromptInputAccessPicker

Import: `import PromptInputAccessPicker from '@aziontech/ui/prompt-input-access-picker'` (companion part: import it on its own, it is not attached to the compound)

the access-mode picker (what the agent may do without asking, such as Supervised, Auto-accept edits, Auto or Full access): a ghost small `Button` with the chosen mode's icon and label and a trailing `az az-chevron-up` (named `<title>: <label>`), that opens a `small` `Popover` above it, aligned to the end, holding the `title` (`.text-label-sm`, muted, `Permissions` by default), a small fluid icon-only `ToggleGroup` (`showLabels` false) of the modes, and the chosen mode's label (`.text-label-md`) and description (`.text-body-xs`, muted), all on `var(--spacing-xs)` padding and gaps (a change by arrow key announces them through `useAnnouncer`). An option without `icon` uses `az az-shield`. It sits in the model picker's `footer` or in the composer's `footer`. With no `options` the control is disabled.
- Props: `options?: PromptInputMenuOption[]` (default `[]`: each with `icon`, `label` and `description`); `title?: string` (default `''`: empty uses `Permissions`).
- v-model: `v-model` `string` (default `''`; emits `update:modelValue`): the chosen mode.
- Events: _none_.
- Slots: _none_.
- `data-testid` fallback: `prompt-input-access-picker`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `PromptInputMenuOption[]` | `[]` | The access modes, each with an icon, a label and a description of what it lets the agent do. |
| `title` | `string` | `''` | Heading of the panel, such as `Permissions`. Empty uses the locale catalog (`Permissions`). |
| `modelValue` | `string` | `''` | Two-way value (`v-model`). |

## PromptInputTools

Import: `import PromptInputTools from '@aziontech/ui/prompt-input-tools'` (companion part: import it on its own, it is not attached to the compound)

the tools menu ("Plugins"): a ghost small `Button` (`az az-wrench`, `label` else `Tools`) that opens a `DropdownMenu` of checkbox options, followed by the enabled tools as removable `Chip`s in a list named `Enabled tools`.
- Props: `tools?: PromptInputMenuOption[]` (default `[]`); `label?: string` (default `''`: empty uses `Tools`).
- v-model: `v-model` `string[]` (default `[]`; emits `update:modelValue`): the enabled tools, in `tools` order.
- Events: _none_.
- Slots: _none_.
- `data-testid` fallback: `prompt-input-tools`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tools` | `PromptInputMenuOption[]` | `[]` | The tools the reader can turn on for the next prompt, such as web search. |
| `label` | `string` | `''` | Visible label of the menu control, such as `Plugins`. Empty uses the locale catalog (`Tools`). |
| `modelValue` | `string[]` | `() => []` | Two-way value (`v-model`). |

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `promptInput.label` | `Prompt` | `ariaLabel` |
| `promptInput.placeholder` | `Ask a question` | `placeholder` |
| `promptInput.submit` | `Submit` | — |
| `promptInput.stop` | `Stop generating` | — |
| `promptInput.count` | `{count}/{max}` | — |
| `promptInput.overLimit` | `{count} characters over the limit` | — |
| `promptInput.menuResults` | `{count} suggestion(s)` (plural) | — |
| `promptInput.noMatch` | `No matches` | — |
| `promptInput.menuReferences` | `References` | — |
| `promptInput.voice` | `Start voice conversation` | — |
| `promptInput.voiceEnd` | `End voice conversation` | — |
| `promptInput.attach` | `Attach files` | `ariaLabel` (AttachButton) |
| `promptInput.drop` | `Drop files to attach` | — |
| `promptInput.rejectedAccept` | `{count} file(s) not added: not an accepted type` (plural) | — |
| `promptInput.rejectedSize` | `{count} file(s) not added: larger than {size}` (plural) | — |
| `promptInput.rejectedCount` | `{count} file(s) not added: up to {max} files` (plural) | — |
| `promptInput.dictate` | `Dictate` | `ariaLabel` (DictateButton) |
| `promptInput.dictateStop` | `Stop dictation` | — |
| `promptInput.listening` | `Listening` | — |
| `promptInput.dictationEnded` | `Dictation stopped` | — |
| `promptInput.dictationBlocked` | `Microphone access is blocked` | — |
| `promptInput.dictationFailed` | `Dictation stopped. Try again` | — |
| `promptInput.model` | `Model` | — |
| `promptInput.mode` | `Mode` | `modeLabel` (ModelPicker) |
| `promptInput.searchModels` | `Search models` | — |
| `promptInput.providers` | `Providers` | — |
| `promptInput.favorites` | `Favorites` | — |
| `promptInput.addFavorite` | `Add to favorites` | — |
| `promptInput.removeFavorite` | `Remove from favorites` | — |
| `promptInput.addFavoriteFor` | `Add to favorites: {model}` | — |
| `promptInput.removeFavoriteFor` | `Remove from favorites: {model}` | — |
| `promptInput.favoriteAdded` | `{model} added to favorites` | — |
| `promptInput.favoriteRemoved` | `{model} removed from favorites` | — |
| `promptInput.modelTrigger` | `Model: {model}` | — |
| `promptInput.modelTriggerMode` | `Model: {model}, {mode}` | — |
| `promptInput.accessTrigger` | `{title}: {mode}` (`Permissions: Full access`) | — |
| `promptInput.noFavorites` | `No favorites yet. Star a model to keep it here.` | — |
| `promptInput.access` | `Permissions` | `title` (AccessPicker) |
| `promptInput.context` | `Choose context` | `placeholder` (ContextPicker) |
| `promptInput.contextRemove` | `Remove context` | — |
| `promptInput.tools` | `Tools` | `label` (Tools) |
| `promptInput.toolsEnabled` | `Enabled tools` | — |
| `promptInput.addMenu` | `Add` | — |
| `promptInput.camera` | `Camera` | — |
| `promptInput.photos` | `Photos` | — |
| `promptInput.files` | `Files` | — |

- Borrowed from `FileTokenGroup`'s catalog by the files part: `fileTokenGroup.label` (`Files`), `fileTokenGroup.remove` (`Remove {name}`), `fileTokenGroup.cancelUpload` (`Cancel upload of {name}`) and `fileTokenGroup.uploadProgress` (`{percent}%`).
- Names that join a label and a value (the model trigger, the access trigger, the star buttons, the favorites announcement) are message templates with placeholders, never a concatenation, so a language can order them as it needs.
- Formatting: counts go through `Intl.NumberFormat` (the `t()` number formatting); the size limit through `formatFileSize` from `useLocale`.
- Dictation listens in `lang`, else the provider locale.

## Right-to-left

- Layout: logical utilities; actions at the inline start, the end slot and Submit at the inline end (`ms-auto` when stacked); the footer row starts at the inline start.
- Icons: the arrow-up, stop-fill, plus, microphone, microphone-off, audio-lines, folder, wrench, camera, image, paperclip and chevron glyphs are not mirrored.
- Keyboard: arrows move in the shortcut menu only while it is open; vertical, so not mirrored. The context picker's and the tools' arrow keys come from `DropdownMenu`; the model panel is in `Tab` order.
- User data: the text area follows the document direction; mixed prompts render with the browser's bidi. File names render in a `<bdi>` inside each file token. The scrolling rows fade on their logical edges (`to left` under `rtl`).

## Responsive

- Container queries: the root is the query container `@container/prompt-input` and the box `@container/prompt-input-box`. Below a 752 px composer (`@max-2xl/prompt-input`, the `2xl` container size) the toolbar folds into the stacked grid and the model picker turns into its icon-only trigger; from 752 px the toolbar is one row with the model picker at its inline end. The switch reads the composer's own width, not the viewport, so a composer in a drawer or a split pane gets the narrow layout on a desktop.
- Footer row: never wraps. It is one row that scrolls sideways (no scrollbar) when its controls do not fit, and fades the edge that has more to show (`--prompt-input-fade-start`, `--prompt-input-fade-end`, measured on scroll and resize, at most 24 px each); so no width leaves a control, the model picker included, alone on a second row. Measured at every width from 320 to 1280 px in 20 px steps: one row. A row that scrolls sideways is hard to reach with a wheel alone, so the hidden controls are reached with `Tab` (the focused control scrolls into view) and by touch or trackpad scroll; the faded edge says there is more.
- Narrow: Submit stays at the inline end; once the text wraps the composer stacks, so the text gets the full width. With `queueable` while busy, Stop and Submit stay together at the inline end and never wrap onto separate lines; each keeps the 44 px target on coarse pointers.
- Files: one line of tokens that scrolls sideways with the same fading edges; names truncate instead of wrapping.
- Shortcut menu (`/`, `@`): opens above the box, and below it when the space above the box in the visible viewport (the on-screen keyboard excluded) is shorter than the list and the space below is larger, so a composer at the top of a page or a panel never draws its list off-screen; the list carries `data-side="top|bottom"`.
- Height: the text area measures its height again whenever its own width changes (a resize observer, released when the component unmounts), so a composer mounted in a pane that starts near zero width (a split view opening on a phone) settles to one row once the pane has its width.
- Touch: `enterkeyhint="send"` on a fine pointer and `enterkeyhint="enter"` on a coarse pointer, where Enter adds a line so a multi-line prompt can be typed on a soft keyboard; targets 44 px on coarse pointers, shortcut menu rows included.
- Narrow composer (below 752 px): the model picker is icon-only and opens a dialog; the switch is a CSS container query, so server and client HTML match.
- Model list rows: the model name keeps its width and the muted description takes only the space left beside it (`flex-[100_100_0%]`, at most `max-w-36`), so the description truncates or disappears before the name does.
- Reflow: no horizontal scroll at 320 px.
