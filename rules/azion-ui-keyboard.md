# Rule: keyboard — one set of keys on every console screen

A console screen answers the keyboard the same way everywhere: the same key opens, closes, submits,
saves, searches and lists the shortcuts, on every page. Azion UI components already own the keys
inside them (a `Dialog` traps focus and closes on `Esc`, a `DropdownMenu` moves with the arrows,
`Command` owns `⌘K`). This rule is the contract for the screen around them: where focus lands when
a page opens, what `Esc` means, which shortcuts exist, and what never fires while someone types.
It completes [`azion-ui-accessibility`](./azion-ui-accessibility.md), which covers the keyboard map of
one control.

## The contract

| Moment                                             | Behaviour                                                                                                                                                               |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opening a task (create page, drawer, form dialog)  | Focus lands in the first field.                                                                                                                                         |
| Opening a chat (assistant page, chat drawer)       | Focus lands in the message box, the field the next message is typed in.                                                                                                 |
| Opening a page you browse (list, detail, settings) | Focus lands on the page `h1` (`tabindex="-1"`, no visible ring), so a screen reader announces the page.                                                                 |
| `Esc`                                              | Closes the top layer only: menu, then dialog, then drawer. On a full-page task it means Cancel, through the unsaved-changes guard. On a browse page it does nothing.    |
| `Enter`, `⌘ Enter` (`Ctrl Enter` off Apple)        | `Enter` submits a short single-line form; `⌘ Enter` submits from a textarea, the code editor, a form dialog or drawer and a create page, and its primary shows the key. |
| `⌘ S` (`Ctrl S`)                                   | Saves a page that has a `SaveBar`, and stops the browser's own save.                                                                                                    |
| `⌘ K` (`Ctrl K`)                                   | Opens the command palette (rule [`azion-ui-header-search`](./azion-ui-header-search.md)).                                                                               |
| `/`                                                | Focuses the page's search field, when the page has one.                                                                                                                 |
| `?` (`Shift /`)                                    | Opens the list of every shortcut the current screen offers.                                                                                                             |
| Lists and tables                                   | Arrow keys move between rows, `Enter` opens, `Space` selects, `Delete` asks before it deletes; `→` or `F2` moves into a row's links and buttons, `Esc` back to the row. |
| After an action                                    | Closing returns focus to the trigger; deleting moves focus to the next row, else the previous row, else the list.                                                       |
| Always                                             | A single-key shortcut never fires while typing in a field (`input`, `textarea`, `contenteditable`, a combobox) or with a modifier held.                                 |

`⌘` is the Command key on Apple platforms; everywhere else the same shortcut is `Ctrl`. Write the
shortcut once with the Apple key in code (`meta`) and let `Kbd` print the platform's key: `⌘` on
macOS, `Ctrl` on Windows, Linux and ChromeOS.

## Shortcuts can be turned off

People can turn keyboard shortcuts off, and every shortcut obeys. The Azion Console
stores the choice through the user preferences API and passes it to `ConfigProvider` at the root:

```vue App.vue
<ConfigProvider :keyboard-shortcuts="preferences.keyboardShortcuts">
  <RouterView />
</ConfigProvider>
```

While it is off, nothing below the provider reacts to a shortcut: `/`, `?`, `⌘ K`, `⌘ S`,
`⌘ Enter`, `⌘ B`, the menu commands, the editor and composer shortcuts and every key registered with
`useShortcuts`. Every `Kbd` hint renders nothing, `aria-keyshortcuts` is dropped and the `?` list is
empty. Keys that operate the focused control are not shortcuts and keep working: arrows in a list
or a menu, `Enter` and `Space` on a row or a button, `Enter` in a single-line field, `Esc` closing
the top layer, `Tab`, `Delete` on a closable tab, and the `/` or `@` that opens a menu while you type
in the message box. A nested provider can turn shortcuts off for its subtree, never back on.

## Do

- Put focus in the first field when a task opens. A form `Dialog` or `Drawer` already moves focus
  into its content; on a create page, pass the field's own `focus()` to `useEntryFocus`, which runs
  it once on mount:

  ```vue create-page.vue
  <script setup>
    import Field from '@aziontech/ui/field'
    import Input from '@aziontech/ui/input'
    import PageHeader from '@aziontech/ui/page-header'
    import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
    import { ref } from 'vue'

    const name = ref('')
    const nameEl = ref(null)

    useEntryFocus(() => nameEl.value?.focus())
  </script>

  <template>
    <PageHeader title="Create application" />
    <Field>
      <Field.Label>Name</Field.Label>
      <Input
        ref="nameEl"
        v-model="name"
      />
    </Field>
  </template>
  ```

