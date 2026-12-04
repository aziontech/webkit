# UI SDK as a behavior benchmark (roadmap 1.13)

Written 2026-11-27 in run R1, lane L4. Every interactive Azion UI component that Vercel Labs' UI SDK
also has was compared once with it, for the keyboard map, typeahead, focus return and dismissal.
UI SDK is a reference only: Azion UI takes no dependency on it (decision UI-01) and copies no code
(`contributing/rules/migration.md`).

**Source read:** `github.com/vercel-labs/ui` at `cdc84c2` (2026-11-28, `@ui-sdk/core` `0.1.0-beta.19`):
the Accessibility section of each Vue component page (`apps/docs/content/docs/vue/components/<x>.mdx`,
also at `https://ui-sdk.dev/docs/vue/components/<x>`), the test titles in `tests/specs/<x>.spec.ts`
and `<x>.enhancements.spec.ts`, and `packages/core/src/components/<x>/`. Azion UI was read at
`a3ccd3b70` (branch `run/r1-integrate`).

**How to read the tables.** One row per behaviour where the two libraries differ, or where the
difference was checked and found to be none for a rule that often breaks. "Ours" is Azion UI before
this lane. "Result" is **Fixed** (with the test that pins it), **Left** (a real gap this lane did not
fix; it is listed under "What is left") or **Kept** (a deliberate difference, with its decision id
in `contributing/docs/DECISIONS.md`). Rules both libraries already share are summarised in one
"Same" line per component.

## Overlays

### Dialog (`dialog`)

Same: `Enter`/`Space` on the trigger opens; focus moves in (marked control, then first field, then
first focusable); `Tab` wraps inside; `Escape` closes only the topmost and returns focus to the
trigger; a backdrop press closes and returns focus; nested dialogs.

| UI SDK                                                         | Ours                              | Gap                                                  | Result                                                                                                            |
| -------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `Escape` while an input method is composing keeps it open      | closed the dialog mid-composition | CJK input lost the dialog                            | **Fixed** in `use-modal-overlay`; `confirm-dialog.test.ts` › ignores Escape while composing                       |
| The page outside a modal is `inert`                            | `aria-modal` only                 | some screen readers can still browse the page behind | **Fixed** in R2 (R2-A-1, `use-inert-outside`); `dialog.test.ts` › makes the page behind inert while open          |
| Closing after the trigger is gone moves focus to the next stop | focus falls to `body`             | rare (a row deleted from its own dialog)             | **Fixed** in R2 (R2-A-1); `dialog.test.ts` › moves focus to the next stop when the trigger was removed while open |

### Alert dialog (`confirm-dialog`)

Same: `alertdialog` role; opens on the least destructive action (Cancel); `Tab` cycles the actions;
`Escape` closes and returns focus.

| UI SDK                           | Ours                               | Gap                                   | Result                                                                                                                                              |
| -------------------------------- | ---------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| An outside press never closes it | a backdrop click closed it         | a stray click threw away the decision | **Fixed**: `DialogContent` with `role="alertdialog"` ignores backdrop presses; `confirm-dialog.test.ts` › keeps the dialog open on a backdrop press |
| The action reports and closes    | `confirm` emits, the app closes it | none for users                        | **Kept** (UI-06: the async `loading` flow needs the app to close it)                                                                                |

### Drawer (`drawer`)

Same as Dialog, including the IME fix (shared `use-modal-overlay`).

| UI SDK                                                  | Ours                      | Gap                 | Result                                                                                                  |
| ------------------------------------------------------- | ------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------- |
| Handle with snap points (`Enter`, arrows, `Home`/`End`) | no handle, no snap points | feature not offered | **Kept** (UI-07)                                                                                        |
| Non-modal: `Escape` closes only while focus is inside   | closes from anywhere      | minor               | **Fixed** in R2 (R2-A-1); `drawer.test.ts` › false: Escape closes only while focus is inside the drawer |
| Page behind a modal drawer is `inert`                   | `aria-modal` only         | as Dialog           | **Fixed** in R2 (R2-A-1); `drawer.test.ts` › true makes the page behind inert while open                |

