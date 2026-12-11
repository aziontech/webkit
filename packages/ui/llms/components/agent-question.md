# Agent Question

> A question the agent asks the reader in the middle of a run, before it can go on (a human-in-the-loop interrupt, Cloudscape follow-up input, the "ask the user" step of coding agents): pick one of a few options, type a short answer, or say yes or no. The card states the question, says why the agent asks, shows the answer control the question needs (`type`: lettered option cards, one pick or several (`multiple`), a one-line text field, or Yes and No buttons), and offers Submit and, when the run can go on without an answer, Skip. While the answer is sent the controls are inert and Submit shows its loading state; once answered, the controls give way to the answer in text (`Answered: Staging`) so the exchange stays in the thread; a failed send keeps the controls and shows the error under them, through the answer field's own `FieldError`. It differs from `tool-approval`, which approves or denies a tool call with consequences: this card collects information the agent needs, and nothing runs on the reader's behalf. It also says "answer in flight" with `status="running"` instead of tool-approval's `loading` boolean, on purpose: the pause it renders already has a lifecycle (TanStack AI's `pending`, `validating` / `submitting`, `error`), and one `status` maps onto it without a second flag that could disagree with it. A block maps the interrupt like this: `pending` > `pending`; `validating`, `staged` and `submitting` > `running`; `error` > `error`, with the first of `errors[]` as `error`; a resolved interrupt: `success`; `cancel()` after Skip: `skipped`; an interrupt the run dropped: `canceled`. It is a card in the conversation, not a dialog: it does not trap focus and does not take initial focus; `focus()` moves focus to its heading when the owner wants to bring the reader to it.

