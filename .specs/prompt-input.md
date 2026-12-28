---
name: prompt-input
category: ai
structure: composition
status: implemented
spec_version: 21
template: 2
created: 2026-11-11
last_updated: 2026-12-28
checksum: 29afc425834d206c8587b1a2388c925bd82384d54457284520d077d00ff1a98f
---

# PromptInput — Component Spec

## Purpose

The composer of a generative AI chat (ChatGPT, Claude.ai and Gemini composers, AI Elements
PromptInput, Cloudscape prompt input): a text area that grows up to `maxRows` over a toolbar, files
attached by a button, a drop or a paste, a model and mode picker, dictation, a voice control in
place of Submit while the prompt is empty, Submit that becomes Stop while a response is generated,
a secondary row (context, tools, links), an optional character limit with a counter, and
constraint text under it all. Enter submits on a fine pointer; Shift+Enter adds a
line; on a coarse pointer (a phone keyboard) Enter adds a line and Submit sends; an IME composition
never submits.

It is controlled: the owner holds the text and the files, receives `submit` with the trimmed prompt,
its references and its files, and clears them. While `status` is `pending` or `streaming` the reader
can keep typing the next prompt, but cannot submit it until the response ends or they press Stop.
With `queueable` the owner keeps a queue of prompts to send after the response (TanStack AI
`useChat` queues a `sendMessage` made while it streams): Submit then stays beside Stop, and Enter
or Submit sends the next prompt into that queue while Stop still ends the response.

The anatomy is composed by the app: the root draws the box, the text area, Submit / Stop / voice and
the file tokens; the controls the app wants (attach, dictate, model, context, tools) are
sub-components it places in the `actions`, `end` and `footer` slots. Each reads the composer through
`provide` / `inject`, so the app wires nothing but its own values.

At rest it is one floating bar (Attach `+`, the text, the `end` controls, Submit, voice or
Stop) on a translucent raised surface with a shadow and a backdrop blur, so a thread can scroll
under it; what stacks it into two rows is under States (`data-multiline`).

## When to use

- The input of any conversation with the generative AI assistant.
- A single "Ask about this page" box that opens a conversation.

## When NOT to use

- A text field in a form: `textarea` inside `field`.
- Search over a list: `input` with a search icon or `property-filter`.
- A command palette: `command`.
- A file upload form: `file-dropzone` with `file-token-group` in a `field`.

## Related

- `textarea`: the form control; the composer has no visible label and submits on Enter.
- `conversation`: the log above it; only the log scrolls.
- `suggestion-group`: prompts the reader can send without typing.
- `file-token-group`: a form's or dropzone's file list; the composer draws its own one-line files (see Decisions) but takes its item type (`FileTokenGroupItem`) and `fileTokenGroup` messages.
- `file-dropzone`: a page-wide drop target; the composer box is its own.
- `dropdown-menu`: opened by the context picker, the tools and the "+" menu.
- `popover`: what the model picker and the access picker open.
- `select` (`variant="ghost"`): a plain single choice the app adds to the toolbar.

## Best practices

- Placeholder: a suggested question without end punctuation (`Ask a question`), never the only instruction. Disclaimer and shortcuts go in `hint`; why it is disabled goes in `disabledReason`, not the placeholder or `hint`.
- Set `status` from the request so Submit turns into Stop; wire `stop` to abort it. Clear `v-model` and `v-model:files` in the `submit` handler; keep focus in the input.
- Set `queueable` only when the owner queues prompts sent during a response and shows it (`PromptQueue` above the composer) so the reader can remove one before it sends.
- Set `maxLength` only when the backend has a limit; the counter is the warning.
- Default to the full composer in blocks and new AI surfaces, omitting only what the product explicitly does not offer: `PromptInput.AttachButton` in `actions` (first at the inline start); `PromptInput.ModelPicker` then `PromptInput.DictateButton` in `end` (then Submit, at the inline end); `voice`; `PromptInput.ContextPicker` in `footer`; the disclaimer in `hint`. Tools go in the "+" menu (`PromptInput.AttachButton` with `tools`) or `PromptInput.Tools` in `footer`, never both (each shows enabled tools as chips). `footer` holds what is not about this prompt (where the chat lives, tools, a desktop-app link).
- Show each file's upload state (`loading`, `progress`, `error`).
- Set `voice` only when the product has a voice conversation.

## Usage

