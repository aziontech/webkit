---
name: prompt-queue
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 8
template: 2
created: 2026-11-19
last_updated: 2026-12-28
checksum: fa98be62d4a3a8b800816a2e68f339588b10c354cbbfd2556739196ebde37af9
---

# PromptQueue — Component Spec

## Purpose

Messages sent while a response is generating, waiting above the prompt input (TanStack AI `useChat` `queue`): each shows its text in send order with a button that removes it before it is sent; changes are announced politely.

## When to use

- A chat that lets the reader keep typing while a response streams and holds the extra messages.
- Directly above the `prompt-input`, in the composer area of the conversation.

## When NOT to use

- Prompts the reader may choose to send: `suggestion-group`.
- Messages already sent: `chat-message`.

## Related

- `timeline`: dated history of events; the queue is waiting work with no dates, so the rail here is drawn in the component and is not `Timeline`.
- `prompt-input`: the composer it sits above.
- `suggestion-group`: prompts to send, not prompts waiting.

## Best practices

- Keep it mounted for the whole chat, so every change is announced.
- Keep each queued message's id, so a removal cancels the right one.
- When the queue empties, move focus back to the prompt input.

## Usage

```vue
<script setup>
  import PromptQueue from '@aziontech/ui/prompt-queue'
</script>

<template>
  <PromptQueue
    :items="[
      { id: 'q1', text: 'Also purge the cache for app.example.com' },
      { id: 'q2', text: 'Then show me the error rate for the last hour', attachmentCount: 1 }
    ]"
    @remove="(event, item) => cancelQueued(item.id)"
  />
</template>
```

## Props

| Prop        | Type                | Default | Required | JSDoc                                                                           |
| ----------- | ------------------- | ------- | -------- | ------------------------------------------------------------------------------- |
| `items`     | `PromptQueueItem[]` | `[]`    | false    | The waiting messages, in the order they will be sent.                           |
| `ariaLabel` | `string`            | `''`    | false    | Accessible name of the list. Empty uses the locale catalog (`Queued messages`). |

Types: `PromptQueueItem = { id: string; text: string; attachmentCount?: number }` (text parts joined; non-text parts counted, shown above zero).

## Events

| Event    | Payload                                      | When                                                                                     |
| -------- | -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `remove` | `(event: MouseEvent, item: PromptQueueItem)` | The reader removed a waiting message by pointer or keyboard; the owner cancels it by id. |

## Slots

_No slots._

## States

- Empty: no box; `data-empty` on the root, which is hidden (`data-[empty]:hidden`) so it takes no gap in the owner's stack while it stays mounted. The component holds no live region of its own.
- Populated: the box with the count line and one row per item on a timeline rail: a 20 px rail column with a hollow 8 px marker centred on the first text line and a 1 px connector down to the next item (none after the last), the text, and an outlined remove button aligned to the top of the row.
- Clamped item: a message longer than two lines shows a chevron disclosure under it (a 16 px box holding `az az-chevron-right`, then `Show more`); it unfolds that message in place (`data-state="open"` on the text, the chevron turned 90°) and reads `Show less` to fold it back, so the reader can review the whole message before it is sent. The text frame animates between its two-line height and the full height; the two-line clamp (`data-clamp`) returns once the fold ends.
- Not applicable: `disabled`, `loading`, `invalid`, `readonly` and `error`, and no component-level `open` state: a message leaves only through the owner, and the list has no value to validate.

## Motion & Animations

| Trigger                   | Animation / Transition                                                                                          | Token                                               | Reduced-motion fallback         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------- |
| remove button hover/focus | `IconButton`'s own transition                                                                                   | `fast-02`                                           | `motion-reduce:transition-none` |
| unfold / fold a message   | `transition-all` from `0fr` (two lines) to `1fr` (`ease-productive-entrance`), back with `ease-productive-exit` | `fast-02`, `productive-entrance`, `productive-exit` | `motion-reduce:transition-none` |
| disclosure chevron        | `transition-transform`, `rotate-90` (`-rotate-90` under `rtl`)                                                  | `fast-02`, `productive-entrance`                    | `motion-reduce:transition-none` |
| toggle hover/focus        | `transition-colors`                                                                                             | `fast-02`, `productive-entrance`                    | `motion-reduce:transition-none` |

## Tokens