- Import: `import AgentQuestion from '@aziontech/ui/agent-question'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [agent-question.json](agent-question.json)

## When to use

- Use AgentQuestion only inside an AI conversation, when the agent pauses a run to ask the reader for information it cannot infer (a TanStack AI generic interrupt, an "ask the user" tool).
- A choice between two to six named options: which environment, which plan, which of two fixes (`type="choice"`).
- A short free-text answer: a name, a domain, a value the agent is missing (`type="text"`).
- A yes-or-no question where both answers let the run go on (`type="confirm"`).

## Do

- Ask one thing per card, as a question that ends with a question mark; put names and values in backticks (code).
- Keep options short and mutually exclusive; give an option a `description` only when the label alone does not say what happens.
- Offer Skip (`skippable`) only when the agent can continue without the answer, and have it say what it assumed.
- Name the submit action after the outcome when it is not a generic answer (`Use this domain`).
- Do not leave a question pending forever: when the run no longer needs it, set `status="canceled"`.
- Offer at most six options; more than that is a search or a form, not a question.

## Don’t

- The agent asks permission to run a tool or command with consequences: `tool-approval`.
- Follow-up prompts the reader may send or ignore, with no paused run: `suggestion-group`.
- A destructive action the reader started in the UI: `confirm-dialog`.
- A form with several fields: `schema-form` in the page, not a chat card.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [tool-approval](tool-approval.md): approve or deny an agent's tool call; same card language, different decision.
- [suggestion-group](suggestion-group.md): optional follow-ups that start a new message instead of answering a paused run.
- [chat-message](chat-message.md): the card sits in the assistant message; the assistant goes on in the next one.
- [card](card.md): the frame it draws (the same surface, border, radius and ruled footer), drawn in place so the question does not carry `Card`'s class merging.
- [radio-group](radio-group.md), `checkbox`, `field`: the choice cards are theirs (`RadioGroup variant="card"`, the `Field` choice card with a `Checkbox`), and the answer control sits in a `Field` whose `FieldError` carries its validation.
- [kbd](kbd.md), `input`, `button`, `status-indicator`: the parts the card is built from.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `—` | true | The question the agent asks, ending with a question mark. Backticks render as code. |
| `description` | `string` | `''` | false | One or two sentences on why the agent asks or what it does with the answer; backticks render as code. |
| `type` | `'choice' \| 'text' \| 'confirm'` | `'choice'` | false | The answer control: `choice` lists `options` as radios, `text` shows a one-line field, `confirm` shows No and Yes buttons. |
| `options` | `AgentQuestionOption[]` | `[]` | false | The answers of a `choice` question: `{ value, label, description?, disabled? }`, lettered A, B, C. Ignored by the other types. |
| `multiple` | `boolean` | `false` | false | A `choice` question takes more than one answer: checkboxes instead of radios, and the model is the list of picked values. |
| `questionNumber` | `number` | `0` | false | Position of this question in a run of questions, shown as `Question 2 of 3`; 0 shows no counter. |
| `questionCount` | `number` | `0` | false | How many questions the run holds; the counter shows only when it is above 1. |
| `placeholder` | `string` | `''` | false | Short example shown in the empty field of a `text` question. |
| `status` | `'pending' \| 'running' \| 'success' \| 'error' \| 'canceled' \| 'skipped'` | `'pending'` | false | `pending` asks; `running` sends the answer; `success`, `skipped` and `canceled` replace the controls with the outcome; `error` asks again. |
| `error` | `string` | `''` | false | Why the last answer was not accepted, shown under the controls. Empty with `status="error"` uses the locale catalog. |
| `skippable` | `boolean` | `false` | false | Offers Skip, for a question the agent can go on without. |
| `submitLabel` | `string` | `''` | false | Text of the submit button (Yes on a `confirm` question). Empty uses the locale catalog (`Submit`, `Yes`). |
| `declineLabel` | `string` | `''` | false | Text of the No button of a `confirm` question. Empty uses the locale catalog (`No`). |
| `skipLabel` | `string` | `''` | false | Text of the Skip button. Empty uses the locale catalog (`Skip`). |
| `modelValue` | `string \| string[]` | `''` | false | Two-way value (`v-model`). |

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

## Sub-components

_None. Exports: `"./agent-question"`; types `AgentQuestionType`, `AgentQuestionStatus`,
`AgentQuestionOption`. Private parts: `parts/agent-question-heading.vue` (title and description) and `parts/agent-question-choices.vue` (the option cards). Composed DS components: `radio-group` (`variant="card"`) for one pick, the `field` choice card (`FieldLabel` around a horizontal `Field` with a `Checkbox`, `FieldTitle` and `FieldDescription`) when `multiple`, a `Field` with its `FieldError` around the answer control, `kbd`, `input`, `button`, `status-indicator`;
the title and description render through the shared `ai/lib/markdown-inline` renderer and
`parseInline` from `ai/lib/parse-markdown` (the ones `tool-approval` uses), so backticks render as code
(no HTML). Exposes `focus()`, which moves focus to the heading._

## States

- `data-status` mirrors `status`; `data-type` mirrors `type`.
- Layout: the body holds the title and description (with the `Question n of m` counter at the inline end when `questionCount` is above 1), the slot, and the control in a `Field` with its `FieldError`; the footer, ruled above, holds the buttons or the outcome.
- Choice: the library's own choice cards, stacked: `RadioGroup variant="card"` for one pick, the `Field` choice card with a `Checkbox` when `multiple`; each shows the label, its description under it, and the option's letter in a `Kbd` at the inline end. Picked, hover, invalid and disabled looks come from those components. Pressing an option's letter while focus is in the options picks it (toggles it when `multiple`) and focuses it; the letters follow the keyboard-shortcuts switch, and the `Kbd` hides with it.
- `pending`: the control for `type`, then Back (outline, at the inline start, from question 2 on), Skip (ghost, when `skippable`) and Submit (primary) at the inline end; Submit stays enabled: the answer is validated when it is submitted, never before. An empty or blank submit sends nothing, marks the `Field` invalid, shows `FieldError` (`Pick an answer.` on `choice`, `Enter an answer.` on `text`) and moves focus to the first control; the error clears as soon as there is an answer, and when `status` changes. A `confirm` question shows No (outline) and Yes (primary) instead of Submit, both submit.
- `running`: controls and buttons inert, Submit (or the pressed confirm button) in its loading state, `aria-busy="true"` on the card.
- `error`: like `pending`, plus the send error in the answer field's `FieldError` (on `confirm`, which has no field, a `FieldError` under the body); the control is `invalid` and described by it.
- `success`: a `StatusIndicator` (success) reading `Answered: <answer>`, where the answer is the picked option's label (the picked labels joined with commas when `multiple`; or the raw `modelValue` when it matches no option), the typed text, or the label of the confirm button that was pressed (`submitLabel` / `declineLabel` when set, otherwise the catalog Yes / No). The answer is isolated for bidirectional text: the card passes the answer to `{answer}` already wrapped in U+2068 FIRST STRONG ISOLATE … U+2069 POP DIRECTIONAL ISOLATE, because `StatusIndicator`'s `label` has no slot for a `bdi`; the catalog strings carry no isolates. A long answer is truncated to one line by `StatusIndicator`; the label text in the DOM and the announcement carry the full answer. An empty answer reads `Answered`.
- `skipped`, `canceled`: a `StatusIndicator` (neutral) reading `Skipped` or `Question canceled`.
- Each outcome is announced through the page's one polite live region (`useAnnouncer`); an error is announced by `FieldError` itself (`role="alert"`).
- The answer is kept when the status goes from `error` back to `pending` (or `running`): the model is never cleared by the card.
- A `choice` question with empty `options` renders no options; Submit stays disabled and only Skip (when `skippable`) can move the run on. The block must pass options.
- States the card does not have: no `disabled` or `readonly` (`status="running"` makes it inert), no `loading` prop (`status="running"` is the loading state), no `invalid` prop (the control is invalid only while its `FieldError` shows), and no empty state.

## Accessibility

- Visible focus: an option card shows the focus ring of `RadioGroup` or `Checkbox` while its control has keyboard focus; the field and the buttons keep their own rings; the heading shows `focus-visible:ring-2 focus-visible:ring-(--ring-color)` when `focus()` moves focus to it.
- Keyboard map: `Tab` through the body slot, the control, Back, Skip and Submit; arrow keys move the choice inside the radio group (Tab walks the checkboxes when `multiple`); a letter key (`A`, `B`, `C`…) picks that option while focus is in the options, when keyboard shortcuts are on; `Space` on a focused option picks it and does not submit; `Enter` in the text field or on a focused option submits the answer through the card's form (the browser's implicit submission, with the same check as Submit: an empty answer shows its `FieldError` instead of sending, and nothing is sent while the card is `running`); `Enter` / `Space` activates a button. No focus trap, no initial focus.
- Focus across status changes: while `running`, the pressed button keeps focus (its loading state is `aria-disabled`, not native `disabled`). When a status change disables or removes the control that holds focus (`Enter` in the field, then `running`; the receipt replacing the buttons on `success`, `skipped` or `canceled`), focus moves to the heading, never to the body.
- ARIA: the root is a `div` with `role="group"`, labelled by its `h3` title (`aria-labelledby`) and described by the description (`aria-describedby`). The control and the buttons sit in an unnamed `form` (no accessible name, so no form landmark per card), which gives `Enter` in the field its submit. The `h3` carries `tabindex="-1"`: the target of `focus()`, kept out of the Tab order. The option cards are `label`s around native radios (a `radiogroup`) or checkboxes (a `group`), each named by its label and described by its description; the letter `Kbd` is `aria-hidden`, and a checkbox carries `aria-keyshortcuts` while shortcuts are on. Back is `type="button"`. The option group and the text field are labelled by the title; the `FieldError` is linked with `aria-describedby` and the control is `aria-invalid` (the radio group on `choice`, each checkbox when `multiple`, the field on `text`; on `confirm`, which has no field, the root group's `aria-describedby` adds the `FieldError` and the No and Yes buttons are not marked invalid); Back, Skip and No are `type="button"`, so implicit submission only ever uses Submit; `aria-busy` while `running`; the outcome and the error are announced through `useAnnouncer`; outcomes are text, never color alone.
- Contrast from the theme's documented pairs only; touch targets come from `Button` and `Input` (44 px on coarse pointers), and an option card is at least 48 px tall.

## Right-to-left

- Layout: logical utilities only; the buttons and the counter align to the inline end, the option control sits at the inline start and its letter at the inline end.
- Icons: none to mirror; the letters stay in Latin order.
- Keyboard: the options are native radios in a stacked group: ArrowDown and ArrowUp move to the next and previous option in both directions; ArrowLeft and ArrowRight follow the text direction (ArrowLeft moves to the next option under `dir="rtl"`), as native radios provide.
- User data: code in the title and description is `dir="ltr"`; the typed answer keeps `dir="auto"` from `Input`; the card renders each option label in a `bdi`; the card passes the success receipt's answer to `{answer}` already wrapped in Unicode isolates (FSI … PDI); the catalog strings carry no isolates.

## Internationalization

| Key                                  | English source                             | Override prop  |
| ------------------------------------ | ------------------------------------------ | -------------- |
| `agentQuestion.progress`             | `Question {index} of {count}`              | —              |
| `agentQuestion.previous`             | `Back`                                     | —              |
| `agentQuestion.submit`               | `Submit`                                   | `submitLabel`  |
| `agentQuestion.yes`                  | `Yes`                                      | `submitLabel`  |
| `agentQuestion.no`                   | `No`                                       | `declineLabel` |
| `agentQuestion.skip`                 | `Skip`                                     | `skipLabel`    |
| `agentQuestion.answered`             | `Answered: {answer}`                       | —              |
| `agentQuestion.answeredWithoutValue` | `Answered`                                 | —              |
| `agentQuestion.skipped`              | `Skipped`                                  | —              |
| `agentQuestion.canceled`             | `Question canceled`                        | —              |
| `agentQuestion.pickAnswer`           | `Pick an answer.`                          | —              |
| `agentQuestion.enterAnswer`          | `Enter an answer.`                         | —              |
| `agentQuestion.error`                | `The answer could not be sent. Try again.` | `error`        |

- Formatting: none.

## Responsive

- Container queries: none: the card fills the message column.
- Narrow: intrinsic wrapping only: the button row is `flex-wrap` and its buttons drop to a new line when they do not fit; options stay stacked.
- Touch: targets from `Button`, the option cards and `Input` (44 px on `pointer: coarse`); no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

### Default

```vue
<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
  import { computed, ref } from 'vue'

  const questions = [
    {
      title: 'Which environment should the new `waf-rules` set go to?',
      description: 'The rule set exists in both workloads. I can copy it to the other one later.',
      options: [
        { value: 'staging', label: 'Staging', description: 'Preview traffic only.' },
        { value: 'production', label: 'Production', description: 'Serves live traffic.' }
      ]
    },
    {
      title: 'Which paths should the rules protect?',
      description: 'Pick every path that takes form posts or sign-ins.',
      multiple: true,
      options: [
        { value: 'login', label: '/login', description: 'Sign-in and password reset.' },
        { value: 'checkout', label: '/checkout', description: 'Cart and payment forms.' },
        { value: 'api', label: '/api', description: 'Calls from the mobile app.' }
      ]
    },
    {
      title: 'What should happen to a request the rules block?',
      options: [
        { value: 'deny', label: 'Deny it', description: 'Answer with 403 and log the request.' },
        { value: 'log', label: 'Only log it', description: 'Let it through and log the match.' }
      ]
    }
  ]

  const index = ref(0)
  const answers = ref(questions.map((question) => (question.multiple ? [] : '')))
  const status = ref('pending')
  const question = computed(() => questions[index.value])
  const last = computed(() => index.value === questions.length - 1)

  function next() {
    if (last.value) status.value = 'success'
    else index.value += 1
  }
