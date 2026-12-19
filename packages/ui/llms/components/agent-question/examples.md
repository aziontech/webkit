# Agent Question examples

> Every example of [Agent Question](../agent-question.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it when the agent needs several answers before it can go on. Three questions in one card, counted `Question 1 of 3`: select one environment, then every path to protect (checkboxes), then what to do with a blocked request. Each option is a card lettered A, B, C: click anywhere on it or press its letter, then Enter to go on. The app keeps one card mounted and swaps its props per question; once the last answer applies the rules, the footer pages back through every answer (`3 of 3`, previous and next).

File: `examples/agent-question/default.vue`

## Statuses

### Loading

Use `status="running"` while the answer is being sent: the field is inert and Submit shows its loading state until the run takes the answer.

File: `examples/agent-question/loading.vue`

### Success

Use `status="success"` once the run took the answer. The question stays in the thread as an outcome, with the answer in text.

File: `examples/agent-question/success.vue`

### Skipped

Use `status="skipped"` when the reader skipped the question. The outcome stays in the thread.

File: `examples/agent-question/skipped.vue`

### Canceled

Use `status="canceled"` when the run was canceled before the reader answered. The outcome stays in the thread.

File: `examples/agent-question/canceled.vue`

### Error

Use `status="error"` with `error` when the answer failed. The error line shows under the field and the controls stay for a retry.

File: `examples/agent-question/error.vue`

## Types

### Choice

Use the default `type="choice"` when the reader picks one answer from a short list of option cards. An option that does not apply stays visible, disabled, with its reason as its description. The submit button names its outcome.

File: `examples/agent-question/choice.vue`

### Multiple

Use `multiple` on a choice that takes several answers; the options become checkboxes. The submit button names its outcome.

File: `examples/agent-question/multiple.vue`

### Text

Use `type="text"` when the answer is a value the agent could not find, typed in a one-line field. With `skippable`, the Skip button says what the agent assumes (`skip-label`). The submit button names its outcome.

File: `examples/agent-question/text.vue`

### Confirm

Use `type="confirm"` for a yes-or-no question. Its buttons say what each answer does (`submit-label`, `decline-label`), and the default slot shows what the answer changes, here the workload in a `KeyValueList`.

File: `examples/agent-question/confirm.vue`