| Region      | Token                                                                                                                                                                                                                                                                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| box         | the composer's surface: `var(--bg-surface-raised)` at 88% over what scrolls behind, `backdrop-blur-md`, `border border-(--border-default)`, `var(--shape-card)`                                                                                                                                                                                     |
| box padding | `var(--spacing-xs)` on every side; count line and list gap `var(--spacing-2xs)`; `var(--spacing-sm)` under every item but the last; rail to text `var(--spacing-xs)`                                                                                                                                                                                |
| rail        | marker `border border-(--text-muted)`, `rounded-full`, 8 px in a 20 × 28 px box (a text token on purpose: the marker is a solid mark that needs the Lc 30 / 3:1 mark contrast, which `--text-muted` passes and the border tokens, at Lc 15, do not); connector `w-px` `var(--border-default)`; the count line's clock sits in the same 20 px column |
| heading     | `.text-label-sm`, `var(--text-muted)`; glyph `az az-clock` `var(--text-muted)`                                                                                                                                                                                                                                                                      |
| item text   | `.text-body-sm`, `var(--text-default)`, two lines at most (`line-clamp-2`) until expanded; disclosure toggle `.text-label-sm`, `var(--text-muted)`, hover `var(--text-default)`, `focus-ring`, 24 px tall (44 px target on a coarse pointer)                                                                                                        |
| attachments | `.text-label-sm`, `var(--text-muted)`; glyph `az az-paperclip`                                                                                                                                                                                                                                                                                      |
| remove      | `IconButton` `variant="outline"` `size="small"` `icon="az az-x"`, top-aligned (`self-start`)                                                                                                                                                                                                                                                        |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Visible focus: the `IconButton` ring on the remove button and the `focus-ring` utility on the `Show more` disclosure.
- Keyboard map: `Tab` moves between the remove buttons (and the `Show more` disclosure of a clamped message) in queue order; `Enter` / `Space` removes or toggles.
- Focus: when a focused row leaves (removed or sent), focus moves to the remove button now at that position, else the last; an empty queue hands focus to the owner.
- ARIA: a native `ol` named `Queued messages` (`ariaLabel`); each remove button is named `Remove from queue` and described by its text; the `Show more` / `Show less` disclosure carries `aria-expanded` and `aria-controls` pointing at its message; glyphs `aria-hidden`.
- Announcements: the component has no live region of its own; it speaks through `useAnnouncer`, the page's one polite region (`CODE_QUALITY.md` § 3.8), and says `2 messages queued` on each count change after mount and `No messages queued` when empty. It puts the region in the page on mount (`prepare`) so the first change is spoken.
- Touch target: 44 px on coarse pointers.
- Extension points (`CODE_QUALITY.md` § 3.5): `data-slot="prompt-queue"` and the `data-testid` fallback `prompt-queue` on the root, the exported `PromptQueueProps` and `PromptQueueItem`, and a consumer `class` reaches the root through `$attrs`.

## Internationalization

| Key                       | English source                                                | Override prop |
| ------------------------- | ------------------------------------------------------------- | ------------- |
| `promptQueue.label`       | `Queued messages`                                             | `ariaLabel`   |
| `promptQueue.title`       | `{count} message queued` / `{count} messages queued` (plural) | —             |
| `promptQueue.empty`       | `No messages queued`                                          | —             |
| `promptQueue.remove`      | `Remove from queue`                                           | —             |
| `promptQueue.attachments` | `{count} attachment` / `{count} attachments` (plural)         | —             |
| `promptQueue.showMore`    | `Show more`                                                   | —             |
| `promptQueue.showLess`    | `Show less`                                                   | —             |

- Formatting: the counts go through the catalog plural rules of the active locale.

## Right-to-left

- Layout: logical utilities; the rail sits at the inline start and the remove button at the inline end.
- Icons: `az-clock`, `az-paperclip`, `az-x` are not directional; the disclosure `az-chevron-right` mirrors with the theme's directional glyphs and turns `-90°` when open under `rtl`, so it points down in both directions.
- Keyboard: Tab follows queue order.
- User data: message text has `dir="auto"` and keeps the page's start edge (`text-align: match-parent`), beside its marker.

## Responsive

- Container queries: none.
- Narrow: the box takes the composer width; text wraps and clamps at two lines.
- Touch: remove buttons and the disclosure toggle are 44 px on coarse pointers.
- Reflow: no horizontal scroll at 320 px or 200 % zoom; `wrap-anywhere` breaks long URLs inside the clamp.

## Performance

- Bundle budget: the `prompt-queue` entry in `.size-limit.json` (`IconButton`, the timeline rail, the animated `Show more` / `Show less` disclosure and the outline remove button included).
- Runtime budget: static; one watcher on the item ids.
- Heavy parts: none.

## Examples

_Examples in `packages/ui/examples/prompt-queue/`: Default (two waiting messages on the rail, one with an attachment, above a streaming PromptInput; removal cancels by id), LongMessage (the Clamped item state, which Default cannot show without crowding it: a long message clamped to two lines with the chevron disclosure, a long URL wrapped, a short one, and `ariaLabel`)._

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