</script>

<template>
  <div class="w-full max-w-(--container-xl)">
    <AgentQuestion
      :key="index"
      v-model="answers[index]"
      :title="question.title"
      :description="question.description ?? ''"
      :options="question.options"
      :multiple="question.multiple ?? false"
      :question-number="index + 1"
      :question-count="questions.length"
      :status="status"
      :submit-label="last ? 'Apply rules' : 'Next'"
      skippable
      @previous="index -= 1"
      @submit="next"
      @skip="last ? (status = 'skipped') : next()"
    />
  </div>
</template>
```

### Types

```vue
<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col gap-(--spacing-md)">
    <AgentQuestion
      title="Which plan should Acme Inc. move to?"
      :options="[
        { value: 'pro', label: 'Pro' },
        { value: 'business', label: 'Business' },
        { value: 'enterprise', label: 'Enterprise' }
      ]"
      submit-label="Change plan"
    />
    <AgentQuestion
      multiple
      title="Which regions should serve the new workload?"
      description="Pick every region your customers are in."
      :options="[
        { value: 'americas', label: 'Americas' },
        { value: 'europe', label: 'Europe' },
        { value: 'asia', label: 'Asia Pacific' }
      ]"
      submit-label="Use these regions"
    />
    <AgentQuestion
      type="text"
      title="Which domain should the new workload answer on?"
      description="I could not find a domain in the repository settings."
      placeholder="shop.example.com"
      submit-label="Use this domain"
    />
    <AgentQuestion
      type="confirm"
      title="Turn on Brotli compression for the new workload?"
      description="Text responses get smaller; older clients still receive gzip."
      submit-label="Turn it on"
      decline-label="Leave it off"
    />
  </div>
</template>
```

### Loading

```vue
<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentQuestion
      type="text"
      title="Which domain should the new workload answer on?"
      model-value="shop.example.com"
      status="running"
      submit-label="Use this domain"
    />
  </div>
</template>
```
