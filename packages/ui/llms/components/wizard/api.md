# Wizard API

> The sections of [Wizard](../wizard.md) this page holds in full: the API of each part.

The root ships a **compound API**. An `index.ts` beside `wizard.vue` attaches the sub-component to the root, so `<Wizard.Step>` resolves from one import. The standalone imports remain the tree-shaking path. The wizard has no open/closed state, so it has no `Trigger` / `Content`. The anatomy name is `Step`, because that is what the part is.

Shared state flows through `provide`/`inject` (`injection-key.ts` + `composables/use-wizard-context.ts`), so the consumer wires nothing. The root provides a context with the ordered step registry, the active index, the total, `loading`, and the functions `register`, `attach` and `unregister`. `useWizardContext()` throws a clear error when a `Wizard.Step` is rendered outside a `<Wizard>`. Steps are ordered by document position (the same `compareDocumentPosition` approach `stepper` uses), not by mount order, so a step inserted later still numbers correctly.

The root composes, and does not re-implement:

- `Stepper` + `Stepper.Step` (`@aziontech/ui/stepper`) for the rail. The root renders one `Stepper.Step` per registered `Wizard.Step` and passes:
  - `value` = `String(index)`.
  - `title` = the step's `title`.
  - `status` = `'error'` for a step marked `invalid`; otherwise `'success'` for every step before the furthest step reached, except the active one, and `'pending'` for the rest. The rail marks the current step itself, from its `v-model`.
  - `disabled` = `true` for every step after the furthest step reached, and for every step while `loading`. The furthest step reached is the highest index the `v-model` has held since mount.
  - `data-invalid` on the `Stepper.Step` root when the step is `invalid`. `Stepper.Step` draws the `error` state with the danger tokens and reads its error word (`stepper.error`, `Needs attention`) to screen readers.

  An `optional` step passes the word `Optional` as the `Stepper.Step` description, so it sits directly under the title. The rail's `v-model` is the active index as a string, and a rail activation writes `Number(value)` back to the `v-model` index.

- `ScrollArea` (`@aziontech/ui/scroll-area`) with `fade` for the content column, so the step scrolls on its own and fades the edge that has more content past it.

- `Button` (`@aziontech/ui/button`) for the two footer actions, both `size="medium"` (32px), the size of a create page's actions:
  - Previous is `variant="outline"`, at the start of the footer, so the filled primary action is the only filled button in the footer. It is not rendered (`v-if`, not hidden) on step 1.
  - Next is `variant="primary"`, at the end (`ms-auto`). On the last step its label becomes `submitLabel`, it emits `submit` instead of `next`, and it carries `loading`.

`./wizard` also exports `useWizardContext` and the `WizardContext`, `WizardStepHandle`, `WizardStepMeta` and `WizardStepRecord` types.

## Wizard.Step

Import: `import WizardStep from '@aziontech/ui/wizard-step'`

one step: its header and its content. It registers itself with the root on mount and reads back its zero-based index, the total, and whether it is the active step. It always renders its own root (a `<div role="group">` labelled by its heading), so document-order registration works. When inactive, that root is `hidden` and its content is not mounted (`v-if`). When active, it renders:
- The header: the counter `Step {n} of {N}` as a visually hidden paragraph (`sr-only`) with an id from `useId()`; the rail shows the position on screen, and the root's progress line does when the rail hides.
- The title as an `<h2 tabindex="-1">` with `aria-describedby` pointing at the counter, followed by `Optional` when `optional` is set.
- The `description` paragraph, only when non-empty.
- Below the header, the default slot inside a `<Transition>` that fades it in.
- When it becomes active after the initial render, it moves focus to its heading.
- Props: `title?: string` (default `''`: what this step decides, in the reader's words; shown in the rail and as the step heading), `description?: string` (default `''`: one line under the heading saying what the step is for; omitted when empty), `optional?: boolean` (default `false`: marks the step as skippable: shows `Optional` beside the title in the rail and in the header), `invalid?: boolean` (default `false`: the step holds an error: the rail shows it in the error state and the step root carries `data-invalid`), `type?: WizardStepType` (default `'form'`; `'form' | 'choice'`: a `form` step shows its header and the Next action; a `choice` step is answered by picking, so its header is visually hidden (`sr-only`, still the group's name and the focus target), its content starts at the top, and the root hides the `header` slot and the primary action while it is on screen).
- Slot: `default`: the step's content (fields, review summary).
- `data-testid` fallback: `wizard-step` (consumer `data-testid` wins).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | What this step decides, in the reader's words; shown in the rail and as the step heading. |
| `description` | `string` | `''` | One line under the heading saying what the step is for; omitted when empty. |
| `optional` | `boolean` | `false` | Marks the step as skippable: shows Optional beside the title in the rail and in the header. |
| `invalid` | `boolean` | `false` | The step holds an error: the rail shows it in the error state and the step root carries data-invalid. |
| `type` | `'form' \| 'choice'` | `'form'` | The sort of step: `form` shows its heading and the Next action; `choice` is answered by picking, so its heading is read only by screen readers and the wizard hides the page heading and Next while it is on screen. |