The controls Do places; `default.vue` adds the footer and voice.

```vue
<script setup>
  import { ref } from 'vue'
  import PromptInput from '@aziontech/ui/prompt-input'

  const prompt = ref('')
  const files = ref([])
  const status = ref('ready')
  const model = ref('sol')
  const models = [{ value: 'sol', label: 'Sol 6.1' }]

  function send(event, { value, files: sent }) {
    prompt.value = ''
    files.value = []
    status.value = 'pending'
  }
</script>

<template>
  <PromptInput
    v-model="prompt"
    v-model:files="files"
    :status="status"
    @submit="send"
    @stop="status = 'ready'"
  >
    <template #actions>
      <PromptInput.AttachButton />
    </template>
    <template #end>
      <PromptInput.ModelPicker v-model="model" :models="models" />
      <PromptInput.DictateButton />
    </template>
    <template #hint>The AI assistant can make mistakes. Check important information.</template>
  </PromptInput>
</template>
```

Tree-shaking: import the root from `@aziontech/ui/prompt-input-root` and each part from its own path.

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
  - Props: `ariaLabel?: string` (default `''`: empty uses `Attach files`); `icon?: string` (default `''`: empty uses `az az-plus`); `tools?: PromptInputMenuOption[]` (default `[]`: given, the control opens the "+" menu). It takes no `disabledReason`: it is disabled only with the whole composer, whose `fieldset` disables every control natively, so the composer's `disabledReason` says why.
  - v-model: `v-model` `string[]` (default `[]`; emits `update:modelValue`): the turned-on tools, in `tools` order.
  - Events: _none_ (picked files go through the root: `update:files` / `reject`).
  - Slots: _none_.
  - `data-testid` fallback: `prompt-input-attach-button`.
- `prompt-input-dictate-button/prompt-input-dictate-button.vue`: dictation. With `transcriber`
  `browser` it uses the Web Speech API (`SpeechRecognition`, `webkitSpeechRecognition`) where the
  browser has it and renders nothing where it does not (checked after mount, so the server HTML
  never shows a control that will not work). While listening the transcript is written into the
  prompt after the text that was there, interim words included; text the reader types meanwhile is
  kept and dictation goes on after it, and a prompt the reader or the owner empties while listening (sent, or cleared) ends
  dictation without writing the rest. The control turns into Stop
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
  small `Button` with the chosen mode's icon and label and a trailing `az az-chevron-down` (named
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

## Props

