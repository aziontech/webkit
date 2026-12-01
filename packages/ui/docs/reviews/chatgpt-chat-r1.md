# AI chat against ChatGPT: run R1 check (roadmap 1.10 and 1.19)

Checked 2026-11-27 on `run/r1-l8` (base `a3ccd3b70`), lane L8 of run R1. The ChatGPT column is
the live measurement of 2026-11-23 (`chatgpt-chat-measurements.json`, the spec in
`chatgpt-chat-measurement.md`); ChatGPT was not measured again. Our column was measured with
Playwright on a local docs build: the `ai/ai-chat` and `ai/ai-chat-drawer` frames (`empty`,
`long-thread`, `streaming`, `agent`), at 390 × 844 and 1280 × 800, light and dark, reading
`getComputedStyle` and `getBoundingClientRect`.

Status:

- **Closed**: already matched before this run (most by CHAT-2, CHAT-3 and the chat-look work), or
  a deliberate difference that a recorded decision keeps.
- **Fixed now**: fixed on this branch; the decision id says where.
- **Needs owner**: a brand question (corners, pills, round buttons, translucency) or a token or
  behaviour change the owner has to approve. Nothing here was changed.
- **Not measured**: still cannot be measured, with the reason.

## Scorecard

| Status       | Rows |
| ------------ | ---- |
| Closed       | 38   |
| Fixed now    | 11   |
| Needs owner  | 0    |
| Not measured | 5    |

Updated 2026-11-29 on `run/r1-d3` with the owner's answers (OD-1129-13 to OD-1129-16): the
shapes and the focus ring stay, chat code blocks take a 14 / 22 size, scrolling after a send
follows ChatGPT, and maths renders with KaTeX.

Updated 2026-12-01 with the owner's last two answers (OD-1201-1, OD-1201-2): the answer heading
keeps 18 / 24.75 (no new type token) and the code block keeps its 40 px header with the readable
language name, shared with the docs. No row needs the owner any more, and roadmap 1.10 closes.

## Layout

| Situation                 | ChatGPT                                                 | Ours now                                                                             | Status                                                          |
| ------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| What scrolls              | only the thread pane                                    | only the thread viewport                                                             | Closed                                                          |
| Side panel width          | 340 (rail 52 + list 288), collapses to a 56 px rail     | 300 list, hides fully                                                                | Closed: the icon rail stays an idea, roadmap 1.17 (OD-1129-13)  |
| Side panel open and close | width and margin, 0.22 s                                | was an instant toggle; now slides its width over `moderate-01`, `inert` while closed | Fixed now (R1-L8-2)                                             |
| Thread column             | 768 + 20 padding                                        | 752 content + 16 padding                                                             | Closed (CHAT-2 chose 752)                                       |
| Phone side padding        | 16 / 26                                                 | 16                                                                                   | Closed                                                          |
| Header height             | 52 logged in                                            | 56                                                                                   | Closed                                                          |
| Header fill               | none, text scrolls under it                             | none, text scrolls under it                                                          | Closed                                                          |
| Header buttons on a phone | 44 round floating (logged out); 36 r8 ghost (logged in) | 40 square r6, filled, shadow                                                         | Closed: square 6 px buttons stay, no round buttons (OD-1129-13) |
| Page ground               | L99 light, L0 dark                                      | L96 light, L0 dark                                                                   | Closed (the page ground of the system)                          |

## Composer