### Popover (`popover`)

Same: `Enter`/`Space` toggle; focus moves to the first control; `Shift+Tab` from the first returns to
the trigger; `Tab` past the last closes and moves on; `Escape` (topmost only) closes and returns focus;
outside press closes.

| UI SDK                                                    | Ours                                              | Gap                                                           | Result                                                                                                                                    |
| --------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `Escape` while composing keeps it open                    | closed it                                         | as Dialog                                                     | **Fixed**; `popover.test.ts` › Escape while an input method is composing                                                                  |
| Focusable list skips hidden and disabled controls         | own selector counted hidden and disabled elements | `Tab` from the real last control could escape without closing | **Fixed**: uses the shared `tabbableIn`; covered by the existing Tab-out tests                                                            |
| One outside press closes a whole chain of nested popovers | only the topmost closes                           | a second click is needed                                      | **Fixed** in R2 (R2-A-2: spec changed, chain layers in `use-overlay-layer`); `popover.test.ts` › one outside press closes the whole chain |
| Focus leaving by other means closes it                    | stays open (spec)                                 | deliberate                                                    | **Kept** (UI-08)                                                                                                                          |

### Hover card (`hover-card`)

Same: keyboard focus opens after the delay; `Tab` moves into the card; `Shift+Tab` back to the link;
`Escape` closes and keeps focus on the link.