| Prop             | Type                                  | Default   | Required | JSDoc                                                                                                                                                                                                                        |
| ---------------- | ------------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placeholder`    | `string`                              | `''`      | false    | Hint shown while empty, a suggested question with no end punctuation. Empty uses the locale catalog (`Ask a question`).                                                                                                      |
| `ariaLabel`      | `string`                              | `''`      | false    | Accessible name of the text area; the input has no visible label. Empty uses the locale catalog (`Prompt`).                                                                                                                  |
| `maxLength`      | `number`                              | `0`       | false    | Character limit; an `n/max` counter shows from 80% of it and submit is blocked over it. `0` means no limit.                                                                                                                  |
| `minRows`        | `number`                              | `1`       | false    | Rows shown while empty.                                                                                                                                                                                                      |
| `maxRows`        | `number`                              | `6`       | false    | Rows the text area grows to before it scrolls.                                                                                                                                                                               |
| `status`         | `'ready' \| 'pending' \| 'streaming'` | `'ready'` | false    | Request lifecycle: `pending` and `streaming` swap Submit for Stop and block another submit (unless `queueable`); typing stays allowed.                                                                                       |
| `disabled`       | `boolean`                             | `false`   | false    | Disables the submit control and every control in the slots' rows, and the text area too unless `disabledReason` is set (then the text area is `aria-disabled` and read-only).                                                |
| `disabledReason` | `string`                              | `''`      | false    | Why the composer is disabled, shown as a line under the box while `disabled` is `true`; the text area then stays focusable (`aria-disabled`, read-only) and is described by it. Empty keeps the text area natively disabled. |
| `menus`          | `PromptInputMenu[]`                   | `[]`      | false    | Shortcut menus opened by a trigger character at the start of a word: `/` for commands, `@` for things to reference. Choosing an option inserts `<trigger><label>` and adds it to `references`.                               |
| `accept`         | `string`                              | `''`      | false    | File filter in the native accept syntax (extensions, MIME types, wildcards) for picked, dropped and pasted files. Empty accepts every file.                                                                                  |
| `maxFiles`       | `number`                              | `0`       | false    | Most files attached at once; files past it are rejected. `0` means no limit.                                                                                                                                                 |
| `maxFileSize`    | `number`                              | `0`       | false    | Largest file in bytes; larger files are rejected. `0` means no limit.                                                                                                                                                        |
| `voice`          | `boolean`                             | `false`   | false    | Shows a Start voice conversation control in place of Submit while there is nothing to send; it emits `voice-start`.                                                                                                          |
| `voiceActive`    | `boolean`                             | `false`   | false    | Marks a live voice conversation as active: swaps the voice control to End voice conversation (`voice-end`) and disables `PromptInput.DictateButton` with a muted microphone icon.                                            |
| `queueable`      | `boolean`                             | `false`   | false    | While `status` is `pending` or `streaming`, keeps Submit beside Stop and lets Enter submit, so the owner queues the prompt for after the response.                                                                           |

Types: `PromptInputMenu = { trigger: string; label: string; options: PromptInputMenuOption[] }`, `PromptInputMenuOption = { value: string; label: string; description?: string; icon?: string; provider?: string; shortcut?: string; severity?: Severity }` (`severity` colours a mode's note; also the option shape of the model, provider, mode, context and tools pickers), `PromptInputReference = { trigger: string; value: string; label: string }`, `PromptInputFile = FileTokenGroupItem` (`{ file: File | FileTokenGroupFile; loading?: boolean; progress?: number; error?: string; warning?: string }`), `PromptInputRejectReason = 'accept' | 'max-files' | 'max-file-size'`, `PromptInputDictateTranscriber = 'browser' | 'app'`.

## v-model

| Model                | Type                     | Default | Emits               | Notes                                                                                                                                                                               |
| -------------------- | ------------------------ | ------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model`            | `string`                 | `''`    | `update:modelValue` | The prompt (`defineModel`); the owner clears it on `submit`.                                                                                                                        |
| `v-model:references` | `PromptInputReference[]` | `[]`    | `update:references` | Added by the menus, shown as removable chips above the text; removing one also removes its `<trigger><label>` text.                                                                 |
| `v-model:files`      | `PromptInputFile[]`      | `[]`    | `update:files`      | Removable tokens above the text; accepted picks, drops and pastes append `{ file }`; the owner adds `loading`, `progress`, `error` while uploading and clears the list on `submit`. |

## Events

| Event         | Payload                                                                                                                          | When                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `submit`      | `(event: MouseEvent \| KeyboardEvent, payload: { value: string; references: PromptInputReference[]; files: PromptInputFile[] })` | Enter (without Shift, outside an IME composition) or Submit, while `status` is `ready` (or any status with `queueable`), the prompt is within the limit, it has text or files, and no file is loading or failed. `event` is the Enter keydown or the Submit click; `payload.value` is trimmed; `payload.references` holds the references whose `<trigger><label>` is still in the text; `payload.files` is `files`. |
| `stop`        | `(event: MouseEvent)`                                                                                                            | Stop pressed while `pending` or `streaming`.                                                                                                                                                                                                                                                                                                                                                                        |
| `voice-start` | `(event: MouseEvent)`                                                                                                            | The Start voice conversation control was pressed (`voice`, nothing to send, `status` `ready`). The app opens and owns the audio session.                                                                                                                                                                                                                                                                            |
| `voice-end`   | `(event: MouseEvent)`                                                                                                            | The End voice conversation control was pressed (`voiceActive`, nothing to send, `status` `ready`). The app closes the live audio session.                                                                                                                                                                                                                                                                           |
| `reject`      | `(event: Event, payload: { files: File[]; reason: PromptInputRejectReason })`                                                    | Picked, dropped or pasted files were not attached: they do not match `accept`, are larger than `maxFileSize`, or are past `maxFiles`. Once per reason; `event` is the change, drop or paste event. The composer also shows the reason under the box.                                                                                                                                                                |

## Slots

