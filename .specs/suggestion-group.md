---
name: suggestion-group
category: ai
structure: monolithic
status: implemented
checksum: 7d7adabd16ec32455ba0bb9397a163a5330467387c8d1aaead6ae22f4bbed4c0
stability: preview
spec_version: 11
template: 2
created: 2026-11-11
last_updated: 2026-12-15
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
| prompt | `var(--shape-button)` (a suggestion is a button): `var(--bg-surface-raised)` at 88 % over the canvas, `var(--border-default)` > hover `var(--border-strong)` / `var(--bg-selected)` |
| text   | `.text-body-sm`, `var(--text-default)`; icon `var(--text-muted)`; disabled `var(--text-disabled)`                                                                                   |
| ghost  | no frame or fill, text `var(--text-muted)` > hover `var(--bg-hover)` / `var(--text-default)`; padding `var(--spacing-sm)`, gap `var(--spacing-2xs)`                                 |
| gaps   | `var(--spacing-xs)`, padding `var(--spacing-md)` / `var(--spacing-xs)`                                                                                                              |

## Theme gaps

_None._

## Accessibility (WCAG 2.1 AA)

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

- Bundle budget: 2.15 KB gzip for `./suggestion-group` in `.size-limit.json`; it grew from 2.05 KB for the `ghost` variant.
- Runtime budget: static.
- Heavy parts: none.

## Examples

_Examples in `packages/ui/examples/suggestion-group/`: Default (follow-up questions: horizontal, `ariaLabel`, `select`), SupportPrompts (the vertical orientation, which Default cannot show: stacked prompts on an empty assistant, each with an `icon` that tells the jobs apart), Ghost (the `ghost` variant, a separate look with no frame for a narrow drawer or a phone, shown on its own list because it replaces the chip rather than adding to it), Disabled (`disabled` while the next response is generated)._

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Variants + Sizes + one example per state the component declares (`Loading`, `Disabled`, or another state its States section lists), unless the spec's "Examples" section explicitly justifies the addition. Do not split Variants/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
