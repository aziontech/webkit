---
name: doc-hero
category: docs
structure: monolithic
status: implemented
spec_version: 5
template: 2
checksum: 1b9b00c7a7a980d79cac7aa10daee374b7ffb57c2169267bce659adc958ef8b7
created: 2026-11-12
last_updated: 2026-12-28
---

# DocHero — Component Spec

## Purpose

The masthead of a documentation home: a display-size `h1`, a deck capped at a readable measure, an action row (the primary `Get started`, then `CopyPromptButton`) and one muted note under it that says what the prompt does. It carries the air the home needs (`--spacing-2xl` above and below, `--spacing-xl` between the deck and the actions) so the front door reads as a front door and not as one more article. An article page uses `DocPageHeader` instead.

## When to use

- Use DocHero only on the documentation home; marketing page openings use HeroSection.
- The top of a documentation home or a docs section landing (`shell/shell-docs`, variant `Landing`).

## When NOT to use

- On an article or reference page: use `DocPageHeader` (breadcrumb, last updated, page actions).
- On the marketing site: use `Hero` or a page section.

## Related

- `DocPageHeader`: the article masthead.
- `CopyPromptButton`: the second action of the row.
- `DocAgentCard`: the agent card that usually opens the first section under the hero.

## Best practices

- Keep the title short (`Welcome to Azion Docs`) and the deck to one or two sentences.
- Put `Button variant="primary" size="large"` first and `CopyPromptButton` second in `#actions`; say what the prompt does in `#note`.
- Do not wrap it in `DocProse`; it is page chrome (`data-doc-chrome`).

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'
  import DocHero from '@aziontech/ui/doc-hero'
</script>

<template>
  <DocHero
    title="Welcome to Azion Docs"
    description="We make every application fast and reliable."
  >
    <template #actions>
      <Button
        label="Get started"
        size="large"
        href="https://www.azion.com/en/documentation/"
      />
      <CopyPromptButton value="Set up the Azion CLI and link this project." />
    </template>
    <template #note>The prompt hands your coding agent the CLI and live docs.</template>
  </DocHero>
</template>
```

## Props

| Prop          | Type     | Default | Required | JSDoc                                                                   |
| ------------- | -------- | ------- | -------- | ----------------------------------------------------------------------- |
| `title`       | `string` | `''`    | false    | The page title, set at display size as the page's `h1`.                 |
| `description` | `string` | `''`    | false    | The deck under the title: what the docs cover, in one or two sentences. |

## Events

_none_

## Slots

| Slot      | Props | Notes                                                                |
| --------- | ----- | -------------------------------------------------------------------- |
| `title`   | —     | Replaces the title text, for a title that is more than a string.     |
| `default` | —     | Replaces the description text.                                       |
| `actions` | —     | The action row: the primary `Button` first, then `CopyPromptButton`. |
| `note`    | —     | One muted line under the actions that says what the prompt does.     |

## States

- Static; renders only the parts it receives (no deck, no action row, no note when empty).
- Not applicable: `hover`, `focus`, `disabled`, `loading`, `empty`, `error`, `open`/`closed`.

## Motion & Animations

| Trigger | Animation / Transition | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback |
| ------- | ---------------------- | ------------------------------------------------------ | ----------------------- |
| _none_  | —                      | —                                                      | —                       |

## Tokens

| Region | Token (TOKENS.md)                                                                                                                                                                                  |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| title  | `.text-heading-2xl`, `var(--text-default)`                                                                                                                                                         |
| deck   | `.text-body-lg`, `var(--text-muted)`, capped at `var(--container-xl)`                                                                                                                              |
| note   | `.text-body-sm`, `var(--text-muted)`                                                                                                                                                               |
| rhythm | `var(--spacing-2xl)` above (from `sm`) and below, `var(--spacing-md)` title to deck, `var(--spacing-xl)` deck to actions, `var(--spacing-lg)` actions to note, `var(--spacing-sm)` between actions |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- A `<header>` holding the page's single `h1`; the deck and note are paragraphs.
- No interactive parts of its own; the actions bring their own roles and focus.
- Contrast: muted deck and note ≥ 4.5:1 on the canvas in both themes.

## Internationalization

| Key    | English source | Override prop |
| ------ | -------------- | ------------- |
| _none_         | —                   | —         |

- All text is content passed in.

## Right-to-left

- Layout: block flow and `gap-` only; the action row starts at the inline start.

## Responsive

- The title steps 30 → 36 → 48 px with `.text-heading-2xl`; the top space is `--spacing-xl` on a phone and `--spacing-2xl` from `sm`.
- The action row wraps; at 390 px `CopyPromptButton` drops under `Get started`.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `doc-hero` entry in `.size-limit.json`.
- Runtime budget: none; static.

## Examples

- Default: the docs-home masthead with `Get started`, `CopyPromptButton` and the note.
- TitleOnly: `title` alone, for a section landing with no actions.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