| Slot          | Scope | Notes                                                                                                                                                                                                                                                                                              |
| ------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `attachments` | —     | Attached context the app draws itself, above the text, before the file tokens and the references.                                                                                                                                                                                                  |
| `actions`     | —     | Controls at the inline start of the bar (`PromptInput.AttachButton`); inside a `fieldset` disabled with the input.                                                                                                                                                                                 |
| `end`         | —     | Controls at the inline end of the bar, before Submit (`PromptInput.ModelPicker`, `PromptInput.DictateButton`); disabled with the input.                                                                                                                                                            |
| `footer`      | —     | A secondary row under the bar (`PromptInput.ContextPicker`, `PromptInput.Tools`, links); one line that never wraps and scrolls sideways with faded edges when its controls do not fit; disabled with the input. Optional: for the single-bar look, place the pickers in `actions` / `end` instead. |
| `hint`        | —     | Constraint text under everything; referenced by `aria-describedby`.                                                                                                                                                                                                                                |

## States

- `data-status` mirrors `status`; `data-disabled`; `data-invalid` over `maxLength`; `data-dragging` on the box while files are dragged over it (only with an `AttachButton`).
- `data-multiline` on the root and the box while stacked (text on its own row; absent, the single bar): the prompt took a second line (until cleared), `minRows` is above 1, or files, references, the `attachments` slot or an `AttachButton` tool chip show. An open shortcut menu never stacks it, so typing `/` or `@` never moves the text.
- `ready`: Submit (primary `IconButton`, medium, `az az-arrow-up`), disabled with nothing to send, over the limit, a file loading or failed, or `disabled`. With `voice` and nothing to send (no text, no files), Start voice conversation (secondary, `az az-audio-lines`) replaces it; with `voiceActive` and nothing to send, End voice conversation (primary, `az az-x`) does, and `PromptInput.DictateButton` is disabled with `az az-microphone-off`.
- `pending` / `streaming`: Stop (secondary `IconButton`, `az az-stop-fill`) replaces Submit; Enter does nothing. With `queueable` and something to send, Submit (primary) shows after Stop at the inline end and Enter and Submit emit `submit` as in `ready`; otherwise only Stop, never the voice control.
- Near the limit (80% of `maxLength` or more): the `n/max` counter shows before Submit and describes the text area; below 80% it is not rendered.
- Over the limit: border turns `--danger-border`, the counter turns danger, `aria-invalid="true"`, and the page's one polite live region (`useAnnouncer`) says how many characters are over.
- Dragging files over the box: a dashed `--border-selected` panel on `--bg-selected` covers the box and reads `Drop files to attach`.
- Files (`v-model:files`): one line of 32 px tokens above the text, each a 24 px thumbnail (an image preview, a type glyph, or a `Spinner` while uploading), the name truncated to fit (the token's content is at most 176 px; the full name is in its tooltip) and the size or upload percentage, then a small ghost remove `IconButton`; the line scrolls sideways with fading edges instead of wrapping (`data-overflow`). The token carries `data-status` (`idle`, `loading`, `warning`, `error`). A failed file (`error`) keeps its name, in `--text-danger`, after an `az-circle-x` glyph in `--danger-mark`, with a `--danger-border` (the error treatment of `FileTokenGroup`); it drops the size, keeps its place in the line, and its message is the tooltip and the remove button's accessible description; a `warning` file keeps its name with a `--warning-border`.
- Rejected files: a danger line under the box says how many were not added and why (type, size or count: the `rejected*` keys), also announced through `useAnnouncer`; cleared by the next accepted file, a removal or a submit.
- Dictating (`DictateButton`, named for what pressing does, `Dictate` then `Stop dictation`, no `aria-pressed`; not rendered without browser speech recognition): a secondary `IconButton` (`az az-stop-fill`); `useAnnouncer` reads `Listening` on start and `Dictation stopped` (or `Microphone access is blocked`, or `Dictation stopped. Try again`) on end.
- Disabled with a reason (`disabled` and `disabledReason`): the reason shows under the box in `--text-muted` (`data-testid` `__disabled-reason`); the text area is `aria-disabled="true"` and `readonly`, not `disabled`, so it stays in the tab order described first by the reason; typing, paste, drop, Enter and the menus do nothing; Submit, the voice control and every slot control are natively disabled. Without a reason, the text area is natively disabled.
- No `loading` or `readonly` prop: upload state is per file (`v-model:files`), an unusable composer is `disabled`, read-only only with a `disabledReason`.
- Shortcuts off (`ConfigProvider` `keyboardShortcuts` `false`): the model picker shows an option's `description`, not its `shortcut` hint. `Enter` and the menu triggers (the composer's own keys) still work.

