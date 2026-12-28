---
name: feature-widgets-section
category: section
structure: monolithic
status: implemented
spec_version: 13
created: 2026-11-04
last_updated: 2026-12-28
checksum: 9293419d3568cc492328a3932f3cc1255521fd30c33caf81698644f99ae1520a
---

# FeatureWidgetsSection — Component Spec

## Purpose

The "three ways to start" band of a product page: a centered section title with up to two calls to action, over a bento grid where every cell is a live console scene (or an illustration) above a bold-led sentence and its affordances, a link button, a copy button that puts a prompt on the clipboard and confirms it with "Copied" for two seconds, or both. A cell's scene plays its beat while the pointer is over the cell. It is a page section: the site places it from a `{ _id: 'feature-widgets-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `button`, `registration-frame`, `bento-grid`, `illustration`, `copy-prompt-button` and the Azion UI scene assets.

## When to use

- Use FeatureWidgetsSection when each cell has its own action or copy button.
- To offer the same outcome through two or three entry points (agent, console, terminal), each with its own next step.

## When NOT to use

- For reasons without an action per cell: use `feature-tiles-section` (with pictures) or `capability-grid-section` (without).
- For a long argument per feature: use `feature-scroll-section`.

## Related

- `bento-grid`: the grid the cells are laid in.
- `copy-prompt-button`: the copy affordance a cell renders when it carries `copy`, with the marks of the agents it works with.

## Best practices

- Give each item an `action` (a link), a `copy` (text to put on the clipboard), or both when the reader may want the docs and the prompt.
- On a product page give each item a `scene` naming a `ConsoleMockup` fragment (`{ component: 'ConsoleMockup', props: { name } }`). `illustration` is deprecated: keep it only on a page that already uses one.
- Keep `copy.text` self-contained; it is what the reader pastes into their agent.
- Set `anchor` when a hero button scrolls to this band.

## Usage

```vue
<script setup>
  import FeatureWidgetsSection from '@aziontech/ui/feature-widgets-section'
</script>

<template>
  <FeatureWidgetsSection
    anchor="get-started"
    eyebrow="Get started"
    title="Start where you already work"
    description="The same function, three ways to ship it."
    :primary-action="{ label: 'Start for free', href: '/signup' }"
    :secondary-action="{ label: 'Docs', href: '/docs', trailing: true }"
    :items="[
      {
        title: 'Ask your coding agent.',
        description: 'Connect the Azion MCP servers to your agent.',
        scene: { component: 'ConsoleMockup', props: { name: 'application-function' } },
        copy: {
          label: 'Copy prompt',
          text: 'Create a function that answers 401 when a request has no Authorization header.'
        }
      },
      {
        title: 'Build it in the Console.',
        description: 'Write the handler in the editor and create it.',
        scene: { component: 'ConsoleMockup', props: { name: 'functions-start' } },
        action: { label: 'Docs', href: '/docs' }
      }
    ]"
  />
</template>
```

## Props

| Prop              | Type                           | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------- | ------------------------------ | ----------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`          | `string`                       | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `eyebrow`         | `string`                       | `''`        | false    | Eyebrow above the section title.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `title`           | `string`                       | `''`        | false    | Headline of the band, rendered by the section title as its `h2`, and the accessible name of the band.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `description`     | `string`                       | `''`        | false    | Supporting sentence under the headline.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `primaryAction`   | `ModuleHeaderAction`           | `undefined` | false    | First button under the headline; `{ label, href, trailing?, target? }`. Omitted when absent.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `secondaryAction` | `ModuleHeaderAction`           | `undefined` | false    | Second, outlined button under the headline; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent.                                                                                                                                                                                                                                                                                                                                                                                                |
| `titleAlign`      | `ModuleHeaderAlign`            | `'center'`  | false    | Alignment of the section title over the grid: `center`, `start` or `split`.                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `columns`         | `FeatureWidgetsSectionColumns` | `2`         | false    | Column count of the grid from the medium breakpoint up: `2`, `3` or `4`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `copiedLabel`     | `string`                       | `''`        | false    | Label a cell's copy button shows for two seconds after a copy; empty uses the catalog's `Copied`.                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `items`           | `FeatureWidgetsSectionItem[]`  | `[]`        | false    | The cells, in order; each is `{ title, description, scene?, illustration?, action?, copy? }` where `scene` is `{ component, props? }` naming an Azion UI scene asset drawn in a 20rem window and handed `hover` while the pointer is over the cell, `illustration` is drawn when no scene is set, `action` is `{ label, href }` rendered as an outlined link button and `copy` is `{ label, text }` rendered as the `text` itself, shown in full in a code box, over a copy button that puts it on the clipboard; a cell may carry both. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- Empty: when `items` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set; the two actions ride with it
- A cell's copy button writes `copy.text` to the clipboard on activation, then reads `copiedLabel` (or the catalog's `Copied`) with a check icon for two seconds before it returns to its label; the state and its timer belong to `copy-prompt-button`. The button loads on demand, only when a cell carries `copy`, in a box of its own height, so nothing moves when it arrives. A write the browser refuses leaves the label as it was and opens the manual-copy panel of `copy-prompt-button` on the button, with the text selected in a read-only field
- The cell's copy text (`data-slot="copy-text"`) is `dir="auto"`: a prompt is natural language, so one written in Arabic or Hebrew reads right to left with its punctuation in place
- A cell with both `action` and `copy` renders the link button first, then the copy button
- Media per cell: `scene` wins over `illustration`; the scene receives `hover: true` while the pointer is over its cell (also on `pointermove`, so a pointer left still while the page scrolls under it counts). A scene name that is not registered draws nothing
- A scene and an illustration share one inset: `var(--spacing-xl)` from the cell's top and side edges, so no art runs into the cell frame.
- Media height: a scene takes a fixed height and an illustration a fixed 2:1 box it is contained in, so the sentences of sibling cells start on one line whatever each drawing's ratio.

## Motion & Animations

_none_

## Tokens

| Region                 | Token (TOKENS.md)       |
| ---------------------- | ----------------------- |
| typography (cell copy) | `.text-body-md`         |
| cell lead              | `var(--text-default)`   |
| cell copy              | `var(--text-muted)`     |
| cell inset             | `var(--spacing-xl)`     |
| cell rhythm            | `var(--spacing-lg)`     |
| action row gap         | `var(--spacing-sm)`     |
| frame rules and marks  | `var(--border-default)` |
| scene fade             | `var(--bg-surface)`     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by the composed `button` and `copy-prompt-button`, which carry `focus-ring-offset`.
- Keyboard map: `Tab` moves between the header actions and each cell's buttons; `Enter` / `Space` activates. The scene's hover beat is decorative, so keyboard users lose nothing without it.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the grid is an unnamed `bento-grid` inside that landmark, so the name is not duplicated; the cell lead is a `strong` inside the sentence, not a heading, so the outline stays the band's `h2`; a copy announces its "Copied" label through the page's one polite live region (`useAnnouncer`). A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): lead `var(--text-default)`, copy `var(--text-muted)`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the buttons' motion carries its own fallback; this band adds no motion.
- Touch target: the cell buttons are medium `button` / `copy-prompt-button`.

## Examples

- Default
- LiveScenes: each cell draws a `ConsoleMockup` fragment that plays while the pointer is over it; one cell carries a link and a copy button.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