- On a touch screen, open every page, dialog, drawer and panel without the on-screen keyboard: it
  would cover half of the page before the reader saw it. The reader opens it by tapping a field.
  `useEntryFocus`, `Dialog`, `Drawer`, `Popover`, `Select` and `DropdownMenu` already do this. A
  focus after the reader's own action (the first invalid field after Save) stays, and so does the
  search palette, which opens to be typed in.
- Put focus on the `h1` when a browse page opens, so the page is announced and the next `Tab`
  starts at the top of its content. Under `ConsoleLayout` the page does nothing: the layout focuses
  the new page's first `h1` after every route change, waits for one that renders after a loading
  state, and leaves focus alone when the page took it (a task page focusing its first field). An
  app without `ConsoleLayout` calls `focus()` on the heading itself; the `PageHeader` `h1` already
  carries `tabindex="-1"` and draws no ring (`title-id` gives it an id):

  ```vue list-page.vue
  <script setup>
    import PageHeader from '@aziontech/ui/page-header'
    import { onMounted } from 'vue'

    onMounted(() => document.getElementById('page-title')?.focus({ preventScroll: true }))
  </script>

  <template>
    <PageHeader
      title="Applications"
      title-id="page-title"
    />
  </template>
  ```

- Let `Esc` close one layer at a time. `DropdownMenu`, `Popover`, `Dialog` and `Drawer` share one
  overlay stack and handle `Esc` only while they are on top, so a menu inside a drawer closes the
  menu first.
- Route `Esc` on a full-page task through the same guard as the Cancel button
  (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, or `useUnsavedChanges` for a form no route
  change can leave), so unsaved work is never lost to a key.
- Save with `⌘ S` on a page that has a `SaveBar`: listen to its `save` event, which the bar emits
  on `⌘ S` (`Ctrl S`) after it stops the browser's own save and lists the shortcut under `?`. Save
  only when there are unsaved changes, and show the key on the Save button with `Kbd`:

  ```vue settings-page.vue
  <script setup>
    import Button from '@aziontech/ui/button'
    import Kbd from '@aziontech/ui/kbd'
    import SaveBar from '@aziontech/ui/save-bar'
    import { ref } from 'vue'

    const dirty = ref(true)
    const save = () => {
      dirty.value = false
    }
    const onSaveShortcut = () => {
      if (dirty.value) save()
    }
  </script>

  <template>
    <SaveBar shortcut="meta+s" @save="onSaveShortcut">
      You have unsaved changes.
      <template #actions>
        <Button
          aria-keyshortcuts="Meta+S Control+S"
          @click="save"
        >
          Save
          <Kbd
            meta
            size="small"
            aria-hidden="true"
            >S</Kbd
          >
        </Button>
      </template>
    </SaveBar>
  </template>
  ```

- Submit a form dialog or drawer with `⌘ Enter` (`Ctrl Enter` off Apple). Every `Dialog` or
  `Drawer` that holds a form (fields the person fills and a primary button that submits them)
  binds `meta+enter` to that submit with `useShortcuts` (the form as `element`, inert while it is
  closed, saving or its primary is disabled) and shows the key on the primary button with `Kbd`
  and `aria-keyshortcuts`, as a create page does. A dialog or drawer without a form (a progress
  run, a result, an acknowledgement, a `ConfirmDialog`, a file picker) binds no shortcut and shows
  no hint: its buttons (Hide, Close, Done, Cancel, a confirm) close or confirm it, and `Esc`, which
  closes the top layer, is a key of the layer, never a hint.
- Give a menu action its shortcut through `DropdownMenu.Item`'s `command`: the item prints the
  keycap and runs the same action when the key is pressed.
- Bind `/` to the page's search field, and keep `⌘ K` for the palette the layout already renders.
  `PropertyFilter` and `TableSearch` bind `/` themselves while they are mounted; bind it yourself
  only for another field (`Input type="search"`) with `useShortcuts`.
- Register every shortcut a screen adds where the `?` list can read it (`useShortcuts` from
  `@aziontech/ui/use-shortcuts`, with a `label`), so the list always matches what the screen
  does. A shortcut that is not in the list does not exist for the person using it. `ConsoleLayout`
  renders the one `ShortcutsDialog`; an app without it mounts one `ShortcutsDialog` in its shell.
- Let a `DataTable` move with the arrow keys, open the row with `Enter` and select it with
  `Space`: the rows take the keys once the table has a `row-click` or `row-remove` listener.
  A row is one `Tab` stop: `→` or `F2` moves into its links and buttons and `Esc` returns to
  the row, so a list of rows with five controls each is not five stops per row.
  `Delete` (`Backspace` on a Mac keyboard, whose delete key sends it) emits `row-remove`; open a
  `ConfirmDialog` from it, never delete on the key alone. After the delete the table moves focus to
  the next row, else the previous row, else the table.
- Return focus to the trigger when anything closes. `Dialog`, `Drawer`, `Popover` and
  `DropdownMenu` do it for you; a panel you build yourself must do the same.
