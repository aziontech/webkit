---
title: "Steps List Section"
description: "The numbered-stages band of a marketing page: a header, then a framed ordered list where each stage is one row with its two-digit number, name and sentence, and an optional scene beside the list."
import: "@aziontech/ui/steps-list-section"
structure: monolithic
stability: preview
url: https://design.azion.run/components/steps-list-section
md_url: https://design.azion.run/components/steps-list-section.md
json_url: https://design.azion.run/components/steps-list-section.json
---

# Steps List Section

> The numbered-stages band of a marketing page: a header, then a framed ordered list where each stage is one row with its two-digit number, name and sentence, and an optional scene beside the list. It is a page section: the site places it from a `{ _id: 'steps-list-section', props, scenes? }` entry and binds `props` straight onto it.

- Import: `import StepsListSection from '@aziontech/ui/steps-list-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [steps-list-section.json](steps-list-section.json)

It composes the shared `SectionBand` part (`module`, `module-header` and `registration-frame`), with `label` set to `title` and `marks="bottom"`. Unlike `process-scroll-section`, the stages stay static, with no horizontal track and no pinning. The `list` variant stacks them in one column that reads top to bottom; the `card` variant (the "how it works" band, formerly the step grid on the 5.x branch) sets them side by side as numbered cards, three or four to a row, joined by a rule that fills in when the band scrolls into view, with an optional button beside the header.

## Usage

```vue
<script setup>
  import StepsListSection from '@aziontech/ui/steps-list-section'
</script>

<template>
  <StepsListSection
    eyebrow="Hiring process"
    title="From application to offer"
    aria-label="Hiring process stages"
    :steps="[
      { title: 'Application', description: 'Send your profile for the role you want.' },
      { title: 'Interviews', description: 'Meet the team you would work with.' },
      { title: 'Offer', description: 'Get an offer and agree on a start date.' }
    ]"
  />
</template>
```

## When to use

- Use StepsListSection to list the stages of a process in order, such as a hiring process, an onboarding path or a migration plan, placed from page JSON.
- Rendering page JSON, or you need a whole band with no custom content: the section (`steps-list-section`). Building an SFC by hand: compose `Module`, `ModuleHeader` and `RegistrationFrame` yourself.
- Three to six stages that each fit one sentence, with an optional scene filling the other half (`list`).
- A short "how it works" process (apply, integrate, launch) that ends in one call to action: `variant="card"` with `primaryAction`.

## When not to use

- For stages that each carry a picture or a long text and should scroll sideways as tall cards: use `process-scroll-section`.
- For steps a reader follows in a document, with code under each step: use `doc-steps`.
- For unordered capabilities or benefits: use `capability-grid-section`.

## Do

- Name each stage with a noun phrase and keep its sentence to one line of intent.
- Give the band a scene (a registered scene in the entry's `scenes.scene`) when the list is short; the list runs full width without one.
- `descriptionWidth` from the sample is left out on purpose: no page data sets it, and the header keeps its default measure.
- Set `ariaLabel` to name the list for screen readers ("Hiring process stages").
- With `variant="card"`, use three, four or six stages: the row takes three or four cards, whichever leaves fewer empty cells in the last row, and a name of one or two words reads best on a card.

## Related

- [process-scroll-section](process-scroll-section.md): the stages as tall cards on a horizontal track.
- [capability-grid-section](capability-grid-section.md): a grid of capabilities with no order.
- [doc-steps](doc-steps.md): numbered steps in a documentation page.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the headline. |
| `title` | `string` | `''` | Headline of the band and the name of its region; the band renders nothing without it. |
| `description` | `string` | `''` | Supporting sentence of the headline. |
| `titleAlign` | `'start' \| 'center' \| 'split'` | `'center'` | Placement of the header: `center`, `start`, or `split` with the description beside the headline. |
| `steps` | `StepsListSectionStep[]` | `[]` | The stages, in order; each is `{ title, description }` and renders as one numbered row. The band renders nothing without steps. |
| `ariaLabel` | `string` | `''` | Accessible name of the ordered list; empty leaves the list unnamed inside the named band. |
| `variant` | `'list' \| 'card'` | `'list'` | Layout of the stages: `list` stacks one numbered row per stage, `card` sets numbered cards side by side, joined by a rule that fills in when the band scrolls into view. |
| `primaryAction` | `StepsListSectionAction` | `undefined` | Button beside the header, secondary; shown only with a label and a link. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `scene` | — | The scene set beside the list from `lg` up and under it below; without it the list runs the full width. The `card` variant draws no scene. |

## States

- Visual states: `default`, `with-scene` (`data-scene` on the root when the `scene` slot is filled in the `list` variant), `card` (`data-variant` on the root mirrors `variant`), `started` (the `card` list reached 40% visibility; the rules between the numbers fill in)
- `data-columns` on the `card` list is `3` or `4`: four when that leaves fewer empty cells in the last row than three, otherwise three; below `lg` the cards take two columns, below `md` one, and the joining rules are hidden; the empty cells of an uneven last row are filled with the canvas, never the rule colour
- `data-started` is set on the `card` list while it is in view and removed once it leaves the viewport, so the fill replays on the next visit
- The header button renders only when `primaryAction` has both `label` and `href`
- Empty: with no `title` or no `steps` the band renders nothing, so a page entry with nothing to list leaves no empty frame

## Accessibility

- Keyboard map: `Tab` reaches the header button, `Enter` follows it.
- ARIA: the root `<section>` (from `SectionBand`) is the band's one region, named by `title` through `SectionBand`'s `label`; the stages are an `<ol>` (named by `ariaLabel` when set), each stage an `<li>` with its name as an `h3`. The two-digit number is `aria-hidden`, since the list already announces the position; the joining rules of the `card` variant are `aria-hidden` too.

## Right-to-left

- Icons: none.
- Keyboard: the header button only, in reading order.

## Responsive

- Container queries: none; the band follows the page column breakpoints.
- Narrow (below `lg`): the scene cell moves under the list and the list takes the full width; rows keep the number beside the text. The `card` variant takes two columns from `md` and one below, with the joining rules hidden.
- Touch: the header button only.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; stage names and sentences wrap.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use `list`, the default, to stack one numbered row per stage, each with its name and one sentence, here four onboarding stages under a centred header. With no scene the list runs the full width.

File: `examples/steps-list-section/default.vue`

#### Card

Use `card` when a few stages read best side by side: four publishing stages as numbered cards, joined by a rule that fills in as the band scrolls into view, with a button beside the header.

File: `examples/steps-list-section/card.vue`

### Compositions

#### Site JSON

Use page JSON when the marketing site builds the band with no code, like the Careers entry rendered by `SitePage`: `_id` picks the band, `props` bind onto it and `scenes.scene` names the registered `BrandGlobeScene` drawn beside the list.

File: `examples/steps-list-section/page-entry.vue`