| UI SDK                                                               | Ours                                                                                    | Gap         | Result                                                                                                                                               |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Escape` closes only the card, never the dialog or popover around it | the card did not join the overlay stack, so one `Escape` closed the card and the Dialog | real defect | **Fixed**: joins `useOverlayLayer` as a transient layer and claims the key; `hover-card.test.ts` › Escape inside an open dialog closes only the card |

### Tooltip (`tooltip`)

Same: focus opens at once; focus leaving closes; `Escape` closes, keeps focus, and never closes the
dialog around it; disabled never opens.

| UI SDK                                                                                                                | Ours                        | Gap                              | Result                                                                                            |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------- |
| Pressing the trigger closes the tooltip                                                                               | stayed open over the result | covered a menu the button opened | **Fixed**; `tooltip.test.ts` › pressing the trigger closes an open tooltip                        |
| A mouse click that focuses the trigger does not open it from focus; focus returning from a popover does not reopen it | opens on any `focusin`      | minor                            | **Fixed** in R2 (R2-A-3); `tooltip.test.ts` › focus that is not keyboard focus                    |
| Only one tooltip open at a time                                                                                       | no coordination             | minor                            | **Fixed** before R2 (b158e2ea2, `lib/open-tooltip.ts`); `tooltip.test.ts` › one tooltip at a time |
| `toggleable` (`Enter` toggles)                                                                                        | not offered                 | feature                          | **Kept** (UI-09)                                                                                  |

## Menus and lists

### Dropdown menu (`menu`) and Context menu

Same: `Enter`/`Space`/`ArrowDown` open on the first item, `ArrowUp` on the last; arrows wrap;
`Home`/`End`; typeahead with prefix and repeated-letter cycling; `Enter` runs, closes and returns
focus; checkbox and radio items keep it open; `Escape` returns focus; `Tab` closes and moves on;
outside press; submenus open with `ArrowRight` and close with `ArrowLeft` or `Escape` (mirrored in
right-to-left).

| UI SDK                                                                     | Ours                                                        | Gap                                            | Result                                                                                                            |
| -------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| The highlighted item scrolls into view                                     | every move used `preventScroll`                             | arrowing past a long menu hid the focused item | **Fixed** (`menu-items.ts`); `dropdown-menu.test.ts` › scrolls the item it moves to into view                     |
| Typeahead inside a submenu                                                 | none: the teleported submenu never reached the root handler | real defect                                    | **Fixed**; `dropdown-menu.test.ts` › typing a letter inside a sub-menu                                            |
| `Tab` in a submenu closes and moves on                                     | closed, then left focus on the trigger                      | inconsistent with the root menu                | **Fixed**; `dropdown-menu.test.ts` › Tab inside a sub-menu closes the menu and moves on                           |
| Disabled items are focusable                                               | skipped                                                     | deliberate (spec: enabled options)             | **Kept** (UI-10)                                                                                                  |
| Context menu opened by pointer on a non-focusable area returns focus there | focus falls to `body`                                       | minor                                          | **Fixed** in R2 (R2-A-4); `context-menu.test.ts` › returns focus where it was after a right-click on a plain area |

### Select and Multi-select (`select`)

Same: open keys and landing option; arrows wrap; `Home`/`End`; disabled skipped; prefix typeahead;
`Enter`/`Space` choose and return focus; `Escape`; `Tab` and `Shift+Tab`; outside press; focused
option scrolls into view; multiple keeps the list open; `Backspace` removes the last chip.

| UI SDK                                                                     | Ours                                          | Gap                                     | Result                                                                                                     |
| -------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| A repeated letter cycles through matches (`b`, `b`)                        | searched for `bb` and stayed put              | real defect, also on the closed trigger | **Fixed** (`option-focus.ts`); `select.test.ts` › cycles through options that start with a repeated letter |
| Typing on the closed trigger picks without opening                         | opens the list on the match                   | deliberate (spec)                       | **Kept** (UI-10)                                                                                           |
| Searchable multi-select keeps focus in the field (`aria-activedescendant`) | `ArrowDown` moves real focus into the options | deliberate (spec)                       | **Kept** (UI-10)                                                                                           |

### Combobox (`combobox`)

Same: `ArrowDown`/`ArrowUp` (and with `Alt`) open then move; wrap; disabled skipped; focus stays in the
input with `aria-activedescendant`; `Enter` chooses; `Escape` closes then restores the label;
outside press; highlighted option kept in view. No gap found. `Tab` commits the highlighted option
(spec) where UI SDK moves on without choosing: **Kept** (UI-10).

### Command (`command`)

Same: first command highlighted; arrows wrap and skip disabled; `Enter` runs; focus returns to the
opener; highlighted row scrolls into view.

| UI SDK                                                  | Ours                                                      | Gap               | Result                                                                                                                    |
| ------------------------------------------------------- | --------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Escape` clears the search first, then goes back a page | went back, or closed the palette and lost the typed query | real defect       | **Fixed** (`use-command-active.ts`); `command.test.ts` › Escape with typed text clears it first                           |
| Going back restores that page's query                   | cleared it                                                | minor             | **Fixed** in R2 (R2-A-4, `use-command-pages.ts`); `command.test.ts` › going back restores the query the previous page had |
| `Home`/`End` move the caret                             | move the highlight                                        | deliberate (spec) | **Kept** (UI-10)                                                                                                          |

## Composite widgets

### Tabs (`tabs`)

Same: one tab stop on the selected tab; arrows with automatic or manual activation; wrap; `Home`/`End`;
right-to-left swap.

| UI SDK                                          | Ours                        | Gap                              | Result                                                                                                                       |
| ----------------------------------------------- | --------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Keys with a modifier are left to the browser    | `Alt+Arrow` was taken       | blocked browser Back and Forward | **Fixed**; `tabs.test.ts` › leaves an arrow pressed with Alt to the browser                                                  |
| A disabled selected tab still leaves a tab stop | the list loses its tab stop | edge case                        | **Fixed** in R2 (R2-A-5); `tabs.test.ts` › a disabled selected tab leaves the first enabled tab as the tab stop              |
| A panel holding a field is not its own tab stop | panel always `tabindex="0"` | one extra stop                   | **Fixed** in R2 (R2-A-5, `use-holds-tabbable`); `tabs.test.ts` › a panel holding a focusable control is not its own tab stop |
| Vertical orientation                            | horizontal only             | feature                          | **Kept** (UI-11)                                                                                                             |

