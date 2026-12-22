---
name: steps-list-section
category: section
structure: monolithic
status: implemented
stability: preview
spec_version: 3
template: 2
checksum: 0a46f772e9acb2dbdddcc4f0729a578cc0b14d290ab21ba98d89239204838bf7
created: 2026-12-05
last_updated: 2026-12-22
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
- `descriptionWidth` from the sample is left out on purpose: no page data sets it, and the header keeps its default measure.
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
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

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

- Bundle budget: 4.6 KB gzip, the `.size-limit.json` entry `steps-list-section`. The scene is the page's and is not counted.
- Runtime budget: none for `list`, which is static; the `card` variant keeps one `IntersectionObserver` on its list.
- Heavy parts: none.

## Examples

- Default: four stages with a header and no scene.
- Card: use `card` when a few stages read best side by side: four publishing stages as numbered cards, joined by a rule that fills in as the band scrolls into view, with a button beside the header.
- SiteJson: use page JSON when the marketing site builds the band with no code, like the Careers entry rendered by `SitePage`: `_id` picks the band, `props` bind onto it and `scenes.scene` names the registered `BrandGlobeScene` drawn beside the list.
- Site JSON `site-careers.json` / `site-careers.vue` holds the careers hiring process with the registered `BrandGlobeScene` beside the list (page entry rendered by `SitePage`, `scenes.scene`). The sample's `GridLightsScene` is not in the scene registry and is not ported here.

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
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
