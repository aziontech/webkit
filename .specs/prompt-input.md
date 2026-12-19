---
name: prompt-input
category: ai
structure: composition
status: implemented
spec_version: 18
template: 2
created: 2026-11-11
last_updated: 2026-12-18
checksum: 6489cc4e545903e2d43f8cfbcdbd66ec49d0f83f3d16032b21f262459e9b2702
---

# PromptInput — Component Spec

## Purpose

The composer of a generative AI chat (ChatGPT, Claude.ai and Gemini composers, AI Elements
PromptInput, Cloudscape prompt input): a text area that grows with the prompt up to `maxRows`, a
toolbar under it, files attached by a button, by dropping them on the box or by pasting them, a
model and mode picker, dictation, a voice-conversation control that stands in for Submit while the
prompt is empty, a Submit control that becomes Stop while a response is generated, a secondary row
under the box (a context picker, tools, links), an optional character limit with a counter, and
constraint text under it all. Enter submits on a fine pointer; Shift+Enter adds a line; on a
coarse pointer (a phone keyboard) Enter adds a line and Submit sends; an IME composition never
submits.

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
under it. A second line, attached files or references, or an open shortcut menu stack it into
two rows (text on its own row) until the prompt is cleared.

## When to use

- The input of any conversation with the generative AI assistant.
- A single "Ask about this page" box that opens a conversation.

## When NOT to use

- A text field in a form: `textarea` inside `field`.
- Search over a list: `input` with a search icon or `property-filter`.
- A command palette: `command`.
- A file upload form: `file-dropzone` with `file-token-group` in a `field`.

## Related

- `textarea`: the form control; this one has no visible label and submits on Enter.
- `conversation`: the log above it; only the log scrolls.
- `suggestion-group`: prompts the reader can send without typing.
- `file-token-group`: the list of files in a form or a dropzone; the composer does not render through it (its own one-line files part, see Decisions), but takes its item type (`FileTokenGroupItem`) and its `fileTokenGroup` messages.
- `file-dropzone`: the drop target for a page-wide drop; the composer box is its own drop target.
- `dropdown-menu`: what the context picker, the tools and the "+" menu open.
- `popover`: what the model picker and the access picker open (a `dialog` on a narrow composer for the model picker).
- `select` (`variant="ghost"`): a plain single choice the app adds to the toolbar itself.

## Best practices

- Placeholder is a suggested question with no end punctuation (`Ask a question`); never the only instruction.
- Put the disclaimer and the shortcuts in `hint`, not in the placeholder. Say why the composer is disabled with `disabledReason`, not in the placeholder or `hint`.
- Set `status` from the request so Submit turns into Stop; wire `stop` to abort it.
- Set `queueable` only when the owner queues what is sent while a response runs, and shows the
  queue (`PromptQueue` above the composer) so the reader can remove a prompt before it is sent.
- Clear `v-model` and `v-model:files` in the `submit` handler and keep focus in the input.
- Use `maxLength` only when the backend has a limit; the counter is the warning, and it stays hidden
  until the prompt reaches 80% of the limit, so a resting composer shows no number.
- Default to the full composer in blocks and new AI surfaces (`PromptInput.AttachButton` in `actions`, `PromptInput.ModelPicker` and `PromptInput.DictateButton` in `end`, `voice`, `PromptInput.ContextPicker` in `footer`, the tools in one place only, the "+" menu (`PromptInput.AttachButton` with `tools`) or `PromptInput.Tools` in `footer`, never both, since each lists the enabled tools as chips, and the disclaimer in `hint`); omit a control only when the product explicitly does not offer that capability. Attach goes first at the inline start; model, dictate and Submit at the inline end, in that order; the secondary row holds what is not about this prompt (where the chat lives, the tools, a link to the desktop app).
- Show the upload state on each file (`loading`, `progress`, `error`); Submit waits for them.
- Set `voice` only when the product has a voice conversation; Submit replaces it as soon as there is
  something to send.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Button from '@aziontech/ui/button'
  import PromptInput from '@aziontech/ui/prompt-input'

  const prompt = ref('')
  const files = ref([])
  const status = ref('ready')
  const model = ref('sol')
  const mode = ref('medium')
  const context = ref('')
  const tools = ref([])

  const models = [
    { value: 'sol', label: 'Sol 6.1', description: 'Best for everyday tasks' },
    { value: 'terra', label: 'Terra 6.1', description: 'Fastest answers' }
  ]
  const modes = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ]
  const projects = [{ value: 'acme-store', label: 'acme-store', icon: 'az az-folder' }]
  const toolOptions = [{ value: 'search', label: 'Web search', icon: 'az az-globe' }]

  function send(event, { value, files: sent }) {
    prompt.value = ''
    files.value = []
    status.value = 'pending'
  }

  function startVoiceChat(event) {
    status.value = 'ready'
  }