## Motion & Animations

| Trigger                     | Animation / Transition                                                                                                           | Token                               | Reduced-motion fallback         |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------- |
| focus / invalid             | `transition-colors duration-fast-02 ease-productive-entrance`                                                                    | `fast-02`, `productive-entrance`    | `motion-reduce:transition-none` |
| `@` / `/` menu open / close | Vue `<Transition>`: `animate-popup-scale-in` / `animate-popup-scale-out`, `--popup-origin` on the input edge the menu opens from | `popup-scale-in`, `popup-scale-out` | `motion-reduce:animate-none`    |
| file token state            | `transition-colors duration-fast-02 ease-productive-entrance`                                                                    | `fast-02`, `productive-entrance`    | `motion-reduce:transition-none` |

## Tokens

| Region                   | Token                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| container                | `var(--bg-surface-raised)` at 88 % (`color-mix`), `backdrop-blur-md`, `var(--shadow-lg)`, `var(--border-input)`, hover `var(--border-strong)`; `var(--shape-card)`, single row and stacked; focus `var(--ring-color)` (the ring only)                                                                                                                                       |
| invalid border           | `var(--danger-border)`                                                                                                                                                                                                                                                                                                                                                      |
| disabled surface         | `var(--bg-disabled)`                                                                                                                                                                                                                                                                                                                                                        |
| disabled reason          | `.text-body-xs`, `var(--text-muted)`; under the box, before the rejected-files line, the `footer` row and `hint`                                                                                                                                                                                                                                                            |
| drop panel               | `var(--bg-selected)`, dashed `var(--border-selected)`, `.text-label-md`, `var(--text-default)`                                                                                                                                                                                                                                                                              |
| text                     | `.text-body-md`, `var(--text-default)`; placeholder `var(--text-muted)`; `minRows` lines plus `var(--spacing-2xs)` above and below, at least 44 px on a coarse pointer                                                                                                                                                                                                      |
| Submit, Stop, voice      | medium `IconButton` (32 px), `var(--shape-button)`; Attach, Dictate and the pickers' triggers keep their own `var(--shape-button)` too                                                                                                                                                                                                                                      |
| counter, hint            | `.text-body-xs`, `var(--text-muted)`; over limit and rejected files `var(--text-danger)`                                                                                                                                                                                                                                                                                    |
| mode label               | `var(--text-muted)` inside the model `Button`                                                                                                                                                                                                                                                                                                                               |
| padding / gaps           | `var(--spacing-xs)`, `var(--spacing-2xs)`, `var(--spacing-sm)`                                                                                                                                                                                                                                                                                                              |
| row fill inset (2px gap) | `border-y border-transparent bg-clip-padding`                                                                                                                                                                                                                                                                                                                               |
| file token               | `var(--bg-surface)`, `var(--border-default)`, `var(--shape-control)`; thumbnail `var(--bg-surface-raised)`; name `.text-label-sm`, size `.text-body-xs` `var(--text-muted)`; warning `var(--warning-border)`, `var(--warning-mark)`                                                                                                                                         |
| failed file token        | `var(--bg-surface)`, `var(--danger-border)`, name `var(--text-danger)`, glyph `var(--danger-mark)`                                                                                                                                                                                                                                                                          |
| model panel              | rows `var(--bg-hover)` / `var(--bg-selected)`, `var(--shape-control)`; rail active bar `var(--primary)` (2 px, a mark beside the rail button, on its inline end edge, never text); columns divided by `var(--border-default)`; notes `.text-body-xs` in `var(--text-muted)`, their glyph only in `var(--warning-mark)` / `var(--danger-mark)` (the marks never colour text) |
| access panel             | `var(--spacing-xs)` padding and gaps; `.text-label-sm`, `.text-label-md`, `.text-body-xs`                                                                                                                                                                                                                                                                                   |

## Theme gaps

- None.

## Accessibility (WCAG 2.2 AA)

