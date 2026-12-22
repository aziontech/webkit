---
title: "Prompt Input"
description: "The composer of a generative AI chat (ChatGPT, Claude.ai and Gemini composers, AI Elements PromptInput, Cloudscape prompt input): a text area that grows up to `maxRows` over a toolbar, files attached by a button, a dr…"
import: "@aziontech/ui/prompt-input"
structure: composition
stability: ga
url: https://design.azion.run/components/prompt-input
md_url: https://design.azion.run/components/prompt-input.md
json_url: https://design.azion.run/components/prompt-input.json
---

# Prompt Input

> The composer of a generative AI chat (ChatGPT, Claude.ai and Gemini composers, AI Elements PromptInput, Cloudscape prompt input): a text area that grows up to `maxRows` over a toolbar, files attached by a button, a drop or a paste, a model and mode picker, dictation, a voice control in place of Submit while the prompt is empty, Submit that becomes Stop while a response is generated, a secondary row (context, tools, links), an optional character limit with a counter, and constraint text under it all.

- Import (dot notation): `import PromptInput from '@aziontech/ui/prompt-input'`
- Root only (tree-shakeable): `import PromptInputRoot from '@aziontech/ui/prompt-input-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [prompt-input.json](prompt-input.json)

How it works, in full: [prompt-input/api.md](prompt-input/api.md#overview).

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

## When to use

- The input of any conversation with the generative AI assistant.
- A single "Ask about this page" box that opens a conversation.

## When not to use

- A text field in a form: `textarea` inside `field`.
- Search over a list: `input` with a search icon or `property-filter`.
- A command palette: `command`.
- A file upload form: `file-dropzone` with `file-token-group` in a `field`.

## Do

- Placeholder: a suggested question without end punctuation (`Ask a question`), never the only instruction (it disappears on typing). Disclaimer and shortcuts go in `hint`; why it is disabled goes in `disabledReason`, not the placeholder or `hint`.
- Set `status` from the request so Submit turns into Stop; wire `stop` to abort it. Clear `v-model` and `v-model:files` in the `submit` handler; keep focus in the input.
- Set `queueable` only when the owner queues prompts sent during a response and shows it (`PromptQueue` above the composer) so the reader can remove one before it sends.
- Set `maxLength` only when the backend has a limit; the counter is the warning.
- Default to the full composer in blocks and new AI surfaces, omitting only what the product explicitly does not offer: `PromptInput.AttachButton` in `actions` (first at the inline start); `PromptInput.ModelPicker` then `PromptInput.DictateButton` in `end` (then Submit, at the inline end); `voice`; `PromptInput.ContextPicker` in `footer`; the disclaimer in `hint`. Tools go in the "+" menu (`PromptInput.AttachButton` with `tools`) or `PromptInput.Tools` in `footer`, never both (each shows enabled tools as chips). `footer` holds what is not about this prompt (where the chat lives, tools, a desktop-app link).
- Show each file's upload state (`loading`, `progress`, `error`).
- Set `voice` only when the product has a voice conversation.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `state` is now `status`; values: `submitted` → `pending`.

## Related

- [textarea](textarea.md): the form control; the composer has no visible label and submits on Enter.
- [conversation](conversation.md): the log above it; only the log scrolls.
- [suggestion-group](suggestion-group.md): prompts the reader can send without typing.
- [file-token-group](file-token-group.md): a form's or dropzone's file list; the composer draws its own one-line files but takes its item type (`FileTokenGroupItem`) and `fileTokenGroup` messages.
- [file-dropzone](file-dropzone.md): a page-wide drop target; the composer box is its own.
- [dropdown-menu](dropdown-menu.md): opened by the context picker, the tools and the "+" menu.
- [popover](popover.md): what the model picker and the access picker open.
- [select](select.md) (`variant="ghost"`): a plain single choice the app adds to the toolbar.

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
| `v-model` | `string` | `''` | `update:modelValue` | The prompt (`defineModel`); the owner clears it on `submit`. |
| `v-model:references` | `PromptInputReference[]` | `[]` | `update:references` | Added by the menus, shown as removable chips above the text; removing one also removes its `<trigger><label>` text. |
| `v-model:files` | `PromptInputFile[]` | `[]` | `update:files` | Removable tokens above the text; accepted picks, drops and pastes append `{ file }`; the owner adds `loading`, `progress`, `error` while uploading and clears the list on `submit`. |

## States

- `data-status` mirrors `status`; `data-disabled`; `data-invalid` over `maxLength`; `data-dragging` on the box while files are dragged over it (only with an `AttachButton`).
- `data-multiline` on the root and the box while stacked (text on its own row; absent, the single bar): the prompt took a second line (until cleared), `minRows` is above 1, or files, references, the `attachments` slot or an `AttachButton` tool chip show. An open shortcut menu never stacks it, so typing `/` or `@` never moves the text or adds a line.
- `ready`: Submit (primary `IconButton`, medium, `az az-arrow-up`), disabled with nothing to send, over the limit, a file loading or failed, or `disabled`. With `voice` and nothing to send (no text, no files), Start voice conversation (secondary, `az az-audio-lines`) replaces it; with `voiceActive` and nothing to send, End voice conversation (primary, `az az-x`) does, and `PromptInput.DictateButton` is disabled with `az az-microphone-off`.
- `pending` / `streaming`: Stop (secondary `IconButton`, `az az-stop-fill`) replaces Submit; Enter does nothing. With `queueable` and something to send, Submit (primary) shows after Stop at the inline end and Enter and Submit emit `submit` as in `ready`; otherwise only Stop, never the voice control.
- Near the limit (80% of `maxLength` or more): the `n/max` counter shows before Submit and describes the text area; below 80% it is not rendered.
- Rejected files: a danger line under the box says how many were not added and why (type, size or count: the `rejected*` keys), also announced through `useAnnouncer`; cleared by the next accepted file, a removal or a submit.
- Dictating (`DictateButton`, named for what pressing does, `Dictate` then `Stop dictation`, no `aria-pressed`; not rendered without browser speech recognition): a secondary `IconButton` (`az az-stop-fill`); `useAnnouncer` reads `Listening` on start and `Dictation stopped` (or `Microphone access is blocked`, or `Dictation stopped. Try again`) on end.
- Disabled with a reason (`disabled` and `disabledReason`): the reason shows under the box in `--text-muted` (`data-testid` `__disabled-reason`); the text area is `aria-disabled="true"` and `readonly`, not `disabled`, so it stays in the tab order described first by the reason; typing, paste, drop, Enter and the menus do nothing; Submit, the voice control and every slot control are natively disabled. Without a reason, `disabled` disables the text area natively.
- No `loading` or `readonly` prop: upload state is per file (`v-model:files`), an unusable composer is `disabled`, read-only only with a `disabledReason`.
- Shortcuts off (`ConfigProvider` `keyboardShortcuts` `false`): the model picker shows an option's `description`, not its `shortcut` hint. `Enter` and the menu triggers (the composer's own keys) still work.

## Accessibility

- Keyboard map: `Enter` submits on a fine pointer (while a response runs only with `queueable`) and adds a line on a coarse pointer (a phone keyboard), where Submit sends; `Shift+Enter` new line; IME composition (`isComposing`, or between `compositionstart` and `compositionend`) never submits. `Tab` order: attachments, toolbar start, toolbar end, Submit / Stop / voice, then the footer row (the focused control scrolls into view).
- Favorites key: on a focused model row, `Ctrl+D` (`Cmd+D` on a Mac) stars or unstars the model, announced through `useAnnouncer` (`Terra 6.1 added to favorites`); `preventDefault` stops the browser bookmark. The row has `aria-keyshortcuts` (`Control+D` / `Meta+D`) only while keyboard shortcuts are on; with `keyboardShortcuts` `false` the key is not handled, the attribute is dropped, and the star button is the way.
- Shortcut menus (`menus`): a trigger typed at the start of a word opens a listbox with up to eight matches. Focus stays in the text area, with `aria-autocomplete="list"` while `menus` is set (a `textarea` cannot take `role="combobox"` or `aria-expanded`), `aria-controls` on the list, `aria-activedescendant` on the highlighted option, the triggers in `aria-keyshortcuts`. `ArrowDown`/`ArrowUp` move, `Enter` or `Tab` choose; `Shift+Tab` closes the list and moves focus back without choosing; `Escape` closes it and it stays closed for that word, opening again on the next trigger; Enter does not submit while it is open. `useAnnouncer` reads `3 suggestions` or `No matches`. References are a list named `References` of removable `Chip`s.
- Files: a `list` named `Files`; each remove button is named `Remove <name>` (`Cancel upload of <name>` while uploading) and described by the file's error or warning. The drop panel is `aria-hidden`; the attach button is the keyboard path.
- The "+" menu (`AttachButton` with `tools`, trigger named `Attach files`) and the context and tools pickers open a `DropdownMenu` (arrows, typeahead, `Escape`, focus return): Camera, Photos and Files are `menuitem`s opening the system picker, a context a `menuitemradio`, a tool a `menuitemcheckbox` that keeps the menu open. Enabled tools: a list named `Enabled tools` of removable `Chip`s.
- Model picker: a `Popover` (a `Dialog` on a phone); trigger with `aria-haspopup="dialog"`, named `Model: <model>, <mode>` (`Model: <model>` with no mode). Focus starts on the chosen model (`data-autofocus`); `Tab` moves through the rail (group `Providers`), the search, the model rows (`button` with `aria-pressed`) and their stars, the modes and the switches; `Enter` or `Space` chooses; `Escape` closes and returns focus to the trigger. The mode list is named by the mode label, described by `modeDescription`. When unstarring removes the row in focus (the Favorites section of the dialog, or the panel filtered to favorites), focus moves to the same control of the row now in its place, else the last row, else that model's star in its provider section, else the search field. Stars, shown while focused, are `aria-pressed` buttons named `Add to favorites: Gemini 4 Neon` (`Remove from favorites: <model>` once starred).
- Access picker: trigger named `Permissions: <mode>` (`Permissions` while no mode is chosen); the modes are a `radiogroup` named by the title, each radio by its visually hidden label; `useAnnouncer` reads a change's label and description.
- Focus: Submit, Stop, Start and End voice conversation are named icon buttons sharing one place; a busy `queueable` composer shows Stop and Submit as two named tab stops, Stop first (the owner announces the queued prompt through `PromptQueue`; the composer adds no live region). When the focused control is swapped, removed or disabled (the owner clears the prompt after a submit, hiding a queue Submit; a request or a voice conversation starts or ends; a file, a reference or a tool chip is removed), focus moves to the text area, not the page.
- ARIA: the `<textarea>` is named by `aria-label` (no visible label, as Cloudscape allows beside an action button), described by the disabled reason, the counter and the hint (each while shown, in that order). The disabled reason is not announced when it appears (the app announces availability changes if needed).

## Right-to-left

- Layout: logical utilities; actions and the footer row at the inline start, the end slot and Submit at the inline end (`ms-auto` when stacked).
- Icons: the arrow-up, stop-fill, plus, microphone, microphone-off, audio-lines, folder, wrench, camera, image, paperclip and chevron glyphs are not mirrored.
- Keyboard: the shortcut menu's arrows (open menu only) are vertical, so not mirrored; the pickers' arrows come from `DropdownMenu`, the model panel uses `Tab`.
- User data: the text area follows the document direction, mixed prompts the browser's bidi; file names render in a `<bdi>`. The scrolling rows fade on their logical edges (`to left` under `rtl`).

## Responsive

- Container queries (root `@container/prompt-input`, box `@container/prompt-input-box`): below a 752 px composer (`@max-2xl/prompt-input`) the toolbar folds into the stacked grid and the model picker turns icon-only and opens a dialog; from 752 px the toolbar is one row, model picker at its inline end. It reads the composer's width, not the viewport (a drawer narrows it), in CSS, so server and client HTML match.
- Footer row: never wraps; it scrolls sideways (no scrollbar) and fades the edge with more to show (`--prompt-input-fade-start`, `--prompt-input-fade-end`, measured on scroll and resize, at most 24 px each), so no control (model picker included) sits alone on a second row (checked from 320 to 1280 px in 20 px steps). Hidden controls are reached by `Tab` or touch or trackpad scroll.
- Narrow: Submit stays at the inline end (a busy `queueable` Stop and Submit together, never wrapping apart); wrapped text stacks the composer to the full width.
- Shortcut menu (`/`, `@`): opens above the box, or below when the space above in the visible viewport (on-screen keyboard excluded) is shorter than the list and the space below larger; the list carries `data-side="top|bottom"`.
- Height: a resize observer (released on unmount) remeasures the text area when its width changes, so a pane that starts near zero width settles to one row.
- Touch: `enterkeyhint="send"` on a fine pointer, `enterkeyhint="enter"` on a coarse one (Enter adds a line); 44 px coarse-pointer targets include menu rows and the queue Stop and Submit.
- Model list rows: the name keeps its width; the muted description takes the rest (`flex-[100_100_0%]`, at most `max-w-36`) and truncates first.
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

- Borrowed from `FileTokenGroup`: `fileTokenGroup.label` (`Files`), `fileTokenGroup.remove` (`Remove {name}`), `fileTokenGroup.cancelUpload` (`Cancel upload of {name}`) and `fileTokenGroup.uploadProgress` (`{percent}%`).
- Joined names (the model and access triggers, the stars, the favorites announcement) are templates with placeholders, never concatenations, so a language can reorder them.
- Formatting: counts through `Intl.NumberFormat` (`t()`); the size limit through `formatFileSize` from `useLocale`.
- Dictation listens in `lang`, else the provider locale.

## Examples

8 examples: Default, Streaming, Disabled, Attachments and actions, Model picker, Character limit, Shortcut menus, Queue. Each one with its summary and code: [prompt-input/examples.md](prompt-input/examples.md).
