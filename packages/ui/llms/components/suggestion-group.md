---
title: "Suggestion Group"
description: "A group of prompts the reader can send without typing (Cloudscape support prompt group, AI Elements Suggestion): support prompts on an empty conversation, follow-up questions after a response, or the choices of a clar…"
import: "@aziontech/ui/suggestion-group"
structure: monolithic
stability: preview
url: https://design.azion.run/components/suggestion-group
md_url: https://design.azion.run/components/suggestion-group.md
json_url: https://design.azion.run/components/suggestion-group.json
---

# Suggestion Group

> A group of prompts the reader can send without typing (Cloudscape support prompt group, AI Elements Suggestion): support prompts on an empty conversation, follow-up questions after a response, or the choices of a clarifying question. Each prompt is a button; choosing one emits `select` with the click event and the item, and the owner either sends it or places it in the prompt input to edit.

- Import: `import SuggestionGroup from '@aziontech/ui/suggestion-group'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [suggestion-group.json](suggestion-group.json)

## Usage

```vue
<script setup>
  import SuggestionGroup from '@aziontech/ui/suggestion-group'
</script>

<template>
  <SuggestionGroup
    :items="[
      { id: 'ttl', label: 'What TTL should my images use?' },
      { id: 'purge', label: 'How do I purge one URL?' }
    ]"
    @select="(event, item) => send(item.label)"
  />
</template>
```

## When to use

- The empty state of an assistant, to show what it can do (vertical, ideally up to three).
- After a broad response, to narrow it (horizontal chips, ideally up to three, most likely first).
- A follow-up question with predefined answers.

## When not to use

- Navigation or filters: `tabs`, `toggle-group`, `property-filter`.
- Choices that are a form value: `radio-group`.
- More than three options: keep the set focused or let the reader type; the prompt input stays available.

## Do

- Ideally three or fewer, ordered by likelihood.
- Add an icon only when it tells prompts apart (the support prompts of an empty assistant, one job each); the prompt's words carry the meaning otherwise, so follow-up questions take none. An item draws a glyph only when it names one in `icon`.
- Write prompts as the reader would ask them, under 72 characters, sentence case, no end punctuation needed for questions you send verbatim.
- Disable the group while a response is generating.
- Remove follow-ups once the reader sends anything else.

## Related

- [prompt-input](prompt-input.md): the open-ended alternative that must stay reachable.
- [empty-state](empty-state.md): hosts the vertical support prompts before the first message.
- [chip](chip.md), `button`: visual cousins; prompts are their own control because they send text.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `SuggestionGroupItem[]` | `[]` | Ideally up to three prompts, most likely first. |
| `ariaLabel` | `string` | `''` | Accessible name of the group. Empty uses the locale catalog (`Suggested prompts`). |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | `horizontal` wraps chips in a row (follow-up questions under a response); `vertical` stacks them (support prompts on an empty conversation). |
| `variant` | `'outline' \| 'ghost'` | `'outline'` | `outline` draws each prompt as a framed chip; `ghost` draws a light list of muted text, for a drawer or a phone. |
| `disabled` | `boolean` | `false` | Disables every prompt, while a response is being generated. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent, item: SuggestionGroupItem)` |  |

## States

- `data-orientation`, `data-variant`, `data-disabled`; renders nothing when `items` is empty.
- Not applicable: `loading`, `error`, `readonly` and `invalid`. The owner supplies the prompts and sends the chosen one, so the group has nothing to load, fail or validate, and a choice is an action, not a value; while a response is generated the group is `disabled`.

## Accessibility

- Keyboard map: `Tab` moves between prompts (each is a native button; five at most keeps the tab order short); `Enter` / `Space` chooses.
- ARIA: `role="group"` with `aria-label`; icons `aria-hidden`; native `disabled`.
- Extension points: `data-slot="suggestion-group"` and the `data-testid` fallback `suggestion-group` on the root, the exported `SuggestionGroupProps`, `SuggestionGroupItem`, `SuggestionGroupOrientation` and `SuggestionGroupVariant`, and a consumer `class` reaches the root through `$attrs`.

## Right-to-left

- Layout: logical utilities, `text-start`.
- Icons: product icons are not mirrored.
- Keyboard: none beyond Tab.
- User data: each prompt label has `dir="auto"`, because the labels are model output (follow-up questions) and can be written in another direction than the page; the button's own layout still follows the document direction.

## Responsive

- Container queries: none.
- Narrow: horizontal chips wrap; vertical prompts fill the width.
- Touch: 44 px on coarse pointers.
- Reflow: wraps, no horizontal scroll.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `suggestionGroup.label` | `Suggested prompts` | `ariaLabel` |

- Formatting: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use under a response for the follow-up questions the reader may ask next: `variant="outline"` and `orientation="horizontal"`, the defaults, draw three wrapping chips ordered by likelihood; choosing one sends it as the next prompt.

File: `examples/suggestion-group/default.vue`

#### Ghost

Use `variant="ghost"` in a narrow drawer or on a phone, where framed chips crowd the empty conversation: the prompts become a light list of muted text, here the support prompts of an empty assistant, stacked vertically.

File: `examples/suggestion-group/ghost.vue`

### States

#### Disabled

Use `disabled` while the next response is being generated: every follow-up question is turned off until it ends.

File: `examples/suggestion-group/disabled.vue`

### Layout

#### Support prompts

Use `orientation="vertical"` on an empty assistant: three support prompts stacked vertically, each with an icon that tells the jobs apart, show what the assistant can do before the first message.

File: `examples/suggestion-group/support-prompts.vue`
