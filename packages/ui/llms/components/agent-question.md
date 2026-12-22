---
title: "Agent Question"
description: "A question the agent asks the reader in the middle of a run, before it can go on (a human-in-the-loop interrupt, Cloudscape follow-up input, the \"ask the user\" step of coding agents): pick one of a few options, type a…"
import: "@aziontech/ui/agent-question"
structure: monolithic
stability: preview
url: https://design.azion.run/components/agent-question
md_url: https://design.azion.run/components/agent-question.md
json_url: https://design.azion.run/components/agent-question.json
---

# Agent Question

> A question the agent asks the reader in the middle of a run, before it can go on (a human-in-the-loop interrupt, Cloudscape follow-up input, the "ask the user" step of coding agents): pick one of a few options, type a short answer, or say yes or no. The card states the question, says why the agent asks, shows the answer control the question needs (`type`: lettered option cards, one pick or several (`multiple`), a one-line text field, or Yes and No buttons), and offers Submit and, when the run can go on without an answer, Skip.

- Import: `import AgentQuestion from '@aziontech/ui/agent-question'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [agent-question.json](agent-question.json)

While the answer is sent the controls are inert and Submit shows its loading state; once answered, the controls give way to the answer in text (`Answered: Staging`) so the exchange stays in the thread; a failed send keeps the controls and shows the error under them, through the answer field's own `FieldError`. It differs from `tool-approval`, which approves or denies a tool call with consequences: this card collects information the agent needs, and nothing runs on the reader's behalf. It also says "answer in flight" with `status="running"` instead of tool-approval's `loading` boolean, on purpose: the pause it renders already has a lifecycle (TanStack AI's `pending`, `validating` / `submitting`, `error`), and one `status` maps onto it without a second flag that could disagree with it. A block maps the interrupt like this: `pending` > `pending`; `validating`, `staged` and `submitting` > `running`; `error` > `error`, with the first of `errors[]` as `error`; a resolved interrupt: `success`; `cancel()` after Skip: `skipped`; an interrupt the run dropped: `canceled`. It is a card in the conversation, not a dialog: it does not trap focus and does not take initial focus; `focus()` moves focus to its heading when the owner wants to bring the reader to it.

## Usage

One question:

```vue
<script setup>
  import { ref } from 'vue'
  import AgentQuestion from '@aziontech/ui/agent-question'

  const answer = ref('')
  const status = ref('pending')
</script>

<template>
  <AgentQuestion
    v-model="answer"
    title="Which environment should the new rule go to?"
    description="The rule set exists in both workloads. I can add it to one now and copy it later."
    :options="[
      { value: 'staging', label: 'Staging' },
      { value: 'production', label: 'Production' }
    ]"
    :status="status"
    skippable
    @submit="status = 'success'"
    @skip="status = 'skipped'"
  />
</template>
```

A run of questions keeps **one** card mounted and swaps its props: the app holds the answers (one model per question, read back from its own array), moves `questionNumber` on each `submit` and `skip`, goes back on `previous`, and sets a `status` other than `pending` only on the last question (or on the question where the run ends). Never give an earlier question a settled status: Back lands on it, and a `success` status would show its receipt with no controls. The card does not own the outcomes, so it has nothing to reset on `previous`: it shows the `status` the app passes for the question it lands on. Do not key the card per question: the card remembers each question it showed (its title, description, answer and outcome) as the props change, and that memory is what lets the reader page through every answer once the run is resolved.

```vue
<script setup>
  import { computed, ref } from 'vue'
  import AgentQuestion from '@aziontech/ui/agent-question'

  const questions = [
    { title: 'Which environment?', options: [{ value: 'production', label: 'Production' }, { value: 'staging', label: 'Staging' }] },
    { title: 'Which paths?', options: [{ value: '/login', label: '/login' }, { value: '/api', label: '/api' }], multiple: true }
  ]
  const index = ref(0)
  const answers = ref(questions.map((question) => (question.multiple ? [] : '')))
  const status = ref('pending')
  const current = computed(() => questions[index.value])
  const last = computed(() => index.value === questions.length - 1)

  function settle(outcome) {
    if (last.value) status.value = outcome
    else index.value += 1
  }
</script>

