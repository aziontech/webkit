---
title: "Prompt Input"
description: "The composer of a generative AI chat (ChatGPT, Claude.ai and Gemini composers, AI Elements PromptInput, Cloudscape prompt input): a text area that grows with the prompt up to `maxRows`, a toolbar under it, files attac…"
import: "@aziontech/ui/prompt-input"
structure: composition
stability: ga
url: https://design.azion.run/components/prompt-input
md_url: https://design.azion.run/components/prompt-input.md
json_url: https://design.azion.run/components/prompt-input.json
---

# Prompt Input

> The composer of a generative AI chat (ChatGPT, Claude.ai and Gemini composers, AI Elements PromptInput, Cloudscape prompt input): a text area that grows with the prompt up to `maxRows`, a toolbar under it, files attached by a button, by dropping them on the box or by pasting them, a model and mode picker, dictation, a voice-conversation control that stands in for Submit while the prompt is empty, a Submit control that becomes Stop while a response is generated, a secondary row under the box (a context picker, tools, links), an optional character limit with a counter, and constraint text under it all. Enter submits on a fine pointer; Shift+Enter adds a line; on a coarse pointer (a phone keyboard) Enter adds a line and Submit sends; an IME composition never submits. It is controlled: the owner holds the text and the files, receives `submit` with the trimmed prompt, its references and its files, and clears them. While `status` is `pending` or `streaming` the reader can keep typing the next prompt, but cannot submit it until the response ends or they press Stop. With `queueable` the owner keeps a queue of prompts to send after the response (TanStack AI `useChat` queues a `sendMessage` made while it streams): Submit then stays beside Stop, and Enter or Submit sends the next prompt into that queue while Stop still ends the response. The anatomy is composed by the app: the root draws the box, the text area, Submit / Stop / voice and the file tokens; the controls the app wants (attach, dictate, model, context, tools) are sub-components it places in the `actions`, `end` and `footer` slots. Each reads the composer through `provide` / `inject`, so the app wires nothing but its own values. At rest it is one floating bar (Attach `+`, the text, the `end` controls, Submit, voice or Stop) on a translucent raised surface with a shadow and a backdrop blur, so a thread can scroll under it. A second line, attached files or references, or an open shortcut menu stack it into two rows (text on its own row) until the prompt is cleared.

