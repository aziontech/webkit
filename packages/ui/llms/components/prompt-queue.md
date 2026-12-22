---
title: "Prompt Queue"
description: "Messages sent while a response is generating, waiting above the prompt input (TanStack AI `useChat` `queue`): each shows its text in send order with a button that removes it before it is sent; changes are announced po…"
import: "@aziontech/ui/prompt-queue"
structure: monolithic
stability: preview
url: https://design.azion.run/components/prompt-queue
md_url: https://design.azion.run/components/prompt-queue.md
json_url: https://design.azion.run/components/prompt-queue.json
---

# Prompt Queue

> Messages sent while a response is generating, waiting above the prompt input (TanStack AI `useChat` `queue`): each shows its text in send order with a button that removes it before it is sent; changes are announced politely.

- Import: `import PromptQueue from '@aziontech/ui/prompt-queue'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [prompt-queue.json](prompt-queue.json)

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

## When to use

- A chat that lets the reader keep typing while a response streams and holds the extra messages.
- Directly above the `prompt-input`, in the composer area of the conversation.

## When not to use

- Prompts the reader may choose to send: `suggestion-group`.
- Messages already sent: `chat-message`.

## Do

- Keep it mounted for the whole chat, so every change is announced.
- Keep each queued message's id, so a removal cancels the right one.
- When the queue empties, move focus back to the prompt input.

## Related

- [timeline](timeline.md): dated history of events; the queue is waiting work with no dates, so the rail here is drawn in the component and is not `Timeline`.
- [prompt-input](prompt-input.md): the composer it sits above.
- [suggestion-group](suggestion-group.md): prompts to send, not prompts waiting.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `PromptQueueItem[]` | `[]` | The waiting messages, in the order they will be sent. |
| `ariaLabel` | `string` | `''` | Accessible name of the list. Empty uses the locale catalog (`Queued messages`). |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `remove` | `(event: MouseEvent, item: PromptQueueItem)` |  |

## States

- Empty: no box; `data-empty` on the root, which is hidden (`data-[empty]:hidden`) so it takes no gap in the owner's stack while it stays mounted. The component holds no live region of its own.
- Populated: the box with the count line and one row per item on a timeline rail: a 20 px rail column with a hollow 8 px marker centred on the first text line and a 1 px connector down to the next item (none after the last), the text, and an outlined remove button aligned to the top of the row.
- Clamped item: a message longer than two lines shows a chevron disclosure under it (a 16 px box holding `az az-chevron-right`, then `Show more`); it unfolds that message in place (`data-state="open"` on the text, the chevron turned 90°) and reads `Show less` to fold it back, so the reader can review the whole message before it is sent. The text frame animates between its two-line height and the full height; the two-line clamp (`data-clamp`) returns once the fold ends.
- Not applicable: `disabled`, `loading`, `invalid`, `readonly` and `error`, and no component-level `open` state: a message leaves only through the owner, and the list has no value to validate.

## Accessibility

- Keyboard map: `Tab` moves between the remove buttons (and the `Show more` disclosure of a clamped message) in queue order; `Enter` / `Space` removes or toggles.
- Focus: when a focused row leaves (removed or sent), focus moves to the remove button now at that position, else the last; an empty queue hands focus to the owner.
- ARIA: a native `ol` named `Queued messages` (`ariaLabel`); each remove button is named `Remove from queue` and described by its text; the `Show more` / `Show less` disclosure carries `aria-expanded` and `aria-controls` pointing at its message; glyphs `aria-hidden`.
- Announcements: the component has no live region of its own; it speaks through `useAnnouncer`, the page's one polite region, and says `2 messages queued` on each count change after mount and `No messages queued` when empty. It puts the region in the page on mount (`prepare`) so the first change is spoken.
- Extension points: `data-slot="prompt-queue"` and the `data-testid` fallback `prompt-queue` on the root, the exported `PromptQueueProps` and `PromptQueueItem`, and a consumer `class` reaches the root through `$attrs`.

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

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `promptQueue.label` | `Queued messages` | `ariaLabel` |
| `promptQueue.title` | `{count} message queued` / `{count} messages queued` (plural) | — |
| `promptQueue.empty` | `No messages queued` | — |
| `promptQueue.remove` | `Remove from queue` | — |
| `promptQueue.attachments` | `{count} attachment` / `{count} attachments` (plural) | — |
| `promptQueue.showMore` | `Show more` | — |
| `promptQueue.showLess` | `Show less` | — |

- Formatting: the counts go through the catalog plural rules of the active locale.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use above the prompt input for the messages the reader sent while a response is generating, here two, one with an attachment, waiting on a rail; the outlined remove button cancels one by id.

File: `examples/prompt-queue/default.vue`

### Long message

Shows how long messages fit: a long queued message is clamped to two lines with a chevron that unfolds it, a long unbroken URL wraps inside its row, and a short one sits beside them; the queue is named by `aria-label`.

File: `examples/prompt-queue/long-message.vue`
