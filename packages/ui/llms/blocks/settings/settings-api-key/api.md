# SettingsApiKey API (`settings/settings-api-key`)

> The sections of [SettingsApiKey](../settings-api-key.md) this page holds in full: Building blocks.

## Building blocks

### A. Page heading — `PageHeader` (required)

A `PageHeader` at `size="small"` opens the form column (`layout-column-form`) with the page name (`title`) and one sentence of purpose (`description`). Its `title-id` names the page `section` through `aria-labelledby`. No actions in the heading: each provider row carries its own.

### B. Provider sections — `Subheader`, `Card`, `Item` (required)

One section per group, spaced by `--layout-section-gap`. A `Subheader` (an `h2`) gives the group title and its sentence; each row carries its own status, so the section adds no count. Under it, a flush `Card :padded="false"` holds an `Item.List` named by the group title, inside an `@container` so each row lays out by the card's width, not the window's.

### C. Provider row — `Item`, `StatusIndicator`, `Button`, `DropdownMenu`, `IconButton` (required)

Each row (`parts/provider-row.vue`) starts with the provider's colour logo in a 40 px tile, then its name and, once a key is saved, a `StatusIndicator` beside the name in a `role="status"` region: Connected, Key rejected, Testing (spinning) or Not tested. A one-sentence description of what the key unlocks follows; a rejected key says so only through its status, with no extra message. A saved key shows its masked tail in the code face on a quiet `--bg-hover` fill with a hairline border and a 4 px `--radius` corner (in a `bdi` with `dir="ltr"`, so its dots and characters keep their order in right-to-left) and `Added <date>`: at the end of the row when the card is at least 32 rem wide, and on a line under the description when it is narrower, so a phone keeps the description on the full row width. A row with a saved key ends in an outlined ellipsis `IconButton` (`<provider> key options`) that opens a `DropdownMenu`: Test key (locked while a test runs) and Replace key, then Remove key in its own last group with `severity="danger"`. A row with no key offers an outline Add key `Button` (`Add <provider> key`) instead, at the end of the row on a wide card and under the description on a narrow one. A rejected key also shows an outline Replace key `Button` (`Replace <provider> key`): before its options button on a wide card, under the key details on a narrow one. A refused key is fixed by replacing it, so the fix sits on the row.

### D. Key drawer — `Drawer`, `DrawerTitle`, `DrawerDescription`, `Alert`, `Field`, `PasswordInput`, `Button` (required)

Add key and Replace key open a medium `Drawer` at the end side (`parts/key-drawer.vue`; an edit happens in a drawer, never in a dialog) titled `Add <provider> key` or `Replace <provider> key`, with the provider's logo and, for a replacement, the masked tail it replaces. Its one field is a required `PasswordInput` in the code face (`monospace`) with its reveal toggle and `autocomplete="off"`, labelled `API key`, with the storage note as its description; it starts empty, is never filled from a saved key, and takes focus when the drawer opens. Submitting an empty field emits nothing: the field turns `invalid`, the error `Enter an API key.` is tied to it and focus stays in it. The footer holds Cancel (outline) and Save key or Replace key (primary, with its `Kbd`), which spins while `loading`; `⌘ Enter` (`Ctrl Enter` off Apple) submits from the field; the field and Cancel lock and the drawer cannot be dismissed, and hides its close button, while the save runs. Closing it with a key typed asks first through `useLeaveGuard` (Keep editing or Discard). A failed save keeps the drawer open with the typed key and a small danger `Alert` above the field: `The key wasn't saved.` with the message; the next drawer opens without it. Once the save lands (`loading` turns false with no `error`), the drawer closes, the typed key clears and focus moves to the row's options button.

### E. Load failure — `Alert`, `Card`, `EmptyState` (when `loadError` is set)

`loadError` replaces the sections and fails by status: a 401 or 403 shows a flush `Card` with a lock `EmptyState` (`You don't have access to integration keys`), a 404 or 410 a search `EmptyState` (`Integration keys not found`), and anything else a danger `Alert` with the message and Try again, which emits `retry`. Pass a message or a `ResourceError` (`{ status, message }`).

### F. Remove confirmation — `ConfirmDialog` (required)

Remove key opens a `variant="danger"` `ConfirmDialog` that names the provider and says what stops working; Remove key confirms and emits `remove`, Cancel returns focus to the row's options button. The key stays saved until your page takes its entry out of `savedKeys`: the dialog stays open while `deleting` is set, and shows `deleteError` in a danger `Alert` so the person can try again. Once the app has removed the key (its entry leaves `savedKeys`), focus moves to the row's Add key button.
