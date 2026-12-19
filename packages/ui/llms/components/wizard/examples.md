# Wizard examples

> Every example of [Wizard](../wizard.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [States](#states) · [Behavior](#behavior)

## Default

Use it for a create flow of a few steps, here four steps that create a generic resource, in a box with a set height. The page title in the header slot sits above the steps, in the same column as the fields and the bar, and Previous and Next live in the bar fixed at the bottom, never over the step. Next advances and Previous goes back, and the rail jumps to any step already reached, back or forward. On Review the primary action reads the submit label.

File: `examples/wizard/default.vue`

## States

### Loading

Use `loading` while the create request runs: the wizard is parked on the last step, the submit action shows its spinner, and Previous and every rail step are disabled.

File: `examples/wizard/loading.vue`

### Validation

Use it when a step needs an answer before the flow moves on. The first step requires a name: the `next` handler calls `event.preventDefault()` while the field is empty, so the wizard stays on the step, focus moves to the Name field, a `Field.Error` under it says what to fix (tied to the input through `aria-describedby`), and the rail marks the step invalid until the name is filled.

File: `examples/wizard/validation.vue`

## Behavior

### Optional

Use it when a step can be skipped, here the middle one: the rail and the step header both show Optional beside its title, and Next moves past it without asking for anything.

File: `examples/wizard/optional.vue`

### Choice

Use it when a step is one choice: picking a region answers it and moves on, so the step shows only its list, with no Next and no step heading on screen. Previous comes back to it, and the picked row stays checked.

File: `examples/wizard/choice.vue`
