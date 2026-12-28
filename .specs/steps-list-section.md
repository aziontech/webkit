---
name: steps-list-section
category: section
structure: monolithic
status: implemented
stability: preview
spec_version: 4
template: 2
checksum: 9508faffd9f43d3590ae4ea697eff5364c93f5a0e01e52bbfbef3a660c915f8a
created: 2026-12-05
last_updated: 2026-12-28
---

# StepsListSection — Component Spec

## Purpose

The numbered-stages band of a marketing page: a header, then a framed ordered list where each stage is one row with its two-digit number, name and sentence, and an optional scene beside the list. It is a page section: the site places it from a `{ _id: 'steps-list-section', props, scenes? }` entry and binds `props` straight onto it. It composes the shared `SectionBand` part (`module`, `module-header` and `registration-frame`), with `label` set to `title` and `marks="bottom"`. Unlike `process-scroll-section`, the stages stay static, with no horizontal track and no pinning. The `list` variant stacks them in one column that reads top to bottom; the `card` variant (the "how it works" band, formerly the step grid on the 5.x branch) sets them side by side as numbered cards, three or four to a row, joined by a rule that fills in when the band scrolls into view, with an optional button beside the header.

## When to use

- Use StepsListSection to list the stages of a process in order, such as a hiring process, an onboarding path or a migration plan, placed from page JSON.
- Rendering page JSON, or you need a whole band with no custom content: the section (`steps-list-section`). Building an SFC by hand: compose `Module`, `ModuleHeader` and `RegistrationFrame` yourself.
- Three to six stages that each fit one sentence, with an optional scene filling the other half (`list`).
- A short "how it works" process (apply, integrate, launch) that ends in one call to action: `variant="card"` with `primaryAction`.

## When NOT to use

- For stages that each carry a picture or a long text and should scroll sideways as tall cards: use `process-scroll-section`.
- For steps a reader follows in a document, with code under each step: use `doc-steps`.
- For unordered capabilities or benefits: use `capability-grid-section`.

## Related

- `process-scroll-section`: the stages as tall cards on a horizontal track.
- `capability-grid-section`: a grid of capabilities with no order.
- `doc-steps`: numbered steps in a documentation page.

## Best practices