<template>
  <AgentQuestion
    v-model="answers[index]"
    :title="current.title"
    :options="current.options"
    :multiple="current.multiple"
    :question-number="index + 1"
    :question-count="questions.length"
    :status="status"
    skippable
    @submit="settle('success')"
    @skip="settle('skipped')"
    @previous="index -= 1"
  />
</template>
```

## When to use

- Use AgentQuestion only inside an AI conversation, when the agent pauses a run to ask the reader for information it cannot infer (a TanStack AI generic interrupt, an "ask the user" tool).
- A choice between two to six named options: which environment, which plan, which of two fixes (`type="choice"`).
- A short free-text answer: a name, a domain, a value the agent is missing (`type="text"`).
- A yes-or-no question where both answers let the run go on (`type="confirm"`).

## When not to use

- The agent asks permission to run a tool or command with consequences: `tool-approval`.
- Follow-up prompts the reader may send or ignore, with no paused run: `suggestion-group`.
- A destructive action the reader started in the UI: `confirm-dialog`.
- A form with several fields: `schema-form` in the page, not a chat card.

## Do

- Ask one thing per card, as a question that ends with a question mark; put names and values in backticks (code).
- Keep options short and mutually exclusive; give an option a `description` only when the label alone does not say what happens.
- Offer Skip (`skippable`) only when the agent can continue without the answer, and have it say what it assumed.
- Name the submit action after the outcome when it is not a generic answer (`Use this domain`).
- Do not leave a question pending forever: when the run no longer needs it, set `status="canceled"`.
- Offer at most six options; more than that is a search or a form, not a question.

## Related

- [tool-approval](tool-approval.md): approve or deny an agent's tool call; same card language, different decision.
- [suggestion-group](suggestion-group.md): optional follow-ups that start a new message instead of answering a paused run.
- [chat-message](chat-message.md): the card sits in the assistant message; the assistant goes on in the next one.
- [card](card.md): the frame it draws (the same surface, border, radius and ruled footer), drawn in place so the question does not carry `Card`'s class merging.
- [radio-group](radio-group.md), `checkbox`, `field`: the choice cards are theirs (`RadioGroup variant="card"`, the `Field` choice card with a `Checkbox`), and the answer control sits in a `Field` whose `FieldError` carries its validation.
- [kbd](kbd.md), `input`, `button`, `status-indicator`: the parts the card is built from.

## API

Props, events and slots, with their types and defaults: [agent-question/api.md](agent-question/api.md).

- Props: `title`, `description`, `type`, `options`, `multiple`, `questionNumber`, `questionCount`, `placeholder`, `status`, `error`, `skippable`, `submitLabel`, `declineLabel`, `skipLabel`, `modelValue`
- Events: `submit`, `skip`, `previous`
- Slots: `default`

## States

- `data-status` mirrors `status`; `data-type` mirrors `type`.
- Layout: the body holds the title and description (with the `Question n of m` counter at the inline end when `questionCount` is above 1), the slot, and the control in a `Field` with its `FieldError`; the footer, ruled above, holds the buttons or the outcome.
- Choice: the library's own choice cards, stacked: `RadioGroup variant="card"` for one pick, the `Field` choice card with a `Checkbox` when `multiple`; each shows the label, its description under it, and the option's letter in a `Kbd` at the inline end. Picked, hover, invalid and disabled looks come from those components. The whole card is the hit area: a click anywhere on it (label, description, letter, padding) picks the option, or toggles it when `multiple`, because each card's `label` points at its own control's id. Pressing an option's letter while focus is in the options picks it (toggles it when `multiple`) and focuses it; the letters follow the keyboard-shortcuts switch, and the `Kbd` hides with it.
- `pending`: the control for `type`, then Back (outline, at the inline start, from question 2 on), Skip (ghost, when `skippable`) and Submit (primary) at the inline end; Submit stays enabled: the answer is validated when it is submitted, never before. An empty or blank submit sends nothing, marks the `Field` invalid, shows `FieldError` (`Select an answer.` on `choice`, `Enter an answer.` on `text`) and moves focus to the first control; the error clears as soon as there is an answer, and when `status` changes. A `confirm` question shows No (outline) and Yes (primary) instead of Submit, both submit.
- `running`: controls and buttons inert, Submit (or the pressed confirm button) in its loading state, `aria-busy="true"` on the card.
- `error`: like `pending`, plus the send error in the answer field's `FieldError` (on `confirm`, which has no field, a `FieldError` under the body); the control is `invalid` and described by it.
- `success`: a `StatusIndicator` (success) reading `Answered: <answer>`, where the answer is the picked option's label (the picked labels joined with commas when `multiple`; or the raw `modelValue` when it matches no option), the typed text, or the label of the confirm button that was pressed (`submitLabel` / `declineLabel` when set, otherwise the catalog Yes / No). The answer is isolated for bidirectional text: the card passes the answer to `{answer}` already wrapped in U+2068 FIRST STRONG ISOLATE … U+2069 POP DIRECTIONAL ISOLATE, because `StatusIndicator`'s `label` has no slot for a `bdi`; the catalog strings carry no isolates. A long answer is truncated to one line by `StatusIndicator`; the label text in the DOM and the announcement carry the full answer. An empty answer reads `Answered`.
- `skipped`, `canceled`: a `StatusIndicator` (neutral) reading `Skipped` or `Question canceled`.
- Review of a run: once the card has shown more than one question of a run of two or more and its current `status` is `success`, `skipped` or `canceled` (on any question, not only the last: a run canceled at question 2 of 3 reviews questions 1 and 2, because the card does not check `questionNumber` against `questionCount`), the footer adds, at the inline end, the position (`3 of 3`, muted, tabular figures) and a contained `ButtonGroup` with Previous answer and Next answer (chevrons, disabled at the ends). Each step shows that question's title, description and outcome (`Answered: …`, `Skipped`), read from what the card recorded while the props changed: nothing new is passed. A question left with Skip reads `Skipped` even when an answer was picked first, until it is submitted. The header counter and the body slot hide while reviewing (the slot belongs to the last question). The review resets to the last question when `questionNumber` or `status` changes, and the record clears when `questionNumber` drops below 1 or `questionCount` below 2. A card mounted only in its final state has recorded one question and shows no review. On a narrow card the review wraps under the outcome, still at the inline end.
- Each outcome is announced through the page's one polite live region (`useAnnouncer`); an error is announced by `FieldError` itself (`role="alert"`).
- The answer is kept when the status goes from `error` back to `pending` (or `running`): the model is never cleared by the card.
- A `choice` question with empty `options` renders no options; Submit stays enabled, and pressing it shows `Select an answer.` and sends nothing, so only Skip (when `skippable`) can move the run on. The block must pass options.
- `status="running"` is the card's loading state: the card has no `loading` prop, so the Loading example sets `status="running"`; the controls are inert, Submit (or the pressed Yes or No) shows its loading state and the card is `aria-busy`.
- Not applicable: `disabled` and `readonly` (`status="running"` makes it inert), `loading` (it is `running`), `invalid` (the control is invalid only while its `FieldError` shows), and empty (a `choice` with no options is the block's mistake, see above).

## Accessibility

- Keyboard map: `Tab` through the body slot, the control, Back, Skip and Submit; arrow keys move the choice inside the radio group (Tab walks the checkboxes when `multiple`); a letter key (`A`, `B`, `C`…) picks that option while focus is in the options, when keyboard shortcuts are on; `Space` on a focused option picks it and does not submit; `Enter` in the text field or on a focused option submits the answer through the card's form (the browser's implicit submission, with the same check as Submit: an empty answer shows its `FieldError` instead of sending, and nothing is sent while the card is `running`); `Enter` / `Space` activates a button. In a resolved run's review, `Tab` reaches the answers toolbar (one tab stop); `ArrowRight` / `ArrowLeft` move between Previous answer and Next answer (swapped under `dir="rtl"`), `Enter` / `Space` page, and when the pressed button becomes disabled at an end, focus moves to the other one. No focus trap, no initial focus.
- Focus across status changes: while `running`, the pressed button keeps focus (its loading state is `aria-disabled`, not native `disabled`). When a status change disables or removes the control that holds focus (`Enter` in the field, then `running`; the receipt replacing the buttons on `success`, `skipped` or `canceled`), focus moves to the heading, never to the body.
- ARIA: the root is a `section` with `role="group"`, labelled by its `h3` title (`aria-labelledby`) and described by the description (`aria-describedby`). The control and the buttons sit in an unnamed `form` (no accessible name, so no form landmark per card), which gives `Enter` in the field its submit. The `h3` carries `tabindex="-1"`: the target of `focus()`, kept out of the Tab order. The option cards are `label`s around native radios (a `radiogroup`) or checkboxes (a `group`), each named by its label and described by its description; the letter `Kbd` is `aria-hidden`, and a checkbox carries `aria-keyshortcuts` while shortcuts are on. Back is `type="button"`. The option group and the text field are labelled by the title; the `FieldError` is linked with `aria-describedby` and the control is `aria-invalid` (the radio group on `choice`, each checkbox when `multiple`, the field on `text`; on `confirm`, which has no field, the root group's `aria-describedby` adds the `FieldError` and the No and Yes buttons are not marked invalid); Back, Skip and No are `type="button"`, so implicit submission only ever uses Submit; `aria-busy` while `running`; the outcome and the error are announced through `useAnnouncer`; each page of the review is announced the same way (`Question 2 of 3: Which paths? Answered: /login, /api`); the review buttons sit in a `toolbar` named `Your answers`; outcomes are text, never color alone.
- Reduced motion: the card adds no motion; the components it composes carry their own `motion-reduce:` fallbacks.
- Extension points: `data-slot="agent-question"` on the root (the private parts are not exported and carry none); a consumer `class` lands on the root, which is also where `data-testid` and every attribute go; `AgentQuestionProps`, `AgentQuestionType`, `AgentQuestionStatus` and `AgentQuestionOption` are exported from the `.vue`, and the root exposes `focus()`.

## Right-to-left

- Icons: the review chevrons mirror under `dir="rtl"` (directional glyphs); the letters stay in Latin order.
- Keyboard: the options are native radios in a stacked group: ArrowDown and ArrowUp move to the next and previous option in both directions; ArrowLeft and ArrowRight follow the text direction (ArrowLeft moves to the next option under `dir="rtl"`), as native radios provide.
- User data: code in the title and description is `dir="ltr"`; the typed answer keeps `dir="auto"` from `Input`; the card renders each option label in a `bdi`; the card passes the success receipt's answer to `{answer}` already wrapped in Unicode isolates (FSI … PDI); the catalog strings carry no isolates.

## Responsive

- Container queries: none: the card fills the message column.
- Narrow: intrinsic wrapping only: the button row is `flex-wrap` and its buttons drop to a new line when they do not fit; options stay stacked.
- Touch: targets from `Button`, the option cards and `Input` (44 px on `pointer: coarse`); no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `agentQuestion.progress` | `Question {index} of {count}` | — |
| `agentQuestion.previous` | `Back` | — |
| `agentQuestion.untitled` | `The agent needs an answer to continue.` | `title` |
| `agentQuestion.submit` | `Submit` | `submitLabel` |
| `agentQuestion.yes` | `Yes` | `submitLabel` |
| `agentQuestion.no` | `No` | `declineLabel` |
| `agentQuestion.skip` | `Skip` | `skipLabel` |
| `agentQuestion.answered` | `Answered: {answer}` | — |
| `agentQuestion.answeredWithoutValue` | `Answered` | — |
| `agentQuestion.skipped` | `Skipped` | — |
| `agentQuestion.canceled` | `Question canceled` | — |
| `agentQuestion.pickAnswer` | `Select an answer.` | — |
| `agentQuestion.answers` | `Your answers` | — |
| `agentQuestion.previousAnswer` | `Previous answer` | — |
| `agentQuestion.nextAnswer` | `Next answer` | — |
| `agentQuestion.position` | `{index} of {count}` | — |
| `agentQuestion.reviewed` | `Question {index} of {count}: {title} {outcome}` | — |
| `agentQuestion.enterAnswer` | `Enter an answer.` | — |
| `agentQuestion.error` | `The answer could not be sent. Try again.` | `error` |

- Formatting: `{index}` and `{count}` (`progress`, `position`, `reviewed`) are numbers formatted by `t()` through `Intl.NumberFormat` for the active locale; the answer, title and outcome are user text, never formatted.

## Examples

10 examples: Default, Loading, Success, Skipped, Canceled, Error, Choice, Multiple, Text, Confirm. Each one with its summary and code: [agent-question/examples.md](agent-question/examples.md).
