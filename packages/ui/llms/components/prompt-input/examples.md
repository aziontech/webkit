# Prompt Input examples

> Every example of [Prompt Input](../prompt-input.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Statuses](#statuses) · [States](#states) · [Content](#content) · [Behavior](#behavior)

## Default

Use as the composer of a full assistant: attach files (pick, drop or paste), dictation, a voice-conversation control that becomes Submit once there is something to send, the model picker beside the microphone, and a row under the box with a project picker, files, plugins and a desktop-app link. The model panel filters by provider or favorites from its rail, searches, stars a model (Ctrl+D or Cmd+D) and sets the thinking level; its foot holds the speed, the Ultracode button and the access mode. Under 552px of width the model button shows its icon alone and opens a dialog. The row scrolls instead of wrapping. Enter submits, Shift+Enter adds a line.

File: `examples/prompt-input/default.vue`

## Statuses

### Streaming

Use `status="streaming"` while the response is generated: the Submit control becomes Stop, and the reader can keep typing but cannot send until it ends or they stop it. After a submit the composer is `pending` first, with the same Stop, until the first tokens arrive.

File: `examples/prompt-input/streaming.vue`

## States

### Disabled

Use while the assistant is unavailable: `disabledReason` shows why under the box and keeps the text area focusable and described by it, while the voice control and every composed part are disabled.

File: `examples/prompt-input/disabled.vue`

## Content

### Attachments and actions

Use when the reader may send files with the prompt: `v-model:files` with `accept`, `maxFiles` and `maxFileSize`. Picked, dropped or pasted files appear on one line as tokens with a thumbnail, a truncated name and the size or upload progress, and the line scrolls when it runs out of room. A failed upload shrinks to its icon with a danger border, keeps the message in its tooltip and accessible description, and blocks Submit until it is removed; files past the limits are refused with the reason under the box and through `reject`.

File: `examples/prompt-input/attachments-and-actions.vue`

### Model picker

Use `PromptInput.ModelPicker` with its `footer` slot when the model panel needs settings of its own: providers on the rail, a favorite, a description instead of a shortcut, and a speed choice, a pressed button and `PromptInput.AccessPicker` with its own `title` in the footer. The composer starts at `minRows` 2 and grows to `maxRows` 6; its footer holds `PromptInput.ContextPicker` to choose the project.

File: `examples/prompt-input/model-picker.vue`

## Behavior

### Character limit

Use `maxLength` when the model or the channel takes a limited prompt, here 280 characters: the counter appears once the prompt reaches 80% of it (224 characters) and shows how many are used, and over the limit the frame and counter turn danger and Submit disables. A short prompt shows no counter.

File: `examples/prompt-input/character-limit.vue`

### Shortcut menus

Use `menus` when the reader may run commands or point at resources, here `/` for commands and `@` for resources: typing a trigger at the start of a word opens a filtered list above the input (arrows, Enter or Tab, Escape); a choice inserts `@checkout-web` and adds it to `v-model:references`, shown as removable chips; `submit` receives the text and the references still in it.

File: `examples/prompt-input/shortcut-menus.vue`

### Queue

Use `queueable` when the reader may send more while a response streams: Stop and Submit sit side by side, and Enter or Submit adds the prompt to the `PromptQueue` above the composer, where the reader can remove it before it is sent.

File: `examples/prompt-input/queue.vue`
