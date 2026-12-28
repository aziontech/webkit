---
name: suggestion-group
category: ai
structure: monolithic
status: implemented
checksum: b32237ba9c85b3aaf7b1ecc7bf863ba2cb62f09a66ec78a873bdaf0ea43ea1af
stability: preview
spec_version: 12
template: 2
created: 2026-11-11
last_updated: 2026-12-28
---

# SuggestionGroup — Component Spec

## Purpose

A group of prompts the reader can send without typing (Cloudscape support prompt group, AI Elements
Suggestion): support prompts on an empty conversation, follow-up questions after a response, or the
choices of a clarifying question. Each prompt is a button; choosing one emits `select` with the click event and the item,
and the owner either sends it or places it in the prompt input to edit.

## When to use

- The empty state of an assistant, to show what it can do (vertical, ideally up to three).
- After a broad response, to narrow it (horizontal chips, ideally up to three, most likely first).
- A follow-up question with predefined answers.

## When NOT to use

- Navigation or filters: `tabs`, `toggle-group`, `property-filter`.
- Choices that are a form value: `radio-group`.
- More than three options: keep the set focused or let the reader type; the prompt input stays available.

## Related

- `prompt-input`: the open-ended alternative that must stay reachable.
- `empty-state`: hosts the vertical support prompts before the first message.
- `chip`, `button`: visual cousins; prompts are their own control because they send text.

## Best practices

- Ideally three or fewer, ordered by likelihood.
- Add an icon only when it tells prompts apart (the support prompts of an empty assistant, one job each); the prompt's words carry the meaning otherwise, so follow-up questions take none. An item draws a glyph only when it names one in `icon`.
- Write prompts as the reader would ask them, under 72 characters, sentence case, no end punctuation needed for questions you send verbatim.
- Disable the group while a response is generating.
- Remove follow-ups once the reader sends anything else.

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

## Props

| Prop          | Type                         | Default        | Required | JSDoc                                                                                                                                        |
| ------------- | ---------------------------- | -------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`       | `SuggestionGroupItem[]`      | `[]`           | false    | Ideally up to three prompts, most likely first.                                                                                              |
| `ariaLabel`   | `string`                     | `''`           | false    | Accessible name of the group. Empty uses the locale catalog (`Suggested prompts`).                                                           |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | false    | `horizontal` wraps chips in a row (follow-up questions under a response); `vertical` stacks them (support prompts on an empty conversation). |
| `variant`     | `'outline' \| 'ghost'`       | `'outline'`    | false    | `outline` draws each prompt as a framed chip; `ghost` draws a light list of muted text, for a drawer or a phone.                    |
| `disabled`    | `boolean`                    | `false`        | false    | Disables every prompt, while a response is being generated.                                                                                  |

Types: `SuggestionGroupItem = { id: string; label: string; icon?: string }`. `id` is the stable identity returned in `select`; `label` is the prompt as the reader would say it, under 72 characters; `icon` is an Azion icon class drawn before the label, omitted unless the glyph tells prompts apart. `SuggestionGroupVariant = 'outline' | 'ghost'`; `SuggestionGroupOrientation = 'horizontal' | 'vertical'`.

## Events

| Event    | Payload                                          | When                                                             |
| -------- | ------------------------------------------------ | ---------------------------------------------------------------- |
| `select` | `(event: MouseEvent, item: SuggestionGroupItem)` | A prompt was chosen by pointer or keyboard (not while disabled). |

## Slots

_No slots._

## States

- `data-orientation`, `data-variant`, `data-disabled`; renders nothing when `items` is empty.
- Not applicable: `loading`, `error`, `readonly` and `invalid`. The owner supplies the prompts and sends the chosen one, so the group has nothing to load, fail or validate, and a choice is an action, not a value; while a response is generated the group is `disabled`.

## Motion & Animations

| Trigger | Animation / Transition                                        | Token     | Reduced-motion fallback         |
| ------- | ------------------------------------------------------------- | --------- | ------------------------------- |
| hover   | `transition-colors duration-fast-02 ease-productive-entrance` | `fast-02` | `motion-reduce:transition-none` |

## Tokens

| Region | Token                                                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| prompt | `var(--shape-button)` (a suggestion is a button): `var(--bg-surface-raised)` at 88 % over the canvas, `var(--border-default)` → hover `var(--border-strong)` / `var(--bg-selected)` |
| text   | `.text-body-sm`, `var(--text-default)`; icon `var(--text-muted)`; disabled `var(--text-disabled)`                                                                                   |
| ghost | no frame or fill, text `var(--text-muted)` → hover `var(--bg-hover)` / `var(--text-default)`; padding `var(--spacing-sm)`, gap `var(--spacing-2xs)` |
| gaps   | `var(--spacing-xs)`, padding `var(--spacing-md)` / `var(--spacing-xs)`                                                                                                              |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Visible focus: the `focus-ring-offset` utility on each prompt.
- Keyboard map: `Tab` moves between prompts (each is a native button; five at most keeps the tab order short); `Enter` / `Space` chooses.
- ARIA: `role="group"` with `aria-label`; icons `aria-hidden`; native `disabled`.
- Touch target: 44 px on coarse pointers (rows are 40 px with a fine pointer).
- Extension points (`CODE_QUALITY.md` § 3.5): `data-slot="suggestion-group"` and the `data-testid` fallback `suggestion-group` on the root, the exported `SuggestionGroupProps`, `SuggestionGroupItem`, `SuggestionGroupOrientation` and `SuggestionGroupVariant`, and a consumer `class` reaches the root through `$attrs`.

## Internationalization

| Key                     | English source      | Override prop |
| ----------------------- | ------------------- | ------------- |
| `suggestionGroup.label` | `Suggested prompts` | `ariaLabel`   |

- Formatting: none.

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

## Performance

- Bundle budget: the `suggestion-group` entry in `.size-limit.json`.
- Runtime budget: static.
- Heavy parts: none.

## Examples

_Examples in `packages/ui/examples/suggestion-group/`: Default (follow-up questions, horizontal), Ghost (a light list for a drawer or a phone), Support prompts (vertical, each prompt with an `icon` that tells the jobs apart), Disabled (`disabled` while the next response is generated)._

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