- Visible focus: the container shows `focus-within:ring-2 focus-within:ring-(--ring-color)`.
- Keyboard map: `Enter` submits on a fine pointer (while a response runs only with `queueable`) and adds a line on a coarse pointer (a phone keyboard), where Submit sends; `Shift+Enter` new line; IME composition (`isComposing`, or between `compositionstart` and `compositionend`) never submits. `Tab` order: attachments, toolbar start, toolbar end, Submit / Stop / voice, then the footer row (the focused control scrolls into view).
- Favorites key: on a focused model row, `Ctrl+D` (`Cmd+D` on a Mac) stars or unstars the model, announced through `useAnnouncer` (`Terra 6.1 added to favorites`); `preventDefault` stops the browser bookmark. The row has `aria-keyshortcuts` (`Control+D` / `Meta+D`) only while keyboard shortcuts are on; with `keyboardShortcuts` `false` the key is not handled, the attribute is dropped, and the star button is the way.
- Shortcut menus (`menus`): a trigger typed at the start of a word opens a listbox with up to eight matches. Focus stays in the text area, with `aria-autocomplete="list"` while `menus` is set (a `textarea` cannot take `role="combobox"` or `aria-expanded`), `aria-controls` on the list, `aria-activedescendant` on the highlighted option, the triggers in `aria-keyshortcuts`. `ArrowDown`/`ArrowUp` move, `Enter` or `Tab` choose; `Shift+Tab` closes the list and moves focus back without choosing; `Escape` closes it and it stays closed for that word, opening again on the next trigger; Enter does not submit while it is open. `useAnnouncer` reads `3 suggestions` or `No matches`. References are a list named `References` of removable `Chip`s.
- Files: a `list` named `Files`; each remove button is named `Remove <name>` (`Cancel upload of <name>` while uploading) and described by the file's error or warning. The drop panel is `aria-hidden`; the attach button is the keyboard path.
- The "+" menu (`AttachButton` with `tools`, trigger named `Attach files`) and the context and tools pickers open a `DropdownMenu` (arrows, typeahead, `Escape`, focus return): Camera, Photos and Files are `menuitem`s opening the system picker, a context a `menuitemradio`, a tool a `menuitemcheckbox` that keeps the menu open. Enabled tools: a list named `Enabled tools` of removable `Chip`s.
- Model picker: a `Popover` (a `Dialog` on a phone); trigger with `aria-haspopup="dialog"`, named `Model: <model>, <mode>` (`Model: <model>` with no mode). Focus starts on the chosen model (`data-autofocus`); `Tab` moves through the rail (group `Providers`), the search, the model rows (`button` with `aria-pressed`) and their stars, the modes and the switches; `Enter` or `Space` chooses; `Escape` closes and returns focus to the trigger. The mode list is named by the mode label, described by `modeDescription`. When unstarring removes the row in focus (the Favorites section of the dialog, or the panel filtered to favorites), focus moves to the same control of the row now in its place, else of the last row, else to that model's star in its provider section, else to the search field. Stars, shown while focused, are `aria-pressed` buttons named `Add to favorites: Gemini 4 Neon` (`Remove from favorites: <model>` once starred).
- Access picker: trigger named `Permissions: <mode>` (`Permissions` while no mode is chosen); the modes are a `radiogroup` named by the title, each radio by its visually hidden label; `useAnnouncer` reads a change's label and description.
- Focus: Submit, Stop, Start and End voice conversation are named icon buttons sharing one place; a busy `queueable` composer shows Stop and Submit as two named tab stops, Stop first (the owner announces the queued prompt through `PromptQueue`; the composer adds no live region). When the focused control is swapped, removed or disabled (a queue Submit once the prompt clears, a request or voice conversation starting or ending, a removed file, reference or tool chip), focus moves to the text area, not the page.
- ARIA: the `<textarea>` is named by `aria-label` (no visible label), described by the disabled reason, the counter and the hint (each while shown, in that order). The disabled reason is not announced when it appears (the app announces it if needed).
- Touch target: `IconButton` medium (44 px on coarse pointers); the small picker `Button`s get the 44 px hit area on coarse pointers from `Button`; the text area is at least 44 px tall on coarse pointers.

## Internationalization