</script>

<template>
  <PromptInput
    v-model="prompt"
    v-model:files="files"
    :status="status"
    voice
    @submit="send"
    @stop="status = 'ready'"
    @voice-start="startVoiceChat"
  >
    <template #actions>
      <PromptInput.AttachButton />
    </template>
    <template #end>
      <PromptInput.ModelPicker
        v-model="model"
        v-model:mode="mode"
        :models="models"
        :modes="modes"
      />
      <PromptInput.DictateButton />
    </template>
    <template #footer>
      <PromptInput.ContextPicker
        v-model="context"
        :options="projects"
        placeholder="Choose project"
      />
      <PromptInput.Tools
        v-model="tools"
        :tools="toolOptions"
      />
      <Button
        label="Open desktop app"
        icon="az az-desktop"
        variant="ghost"
        size="small"
        href="https://example.com/download"
      />
    </template>
    <template #hint>The AI assistant can make mistakes. Check important information.</template>
  </PromptInput>
</template>
```

Tree-shaking alternative: the root and each part as standalone imports:

```vue
<script setup>
  import PromptInput from '@aziontech/ui/prompt-input-root'
  import PromptInputAttachButton from '@aziontech/ui/prompt-input-attach-button'
  import PromptInputDictateButton from '@aziontech/ui/prompt-input-dictate-button'
  import PromptInputModelPicker from '@aziontech/ui/prompt-input-model-picker'
  import PromptInputContextPicker from '@aziontech/ui/prompt-input-context-picker'
  import PromptInputTools from '@aziontech/ui/prompt-input-tools'
</script>
```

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

| Model                | Type                     | Default | Emits               | Notes                                                                                                                                                                                                                                       |
| -------------------- | ------------------------ | ------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model`            | `string`                 | `''`    | `update:modelValue` | The prompt being written, via `defineModel`. The owner clears it in its `submit` handler.                                                                                                                                                   |
| `v-model:references` | `PromptInputReference[]` | `[]`    | `update:references` | What the prompt references, added by the menus and shown as removable chips above the text; removing a chip also removes its `<trigger><label>` text.                                                                                       |
| `v-model:files`      | `PromptInputFile[]`      | `[]`    | `update:files`      | The attached files, shown as removable tokens above the text. Accepted picks, drops and pastes are appended as `{ file }`; the owner adds `loading`, `progress`, `error` while it uploads them and clears the list in its `submit` handler. |

## Events

| Event         | Payload                                                                                                                          | When                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `submit`      | `(event: MouseEvent \| KeyboardEvent, payload: { value: string; references: PromptInputReference[]; files: PromptInputFile[] })` | Enter (without Shift, outside an IME composition) or Submit, while `status` is `ready` (or any status with `queueable`), the prompt is within the limit, it has text or files, and no file is loading or failed. `event` is the Enter keydown or the Submit click; `payload.value` is trimmed; `payload.references` holds the references whose `<trigger><label>` is still in the text; `payload.files` is `files`. |
| `stop`        | `(event: MouseEvent)`                                                                                                            | Stop pressed while `pending` or `streaming`.                                                                                                                                                                                                                                                                                                                                                                        |
| `voice-start` | `(event: MouseEvent)`                                                                                                            | The Start voice conversation control was pressed (`voice`, nothing to send, `status` `ready`). The app opens and owns the audio session.                                                                                                                                                                                                                                                                            |
| `voice-end`   | `(event: MouseEvent)`                                                                                                            | The End voice conversation control was pressed (`voiceActive`, nothing to send, `status` `ready`). The app closes the live audio session.                                                                                                                                                                                                                                                                           |
| `reject`      | `(event: Event, payload: { files: File[]; reason: PromptInputRejectReason })`                                                    | Picked, dropped or pasted files were not attached: they do not match `accept`, are larger than `maxFileSize`, or are past `maxFiles`. Once per reason; `event` is the change, drop or paste event. The composer also shows the reason under the box.                                                                                                                                                                |

