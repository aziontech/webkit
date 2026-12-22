# Agent Question API

> The sections of [Agent Question](../agent-question.md) this page holds in full: props, events and slots.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** The question the agent asks, ending with a question mark. Backticks render as code. An empty one reads `agentQuestion.untitled`. |
| `description` | `string` | `''` | One or two sentences on why the agent asks or what it does with the answer; backticks render as code. |
| `type` | `'choice' \| 'text' \| 'confirm'` | `'choice'` | The answer control: `choice` lists `options` as radios, `text` shows a one-line field, `confirm` shows No and Yes buttons. |
| `options` | `AgentQuestionOption[]` | `[]` | The answers of a `choice` question: `{ value, label, description?, disabled? }`, lettered A, B, C. Ignored by the other types. |
| `multiple` | `boolean` | `false` | A `choice` question takes more than one answer: checkboxes instead of radios, and the model is the list of picked values. |
| `questionNumber` | `number` | `0` | Position of this question in a run of questions, shown as `Question 2 of 3`; 0 shows no counter. |
| `questionCount` | `number` | `0` | How many questions the run holds; the counter shows only when it is above 1. |
| `placeholder` | `string` | `''` | Short example shown in the empty field of a `text` question. |
| `status` | `'pending' \| 'running' \| 'success' \| 'error' \| 'canceled' \| 'skipped'` | `'pending'` | `pending` asks; `running` sends the answer; `success`, `skipped` and `canceled` replace the controls with the outcome; `error` asks again. |
| `error` | `string` | `''` | Why the last answer was not accepted, shown under the controls. Empty with `status="error"` uses the locale catalog. |
| `skippable` | `boolean` | `false` | Offers Skip, for a question the agent can go on without. |
| `submitLabel` | `string` | `''` | Text of the submit button (Yes on a `confirm` question). Empty uses the locale catalog (`Submit`, `Yes`). |
| `declineLabel` | `string` | `''` | Text of the No button of a `confirm` question. Empty uses the locale catalog (`No`). |
| `skipLabel` | `string` | `''` | Text of the Skip button. Empty uses the locale catalog (`Skip`). |
| `modelValue` | `string \| string[]` | `''` | Two-way value (`v-model`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `submit` | `(event: Event, value: string \| string[])` |  |
| `skip` | `(event: MouseEvent)` |  |
| `previous` | `(event: MouseEvent)` |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Context the reader needs to answer, between the question and the control: a `CodeBlock`, a `KeyValueList`. |