| Key                                                                                                 | English source                                                                                                                                                                  | Override prop                 |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `promptInput.label`                                                                                 | `Prompt`                                                                                                                                                                        | `ariaLabel`                   |
| `promptInput.placeholder`                                                                           | `Ask a question`                                                                                                                                                                | `placeholder`                 |
| `promptInput.submit` / `stop` / `count` / `overLimit`                                               | `Submit` / `Stop generating` / `{count}/{max}` / `{count} characters over the limit`                                                                                            | —                             |
| `promptInput.menuResults` / `noMatch` / `menuReferences`                                            | `{count} suggestion(s)` (plural) / `No matches` / `References`                                                                                                                  | —                             |
| `promptInput.voice` / `voiceEnd`                                                                    | `Start voice conversation` / `End voice conversation`                                                                                                                           | —                             |
| `promptInput.attach`                                                                                | `Attach files`                                                                                                                                                                  | `ariaLabel` (AttachButton)    |
| `promptInput.drop`                                                                                  | `Drop files to attach`                                                                                                                                                          | —                             |
| `promptInput.rejectedAccept` / `rejectedSize` / `rejectedCount`                                     | `{count} file(s) not added: not an accepted type` (plural) / `{count} file(s) not added: larger than {size}` (plural) / `{count} file(s) not added: up to {max} files` (plural) | —                             |
| `promptInput.dictate`                                                                               | `Dictate`                                                                                                                                                                       | `ariaLabel` (DictateButton)   |
| `promptInput.dictateStop` / `listening` / `dictationEnded` / `dictationBlocked` / `dictationFailed` | `Stop dictation` / `Listening` / `Dictation stopped` / `Microphone access is blocked` / `Dictation stopped. Try again`                                                          | —                             |
| `promptInput.model`                                                                                 | `Model`                                                                                                                                                                         | —                             |
| `promptInput.mode`                                                                                  | `Mode`                                                                                                                                                                          | `modeLabel` (ModelPicker)     |
| `promptInput.searchModels` / `providers` / `favorites` / `addFavorite` / `removeFavorite`           | `Search models` / `Providers` / `Favorites` / `Add to favorites` / `Remove from favorites`                                                                                      | —                             |
| `promptInput.addFavoriteFor` / `removeFavoriteFor` / `favoriteAdded` / `favoriteRemoved`            | `Add to favorites: {model}` / `Remove from favorites: {model}` / `{model} added to favorites` / `{model} removed from favorites`                                                | —                             |
| `promptInput.modelTrigger` / `modelTriggerMode`                                                     | `Model: {model}` / `Model: {model}, {mode}`                                                                                                                                     | —                             |
| `promptInput.accessTrigger`                                                                         | `{title}: {mode}` (`Permissions: Full access`)                                                                                                                                  | —                             |
| `promptInput.noFavorites`                                                                           | `No favorites yet. Star a model to keep it here.`                                                                                                                               | —                             |
| `promptInput.access`                                                                                | `Permissions`                                                                                                                                                                   | `title` (AccessPicker)        |
| `promptInput.context`                                                                               | `Choose context`                                                                                                                                                                | `placeholder` (ContextPicker) |
| `promptInput.contextRemove`                                                                         | `Remove context`                                                                                                                                                                | —                             |
| `promptInput.tools`                                                                                 | `Tools`                                                                                                                                                                         | `label` (Tools)               |
| `promptInput.toolsEnabled`                                                                          | `Enabled tools`                                                                                                                                                                 | —                             |
| `promptInput.addMenu`                                                                               | `Add`                                                                                                                                                                           | —                             |
| `promptInput.camera` / `photos` / `files`                                                           | `Camera` / `Photos` / `Files`                                                                                                                                                   | —                             |

- Borrowed from `FileTokenGroup`: `fileTokenGroup.label` (`Files`), `fileTokenGroup.remove` (`Remove {name}`), `fileTokenGroup.cancelUpload` (`Cancel upload of {name}`) and `fileTokenGroup.uploadProgress` (`{percent}%`).
- Joined names (the model and access triggers, the stars, the favorites announcement) are templates with placeholders, never concatenations, so a language can reorder them.
- Formatting: counts through `Intl.NumberFormat` (`t()`); the size limit through `formatFileSize` from `useLocale`.
- Dictation listens in `lang`, else the provider locale.

## Right-to-left

- Layout: logical utilities; actions and the footer row at the inline start, the end slot and Submit at the inline end (`ms-auto` when stacked).
- Icons: the arrow-up, stop-fill, plus, microphone, microphone-off, audio-lines, folder, wrench, camera, image, paperclip and chevron glyphs are not mirrored.
- Keyboard: the shortcut menu's arrows (open menu only) are vertical, so not mirrored; the pickers' arrows come from `DropdownMenu`, the model panel uses `Tab`.
- User data: the text area follows the document direction, mixed prompts the browser's bidi; file names render in a `<bdi>`. The scrolling rows fade on their logical edges (`to left` under `rtl`).

## Responsive