- Put a menu's search in the `DropdownMenu` `header` slot and its "see all" action in `footer`:
  the menu opens with focus on the header control, `Tab` / `Shift+Tab` move between header, list
  and footer, the arrows move the active option while the search keeps focus, and `Enter` picks it.
- Show every shortcut where the action is offered: `Kbd` in the menu item or beside the control
  (a `Tooltip` holds plain text only), and `aria-keyshortcuts` on the control, bound to
  `useShortcutsEnabled().enabled` (`enabled ? 'Meta+S Control+S' : undefined`) so it drops while
  shortcuts are off.
- Pass the user's saved keyboard-shortcuts preference to `ConfigProvider`'s `keyboard-shortcuts`
  at the app root, and register your own shortcuts with `useShortcuts` (`@aziontech/ui/use-shortcuts`)
  in a component below the provider, so they follow it. A listener of your own (a code editor
  command, a `keydown` on `document`) checks `useShortcutsEnabled().enabled` first, and a wrapper
  that holds only a `Kbd` hint is hidden with it.

## Don't

- Do not put focus on a button, the first link or the page body when a page opens; a task starts
  in its first field, a chat in its message box and a browse page on its `h1`.
- Do not call `focus()` on a text field in `onMounted`: on a phone it opens the keyboard over the
  page. Use `useEntryFocus`.
- Do not draw a focus ring on the `h1` that took focus: it is a heading, not a control.
- Do not let `Esc` close two layers at once, leave a full-page task without the unsaved-changes
  guard, or do anything on a browse page.
- Do not submit a textarea or the code editor on a bare `Enter`: there `Enter` is a new line and
  `⌘ Enter` submits.
- Do not bind `⌘ S` on a page without a `SaveBar`, and do not let it fall through to the browser's
  "Save page as".
- Do not bind `⌘ K` yourself: `SearchTrigger` and `Command` own it (rule
  [`azion-ui-header-search`](./azion-ui-header-search.md)).
- Do not fire a single-key shortcut (`/`, `?`, a letter) while focus is in an `input`, a
  `textarea`, a `contenteditable` element or a combobox, or while `⌘`, `Ctrl` or `Alt` is held.
- Do not take a key the browser or the screen reader needs: `Tab`, `F6`, `⌘ L`, `⌘ W`, `⌘ T`,
  `⌘ R`, and arrow keys outside a list, grid or menu.
- Do not delete on `Delete` without asking first, and do not leave focus on `body` after a delete.
- Do not leave a form dialog or drawer without `⌘ Enter` and its keycap, and do not put a `Kbd`
  on a button that only closes, hides or confirms (Hide, Close, Done, Cancel, a `ConfirmDialog`
  confirm), or on one whose key is not bound.
- Do not print a shortcut as plain text (`Cmd+S`) or hard-code one platform's key: use `Kbd`.
- Do not add a shortcut, a `keydown` listener for one or a key hint that ignores the
  keyboard-shortcuts preference, and do not keep a static `aria-keyshortcuts` or a hint in tooltip
  text (`Save (⌘ S)`) that stays while shortcuts are off.

## Enforcement

- **Inside Azion UI components**: focus trap and restore, `Esc` closing one layer, arrow-key
  movement and `Enter` / `Space` on rows are asserted by each component's browser test (`Dialog`,
  `Drawer`, `Popover`, `DropdownMenu`, `Command`, `DataTable`, `Tree`).
- **On Azion UI blocks and demos**: the `keyboard` check of the styled visual suite drives every
  block and demo screen in a real browser: focus on open, `Esc`, the shortcuts in this table, the
  `?` list, and no single-key shortcut firing inside a field.
- **On touch screens**: `touch-entry-focus.test.ts` opens every block and variant with a coarse
  pointer and fails one that puts the cursor in a text field; `touch-keyboard.test.ts` does the same
  for the overlays, and fails a chat whose messages paint over its message box.
- **In your app**: `/azion-ui-verify` runs the same keyboard pass over the routes you built, and
  review (`/azion-ui-ux-heuristics`) holds the rest.
- **The on/off switch**: `ConfigProvider`'s browser test turns `keyboard-shortcuts` off and proves
  `⌘ K`, `⌘ S`, `/` and the menu commands do nothing, the `?` list is empty and no `Kbd` or
  `aria-keyshortcuts` is left.
- **Form dialogs and drawers**: `form-dialog-shortcut.test.mjs` (the toolkit tests) fails a
  `Dialog` or `Drawer` in a block or an example whose `<form>` has a submit button without
  `meta+enter` bound in its file and a `Kbd` on that button.
- **`⌘ K`**: `azion-ui/require-header-search` (ESLint) flags a `Meta+K` / `Control+K` shortcut
  outside `SearchTrigger`.