| Situation                      | ChatGPT                                          | Ours now                                                                                                                | Status                                                                                                 |
| ------------------------------ | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Size, desktop                  | 768 × 52                                         | 752 × 58                                                                                                                | Closed: kept with the 8 px composer (OD-1129-13)                                                       |
| Size, phone                    | 358 × 87, tools on a second row                  | 358 × 58, one row                                                                                                       | Closed (one row is shorter)                                                                            |
| Corner radius                  | 28                                               | 8 (`--shape-card`)                                                                                                      | Closed: 8 px stays (OD-1129-13)                                                                        |
| Rest and focus                 | 1 px at 10 % and three soft shadows, no ring     | border, and a 2 px ring because the chat opens with focus in the box                                                    | Closed: the focus ring stays, it is the text field's focus indicator (OD-1129-13)                      |
| Dark surface                   | grey L13, no border                              | L8 at 88 % with blur, white ring while focused                                                                          | Closed: the focus ring stays (OD-1129-13)                                                              |
| Text size and line             | 16 / 26                                          | 16 / 22                                                                                                                 | Closed: 22 px kept with the 8 px composer (OD-1129-13)                                                 |
| Buttons                        | 32 visible circles, filled round send            | attach and dictate 32 r6, voice 40 r6 filled black                                                                      | Closed: square 6 px buttons stay (OD-1129-13)                                                          |
| Hint under the box             | 12 / 16 at L36                                   | 12 / 16.5 at L33, hidden on a phone                                                                                     | Closed                                                                                                 |
| Fade above the composer        | not measurable (logged-in stylesheet missing)    | a fade from the ground colour behind the composer                                                                       | Closed (gap 3)                                                                                         |
| Scroll to latest               | 44 circle, 78 % white, blur, shadow, 0.18 s fade | 40 r6 at 88 %, blur, `--shadow-md`, centred over the composer; it appeared at once                                      | Fixed now: fades in and out with `fade-in` / `fade-out` (R1-L8-2); its square shape stays (OD-1129-13) |
| Drawer composer at 1280 (1.19) | —                                                | text on one row, controls on a second: the closed model picker ("Azion Auto Medium", 170 px) did not fit the 420 px row | Fixed now: icon-only picker in a box under 32 rem (R1-L8-1)                                            |
| Model picker on a phone        | —                                                | icon-only, bottom sheet                                                                                                 | Closed (decided 2026-11-25)                                                                            |

## Messages

| Situation                      | ChatGPT                                 | Ours now                                                                                                                         | Status                                                                                    |
| ------------------------------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Prompt bubble radius           | 22                                      | 8                                                                                                                                | Closed: 8 px stays (OD-1129-13)                                                           |
| Prompt bubble padding          | 10 16                                   | 12 16                                                                                                                            | Closed: the spacing scale has no 10 px step; the bubble is 4 px taller                    |
| Prompt bubble text             | 16 / 24                                 | 16 / 26                                                                                                                          | Closed (CHAT-2)                                                                           |
| Prompt bubble width            | 70 %                                    | 70 %                                                                                                                             | Closed                                                                                    |
| Prompt bubble fill             | neutral L95                             | neutral L90                                                                                                                      | Closed                                                                                    |
| Answer text                    | 16 / 26                                 | 16 / 26                                                                                                                          | Closed (CHAT-2, gap 1)                                                                    |
| Paragraph gap                  | 16                                      | 16                                                                                                                               | Closed                                                                                    |
| Heading                        | 18 / 28, w600                           | 18 / 24.75, w600                                                                                                                 | Closed: 24.75 stays, no new type token (OD-1201-1)                                        |
| List indent                    | 32                                      | 32, 26 line                                                                                                                      | Closed                                                                                    |
| Prompt to answer, turn to turn | 36                                      | 36 between messages, but 72 between turns: an empty feedback dialog root sat in the thread as its own item and took a second gap | Fixed now: the dialog adds no box (`FeedbackReasonDialog` forwards its attributes; gap 4) |
| Hover row under a prompt       | appears on hover                        | reserves its 32 px row under the bubble, visible on hover or focus (always on touch)                                             | Closed: keeps the row from jumping on hover                                               |
| Answer action buttons          | 32 visible, icon about 20, muted        | 32, icon 18, `--text-muted`                                                                                                      | Closed                                                                                    |
| Which answer actions           | Copy, Feedback, Read aloud, Share, More | Copy, Feedback (one menu), Read aloud, Share, Try again, More; under 480 px Try again moves into More                            | Closed (`chat-message` spec)                                                              |
| Prompt actions on a phone      | shown on touch                          | shown on touch                                                                                                                   | Closed (gap 6)                                                                            |