## Slots

| Slot          | Scope | Notes                                                                                                                                                                                                                         |
| ------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `attachments` | —     | Attached context the app draws itself, above the text, before the file tokens and the references.                                                                                                                             |
| `actions`     | —     | Controls at the inline start of the bar (`PromptInput.AttachButton`); inside a `fieldset` disabled with the input.                                                                                                            |
| `end`         | —     | Controls at the inline end of the bar, before Submit (`PromptInput.ModelPicker`, `PromptInput.DictateButton`); disabled with the input.                                                                                       |
| `footer`      | —     | A secondary row under the bar (`PromptInput.ContextPicker`, `PromptInput.Tools`, links); one line that never wraps and scrolls sideways with faded edges when its controls do not fit; disabled with the input. Optional: for the single-bar look, place the pickers in `actions` / `end` instead. |
| `hint`        | —     | Constraint text under everything; referenced by `aria-describedby`.                                                                                                                                                           |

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

## Motion & Animations

| Trigger                     | Animation / Transition                                                                                                           | Token                               | Reduced-motion fallback         |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------- |
| focus / invalid             | `transition-colors duration-fast-02 ease-productive-entrance`                                                                    | `fast-02`, `productive-entrance`    | `motion-reduce:transition-none` |
| `@` / `/` menu open / close | Vue `<Transition>`: `animate-popup-scale-in` / `animate-popup-scale-out`, `--popup-origin` on the input edge the menu opens from | `popup-scale-in`, `popup-scale-out` | `motion-reduce:animate-none`    |
| file token state            | `transition-colors duration-fast-02 ease-productive-entrance`                                                                    | `fast-02`, `productive-entrance`    | `motion-reduce:transition-none` |

## Tokens

| Region                   | Token                                                                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| container                | `var(--bg-surface-raised)` at 88 % (`color-mix`), `backdrop-blur-md`, `var(--shadow-lg)`, `var(--border-default)`; `var(--shape-card)`, single row and stacked; focus `var(--border-strong)` + `var(--ring-color)` |
| invalid border           | `var(--danger-border)`                                                                                                                                                                                             |
| disabled surface         | `var(--bg-disabled)`                                                                                                                                                                                               |
| disabled reason          | `.text-body-xs`, `var(--text-muted)`; under the box, before the rejected-files line, the `footer` row and `hint`                                                                                                   |
| drop panel               | `var(--bg-selected)`, dashed `var(--border-selected)`, `.text-label-md`, `var(--text-default)`                                                                                                                     |
| text                     | `.text-body-md`, `var(--text-default)`; placeholder `var(--text-muted)`; 40 px minimum row                                                                                                                         |
| Submit, Stop, voice      | large `IconButton` (40 px), `var(--shape-button)`; Attach, Dictate and the pickers' triggers keep their own `var(--shape-button)` too                                                                              |
| counter, hint            | `.text-body-xs`, `var(--text-muted)`; over limit and rejected files `var(--text-danger)`                                                                                                                           |
| mode label               | `var(--text-muted)` inside the model `Button`                                                                                                                                                                      |
| padding / gaps           | `var(--spacing-xs)`, `var(--spacing-2xs)`, `var(--spacing-sm)`                                                                                                                                                     |
| row fill inset (2px gap) | `border-y border-transparent bg-clip-padding`                                                                                                                                                                      |
| file token               | `var(--bg-surface)`, `var(--border-default)`, `var(--shape-control)`; thumbnail `var(--bg-surface-raised)`; name `.text-label-sm`, size `.text-body-xs` `var(--text-muted)`; warning `var(--warning-border)`, `var(--warning-mark)` |
| failed file token        | `var(--danger-mask)`, `var(--danger-border)`, glyph `var(--danger-mark)`                                                                                                                                           |
| model panel              | rows `var(--bg-hover)` / `var(--bg-selected)`, `var(--shape-control)`; rail active bar `var(--primary)` (2 px, a mark beside the rail button, on its inline end edge, never text); columns divided by `var(--border-default)`; notes `.text-body-xs` in `var(--text-muted)`, their glyph only in `var(--warning-mark)` / `var(--danger-mark)` (the marks never colour text) |
| access panel             | `var(--spacing-xs)` padding and gaps; `.text-label-sm`, `.text-label-md`, `.text-body-xs`                                                                                                                         |