- Container queries (root `@container/prompt-input`, box `@container/prompt-input-box`): below a 752 px composer (`@max-2xl/prompt-input`) the toolbar folds into the stacked grid and the model picker turns icon-only and opens a dialog; from 752 px the toolbar is one row, model picker at its inline end. It reads the composer's width, not the viewport's, in CSS, so server and client HTML match.
- Footer row: never wraps; it scrolls sideways (no scrollbar) and fades the edge with more to show (`--prompt-input-fade-start`, `--prompt-input-fade-end`, measured on scroll and resize, at most 24 px each), so no control (model picker included) sits alone on a second row. Hidden controls are reached by `Tab` or touch or trackpad scroll.
- Narrow: Submit stays at the inline end (a busy `queueable` Stop and Submit together, never wrapping apart); wrapped text stacks the composer to the full width.
- Shortcut menu (`/`, `@`): opens above the box, or below when the space above in the visible viewport (on-screen keyboard excluded) is shorter than the list and the space below larger; the list carries `data-side="top|bottom"`.
- Height: a resize observer (released on unmount) remeasures the text area when its width changes, so a pane that starts near zero width settles to one row.
- Touch: `enterkeyhint="send"` on a fine pointer, `enterkeyhint="enter"` on a coarse one (Enter adds a line); 44 px coarse-pointer targets include menu rows and the queue Stop and Submit.
- Model list rows: the name keeps its width; the muted description takes the rest (`flex-[100_100_0%]`, at most `max-w-36`) and truncates first.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: one entry per public entry in `.size-limit.json` (the entry and its static imports): `prompt-input`
  (the compound; pickers and the "+" menu lazy), `prompt-input-root` (files, drop and paste wiring, voice, the disabled reason,
  the end and footer rows), `prompt-input-attach-button` (the "+" menu part loads after mount),
  `prompt-input-dictate-button`, `prompt-input-model-picker`, `prompt-input-context-picker`,
  `prompt-input-access-picker` and `prompt-input-tools` (the context picker and
  the tools include `DropdownMenu`, the model and access pickers `Popover`, all of them `Button`,
  shared when several are used; the model picker's dialog loads on first open).
- Runtime budget: one layout read per input event (auto-size). The text area sizes itself with `field-sizing: content` between `--prompt-input-min-rows` and `--prompt-input-max-rows` lines, and the script only reads its height to decide `data-multiline`; where the browser has no `field-sizing` (or the stylesheet is missing) the script sets the height itself, as before; a drag over the box reads `dataTransfer.types` only.
- Heavy parts: the files part and the references list load on first use (`defineAsyncComponent`); the pickers pull `DropdownMenu` or `Popover` only when the app imports them; dictation uses the browser's speech recognition, no library.

## Examples

_Examples in `packages/ui/examples/prompt-input/`: Default (the full composer), Streaming (Stop), Character limit, Attachments and actions (`attachments-and-actions.vue`: files on one line: idle, image, failed, uploading, and `reject`), Model picker (`PromptInput.ModelPicker` with its `footer` slot holding `PromptInput.AccessPicker` and a `title`, `minRows`, `maxRows`, `placeholder`, `ariaLabel` and `PromptInput.ContextPicker` in the composer's `footer`), Disabled (with `disabledReason`), Shortcut menus (`/` commands and `@` references), Queue (`queueable` with a `PromptQueue` above the composer)._

Default also stars two models, gives the model picker modes with a description, two toggles and
providers, and puts `PromptInput.AccessPicker` in the composer's `footer` row. Model picker is
justified by the `footer` slot of `PromptInput.ModelPicker` and the composer props no other example
sets (`minRows`, `maxRows`).

Default composes every part like the reference composer. Every other example is justified by what
Default does not set:

- Streaming: the `status` prop, Submit turning into Stop and a submit blocked while busy.
- Character limit: `maxLength`, the counter from 80 % and the over-limit state.
- Attachments and actions: `v-model:files` with upload state, `accept`, `maxFiles`, `maxFileSize`
  and `reject`, which Default only starts empty.
- Model picker: the `footer` slot of `PromptInput.ModelPicker` and `minRows` / `maxRows`.
- Disabled: `disabled` with `disabledReason`.
- Shortcut menus: `menus` and `v-model:references`.
- Queue: the `queueable` prop, the only example where Submit and Stop show together and a prompt
  sent while busy lands in the queue.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