- Name each stage with a noun phrase and keep its sentence to one line of intent.
- Give the band a scene (a registered scene in the entry's `scenes.scene`) when the list is short; the list runs full width without one.
- The header keeps its default measure; there is no prop for the description's width.
- Set `ariaLabel` to name the list for screen readers ("Hiring process stages").
- With `variant="card"`, use three, four or six stages: the row takes three or four cards, whichever leaves fewer empty cells in the last row, and a name of one or two words reads best on a card.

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

## Props

| Prop            | Type                      | Default     | Required | JSDoc                                                                                                                                                                    |
| --------------- | ------------------------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `anchor`        | `string`                  | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                           |
| `eyebrow`       | `string`                  | `''`        | false    | Eyebrow above the headline.                                                                                                                                              |
| `title`         | `string`                  | `''`        | false    | Headline of the band and the name of its region; the band renders nothing without it.                                                                                    |
| `description`   | `string`                  | `''`        | false    | Supporting sentence of the headline.                                                                                                                                     |
| `titleAlign`    | `ModuleHeaderAlign`       | `'center'`  | false    | Placement of the header: `center`, `start`, or `split` with the description beside the headline.                                                                         |
| `steps`         | `StepsListSectionStep[]`  | `[]`        | false    | The stages, in order; each is `{ title, description }` and renders as one numbered row. The band renders nothing without steps.                                          |
| `ariaLabel`     | `string`                  | `''`        | false    | Accessible name of the ordered list; empty leaves the list unnamed inside the named band.                                                                                |
| `variant`       | `StepsListSectionVariant` | `'list'`    | false    | Layout of the stages: `list` stacks one numbered row per stage, `card` sets numbered cards side by side, joined by a rule that fills in when the band scrolls into view. |
| `primaryAction` | `StepsListSectionAction`  | `undefined` | false    | Button beside the header, secondary; shown only with a label and a link.                                                                                                 |

## Events

| _none_ | — | — |

## Slots

| Slot    | Scope | Notes                                                                                                                                      |
| ------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `scene` | —     | The scene set beside the list from `lg` up and under it below; without it the list runs the full width. The `card` variant draws no scene. |

## States

- Extension points: `StepsListSectionProps`, `StepsListSectionStep`, `StepsListSectionVariant` and `StepsListSectionAction` are exported; the consumer `class` merges onto the root; the root `data-testid` falls back to `steps-list-section` and the parts are `${testId}__list`, `__step`, `__scene`; the root carries `data-slot="steps-list-section"` (passed through `SectionBand`'s `$attrs`) and every part carries `data-slot` (`steps-list-section-list`, `-step`, `-number`, `-rule`, `-scene`).

- Visual states: `default`, `with-scene` (`data-scene` on the root when the `scene` slot is filled in the `list` variant), `card` (`data-variant` on the root mirrors `variant`), `started` (the `card` list reached 40% visibility; the rules between the numbers fill in)
- `data-columns` on the `card` list is `3` or `4`: four when that leaves fewer empty cells in the last row than three, otherwise three; below `lg` the cards take two columns, below `md` one, and the joining rules are hidden; the empty cells of an uneven last row are filled with the canvas, never the rule colour
- `data-started` is set on the `card` list while it is in view and removed once it leaves the viewport, so the fill replays on the next visit
- The header button renders only when `primaryAction` has both `label` and `href`
- Empty: with no `title` or no `steps` the band renders nothing, so a page entry with nothing to list leaves no empty frame

## Motion & Animations

| Trigger                                          | Animation / Transition                                                                                                                                                                                                                                | Token                                          | Reduced-motion fallback                                 |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------- |
| `card` list enters the viewport (`data-started`) | each joining rule's fill scales from 0 to full width along the inline axis: `transition-transform duration-slow-01 ease-productive-entrance`, staggered one `duration-slow-01` per rule through `--steps-list-section-rule-delay` set inline per rule | `duration-slow-01`, `ease-productive-entrance` | `motion-reduce:transition-none`: the rules fill at once |

## Tokens

| Region                       | Token (TOKENS.md)                         |
| ---------------------------- | ----------------------------------------- |
| frame rules, row dividers    | `var(--border-default)`                   |
| list cell                    | `var(--bg-canvas)`                        |
| scene cell                   | `var(--bg-surface)`                       |
| step number, stage sentence  | `var(--text-muted)`                       |
| stage name                   | `var(--text-default)`                     |
| row padding, number gap      | `var(--spacing-xl)`, `var(--spacing-lg)`  |
| name to sentence gap         | `var(--spacing-sm)`                       |
| step number type             | `text-big-number-md`                      |
| stage name type              | `text-heading-xs`, `text-heading-sm` (lg) |
| stage sentence type          | `text-body-md`                            |
| joining rule (track, `card`) | `var(--border-default)`                   |
| joining rule (fill, `card`)  | `var(--primary)`                          |
| header button                | owned by `button` (`secondary`)           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: the header button, when set, carries the button focus ring; nothing else in the band is interactive; a scene brings its own focus styles.
- Keyboard map: `Tab` reaches the header button, `Enter` follows it.
- ARIA: the root `<section>` (from `SectionBand`) is the band's one region, named by `title` through `SectionBand`'s `label`; the stages are an `<ol>` (named by `ariaLabel` when set), each stage an `<li>` with its name as an `h3`. The two-digit number is `aria-hidden`, since the list already announces the position; the joining rules of the `card` variant are `aria-hidden` too.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): muted text on canvas and default text on canvas meet AA in both themes.
- `motion-reduce:transition-none` on every rule fill of the `card` variant; the `list` variant adds no motion.
- Touch target: the header button is a large button.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON.

- Formatting: the step number is the 1-based position padded to two digits (`01`), the same in every locale.

## Right-to-left

- Layout: logical utilities only; the number sits at the inline start of each row and the scene cell at the inline end, both mirrored under `dir="rtl"`. The `card` rules fill from the inline start (`origin-left`, `rtl:origin-right`).
- Icons: none.
- Keyboard: the header button only, in reading order.
- User data: none.

## Responsive

- Container queries: none; the band follows the page column breakpoints.
- Narrow (below `lg`): the scene cell moves under the list and the list takes the full width; rows keep the number beside the text. The `card` variant takes two columns from `md` and one below, with the joining rules hidden.
- Touch: the header button only.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; stage names and sentences wrap.

## Performance

- Bundle budget: the `steps-list-section` entry in `.size-limit.json`. The scene is the page's and is not counted.
- Runtime budget: none for `list`, which is static; the `card` variant keeps one `IntersectionObserver` on its list.
- Heavy parts: none.

## Examples

- Default: four stages with a header and no scene.
- Card: use `card` when a few stages read best side by side: four publishing stages as numbered cards, joined by a rule that fills in as the band scrolls into view, with a button beside the header.
- SiteJson: use page JSON when the marketing site builds the band with no code, like the Careers entry rendered by `SitePage`: `_id` picks the band, `props` bind onto it and `scenes.scene` names the registered `BrandGlobeScene` drawn beside the list.
- Site JSON `site-careers.json` / `site-careers.vue` holds the careers hiring process with the registered `BrandGlobeScene` beside the list (page entry rendered by `SitePage`, `scenes.scene`).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
