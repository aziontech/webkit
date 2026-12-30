# UI SDK as a behavior benchmark: pickers, form controls, feedback and layout

The second half of [`ui-sdk-behavior.md`](./ui-sdk-behavior.md), which says how to read the tables and what was
left. Open it for a picker, a form control, a toast, a carousel, a resizable or a scroll area.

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
