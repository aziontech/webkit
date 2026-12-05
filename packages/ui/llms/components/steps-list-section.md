# Steps List Section

> The numbered-stages band of a marketing page: a header, then a framed ordered list where each stage is one row with its two-digit number, name and sentence, and an optional scene beside the list. It is a page section: the site places it from a `{ _id: 'steps-list-section', props, scenes? }` entry and binds `props` straight onto it. It composes the shared `SectionBand` part (`module`, `module-header` and `registration-frame`), with `label` set to `title` and `marks="bottom"`. Unlike `process-scroll-section`, the stages stay in one static column that reads top to bottom, with no horizontal track and no pinning.

- Import: `import StepsListSection from '@aziontech/ui/steps-list-section'`
- Category: section · Surface: site · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [steps-list-section.json](steps-list-section.json)

## When to use

- Use StepsListSection to list the stages of a process in order, such as a hiring process, an onboarding path or a migration plan, placed from page JSON.
- Rendering page JSON, or you need a whole band with no custom content → the section (`steps-list-section`). Building an SFC by hand → compose `Module`, `ModuleHeader` and `RegistrationFrame` yourself.
- Three to six stages that each fit one sentence, with an optional scene filling the other half.

## Do

- Name each stage with a noun phrase and keep its sentence to one line of intent.
- Give the band a scene (a registered scene in the entry's `scenes.scene`) when the list is short; the list runs full width without one.
- `descriptionWidth` from the sample is left out on purpose: no page data sets it, and the header keeps its default measure.
- Set `ariaLabel` to name the list for screen readers ("Hiring process stages").

## Don’t

- For stages that each carry a picture or a long text and should scroll sideways as tall cards → use `process-scroll-section`.
- For steps a reader follows in a document, with code under each step → use `doc-steps`.
- For unordered capabilities or benefits → use `capability-grid-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [process-scroll-section](process-scroll-section.md) — the stages as tall cards on a horizontal track.
- [capability-grid-section](capability-grid-section.md) — a grid of capabilities with no order.
- [doc-steps](doc-steps.md) — numbered steps in a documentation page.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the headline. |
| `title` | `string` | `''` | false | Headline of the band and the name of its region; the band renders nothing without it. |
| `description` | `string` | `''` | false | Supporting sentence of the headline. |
| `titleAlign` | `ModuleHeaderAlign` | `'center'` | false | Placement of the header: `center`, `start`, or `split` with the description beside the headline. |
| `steps` | `StepsListSectionStep[]` | `[]` | false | The stages, in order; each is `{ title, description }` and renders as one numbered row. The band renders nothing without steps. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the ordered list; empty leaves the list unnamed inside the named band. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `scene` | — | The scene set beside the list from `lg` up and under it below; without it the list runs the full width. |

## States

- Extension points: `StepsListSectionProps` and `StepsListSectionStep` are exported; the consumer `class` merges onto the root; the root `data-testid` falls back to `steps-list-section` and the parts are `${testId}__list`, `__step`, `__scene`; the root carries `data-slot="steps-list-section"` (passed through `SectionBand`'s `$attrs`) and every part carries `data-slot` (`steps-list-section-list`, `-step`, `-number`, `-scene`).

- Visual states: `default`, `with-scene` (`data-scene` on the root when the `scene` slot is filled)
- Empty: with no `title` or no `steps` the band renders nothing, so a page entry with nothing to list leaves no empty frame

## Accessibility

- Visible focus: nothing in the band is interactive; a scene brings its own focus styles.
- Keyboard map: none.
- ARIA: the root `<section>` (from `SectionBand`) is the band's one region, named by `title` through `SectionBand`'s `label`; the stages are an `<ol>` (named by `ariaLabel` when set), each stage an `<li>` with its name as an `h3`. The two-digit number is `aria-hidden`, since the list already announces the position.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): muted text on canvas and default text on canvas meet AA in both themes.
- `motion-reduce:transition-none motion-reduce:transform-none` — the band adds no motion.
- Touch target ≥40×40 px — not applicable, nothing is interactive.

## Right-to-left

- Layout: logical utilities only; the number sits at the inline start of each row and the scene cell at the inline end, both mirrored under `dir="rtl"`.
- Icons: none.
- Keyboard: nothing is interactive.
- User data: none.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON.

- Formatting: the step number is the 1-based position padded to two digits (`01`), the same in every locale.

## Responsive

- Container queries: none; the band follows the page column breakpoints.
- Narrow (below `lg`): the scene cell moves under the list and the list takes the full width; rows keep the number beside the text.
- Touch: nothing is interactive.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; stage names and sentences wrap.

## Examples

### Default

```vue
<script setup>
  import StepsListSection from '@aziontech/ui/steps-list-section'
</script>

<template>
  <StepsListSection
    eyebrow="Onboarding"
    title="From sign-up to production"
    description="Four stages take a new account from the first deploy to live traffic."
    aria-label="Onboarding stages"
    :steps="[
      { title: 'Create the account', description: 'Sign up and create the Acme Inc. workspace.' },
      {
        title: 'Deploy an application',
        description: 'Start from a template and deploy acme-store to a preview domain.'
      },
      {
        title: 'Protect it',
        description: 'Turn on Firewall rules and Network Shield for the application.'
      },
      {
        title: 'Point the domain',
        description: 'Move www.example.com to the workload and watch the traffic arrive.'
      }
    ]"
  />
</template>
```

### Site JSON

```vue
<script setup lang="ts">
  import SitePage, { type SitePageSection } from '@aziontech/ui/site-page'

  import entry from './site-careers.json'

  const sections: SitePageSection[] = [entry]
</script>

<template>
  <SitePage :sections="sections" />
</template>
```
