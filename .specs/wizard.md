---
name: wizard
category: navigation
structure: composition
status: implemented
checksum: 6aba7bc79d0104e16a733ee2b3a09a286c49e013ac5ecd39cd3b5ceeb999ee29
spec_version: 11
created: 2026-11-10
last_updated: 2026-12-11
---

# Wizard — Component Spec

## Purpose

A multi-step create flow that fills the page below its creation header. It puts the step rail in a
full-height column on the start side, and beside it a content column that scrolls on its own: the page
heading (the `header` slot), the current step's header and fields, and an action row with Previous at
the start and Next at the end in a bar fixed at the bottom of the view, the content fading into it as it scrolls. Leaving the
flow belongs to the page (the creation header's back control and `Escape`), so the wizard has no Cancel.
On the last step, Next becomes the submit action. It owns the order, which steps can be reached and where focus
goes. The consumer owns the fields, the validation and the request.

It differs from its siblings by owning the **whole flow**. `stepper` is only the rail and leaves layout,
actions and gating to the caller. `tabs` switches between peer views that have no order and no
completion.

## When to use

- Use Wizard for any ordered multi-step create: Stepper + step content + Previous/Next footer; compose Stepper alone only when the footer and gating must be custom.
- Creating a resource takes several ordered decisions, and showing them all at once would overwhelm the
  reader (a create page split into Configure > Settings > Review).
- The reader has to finish a step before moving on. Validation runs on Next and can stop the move.
- The flow needs a review step before the final submit, and earlier steps must stay reachable to fix
  an answer.

## When NOT to use

- A short form that fits one screen. A wizard adds clicks without adding clarity: use a plain form
  inside `drawer` or a create page.
- A confirmation or a single decision: use `dialog`.
- Peer views with no order and no completion: use `tabs`.
- A custom multi-step layout where the caller needs its own actions or a different arrangement: compose
  `stepper` + `stepper-step` directly.
- Numbered instructions inside documentation: use `doc-steps` (`DocSteps.Step`).

## Related

- `stepper`: the rail this component composes. Reach for it alone when the footer and gating must be
  your own.
- `tabs`: unordered peer views with no completion state.
- `dialog`: a single, short decision on an overlay.
- `drawer`: a single-step create or edit form beside the page.
- `alert`: the inline error to show inside a step when Next is blocked.

## Best practices

- Make the wizard the flex child that fills the page below the creation header (a `flex h-dvh flex-col` page with the wizard in a `flex min-h-0 flex-1 flex-col` `main`): the rail runs the full height, the content column scrolls on its own, fading its edge when more of the step lies past it, and the footer bar stays fixed below it. In a box with a set height (a `Card`, a drawer body) it takes that height the same way; in a box with no set height it grows with its step and the footer bar follows the step.
- Keep step state in the consumer (refs or a form store). Only the active step renders its content, so a
  field that lives only in the DOM is lost when the reader leaves its step.
- Validate in the `next` handler and call `event.preventDefault()` synchronously to block the move. For
  async validation, prevent first, then set the `v-model` index yourself once the check passes.
- Show why Next was blocked inside the step (an inline `alert` or the field's `invalid` +
  `helperText`), never only by not moving. Set `invalid` on the `Wizard.Step` while it holds an error,
  so the rail marks it too; clear it once the answer is fixed.
- The rail reaches every step the reader has already reached, forward too. A forward jump does not
  fire `next`, so validate every step again on `submit` and mark the failing ones `invalid`.
- Give every step a title that names the decision (`Settings`, `Review`) and keep it short. The same
  title reads in the rail and in the step header.
- Make the last step a review of the answers when the resource is costly to change after creation, and
  set `submitLabel` to the verb the button does (`Create`, `Deploy`).
- Put the page heading (a `PageHeader` naming the create) in the `header` slot, so it sits in the
  content column beside the rail and scrolls with the steps.
- Leave the flow from the page: the creation header's back control and `Escape` (`useEscapeToCancel`),
  both behind the unsaved-changes guard. The wizard draws no Cancel.
- Bind `loading` to the submit request. It disables Previous and the rail, so the handler needs no
  guard of its own.
- Mark a step `optional` only when Next works with every field in it empty.
- Always pass `aria-label` naming the task (`Create application`). Without it, the root is an
  unnamed region.
- The wizard sets its own content width (`.layout-column-form` with the page's side inset). Place it
  straight in the page, never inside a width container, so the rail can reach the page edge.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Wizard from '@aziontech/ui/wizard'
  import PageHeader from '@aziontech/ui/page-header'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'

  const step = ref(0)
  const name = ref('')
  const saving = ref(false)

  const onNext = (event, current) => {
    if (current === 0 && !name.value) event.preventDefault()
  }

</script>

<template>
  <Wizard
    v-model="step"
    aria-label="Create resource"
    submit-label="Create"
    :loading="saving"
    @next="onNext"
    @submit="saving = true"
  >
    <template #header>
      <PageHeader
        title="Create resource"
        description="Answer each step, review, then create it."
      />
    </template>
    <Wizard.Step
      title="Configure"
      description="Name the resource and choose where it runs."
    >
      <Field required>
        <Field.Label>Name</Field.Label>
        <Input v-model="name" />
      </Field>
    </Wizard.Step>
    <Wizard.Step
      title="Settings"
      description="Fine-tune the defaults."
      optional
    >
      <p>Settings fields</p>
    </Wizard.Step>
    <Wizard.Step
      title="Review"
      description="Check every answer before creating."
    >
      <p>Review summary</p>
    </Wizard.Step>
  </Wizard>
</template>
```

Tree-shaking alternative: import the standalone root and the sub-component from their own entries, so
the `Object.assign` compound is not pulled in:

```vue
<script setup>
  import Wizard from '@aziontech/ui/wizard-root'
  import WizardStep from '@aziontech/ui/wizard-step'
</script>
```

## Sub-components

The root ships a **compound API**. An `index.ts` beside `wizard.vue` attaches the sub-component to the
root, so `<Wizard.Step>` resolves from one import. The standalone imports remain the tree-shaking path.
The wizard has no open/closed state, so it has no `Trigger` / `Content`. The anatomy name is `Step`,
because that is what the part is.

Shared state flows through `provide`/`inject` (`injection-key.ts` +
`composables/use-wizard-context.ts`), so the consumer wires nothing. The root provides a context with
the ordered step registry, the active index, the total, `loading`, and the functions `register`,
`attach` and `unregister`. `useWizardContext()` throws a clear error when a `Wizard.Step` is rendered
outside a `<Wizard>`. Steps are ordered by document position (the same `compareDocumentPosition`
approach `stepper` uses), not by mount order, so a step inserted later still numbers correctly.

The root composes, and does not re-implement:

- `Stepper` + `Stepper.Step` (`@aziontech/ui/stepper`) for the rail. The root renders one
  `Stepper.Step` per registered `Wizard.Step` and passes:
  - `value` = `String(index)`.
  - `title` = the step's `title`.
  - `state` = `'error'` for a step marked `invalid`; otherwise `'complete'` for every step before the
    furthest step reached, except the active one, and `'upcoming'` for the rest. The rail derives
    `current` itself.
  - `disabled` = `true` for every step after the furthest step reached, and for every step while
    `loading`. The furthest step reached is the highest index the `v-model` has held since mount.
  - `data-invalid` on the `Stepper.Step` root when the step is `invalid`. `Stepper.Step` draws the
    `error` state with the danger tokens and reads its error word (`stepper.error`, `Needs attention`)
    to screen readers.

  An `optional` step passes the word `Optional` as the `Stepper.Step` description, so it sits directly under the title. The rail's `v-model`
  is the active index as a string, and a rail activation writes `Number(value)` back to the `v-model` index.

- `ScrollArea` (`@aziontech/ui/scroll-area`) with `fade` for the content column, so the step scrolls
  on its own and fades the edge that has more content past it.

- `Button` (`@aziontech/ui/button`) for the two footer actions, both `size="medium"` (32px), the size
  of a create page's actions:
  - Previous is `variant="outline"`, at the start of the footer, so the filled primary action is the only filled button in the footer. It is not rendered (`v-if`, not hidden) on step 1.
  - Next is `variant="primary"`, at the end (`ms-auto`). On the last step its label becomes `submitLabel`, it emits
    `submit` instead of `next`, and it carries `loading`.

- `wizard-step/wizard-step.vue`: one step: its header and its content. It registers itself with the
  root on mount and reads back its zero-based index, the total, and whether it is the active step. It
  always renders its own root (a `<div role="group">` labelled by its heading), so document-order
  registration works. When inactive, that root is `hidden` and its content is not mounted (`v-if`).
  When active, it renders:
  - The header: the counter `Step {n} of {N}` as a visually hidden paragraph (`sr-only`) with an id from
    `useId()`; the rail shows the position on screen, and the root's progress line does when the rail hides.
  - The title as an `<h2 tabindex="-1">` with `aria-describedby` pointing at the counter, followed by
    `Optional` when `optional` is set.
  - The `description` paragraph, only when non-empty.
  - Below the header, the default slot inside a `<Transition>` that fades it in.
  - When it becomes active after the initial render, it moves focus to its heading.
  - Props: `title?: string` (default `''`: what this step decides, in the reader's words; shown in the
    rail and as the step heading), `description?: string` (default `''`: one line under the heading
    saying what the step is for; omitted when empty), `optional?: boolean` (default `false`: marks the
    step as skippable: shows `Optional` beside the title in the rail and in the header),
    `invalid?: boolean` (default `false`: the step holds an error: the rail shows it in the error
    state and the step root carries `data-invalid`), `type?: WizardStepType` (default `'form'`;
    `'form' | 'choice'`: a `form` step shows its header and the Next action; a `choice` step is
    answered by picking, so its header is visually hidden (`sr-only`, still the group's name and the
    focus target), its content starts at the top, and the root hides the `header` slot and the primary
    action while it is on screen).
  - Slot: `default`: the step's content (fields, review summary).
  - `data-testid` fallback: `wizard-step` (consumer `data-testid` wins).

Resulting layout (no per-component `package.json`; the root `packages/ui/package.json#exports`
resolves every path, and `.d.ts` is generated at publish time):

```
packages/ui/src/components/navigation/wizard/
├── wizard.vue                   (root; owns the model, provides the registry, renders rail + footer)
├── wizard.test.ts
├── index.ts                     (compound: attaches Step to the root)
├── injection-key.ts             (shared WizardContext)
├── composables/
│   └── use-wizard-context.ts    (injects; throws outside a Wizard)
└── wizard-step/
    └── wizard-step.vue
```

Exports to add to `packages/ui/package.json#exports` (flat public names; category lives in the
folder only):

```jsonc
"./wizard": "./src/components/navigation/wizard/index.ts",
"./wizard-root": "./src/components/navigation/wizard/wizard.vue",
"./wizard-step": "./src/components/navigation/wizard/wizard-step/wizard-step.vue"
```

`./wizard` also exports `useWizardContext` and the `WizardContext`, `WizardStepHandle`, `WizardStepMeta` and `WizardStepRecord` types (`CODE_QUALITY.md` § 3.5).

## Props

| Prop          | Type      | Default | Required | JSDoc                                                                                                                         |
| ------------- | --------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `submitLabel` | `string`  | `''`    | false    | Label of the primary action on the last step, where Next becomes the submit action. Empty uses the locale catalog (`Create`). |
| `loading`     | `boolean` | `false` | false    | Submit in progress: the primary action shows its loading state, and Previous and every rail step are disabled.                |
| `ariaLabel`   | `string`  | `''`    | false    | Accessible name for the wizard region. Name the task, for example Create application.                                         |

## v-model

| Model     | Type                  | Default     | Emits               | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------- | --------------------- | ----------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `number \| undefined` | `undefined` | `update:modelValue` | Zero-based index of the step on screen, through `defineModel<number \| undefined>()`, the primary value as on `Stepper` and every sibling. Written by Next (after an un-prevented `next`), by Previous (index − 1) and by a rail jump to any step already reached. Rendering clamps an out-of-range value to `0 … N − 1` without emitting. The rail `Stepper` identifies steps by string `value`; the wizard by numeric index, because its steps are positional. |

## Events

| Event    | Payload                             | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `next`   | `(event: MouseEvent, step: number)` | Fired when Next is activated on any step but the last, **before** the wizard advances. `step` is the zero-based index of the step being left, which is the one to validate. Cancelable: if a handler calls `event.preventDefault()` synchronously, the wizard stays on `step`. Otherwise it writes `step + 1` to the `v-model` index. Not fired by Previous or by rail jumps, which only reach steps the reader has already reached. |
| `submit` | `(event: MouseEvent)`               | Fired when the primary action is activated on the last step. The wizard changes no state. The consumer starts the request and binds `loading`. Not fired while `loading`.                                                                                                                                                                                                                                                            |

## Slots

| Slot      | Scope | Notes                                                                                                             |
| --------- | ----- | ----------------------------------------------------------------------------------------------------------------- |
| `default` | —     | The `Wizard.Step` children, in the order they are numbered and navigated.                                         |
| `header`  | —     | The page heading (a `PageHeader` naming the create), in the content column above the steps. It scrolls with them. |

## States

- Visual states: `default`, `loading`. Interactive states (`hover`, `focus-visible`, `active`,
  `disabled`) belong to the composed `Button` and `Stepper.Step`, not to the wizard's own elements.
- `data-loading` on the root mirrors `loading`.
- `data-active-step` on the root mirrors the clamped `v-model` index.
- `data-active` on `Wizard.Step` is present only on the step on screen.
- `data-optional` on `Wizard.Step` mirrors `optional`.
- `data-invalid` on `Wizard.Step` and on its rail step mirrors `invalid`.
- Rail step statuses come from `Stepper.Step`. A step marked `invalid` is `error`. Otherwise every step
  before the furthest step reached is `complete`, the active one is `current` (derived by the rail),
  the furthest step reached is `upcoming` and enabled, and every step after it is `upcoming` +
  `disabled`.
- No `data-state`: the wizard has no open/closed state.

State matrix:

| State         | Trigger                                      | Renders                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| first step    | `modelValue === 0`                           | Previous is not rendered. The footer shows Next at the end.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| middle step   | `0 < modelValue < N − 1`                     | Previous at the start and Next at the end.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| last step     | `modelValue === N − 1`                       | The primary action reads `submitLabel` and emits `submit`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| single step   | `N === 1`                                    | Previous is not rendered, and the primary action is the submit action from the start.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| loading       | `loading`                                    | The primary `Button` gets `loading` (spinner + `aria-busy`, click suppressed). Previous is `disabled`, and every `Stepper.Step` is `disabled`.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| next blocked  | `next` handler calls `preventDefault`        | The wizard stays on the step. The consumer renders the reason inside the step's slot.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| invalid step  | `Wizard.Step` `invalid`                      | The step root carries `data-invalid`. Its rail step carries `data-invalid` and renders the `Stepper.Step` `error` state: the danger dot with the warning glyph and the screen-reader word `Needs attention`.                                                                                                                                                                                                                                                                                                                                                                                    |
| step reached  | the `v-model` index once held a step         | That step and every step before it stay reachable from the rail after the reader goes back.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| narrow box    | wizard box under `@2xl`                      | The rail is not displayed (`@max-2xl/wizard:hidden`). The root shows its own `Step n of N` progress line (`wizard.stepOf`, announced through `useAnnouncer`, `data-testid="<testid>__progress"`) at the top of the content column, the only counter on screen (the step header's counter is visually hidden at every width); the step title follows it and the footer stays below.                                                                                                                                                                                                              |
| narrow footer | the labels do not fit on one row             | The footer keeps Previous at the start and the primary action at the end; when a long `submitLabel` does not fit beside Previous the row wraps and the primary action moves to its own row, still at the end, so it is never cut off. The order on screen is the DOM and focus order: Previous, primary.                                                                                                                                                                                                                                                                                        |
| long step     | the step runs past the scroll box            | The content column is a `ScrollArea` with `fade`: it scrolls on its own and masks the edge that still has content past it, by the distance left (at most 64px), so the last field never ends on a hard cut. The footer is a fixed bar below it (`shrink-0`, `--bg-canvas` with a top rule in `--border-default`, `--spacing-md` above and below the buttons), never over the step, so Previous and Next stay reachable without scrolling to the end and a field's error is never hidden behind them. A field the reader tabs to scrolls clear of the fade (the scroll area's `scroll-padding`). |
| step change   | the `v-model` index changes after mount      | The content column scrolls back to its top, so the page heading and the new step's header show first.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| choice step   | the active `Wizard.Step` has `type="choice"` | The step is answered by picking inside it (a chooser that sets the `v-model` index itself), so the root hides the `header` slot and the primary action, and the step's header is visually hidden; the content brings its own heading. Previous stays when the step is not the first; on the first step the footer is not rendered.                                                                                                                                                                                                                                                              |

The root is a row that fills its parent (`flex h-full min-h-0 w-full flex-1`): a flex column or any box with a set height. From `@2xl` of the wizard's own box (`@container/wizard`, so a wizard in a drawer or split view follows that box) the rail column sits on the start side: full height, `w-(--container-3xs)`, a `border-e` in `--border-default` at `--border-width-default`, `--spacing-md` inline and `--layout-section-gap` block padding, scrolling on its own when the steps outrun it. Beside it the content column (`min-w-0 flex-1 flex-col`) stacks a `ScrollArea` with `fade` (`flex-1`, `data-testid="<testid>__content"`) over the footer bar. The scroll area holds a form column (`layout-column-form layout-boundary-inline`, `--layout-section-gap` above and below) that stacks the `header` slot (`--layout-section-gap` below it when given), the progress line and the active step. The footer bar (`shrink-0`, `data-testid="<testid>__bar"`) spans the content column with `--bg-canvas` and a top rule in `--border-default` at `--border-width-default`, and holds the same form column with a row of Previous at the start and the primary action at the end; it stays fixed at the bottom of the view because the scroll area takes the rest of the height, and the scroll area's fade dissolves the step into it. The footer row wraps (`flex-wrap`) rather than overflow.

- Server render and hydration: steps register from their own setup, after the root has rendered, so until mount the root does not use the step count. The step shown, `data-active-step` and Previous follow the requested `v-model` index (clamped at 0), and the primary action reads Next; on mount the index is clamped to the registered steps and the last step reads the submit label. The server HTML and the first client render therefore match.

## Responsive

- Container queries: `@container/wizard` on the root. From `@2xl` (752 px) the rail sits beside the content; below it the rail hides and the root shows `Step n of N`.
- Footer: one row with Previous at the start and the primary action at the end (`ms-auto`), wrapping when the labels do not fit, with the primary action kept at the end. The order is the DOM order, so focus and reading order match the screen, and `start` / `end` follow the text direction.
- Reflow: no horizontal scroll and no clipped action at 320 px; the footer carries `data-testid="<testid>__footer"`.

## Motion & Animations

| Trigger            | Animation / Transition                                                                                                                                                                                                                                                                              | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------- |
| active step enters | `animate-content-enter` on the step (heading and content), through a Vue `<Transition>` without `appear` in `wizard-step.vue`: the step shown at first paint is still, and only a step change animates. There is no leave transition: the outgoing step unmounts at once, so two steps never stack. | `content-enter` (theme animation catalog)              | `motion-reduce:animate-none` (instant swap)   |
| rail status change | owned by the composed `Stepper` (connector fill, disc, colors). The wizard adds no classes.                                                                                                                                                                                                         | component                                              | handled inside `Stepper`                      |
| submit in progress | owned by the composed `Button` (`loading` spinner)                                                                                                                                                                                                                                                  | component                                              | handled inside `Button` (`aria-hidden` glyph) |

## Tokens

| Region                                    | Token (TOKENS.md)                                                                                                    |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| typography (step heading)                 | `.text-title-sm`, smaller than the page heading in the `header` slot (a default-size `PageHeader`, `.text-title-md`) |
| typography (step description)             | `.text-body-sm`                                                                                                      |
| typography (Optional, header)             | `.text-body-sm`                                                                                                      |
| typography (Optional, rail)               | `.text-body-sm`                                                                                                      |
| heading ink                               | `var(--text-default)`                                                                                                |
| description ink                           | `var(--text-muted)`                                                                                                  |
| Optional ink                              | `var(--text-muted)`                                                                                                  |
| rail column width (@2xl+)                 | `var(--container-3xs)`                                                                                               |
| rail divider                              | `var(--border-default)` at `var(--border-width-default)`                                                             |
| rail padding                              | `var(--spacing-md)` inline, `var(--layout-section-gap)` block                                                        |
| content column width                      | `var(--layout-measure-form)` plus `var(--layout-boundary-inline)` each side                                          |
| spacing (content top, header ↔ steps)     | `var(--layout-section-gap)`                                                                                          |
| spacing (counter ↔ heading ↔ description) | `var(--spacing-2xs)`                                                                                                 |
| spacing (header ↔ step content)           | `var(--spacing-lg)`                                                                                                  |
| spacing (footer bar block padding)        | `var(--spacing-md)`, above and below the buttons                                                                     |
| footer bar fill and rule                  | `var(--bg-canvas)`, top rule `var(--border-default)` at `var(--border-width-default)`                                |
| content fade                              | the `ScrollArea` `fade` mask, sized by the distance left to scroll                                                   |
| spacing (between footer buttons)          | `var(--spacing-xs)`                                                                                                  |
| spacing (title ↔ Optional)                | `var(--spacing-xs)`                                                                                                  |
| ring (composed controls)                  | `var(--ring-color)`                                                                                                  |
| ring offset (composed controls)           | `var(--bg-canvas)`                                                                                                   |

## Theme gaps

| Figma variable                                      | Temporary primitive                                                                                                                                                                                                                   | Follow-up                                                                                                                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| — (no Figma frame; authored from the brief, Mode B) | —                                                                                                                                                                                                                                     | `TODO: link a Figma frame and a .figma.ts Code Connect mapping once the design exists`                                                                                                         |
| — (copy gap, not a token gap)                       | Fixed English strings: `Previous`, `Next`, `Step {n} of {N}`, `Optional`. Only the submit label is a prop (`submitLabel`).                                                                                                            | `TODO: open question — add label props (previousLabel, nextLabel) or adopt a package i18n strategy before approval; not added here because the brief did not state them`                       |
| — (behavior open question)                          | Rail jumps go **backward only**. Steps after the active one are disabled even when visited before, so every forward move passes through the cancelable `next` gate.                                                                   | `TODO: open question — Cloudscape allows forward jumps to visited steps; supporting that needs the rail to expose an activation event so the jump can fire next, which Stepper does not today` |
| — (behavior open question)                          | The step heading is a fixed `<h2>`.                                                                                                                                                                                                   | `TODO: open question — a heading-level prop if the wizard sits under a page h1 plus section h2`                                                                                                |
| — (behavior open question)                          | A blocked `next` does not set the rail step to `state="error"`. The error shows only inside the step.                                                                                                                                 | `TODO: open question — expose a per-step error flag (for example on Wizard.Step) so the rail can mirror it`                                                                                    |

## Accessibility (WCAG 2.1 AA)

- Visible focus: every focusable control is a composed `Button` or `Stepper.Step` and carries their
  ring, `focus-ring-offset`. The step heading is a programmatic focus target
  (`tabindex="-1"`), not a control, so it is out of the Tab order and draws no ring.
- Keyboard map:
  - `Tab` order: the enabled rail steps (every step up to the furthest one reached), then the `header`
    slot, the step content, then the footer (Previous, Next/submit).
  - `Enter` / `Space` on an enabled rail step jumps to it, back or forward.
  - `Enter` / `Space` on a footer button activates it.
  - Disabled rail steps and actions are skipped by `Tab`.
  - On every step change after the initial render, focus moves to the new step's heading, so the screen
    reader announces the title and the counter. The initial render does not steal focus.
  - No `Escape` binding: the wizard is not an overlay.
- ARIA:
  - The root is a `<section>` with `aria-label` from `ariaLabel` (omitted when empty).
  - The rail is the `Stepper` `<nav aria-label="Steps">`, with `aria-current="step"` on the active step.
  - Each `Wizard.Step` is a `role="group"` with `aria-labelledby` pointing at its heading. The heading
    has `aria-describedby` pointing at the `Step n of N` counter (ids from `useId()`).
  - Inactive steps are `hidden`, so they are out of the accessibility tree.
  - While `loading`, the primary `Button` sets `aria-busy`, and the other actions are natively
    `disabled`.
  - When the rail is hidden, a step change is also announced as `Step n of N` through the page's one
    polite live region (`useAnnouncer`, `CODE_QUALITY.md` § 3.8). At `@2xl` and wider the progress
    line is `display: none`, so nothing is announced and the rail carries the progress. The initial
    render announces nothing (only a change is spoken).
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled actions while `loading`
- `motion-reduce:transition-none` on the step-content transition; the composed parts carry their own
- Touch target: the footer buttons are `medium` (32px) and reach 44px on a coarse pointer (owned by `Button`), and the rail steps are full-width rows
  at least 40px tall (owned by `Stepper.Step`)

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: none.
- Keyboard: no horizontal arrow-key logic.
- User data: step titles are the consumer's text; the "Step n of N" line comes from the locale catalog.

## Examples

- Default: a four-step flow creating a generic resource (Configure > Settings > Rules > Review), with
  the steps' content as plain fields. Controls drive `submitLabel`, `loading` and `ariaLabel`.
- Optional: a three-step flow whose middle step is `optional`. Justified beyond the canonical set
  because `optional` is a `Wizard.Step` prop, which the root's Controls cannot show, and it changes
  both the rail and the header.
- Loading: the flow parked on its last step with `loading` set: the submit action shows its spinner,
  and Previous and the rail are disabled.
- Choice: a flow whose first step is `type="choice"`, a short list of options that sets the `v-model` index when one is picked, with no Next on that step. Justified beyond the canonical set because `type` is a `Wizard.Step` prop and it changes the header, the footer and the `header` slot.
- Validation: a flow whose first step has a required name field. The `next` handler calls
  `event.preventDefault()` while the field is empty, shows an inline `Alert` (`severity="danger"`)
  inside the step and marks the step `invalid` until the name is filled. Justified beyond the canonical set because cancelable `next` is this component's
  documented gating contract, and it only shows through a handler.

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