## Theme gaps

- None.

## Accessibility (WCAG 2.1 AA)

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

## Right-to-left

- Layout: logical utilities; actions at the inline start, the end slot and Submit at the inline end (`ms-auto` when stacked); the footer row starts at the inline start.
- Icons: the arrow-up, stop-fill, plus, microphone, microphone-off, audio-lines, folder, wrench, camera, image, paperclip and chevron glyphs are not mirrored.
- Keyboard: arrows move in the shortcut menu only while it is open; vertical, so not mirrored. The context picker's and the tools' arrow keys come from `DropdownMenu`; the model panel is in `Tab` order.
- User data: the text area follows the document direction; mixed prompts render with the browser's bidi. File names render in a `<bdi>` inside each file token. The scrolling rows fade on their logical edges (`to left` under `rtl`).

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

## Performance

- Bundle budget (gzip, entry and its static imports, `.size-limit.json`): `prompt-input` 18 KB
  (the compound; pickers and the "+" menu lazy), `prompt-input-root` 13.65 KB (files, drop and paste wiring, voice, the disabled reason,
  the end and footer rows), `prompt-input-attach-button` 7.7 KB (the "+" menu part loads after mount),
  `prompt-input-dictate-button` 6.2 KB, `prompt-input-model-picker` 28.7 KB, `prompt-input-context-picker` 22 KB,
  `prompt-input-access-picker` 26.8 KB, `prompt-input-tools` 24.95 KB (the context picker and
  the tools include `DropdownMenu`, the model and access pickers `Popover`, all of them `Button`,
  shared when several are used; the model picker's dialog loads on first open).
- Runtime budget: one layout read per input event (auto-size). The text area sizes itself with `field-sizing: content` between `--prompt-input-min-rows` and `--prompt-input-max-rows` lines, and the script only reads its height to decide `data-multiline`; where the browser has no `field-sizing` (or the stylesheet is missing) the script sets the height itself, as before; a drag over the box reads `dataTransfer.types` only.
- Heavy parts: the files part and the references list load on first use (`defineAsyncComponent`); the pickers pull `DropdownMenu` or `Popover` only when the app imports them; dictation uses the browser's speech recognition, no library.

## Decisions and open questions

Benchmarks read 2026-11-17: ChatGPT composer (the reference: `+` attach, model and effort picker
`GPT-6.1 Sol Medium`, microphone, voice button that becomes Send, and a row under it with Choose
project, Files, Plugins, Open desktop app), Claude.ai composer (`+` menu for files and tools, model
picker with extended thinking, project, voice), Gemini (`+` upload, Tools, model and mode picker,
microphone), AI SDK Elements `PromptInput` (attachments with `accept` / `maxFiles` / `maxFileSize`
and an error code `accept` / `max_files` / `max_file_size`, drop on the form, model `Select`,
action menu, Web Speech API speech button, submit status `submitted` / `streaming` / `error`),
shadcn AI prompt-input pattern (attach button with a hidden input, paste and drop added by hand,
model and effort `DropdownMenu`s, send that becomes stop, IME-safe Enter).

| Feature                                  | Before (v5) | Now (v6) | ChatGPT | Claude.ai | Gemini | AI Elements | shadcn AI |
| ---------------------------------------- | ----------- | -------- | ------- | --------- | ------ | ----------- | --------- |
| Autosize, Enter / Shift+Enter, IME-safe  | yes         | yes      | yes     | yes       | yes    | yes         | yes       |
| Send becomes Stop while streaming        | yes         | yes      | yes     | yes       | yes    | yes         | yes       |
| Character limit and counter              | yes         | yes      | no      | no        | no     | no          | no        |
| `/` and `@` shortcut menus, references   | yes         | yes      | partial | partial   | `@`    | command     | no        |
| Attach button (file picker)              | slot only   | yes      | yes     | yes       | yes    | yes         | yes       |
| Drop files on the box                    | no          | yes      | yes     | yes       | yes    | yes         | by hand   |
| Paste files                              | no          | yes      | yes     | yes       | yes    | no          | by hand   |
| Accept, count and size limits, rejection | no          | yes      | yes     | yes       | yes    | yes         | no        |
| File tokens with upload state            | slot only   | yes      | yes     | yes       | yes    | yes         | yes       |
| Model and mode picker                    | slot only   | yes      | yes     | yes       | yes    | model only  | yes       |
| Dictation (speech to text)               | no          | yes      | yes     | yes       | yes    | yes         | no        |
| Voice conversation in place of Send      | no          | yes      | yes     | yes       | yes    | no          | no        |
| Context or project picker                | no          | yes      | yes     | yes       | no     | no          | no        |
| Tools menu with enabled-tool chips       | no          | yes      | yes     | yes       | yes    | action menu | no        |
| Secondary row under the box              | no          | yes      | yes     | no        | no     | no          | no        |

- **Composition, not config.** Every control is a part the app places; the root only draws what
  every composer has (text, Submit / Stop / voice, files). The pickers take their options as data
  (`models`, `modes`, `options`, `tools`) because they are lists of records, not UI.
- **Files are accepted only with an `AttachButton`.** Drop and paste follow the affordance: a
  composer that shows no attach control would otherwise take files the product cannot send.
- **`v-model:files` holds `FileTokenGroupItem`s**, so the owner shows upload progress and errors on
  the same records it receives, and Submit waits for them. No upload is done here.
- **Voice is a prop and an event, not a part**: it occupies Submit's place, which only the root
  draws. The app owns the audio session (no WebRTC, no audio code here).
- **Dictation falls back to the app.** `transcriber="app"` lets a product use its own speech
  service; the browser path needs no library and stays hidden where unsupported.
- **The `+` menu of Claude.ai and ChatGPT** (files and tools behind one button) is not a part: the
  attach button opens the picker directly and the tools have their own menu, which keeps each
  control one action. An app that wants one menu composes `DropdownMenu` itself.
- **Left out:** screenshot capture (AI Elements `AddScreenshot`, needs a browser permission flow
  the app owns), a token count (the app knows its tokenizer; `maxLength` stays
  characters).
- **Non-breaking.** Every v5 prop, event and slot keeps its meaning, and the new `files` key in the
  `submit` payload is additive. `./prompt-input` (and its `typesVersions` entry) now resolves to
  `index.ts` / `index.d.ts`, whose default export is the same component with its parts attached and
  which re-exports every v5 type; `./prompt-input-root` points at the root `.vue`, and each part has
  its own export.
- **Queueing is opt-in (`queueable`, spec_version 7).** TanStack AI `useChat` queues a message sent
  while a run streams (`queue`, `cancelQueued`); ChatGPT and Claude.ai let the reader type and
  send the next message the same way. The composer only lets the submit through while busy; the
  owner holds the queue and draws it with `PromptQueue`. Off by default, so every v6 composer keeps
  blocking a submit while busy. The name is the capability adjective of `prop-vocabulary.md`.
- **A reason for the whole composer (`disabledReason`, spec_version 14, R4-AS-1).** Cloudscape's
  `disabledReason` keeps an action focusable with `aria-disabled` and shows the reason in a tooltip
  on focus and hover; ChatGPT, when a conversation cannot continue (usage limit, offline), keeps the
  box and shows a visible line about it. The composer takes both halves: the text area stays
  focusable and is described by the reason, and the reason is a visible line under the box, not a
  tooltip, so touch readers see it without focusing. Only the text area stays focusable: one stop
  explains the whole composer, and the slot controls keep their native `fieldset` disabling, so the
  attach control still takes no reason of its own and the dictate button's reason stays for a voice
  conversation. The reason is app text, so it adds no catalog key. This departs from CODE_QUALITY
  § 3.9's `title` on purpose: the text area is not an action control, and a `title` tooltip on an
  input does not reach touch users; the action controls keep § 3.9 unchanged.
- **The files part is its own part, not `FileTokenGroup`** (reuse audit, spec_version 18).
  `FileTokenGroup` draws stacked or wrapping cards (a glyph, name over size, a `Progress` bar, a
  message line, `Show more`), `w-full`, in rows. The composer needs the opposite: one 32 px
  line above the text that scrolls sideways with faded edges and never grows the box, a 24 px
  thumbnail (an image preview, a type glyph or a `Spinner`), the name and size inline, a tooltip
  with the full name, and a failed token that shrinks to its glyph and keeps its place. That is
  different markup and state, not a layout of the same token, so wrapping `FileTokenGroup` would
  mean overriding its tokens from outside. The part shares what is shared: the item type
  (`FileTokenGroupItem`), the `fileTokenGroup` messages, the entry names (`relativePathOf`) and
  `formatFileSize`. Thumbnails are drawn here because the token is small and the preview tells
  files apart; `FileTokenGroup` stays the list for forms.
- **Names.** `ModelPicker` and `ContextPicker`, not `…Select`: neither opens the `select` listbox
  (the model picker opens a `Popover`, the context picker a `DropdownMenu`), and `ContextMenu` is
  already the right-click menu's name.
- **`Ctrl+D` / `Cmd+D` on a model row** stars it (spec_version 18). It is the browser's bookmark
  key, so it is taken only while a model row has focus, and not at all when keyboard shortcuts are
  off. The star button stays the pointer and touch way.

- "+" menu (2026-11-22, chat look round 2): ChatGPT's "+" opens a bottom sheet on a phone and a
  menu on desktop with Camera, Photos, Files and then the tools, and a chosen tool rides in the bar as
  a removable chip. `AttachButton` takes `tools` and a `v-model` of the turned-on tools instead of a
  second control, so the composer keeps one "+" at its start. The menu is a `DropdownMenu` above the
  control at every width: `Drawer` has no bottom side, and a menu above a composer at the foot of a
  phone screen already sits where the sheet would. The part loads after mount so the attach entry
  stays small; until then the control is the plain attach button. The voice control keeps
  `az az-headphones`: the icon set has no audio-wave glyph (`az-wave-pulse` is a chart line in a box).

- Model favorites and the panel footer (2026-11-25, owner request): rows star into
  `v-model:favoriteKeys` and the rail's first star filters to them; pressing the active rail button
  again shows every model. The star sits beside the row's button (a button cannot hold one). The
  bar under the columns is a `footer` slot, since speed and Ultracode are product choices.
- Model picker on phones (2026-11-25, owner request with screenshots of a mobile agent app's
  model sheet and a mobile chat composer): icon-only trigger and a bottom sheet with provider
  sections, since the popover's side rail does not fit a phone; it reuses `Dialog`.
- Access picker (2026-11-25, same request): the access mode is its own part, not a `ContextPicker`,
  because a context can be cleared and an access mode always has one value. Its modes are an
  icon-only `ToggleGroup`, so arrow keys move the choice and the description under it follows the
  choice on every input, touch included, instead of a hover preview.
- Narrow composer (2026-11-27, R1-L8-1, roadmap 1.19): in a box under 32 rem the closed model
  picker is its icon and chevron, as on a phone, instead of "Azion Auto Medium". The full
  trigger needs about 250 px beside the 160 px text minimum, more than the 420 px a medium
  drawer gives, so the controls fell onto a second row. A shorter label ("Auto") only fits the
  sample's shortest model; a longer name would wrap again. The panel it opens is unchanged.

## Spec review

Second-agent review (`spec-reviewer` checklist), 2026-11-17. Verdict on the first draft: return,
with nine findings, all folded into this version: frontmatter and review section; the export and
`typesVersions` move stated; the Usage handler no longer shadows `files` and defines its voice
handler; `ModelSelect` / `ContextSelect` renamed to `ModelPicker` / `ContextPicker`; Purpose names
the `end` slot; the empty and unmatched states of the pickers, the absence of `loading` / `readonly`,
and the other dictation errors stated; focus moves to the text area when the focused Submit / Stop /
voice control swaps; dictation uses a changing name, not `aria-pressed`; gzip budgets declared;
the wrapping rows explained. Tokens, right-to-left, internationalization and reuse passed.

spec_version 7 (`queueable`), second-agent review 2026-11-19: returned with two findings, both
folded in: the Focus bullet now covers Stop and Submit side by side, and Responsive keeps the pair
together at the inline end. Naming, reuse, states, internationalization, right-to-left, tokens and
performance passed.

spec_version 14 (`disabledReason`), second-agent review 2026-12-05: returned with seven findings,
all folded in: the `disabled` row says the text area stays focusable with a reason, the States
line speaks of a `readonly` prop, the ARIA bullet lists the reason first among the descriptions,
the Tokens table has the reason line, the decision says why it departs from CODE_QUALITY § 3.9,
and Usage points to the prop. Naming, focus, internationalization, right-to-left and examples
passed.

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

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
