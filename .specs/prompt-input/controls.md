# PromptInput: toolbar controls

Part of [`.specs/prompt-input.md`](../prompt-input.md), in its Sub-components section. The checksum there covers this file.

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
  (aligned to the end; `large` with providers or modes, `medium` otherwise). The panel
  holds an optional vertical provider filter rail (`providers`, named `Providers`), a search input
  (`Search models`), a scrollable list of model rows and, with `modes`, a 176 px
  settings column. A row is a full-width ghost `Button` (`aria-pressed`, provider icon, label,
  check on the chosen model, which carries `data-autofocus`) followed by a star `IconButton`
  (`aria-pressed`, a lazy `Tooltip`) that toggles the model in `favoriteKeys` and shows on row
  hover or focus, on a coarse pointer and while starred, then the shortcut or the muted
  description. Rows are 32 px (44 px on a coarse pointer) with a 2 px gap between their fills;
  `Ctrl+D` (`Cmd+D` on a Mac) on a focused row stars it and announces the change, and is dropped
  with the keyboard shortcuts. The rail's first button filters to the favorites (`No favorites
  yet. Star a model to keep it here.` when none), a provider button to that provider, with a 2 px
  `--primary` bar on the active one; pressing it again shows every model; a search with no match
  reads `No matches`. The settings column shows the mode label with the model's whole name
  under it (it wraps, never cut), then one row per mode (label, check on the chosen one). With the
  `footer` slot the panel ends in a bar under its columns (`border-t`, wraps; its last control sits
  at the inline end), for the answer's own settings: a speed `ToggleGroup`, a pressed `Button` and
  `PromptInput.AccessPicker`. The panel stays
  open on a choice; Escape or an outside click closes it. In a composer narrower than 552 px the
  trigger is a small icon-only `IconButton` (the model's icon) that opens a `Dialog`, loaded on
  first open: `Favorites`, then one section per provider, the modes as a `ToggleGroup`,
  the `footer` slot, and the search in its footer.
  With no `models` the control is disabled; a `v-model` that matches no model shows `Model`, and a
  mode that matches none shows no mode label.
  - Props: `models?: PromptInputMenuOption[]` (default `[]`); `providers?: PromptInputMenuOption[]` (default `[]`: optional provider rail at the inline start and the sections of the dialog); `modes?: PromptInputMenuOption[]` (default `[]`); `modeLabel?: string` (default `''`: empty uses `Mode`; the mode column's label, such as `Thinking Level` or `Effort`).
  - v-model: `v-model` `string` (default `''`; emits `update:modelValue`): the model; `v-model:mode` `string` (default `''`; emits `update:mode`); `v-model:favoriteKeys` `string[]` (default `[]`; emits `update:favoriteKeys`): the starred models' values, in the order they were starred.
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