## Rich content

| Situation         | ChatGPT                                                                           | Ours now                              | Status                                                                          |
| ----------------- | --------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------- |
| Inline code       | 0.93 em, w500                                                                     | 14 px, w500                           | Closed (CHAT-2)                                                                 |
| Code block frame  | r24, tinted fill                                                                  | r8, `--bg-surface-raised`             | Closed: 8 px stays (OD-1129-13)                                                 |
| Code block header | 48 tall, plain lower-case language                                                | 40 tall, the language's readable name | Closed: 40 px with the readable name stays, shared with the docs (OD-1201-2)    |
| Code text         | 16 / 26                                                                           | 14 / 22 (`size="medium"`)             | Fixed now: chat code blocks use `CodeBlock size="medium"`, 14 / 22 (OD-1129-14) |
| Syntax colours    | five roles                                                                        | `--code-syntax-*`                     | Closed                                                                          |
| Table             | no frame, no fills, a rule under each row, 14 / 20, padding 8, first column flush | was framed with a filled header       | Fixed now (R1-L8-2)                                                             |
| Table on a phone  | wraps, scrolls with an edge fade                                                  | scrolls inside its scroller, no fade  | Closed: the edge fade waits for one change to every scroller (OD-1129-13)       |
| Citation chip     | pill, 20 tall, max 100                                                            | r6, 20 tall, was max 192              | Fixed now: max 100 (R1-L8-4); the r6 shape stays, no pill (OD-1129-13)          |
| Status badge      | pill                                                                              | `Tag`                                 | Closed: `Tag` stays, no pill (OD-1129-13)                                       |
| Maths             | KaTeX, centred display                                                            | not rendered                          | Fixed now: KaTeX, inline and centred display, lazy-loaded (OD-1129-16)          |
| Map widget        | 400 tall card                                                                     | none                                  | Not measured (out of scope for 1.10)                                            |
| Image answer      | not triggered                                                                     | —                                     | Not measured (cannot be triggered safely)                                       |

## Behaviour and motion

| Situation                    | ChatGPT                                                     | Ours now                                                          | Status                                                                                 |
| ---------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| After send                   | the new prompt glides to the top; the answer grows below it | the log follows the newest message while the reader is at the end | Fixed now: the new prompt glides to the top and the answer grows below it (OD-1129-15) |
| Auto-scroll while streaming  | none                                                        | follows while pinned                                              | Fixed now: no follow during a turn; Scroll to latest appears (OD-1129-15)              |
| Thinking state               | empty, or a Thinking shimmer                                | `ChatMessage` pending loading text                                | Closed                                                                                 |
| Streaming text               | each new word fades in over 0.7 s                           | was a caret only                                                  | Fixed now: words of the streaming block fade in with `fade-in`, 220 ms (R1-L8-3)       |
| Stop                         | replaces send in the same slot                              | Stop replaces Submit                                              | Closed                                                                                 |
| Prompt edit, versions        | logged in only                                              | shipped                                                           | Not measured (needs the owner's session)                                               |
| Feedback menus               | logged in only                                              | Feedback menu and reason dialog                                   | Not measured (needs the owner's session)                                               |
| Phone with the keyboard open | —                                                           | —                                                                 | Not measured (real phones, roadmap 1.8)                                                |

## Owner questions

All answered: OD-1129-13 to OD-1129-16 on 2026-11-29, and on 2026-12-01 the last two:

1. A 28 px heading line in answers: no, the 24.75 px line stays (OD-1201-1).
2. A 48 px `CodeBlock` header in chat: no, the 40 px header with the readable language name stays,
   shared with the docs (OD-1201-2).
