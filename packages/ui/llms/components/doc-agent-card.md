---
title: "Doc Agent Card"
description: "The \"Your AI agent, fluent in Azion\" card that opens the first section of a documentation home."
import: "@aziontech/ui/doc-agent-card"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-agent-card
md_url: https://design.azion.run/components/doc-agent-card.md
json_url: https://design.azion.run/components/doc-agent-card.json
---

# Doc Agent Card

> The "Your AI agent, fluent in Azion" card that opens the first section of a documentation home. Two columns in one framed card: on the left the title, one or two sentences on what the prompt gives the agent, and the inline `CopyPromptButton` with the agent marks; on the right, behind a vertical divider, the question "Prefer the guided route?" over an orange `Agent setup` button, set on an orange halftone panel that fades in from the bottom corner. Below the card's `@3xl` container size the columns stack and the divider turns horizontal. All four strings default to the catalog, so `<DocAgentCard :prompt="…" />` is the whole reference card.

- Import: `import DocAgentCard from '@aziontech/ui/doc-agent-card'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX)
- API as JSON: [doc-agent-card.json](doc-agent-card.json)

## Usage

```vue
<script setup>
  import DocAgentCard from '@aziontech/ui/doc-agent-card'
</script>

<template>
  <DocAgentCard
    prompt="Set up the Azion CLI, connect the Azion docs over MCP and link this project."
    action-href="/docs/agent-setup"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<AgentCard>` tag `DocMarkdown` mounts (braced attribute values are JSON). It is a docs piece, so the site has no entry; the `actions` slot and the events stay Vue.

## When to use

- The first block under "Start by interface" (or the hero) of a documentation home, to hand the reader's coding agent the platform in one prompt and offer the guided setup next to it.

## When not to use

- To show the prompt text itself: use `DocPrompt`.
- As a generic two-column banner: use `DocCard`, `DocCallToAction` or a marketing `CallToAction` (`variant="announcement"`).
- On an article page: put `CopyPromptButton` in `DocPageHeader`'s meta actions instead.

## Do

- Pass the exact prompt in `prompt`; leave the strings to the catalog unless the product differs.
- Point `action-href` at the agent setup guide.
- Follow it with a three-column `DocCardGroup` (Console, CLI, API) in the same section.
- Do not add an overline or an eyebrow above the title; the card has none.

## Related

- `CopyPromptButton`: the left column's action.
- `DocHero`: the masthead above it on a docs home.
- `DocCardGroup`: the Console / CLI / API cards that follow it; both share `RegistrationFrame`'s corner marks.
- `Texture`: the `dither` halftone behind the guided action.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `prompt` | `string` |  | **Required.** The prompt `CopyPromptButton` copies. |
| `title` | `string` | `''` | Card heading (an `h3`); empty uses the catalog's `Your AI agent, fluent in Azion`. |
| `description` | `string` | `''` | One or two sentences on what the prompt gives the agent; empty uses the catalog's. |
| `agents` | `CopyPromptButtonAgent[]` | `undefined` | The agents whose marks the copy button shows; unset keeps the button's default list. |
| `asideTitle` | `string` | `''` | Question over the guided action; empty uses the catalog's `Prefer the guided route?`. |
| `actionLabel` | `string` | `''` | Label of the guided action; empty uses the catalog's `Agent setup`. |
| `actionHref` | `string` | `''` | Destination of the guided action; empty renders it as a button that only emits `action`. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `copy` | `(event: MouseEvent, value: string)` | Re-emitted from `CopyPromptButton` after a successful copy. |
| `action` | `MouseEvent` | The guided action was activated. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `actions` |  | Replaces the copy button in the left column. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Wide (container ≥ `@3xl`): two columns, 7 : 3, vertical divider. Narrow: one column, horizontal divider.
- The copy button carries its own `idle` / `copied` / `disabled` states.
- Not applicable: `loading`, `empty`, `error`, `open`/`closed`.

## Accessibility

- A `<section>` named by its title (`aria-label`), with the title as an `h3` (it sits under the section's `h2`).
- The halftone is `aria-hidden` and never sits under text that needs contrast: the question and the button keep ≥ 4.5:1 on the surface.
- The actions keep their own roles, names and focus rings; reading order is left column, then right.

## Responsive

- Container query on the card itself (`@container`): two columns from `@3xl`, stacked below it.
- Reflow: no horizontal scroll at 320 px; the copy button truncates its label before overflowing.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `docAgentCard.title` | `Your AI agent, fluent in Azion` | `title` |
| `docAgentCard.description` | `One prompt teaches any coding agent the platform: …` | `description` |
| `docAgentCard.asideTitle` | `Prefer the guided route?` | `asideTitle` |
| `docAgentCard.action` | `Agent setup` | `actionLabel` |

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the card where a docs page hands the reader a prompt for their agent. This is the reference card from the catalog strings: the title, what the prompt gives the agent and the inline `CopyPromptButton` on the left; "Prefer the guided route?" and the orange `Agent setup` over the halftone on the right, behind a vertical divider.

File: `examples/doc-agent-card/default.vue`

### Layout

#### Narrow

Use the card as is in a narrow column, such as a phone-width container: the columns stack and the divider turns horizontal; the halftone stays in the guided row's corner.

File: `examples/doc-agent-card/narrow.vue`

### Compositions

#### Markdown

Use the `<AgentCard>` tag in a docs page: `DocMarkdown` turns it into a real `DocAgentCard`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/doc-agent-card/markdown.vue`
