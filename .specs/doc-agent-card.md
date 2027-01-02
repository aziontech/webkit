---
name: doc-agent-card
category: docs
structure: monolithic
status: implemented
spec_version: 5
template: 2
checksum: 504f085dacb18b1690269dc7fafbab7740c9cd8192620bf38e965ce6c4e5d587
created: 2026-11-12
last_updated: 2026-12-28
---

# DocAgentCard — Component Spec

## Purpose

The "Your AI agent, fluent in Azion" card that opens the first section of a documentation home. Two columns in one framed card: on the left the title, one or two sentences on what the prompt gives the agent, and the inline `CopyPromptButton` with the agent marks; on the right, behind a vertical divider, the question "Prefer the guided route?" over an orange `Agent setup` button, set on an orange halftone panel that fades in from the bottom corner. Below the card's `@3xl` container size the columns stack and the divider turns horizontal. All four strings default to the catalog, so `<DocAgentCard :prompt="…" />` is the whole reference card.

## When to use

- The first block under "Start by interface" (or the hero) of a documentation home, to hand the reader's coding agent the platform in one prompt and offer the guided setup next to it.

## When NOT to use

- To show the prompt text itself: use `DocPrompt`.
- As a generic two-column banner: use `DocCard`, `DocCallToAction` or a marketing `CallToAction` (`variant="announcement"`).
- On an article page: put `CopyPromptButton` in `DocPageHeader`'s meta actions instead.

## Related

- `CopyPromptButton`: the left column's action.
- `DocHero`: the masthead above it on a docs home.
- `DocCardGroup`: the Console / CLI / API cards that follow it; both share `RegistrationFrame`'s corner marks.
- `Texture`: the `dither` halftone behind the guided action.

## Best practices

- Pass the exact prompt in `prompt`; leave the strings to the catalog unless the product differs.
- Point `action-href` at the agent setup guide.
- Follow it with a three-column `DocCardGroup` (Console, CLI, API) in the same section.
- Do not add an overline or an eyebrow above the title; the card has none.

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

## Props

| Prop          | Type                      | Default     | Required | JSDoc                                                                                    |
| ------------- | ------------------------- | ----------- | -------- | ---------------------------------------------------------------------------------------- |
| `prompt`      | `string`                  | —           | true     | The prompt `CopyPromptButton` copies.                                                    |
| `title`       | `string`                  | `''`        | false    | Card heading (an `h3`); empty uses the catalog's `Your AI agent, fluent in Azion`.       |
| `description` | `string`                  | `''`        | false    | One or two sentences on what the prompt gives the agent; empty uses the catalog's.       |
| `agents`      | `CopyPromptButtonAgent[]` | `undefined` | false    | The agents whose marks the copy button shows; unset keeps the button's default list.     |
| `asideTitle`  | `string`                  | `''`        | false    | Question over the guided action; empty uses the catalog's `Prefer the guided route?`.    |
| `actionLabel` | `string`                  | `''`        | false    | Label of the guided action; empty uses the catalog's `Agent setup`.                      |
| `actionHref`  | `string`                  | `''`        | false    | Destination of the guided action; empty renders it as a button that only emits `action`. |

## Events

| Event    | Payload                              | Notes                                                       |
| -------- | ------------------------------------ | ----------------------------------------------------------- |
| `copy`   | `(event: MouseEvent, value: string)` | Re-emitted from `CopyPromptButton` after a successful copy. |
| `action` | `MouseEvent`                         | The guided action was activated.                            |

## Slots

| Slot      | Props | Notes                                        |
| --------- | ----- | -------------------------------------------- |
| `actions` | —     | Replaces the copy button in the left column. |

## States

- Wide (container ≥ `@3xl`): two columns, 7 : 3, vertical divider. Narrow: one column, horizontal divider.
- The copy button carries its own `idle` / `copied` / `disabled` states.
- Not applicable: `loading`, `empty`, `error`, `open`/`closed`.

## Motion & Animations

| Trigger | Animation / Transition                    | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback |
| ------- | ----------------------------------------- | ------------------------------------------------------ | ----------------------- |
| _none_  | — (the button and copy button own theirs) | —                                                      | —                       |

## Tokens

| Region  | Token (TOKENS.md)                                                                   |
| ------- | ----------------------------------------------------------------------------------- |
| card    | `var(--bg-surface)` inside `RegistrationFrame` (borders and corner marks)           |
| divider | `var(--border-default)`                                                             |
| title   | `.text-heading-lg`, `var(--text-default)`                                           |
| text    | `.text-body-md`, `var(--text-muted)`                                                |
| aside   | `.text-heading-md`, `var(--text-default)`                                           |
| art     | `Texture variant="dither"` inked with `var(--primary)` at 70 %                      |
| spacing | `var(--spacing-xl)` padding, `var(--spacing-sm)` / `var(--spacing-md)` inner rhythm |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- A `<section>` named by its title (`aria-label`), with the title as an `h3` (it sits under the section's `h2`).
- The halftone is `aria-hidden` and never sits under text that needs contrast: the question and the button keep ≥ 4.5:1 on the surface.
- The actions keep their own roles, names and focus rings; reading order is left column, then right.

## Internationalization

| Key                        | English source                                        | Override prop |
| -------------------------- | ----------------------------------------------------- | ------------- |
| `docAgentCard.title`       | `Your AI agent, fluent in Azion`                      | `title`       |
| `docAgentCard.description` | `One prompt teaches any coding agent the platform: …` | `description` |
| `docAgentCard.asideTitle`  | `Prefer the guided route?`                            | `asideTitle`  |
| `docAgentCard.action`      | `Agent setup`                                         | `actionLabel` |

## Right-to-left

- Layout: logical utilities only (`border-s`, `end-0`); the divider and the halftone move to the mirrored side, and the dither ramp runs toward the bottom-left.

## Responsive

- Container query on the card itself (`@container`): two columns from `@3xl`, stacked below it.
- Reflow: no horizontal scroll at 320 px; the copy button truncates its label before overflowing.

## Performance

- Bundle budget: the `doc-agent-card` entry in `.size-limit.json`, initial chunk only (includes `Button`, `CopyPromptButton`, `RegistrationFrame` and `Texture`).
- Runtime budget: none; static apart from the copy button's timer.

## Examples

- Default: the reference card from the catalog strings and a prompt.
- Narrow: the same card in a phone-width container, stacked.
- Markdown: an `<AgentCard prompt="…" />` tag rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