### Accordion (`accordion`)

Same: `Enter`/`Space` toggle; `Tab` into an open panel; disabled triggers do nothing.

| UI SDK                                                      | Ours                                    | Gap                   | Result                                                                                                                    |
| ----------------------------------------------------------- | --------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Closing a panel that holds focus moves focus to its trigger | focus fell to `body`                    | real defect           | **Fixed** (`accordion-content.vue`); `accordion.test.ts` › returns focus to the trigger when a panel holding focus closes |
| Arrow keys do not move between triggers                     | `ArrowUp`/`ArrowDown`/`Home`/`End` move | APG-optional addition | **Kept** (UI-11)                                                                                                          |

### Tree (`tree`)

Same: one tab stop; `ArrowDown`/`ArrowUp`, `Home`/`End`; `ArrowRight` expands then enters,
`ArrowLeft` collapses then goes to the parent, swapped in right-to-left; typeahead; `Enter`/`Space`;
`Shift+Arrow`; `Ctrl+A`.

| UI SDK                                                   | Ours                                                         | Gap                  | Result                                                                                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------ | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| A disabled branch does not expand from the keyboard      | `ArrowRight` expanded it (a click did not)                   | inconsistent         | **Fixed** (`use-tree-events.ts`); `tree.test.ts` › does not expand a disabled branch                                                     |
| `Alt+ArrowRight`/`Alt+ArrowLeft` expand or collapse deep | `Alt` ignored, so `Alt+ArrowLeft` collapsed and blocked Back | blocked browser Back | **Fixed** by leaving `Alt` to the browser; `tree.test.ts` › leaves Alt with an arrow to the browser. Deep expand is **Kept** out (UI-12) |
| `*` expands sibling branches                             | not in v1 (spec)                                             | feature              | **Kept** (UI-12)                                                                                                                         |

### Navigation menu (`navigation-menu`)

Same: `Tab` through triggers and links; `Enter`/`Space` toggle and keep focus; `Tab` into an open panel;
`Shift+Tab` back; `Tab` past the last link closes; `Escape` closes and returns focus; arrows between
items, right-to-left aware; `ArrowDown` opens and enters.

| UI SDK                                                                                      | Ours                               | Gap         | Result                                                                                                             |
| ------------------------------------------------------------------------------------------- | ---------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| Focus leaving the navigation closes the panel                                               | only an outside press closed it    | real defect | **Fixed** (`navigation-menu.vue`); `navigation-menu.test.ts` › focus moving outside the menu closes the open panel |
| Nothing wraps                                                                               | wraps (spec)                       | deliberate  | **Kept** (UI-11)                                                                                                   |
| `Home`/`End` on the bar; a field in a panel keeps its arrows; modifiers left to the browser | panel only; arrows taken in fields | minor       | **Fixed** in R2 (R2-A-5); `use-navigation-menu-keyboard.test.ts` › R2-A-5                                          |

### Pagination (`pagination`)

Same: `navigation` landmark; `aria-current="page"`; ellipsis hidden and unfocusable; keyed by page.

| UI SDK                                       | Ours                                                                    | Gap          | Result                                                                                                                     |
| -------------------------------------------- | ----------------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Previous and Next stay focusable at the ends | native `disabled`: focus fell to `body` when Next reached the last page | real defect  | **Fixed**: `aria-disabled` only on Previous/Next; `pagination.test.ts` › keeps focus on Next when it reaches the last page |
| Paging never loses focus                     | arrow paging from a number that left the window dropped focus           | real defect  | **Fixed**: focus moves with the current page; `pagination.test.ts` › arrow paging … moves focus to the current page        |
| Modified arrows left to the browser          | `Alt+ArrowLeft` paged                                                   | blocked Back | **Fixed**; `pagination.test.ts` › leaves an arrow with a modifier to the browser                                           |