- Import (dot notation): `import PromptInput from '@aziontech/ui/prompt-input'`
- Root only (tree-shakeable): `import PromptInputRoot from '@aziontech/ui/prompt-input-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [prompt-input.json](prompt-input.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

## When to use

- The input of any conversation with the generative AI assistant.
- A single "Ask about this page" box that opens a conversation.

## When not to use

- A text field in a form: `textarea` inside `field`.
- Search over a list: `input` with a search icon or `property-filter`.
- A command palette: `command`.
- A file upload form: `file-dropzone` with `file-token-group` in a `field`.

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

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `state` is now `status`; values: `submitted` → `pending`.

## Related

- [textarea](textarea.md): the form control; this one has no visible label and submits on Enter.
- [conversation](conversation.md): the log above it; only the log scrolls.
- [suggestion-group](suggestion-group.md): prompts the reader can send without typing.
- [file-token-group](file-token-group.md): the list of files in a form or a dropzone; the composer does not render through it (its own one-line files part, see Decisions), but takes its item type (`FileTokenGroupItem`) and its `fileTokenGroup` messages.
- [file-dropzone](file-dropzone.md): the drop target for a page-wide drop; the composer box is its own drop target.
- [dropdown-menu](dropdown-menu.md): what the context picker, the tools and the "+" menu open.
- [popover](popover.md): what the model picker and the access picker open (a `dialog` on a narrow composer for the model picker).
- [select](select.md) (`variant="ghost"`): a plain single choice the app adds to the toolbar itself.

## API

### Props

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

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `submit` | `(event: MouseEvent \| KeyboardEvent, payload: { value: string; references: PromptInputReference[]; files: PromptInputFile[] })` |  |
| `stop` | `(event: MouseEvent)` |  |
| `voice-start` | `(event: MouseEvent)` |  |
| `voice-end` | `(event: MouseEvent)` |  |
| `reject` | `(event: Event, payload: { files: File[]; reason: PromptInputRejectReason })` |  |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `attachments` | — | Attached context the app draws itself, above the text, before the file tokens and the references. |
| `actions` | — | Controls at the inline start of the bar (`PromptInput.AttachButton`); inside a `fieldset` disabled with the input. |
| `end` | — | Controls at the inline end of the bar, before Submit (`PromptInput.ModelPicker`, `PromptInput.DictateButton`); disabled with the input. |
| `footer` | — | A secondary row under the bar (`PromptInput.ContextPicker`, `PromptInput.Tools`, links); one line that never wraps and scrolls sideways with faded edges when its controls do not fit; disabled with the input. Optional: for the single-bar look, place the pickers in `actions` / `end` instead. |
| `hint` | — | Constraint text under everything; referenced by `aria-describedby`. |

### Parts

Props, events and slots of each part: [prompt-input/api.md](prompt-input/api.md).

- `PromptInput.AttachButton`: `@aziontech/ui/prompt-input-attach-button`
- `PromptInput.DictateButton`: `@aziontech/ui/prompt-input-dictate-button`
- `PromptInputModelPicker`: `@aziontech/ui/prompt-input-model-picker`
- `PromptInputContextPicker`: `@aziontech/ui/prompt-input-context-picker`
- `PromptInputAccessPicker`: `@aziontech/ui/prompt-input-access-picker`
- `PromptInputTools`: `@aziontech/ui/prompt-input-tools`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `string` | `''` | `update:modelValue` | The prompt being written, via `defineModel`. The owner clears it in its `submit` handler. |
| `v-model:references` | `PromptInputReference[]` | `[]` | `update:references` | What the prompt references, added by the menus and shown as removable chips above the text; removing a chip also removes its `<trigger><label>` text. |
| `v-model:files` | `PromptInputFile[]` | `[]` | `update:files` | The attached files, shown as removable tokens above the text. Accepted picks, drops and pastes are appended as `{ file }`; the owner adds `loading`, `progress`, `error` while it uploads them and clears the list in its `submit` handler. |

## States

- `data-status` mirrors `status`; `data-disabled`; `data-invalid` while over `maxLength`; `data-dragging` on the box while files are dragged over it (only with an `AttachButton`).
- `data-multiline` on the root and the box while the composer is stacked (text on its own row): the prompt took a second line (kept until it is cleared), `minRows` is above 1, files, references, the `attachments` slot or a turned-on tool chip of the `AttachButton` are shown. An open shortcut menu does not stack it, so typing `/` or `@` never moves the text or adds a line. Absent, it is the single bar.
- `ready`: Submit (primary `IconButton`, large, `az az-arrow-up`), disabled while there is nothing to send, the prompt is over the limit, a file is loading or failed, or `disabled`. With `voice` and nothing to send (no text, no files), Start voice conversation (secondary `IconButton`, `az az-audio-lines`) takes its place. While `voiceActive` is `true` and there is nothing to send, End voice conversation (primary `IconButton`, `az az-x`) takes its place and `PromptInput.DictateButton` is disabled with `az az-microphone-off`.
- `pending` / `streaming`: Stop (secondary `IconButton`, `az az-stop-fill`) replaces Submit; Enter does nothing.
- `pending` / `streaming` with `queueable`: Stop stays, and Submit (primary, after Stop at the inline end) shows beside it while there is something to send; Enter and Submit emit `submit` as in `ready`. With nothing to send only Stop shows, and the voice control never does.
- Near the limit (the prompt holds 80% of `maxLength` or more): the `n/max` counter shows before Submit and the text area is described by it; below 80% it is not rendered.
- Rejected files: a danger line under the box says how many were not added and why (`not an accepted type`, `larger than 10 MB`, `up to 3 files`), also announced through the page's one polite live region (`useAnnouncer`); it clears on the next accepted file, a removal or a submit.
- Dictating (`DictateButton`): the control is a secondary `IconButton` named `Stop dictation` (`az az-stop-fill`); a polite status reads `Listening` when it starts and `Dictation stopped` (or `Microphone access is blocked`, or `Dictation stopped. Try again`) when it ends.
- Disabled with a reason (`disabled` and `disabledReason`): the reason shows under the box in `--text-muted` (`data-testid` `__disabled-reason`); the text area is `aria-disabled="true"` and `readonly` instead of `disabled`, so it stays in the tab order and the reason is its first description; typing, paste, drop, Enter and the menus do nothing; Submit, the voice control and every control in the slots' rows stay natively disabled, so the text area is the one place that explains it. Without a reason, `disabled` disables the text area natively.
- No `loading` or `readonly` prop on the composer: upload state is per file (`v-model:files`), a composer that cannot be used is `disabled`, and the text area is read-only only as part of `disabled` with a `disabledReason`.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, the model picker does not draw an option's `shortcut` hint (its `description` shows instead). `Enter` still sends, and a menu trigger typed at the start of a word still opens its menu: they are the composer's own keys, not shortcuts.

## Accessibility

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
- Model picker favorites: each star is a `button` with `aria-pressed`, named with its model (`Add to favorites: Gemini 4 Neon`; `Remove from favorites: <model>` once starred), reachable by `Tab` and shown while focused. The rail group is `Providers`.
- Model picker on a phone: the trigger is named `Model: <model>, <mode>`; the `Dialog` starts focus on the chosen model.
- Access picker: the trigger is named `Permissions: <mode>`; the modes are a `radiogroup` named by the title, each radio named by its label (visually hidden text); a change announces the chosen label and description through the page's one polite live region (`useAnnouncer`).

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
