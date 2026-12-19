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

> The composer of a generative AI chat (ChatGPT, Claude.ai and Gemini composers, AI Elements PromptInput, Cloudscape prompt input): a text area that grows with the prompt up to `maxRows`, a toolbar under it, files attached by a button, by dropping them on the box or by pasting them, a model and mode picker, dictation, a voice-conversation control that stands in for Submit while the prompt is empty, a Submit control that becomes Stop while a response is generated, a secondary row under the box (a context picker, tools, links), an optional character limit with a counter, and constraint text under it all.

- Import (dot notation): `import PromptInput from '@aziontech/ui/prompt-input'`
- Root only (tree-shakeable): `import PromptInputRoot from '@aziontech/ui/prompt-input-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [prompt-input.json](prompt-input.json)

How it works, in full: [prompt-input/api.md](prompt-input/api.md#overview).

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
- Set `queueable` only when the owner queues what is sent while a response runs, and shows the queue (`PromptQueue` above the composer) so the reader can remove a prompt before it is sent.
- Clear `v-model` and `v-model:files` in the `submit` handler and keep focus in the input.
- Use `maxLength` only when the backend has a limit; the counter is the warning, and it stays hidden until the prompt reaches 80% of the limit, so a resting composer shows no number.
- Default to the full composer in blocks and new AI surfaces (`PromptInput.AttachButton` in `actions`, `PromptInput.ModelPicker` and `PromptInput.DictateButton` in `end`, `voice`, `PromptInput.ContextPicker` in `footer`, the tools in one place only, the "+" menu (`PromptInput.AttachButton` with `tools`) or `PromptInput.Tools` in `footer`, never both, since each lists the enabled tools as chips, and the disclaimer in `hint`); omit a control only when the product explicitly does not offer that capability. Attach goes first at the inline start; model, dictate and Submit at the inline end, in that order; the secondary row holds what is not about this prompt (where the chat lives, the tools, a link to the desktop app).
- Show the upload state on each file (`loading`, `progress`, `error`); Submit waits for them.
- Set `voice` only when the product has a voice conversation; Submit replaces it as soon as there is something to send.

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

Props, events and slots, with their types and defaults: [prompt-input/api.md](prompt-input/api.md).

- Props: `placeholder`, `ariaLabel`, `maxLength`, `minRows`, `maxRows`, `status`, `disabled`, `disabledReason`, `menus`, `accept`, `maxFiles`, `maxFileSize`, `voice`, `voiceActive`, `queueable`, `modelValue`, `references`, `files`
- Events: `submit`, `stop`, `voice-start`, `voice-end`, `reject`
- Slots: `attachments`, `actions`, `end`, `footer`, `hint`

### Parts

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

In full on the API page: [prompt-input/api.md](prompt-input/api.md#right-to-left).

## Responsive

In full on the API page: [prompt-input/api.md](prompt-input/api.md#responsive).

## Internationalization

In full on the API page: [prompt-input/api.md](prompt-input/api.md#internationalization).

## Examples

8 examples: Default, Streaming, Disabled, Attachments and actions, Model picker, Character limit, Shortcut menus, Queue. Each one with its summary and code: [prompt-input/examples.md](prompt-input/examples.md).