### Toggle group (`segmented-control`)

Azion UI's `ToggleGroup` is a single-select `radiogroup`, so it maps to UI SDK's segmented control.
Same: `Tab` onto the checked or first enabled item; arrows check and skip disabled, wrap;
right-to-left swap; `Space` checks.

| UI SDK                              | Ours                   | Gap          | Result                                                                              |
| ----------------------------------- | ---------------------- | ------------ | ----------------------------------------------------------------------------------- |
| Modified arrows left to the browser | taken                  | blocked Back | **Fixed**; `toggle-group.test.ts` › leaves an arrow pressed with Alt to the browser |
| `Enter` submits the form            | `Enter` selects (spec) | deliberate   | **Kept** (UI-13)                                                                    |

## Pickers and form controls

### Date picker and calendar (`date-picker`, `calendar`)

Same: arrows by day and week (right-to-left aware); `Enter`/`Space` select; one tab stop on the
selected day, else today; opening focuses it; `Escape` closes and returns focus.

| UI SDK                                                             | Ours                                                | Gap         | Result                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------ | --------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageUp`/`PageDown` (and with `Shift`) keep the day of the month   | focus fell back to the selected day or today        | real defect | **Fixed** (`use-date-picker-grid-focus.ts`); `date-picker.test.ts` › PageDown keeps the day of the month                                                                                                                                           |
| Moves stop at `min`/`max`                                          | an arrow onto an out-of-range day jumped focus back | real defect | **Fixed**; `date-picker.test.ts` › arrow keys stop at the min bound                                                                                                                                                                                |
| Picking (or Apply) returns focus to the trigger                    | focus fell to `body`                                | real defect | **Fixed** (`date-picker.vue`); `date-picker.test.ts` › returns focus to the trigger after Apply / after a pick                                                                                                                                     |
| Unavailable dates inside the range are focusable (`aria-disabled`) | native `disabled`: an arrow onto one jumps          | minor       | **Fixed** in R2 (R2-A-6): unavailable days are `aria-disabled`, never native `disabled` (our only unavailable days are the ones outside `min`/`max`, where moves already stop); `date-picker.test.ts` › disables days out of the [min, max] bounds |
| `Home`/`End` follow the locale's week start                        | Sunday (spec)                                       | deliberate  | **Kept** (UI-14)                                                                                                                                                                                                                                   |
| `Alt+ArrowDown` on the input opens the calendar                    | the trigger is a button, not a text input           | deliberate  | **Kept** (UI-14)                                                                                                                                                                                                                                   |

### Date range picker (`date-picker`, range)

Uses the same grid, so the date picker fixes apply.

| UI SDK                                     | Ours                       | Gap   | Result                                                         |
| ------------------------------------------ | -------------------------- | ----- | -------------------------------------------------------------- |
| `Escape` first cancels an unfinished range | closes and drops the draft | minor | **Fixed** in R2 (R2-A-6); `date-range-picker.test.ts` › R2-A-6 |
| Keys preview the range end                 | no keyboard preview        | minor | **Fixed** in R2 (R2-A-6); `date-range-picker.test.ts` › R2-A-6 |

### Slider (`slider`)

Same: arrows by `step`, `Home`/`End`, right-to-left mirroring, read-only stays focusable.

| UI SDK                                | Ours                        | Gap                 | Result                                                                                                   |
| ------------------------------------- | --------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------- |
| `PageUp`/`PageDown` move ten steps    | a browser-defined increment | differed by browser | **Fixed** (`slider.vue`); `slider.test.ts` › moves ten steps on PageUp, PageDown and Shift with an arrow |
| `Shift` with an arrow moves ten steps | not handled                 | missing             | **Fixed** (same test, plus right-to-left)                                                                |

### Radio group, Checkbox (`radio`, `checkbox`)

Native controls: same keyboard as UI SDK (roving radios that check and skip disabled; `Space`
toggles a checkbox; `Enter` never toggles). No gap.

### Switch (`switch`)

| UI SDK                                  | Ours                   | Gap        | Result           |
| --------------------------------------- | ---------------------- | ---------- | ---------------- |
| `Enter` submits the form, never toggles | `Enter` toggles (spec) | deliberate | **Kept** (UI-13) |

### Rating (`rating`)

| UI SDK                                                     | Ours                         | Gap        | Result           |
| ---------------------------------------------------------- | ---------------------------- | ---------- | ---------------- |
| Arrows stop at the ends unless `loop`                      | native radios wrap (spec)    | deliberate | **Kept** (UI-13) |
| `Space` on the checked star clears a `deselectable` rating | a `clearable` button instead | deliberate | **Kept** (UI-13) |

### Number input (`number-input`)

Same: arrows step by `step`; step buttons out of the `Tab` order; bounds respected.

| UI SDK                                          | Ours                                          | Gap         | Result                                                                                      |
| ----------------------------------------------- | --------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------- |
| `Home`/`End` jump to `min`/`max`                | caret only, although our own spec promised it | real defect | **Fixed** (`number-input.vue`); `number-input.test.ts` › Home and End jump to min and max   |
| `PageUp`/`PageDown` or `Shift`+arrow: ten steps | not handled                                   | missing     | **Fixed**; `number-input.test.ts` › PageUp, PageDown and Shift with an arrow step ten times |
| `Alt`+arrow: a tenth of a step                  | not handled                                   | feature     | **Kept** (UI-15)                                                                            |

### OTP input (`otp-input`)

Same: one textbox for the whole code; `Backspace`; paste strips separators.

| UI SDK                                  | Ours                              | Gap        | Result           |
| --------------------------------------- | --------------------------------- | ---------- | ---------------- |
| Arrows, `Home`/`End` move between slots | the caret stays at the end (spec) | deliberate | **Kept** (UI-15) |

## Feedback and layout

### Toast (`toast`)

Same: hotkey to the newest toast (ours is `Alt+T`, Sonner's key, **Kept** UI-16); `Escape` dismisses
the focused toast; timers pause on hover and focus; polite region, assertive for `danger`; the
region is a landmark only while it holds toasts.

| UI SDK                                                   | Ours                                            | Gap                            | Result                                                                                                                             |
| -------------------------------------------------------- | ----------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| After `Escape`, focus moves to the next toast, then back | always back, or to `body` when reached by `Tab` | focus lost with several toasts | **Fixed** (`use-toast-regions.ts`); `toast.test.ts` › moves focus to the next toast, then back                                     |
| The hotkey again returns focus to where it came from     | refocused the toast                             | missing                        | **Fixed**; `toast.test.ts` › Alt+T from inside the toasts returns focus                                                            |
| `Tab` past the last toast goes back where it came from   | continues into the page                         | minor                          | **Fixed** in R2 (R2-A-7, `use-toast-regions.ts`); `toast.test.ts` › Tab past the last toast returns focus                          |
| Timers pause while the window is hidden or blurred       | not done                                        | minor (WCAG 2.2.1)             | **Fixed** in R2 (R2-A-7, pause reasons in `use-toast-store.ts`); `toast.test.ts` › auto-dismiss pauses while the window is blurred |

### Carousel (`carousel`)

Same: Previous and Next stay focusable with `aria-disabled` at the ends; right-to-left aware; fields in
slides keep their keys.

| UI SDK                                              | Ours                           | Gap                           | Result                                                                                                                                                                                  |
| --------------------------------------------------- | ------------------------------ | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Slides less than half in view are `inert`           | every slide reachable by `Tab` | focus landed on hidden slides | **Fixed** (`carousel.vue`, measured on scroll and resize); `carousel.test.ts` › makes slides less than half in view inert                                                               |
| Arrows in the viewport page by slide and move focus | native scrolling (spec)        | deliberate                    | **Kept** (UI-17)                                                                                                                                                                        |
| Slides are groups labelled "N of M"                 | plain list items               | screen-reader only            | **Fixed** in R2 (R2-A-8) as labelled list items: `aria-roledescription="slide"`, `aria-label="N of M"` (`group` is not allowed on `<li>`); `carousel.test.ts` › names each slide N of M |

### Resizable (`resizable`)

Same: focusable `separator` with its value; arrows along the axis (mirrored in right-to-left);
`Home`/`End`; `Enter` collapses a collapsible pane.

| UI SDK                                    | Ours                                             | Gap          | Result                                                                                      |
| ----------------------------------------- | ------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------------- |
| Disabled handles leave the tab order      | `tabindex="0"` always, although our spec said so | real defect  | **Fixed**; `resizable.test.ts` › marks the separator disabled without removing it           |
| `Shift`+arrow moves a large step          | not handled                                      | missing      | **Fixed** (ten steps); `resizable.test.ts` › Shift with an arrow moves the handle ten steps |
| `aria-controls` points at the panel       | not set                                          | minor        | **Fixed** in R2 (R2-A-9); `resizable.test.ts` › points aria-controls at the pane it moves   |
| A panel at its minimum passes the move on | two-pane model                                   | architecture | **Kept** (UI-17)                                                                            |

### Scroll area (`scroll-area`)

| UI SDK                                                                      | Ours                                                                               | Gap            | Result                                                                                                                    |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Fields inside keep their own keys                                           | arrows, `Home`/`End`, `PageUp`/`PageDown` in a field scrolled the viewport instead | real defect    | **Fixed** (`scroll-area.vue`); `scroll-area.test.ts` › leaves the keys of a field inside the viewport alone               |
| The viewport is a tab stop only when it scrolls and holds nothing focusable | always `tabindex="0"`                                                              | one extra stop | **Fixed** in R2 (R2-A-9, `use-holds-tabbable`); `scroll-area.test.ts` › is no tab stop while it holds a focusable control |

## Not compared

UI SDK components Azion UI does not have (menubar, toolbar, listbox as its own part, collapsible,
autocomplete, trigger menu, token input, color picker and the rest) belong to roadmap 1.16, which is
not part of run R1.

## What is left

Nothing. Every row run R1 left was closed in run R2, lane A (2026-12-04); the decisions are
`R2-A-1` to `R2-A-10` in `contributing/docs/DECISIONS.md`.

| Id       | Component                               | Closed by                                                                                                             |
| -------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| R1-L4-L1 | Dialog, Drawer                          | R2-A-1: `use-inert-outside`; focus to the next stop after a removed trigger; non-modal drawer `Escape`                |
| R1-L4-L2 | Popover                                 | R2-A-2: spec changed, one outside press closes the nested chain (`chain` layers in `use-overlay-layer`)               |
| R1-L4-L3 | Tooltip                                 | R2-A-3: opens from keyboard focus only; one at a time was already done (b158e2ea2)                                    |
| R1-L4-L4 | Context menu, Command                   | R2-A-4: focus returns to where it was; Command restores the page query on the way back                                |
| R1-L4-L5 | Tabs, Navigation menu                   | R2-A-5: fallback tab stop, panel tab stop only when empty (`use-holds-tabbable`); bar `Home`/`End`, fields, modifiers |
| R1-L4-L6 | Date picker, Date range picker          | R2-A-6: `aria-disabled` days; `Escape` drops an unfinished range first; keyboard range preview                        |
| R1-L4-L7 | Toast, Carousel, Resizable, Scroll area | R2-A-7 to R2-A-9: `Tab` past the last toast, window pause, slide labels, `aria-controls`, viewport tab stop           |
