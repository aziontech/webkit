---
title: "Tool Approval"
description: "A user-authorized action in a conversation (Cloudscape user-authorized actions, AI Elements Confirmation): the agent proposes something with consequences, call a tool, run a command, deploy, delete, and the reader app…"
import: "@aziontech/ui/tool-approval"
structure: monolithic
stability: preview
url: https://design.azion.run/components/tool-approval
md_url: https://design.azion.run/components/tool-approval.md
json_url: https://design.azion.run/components/tool-approval.json
---

# Tool Approval

> A user-authorized action in a conversation (Cloudscape user-authorized actions, AI Elements Confirmation): the agent proposes something with consequences, call a tool, run a command, deploy, delete, and the reader approves or denies it before anything runs. The card states the action as a question (``Allow `npm test`?``), says what will happen, shows exactly what will run in its body (a `CodeBlock` with the command, `KeyValueList` with parameters), and offers Deny and Approve.

- Import: `import ToolApproval from '@aziontech/ui/tool-approval'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [tool-approval.json](tool-approval.json)

Once decided, the buttons give way to the outcome in text (`Approved`, `Denied`, `Request expired`) so the decision stays in the thread. Irreversible actions (`variant="danger"`) turn Approve destructive and can require typing a phrase first. With `editable` (opt-in) the reader corrects the call's arguments in a code field before approving; the edit comes back through `v-model` and `approve`. It is a card in the conversation, not a dialog: it does not trap focus and does not take initial focus; `focus()` moves focus to its heading when the owner wants to bring the reader to it.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import ToolApproval from '@aziontech/ui/tool-approval'
  import CodeBlock from '@aziontech/ui/code-block'

  const status = ref('pending')
</script>

<template>
  <ToolApproval
    title="Allow `azion deploy --env production`?"
    description="Deploys the current build of storefront to production."
    approve-label="Deploy"
    :status="status"
    @approve="status = 'approved'"
    @deny="status = 'denied'"
  >
    <CodeBlock
      :tabs="[
        { label: 'Shell', value: 'cmd', code: 'azion deploy --env production', language: 'bash' }
      ]"
      :show-line-numbers="false"
    />
  </ToolApproval>
</template>
```

With editable arguments:

```vue
<script setup>
  import { computed, ref } from 'vue'
  import ToolApproval from '@aziontech/ui/tool-approval'

  const status = ref('pending')
  const args = ref(JSON.stringify({ urls: ['https://www.example.com/app.js'] }, null, 2))
  const approvedArgs = ref(null)
  const invalid = computed(() => {
    try {
      JSON.parse(args.value)
      return false
    } catch {
      return true
    }
  })

  function onApprove(event, input) {
    status.value = 'approved'
    approvedArgs.value = JSON.parse(input)
  }
</script>

<template>
  <ToolApproval
    v-model="args"
    title="Allow `purge_urls`?"
    approve-label="Purge"
    editable
    :invalid="invalid"
    :status="status"
    @approve="onApprove"
    @deny="status = 'denied'"
  />
</template>
```

## When to use

- Use ToolApproval only inside an AI conversation when an agent asks permission to run a tool or command; for a person confirming an action they started use ConfirmDialog.
- One-time authorization of a consequential action proposed by an agent: a production deployment, a purge, a command.
- An irreversible action (delete): add `confirmationPhrase`.
- Arguments the reader may want to correct first (a URL list, a limit): add `editable`.

## When not to use

- Tools already trusted for the session: record the call with `tool-call`, do not ask again.
- A destructive action the reader started themselves in the UI: `confirm-dialog`.
- A form: this card only approves or denies.

## Do

- Title is a question naming the action and target; put tool and command names in backticks (code).
- Match the approve label to the title verb (`Deploy`, `Delete`) when it is not a generic tool call.
- Never pre-focus or pre-select Approve for a risky action.
- Do not leave a request pending forever: expire it (`status="expired"`) and have the assistant say nothing ran.
- After Deny, the assistant acknowledges in the conversation ("Skipping that step.").
- With `editable`, bind `v-model` to the arguments as formatted JSON, set `invalid` while they do not parse, and run the call with the `input` that `approve` carries.
- Keep `editable` off for irreversible actions unless the edit is the point: the phrase confirms the target, the edit can change it.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `state` is now `status`.
- `kind` is now `variant`; values: `default` → `primary`.
- `variant` values: `default` → `primary`.

## Related

- [tool-call](tool-call.md): the record of the call after it is approved (or `denied`).
- [confirm-dialog](confirm-dialog.md): confirmation of the reader's own destructive action.
- [code-block](code-block.md), `key-value-list`: what will run, in the body.
- [chat-message](chat-message.md): the assistant acknowledges the decision in the next message.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** The question, naming the action: ``Allow `npm test`?``, `Approve deployment to production?`. Backticks render as code. |
| `description` | `string` | `''` | One or two sentences on what will happen and to what; backticks render as code. |
| `status` | `'pending' \| 'approved' \| 'denied' \| 'expired'` | `'pending'` | `pending` asks; `approved`, `denied` and `expired` replace the buttons with the outcome in text. |
| `variant` | `'primary' \| 'danger'` | `'primary'` | `danger` for an action that cannot be undone: the approve button turns destructive. |
| `confirmationPhrase` | `string` | `''` | A word the reader must type before Approve enables, for irreversible actions (the resource name). Empty asks for no typing. |
| `approveLabel` | `string` | `''` | Text of the approve button, the verb of the title (`Deploy`, `Delete`). Empty uses the locale catalog (`Approve`). |
| `denyLabel` | `string` | `''` | Text of the deny button. Empty uses the locale catalog (`Deny`). |
| `loading` | `boolean` | `false` | A decision is being sent; both buttons are inert and Approve shows its loading state. |
| `editable` | `boolean` | `false` | Lets the reader edit the call's input in a code field before approving; the edit comes back through `v-model` and `approve`. |
| `invalid` | `boolean` | `false` | The edited input cannot be used (it does not parse): the field shows an error and Approve stays disabled. Has no effect without `editable`. |

Two-way values (`v-model`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `approve` | `(event: MouseEvent, input: string)` |  |
| `deny` | `(event: MouseEvent)` |  |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | What exactly will run: a `CodeBlock`, or `KeyValueList` with parameters. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `string` | `''` | `update:modelValue` | The call's arguments as text (usually JSON); the reader edits them with `editable`. Unbound, local and empty. |

## States

- `data-status` mirrors `status`; `data-variant`.
- Anatomy, top to bottom: a header (the tool glyph in a 32 px box, then the title, its status at the inline end of the title's first line, and the description); a Details disclosure (when there is a body: the default slot or `editable`) holding what will run and the arguments field; the phrase field (`pending` with `confirmationPhrase`); a footer, separated by one hairline, with Deny and Approve at the inline end (`pending` only).
- Status: `pending` shows `Needs approval` (`toolApproval.pending`, info); `approved` (success), `denied` (warning) and `expired` (neutral) show the outcome in the same place, and the footer is removed.
- Details: a text button with a chevron (the `Reasoning` disclosure) toggles the region below it (`aria-expanded`, `aria-controls`, `data-state="open|closed"`). It is open while `pending`, folds when the status leaves `pending`, and opens again when the card returns to `pending`; the reader can toggle it in any status.
- `pending`: phrase field (when `confirmationPhrase`; the phrase in its label is inline code), Deny (outlined) and Approve (primary, or danger with `variant="danger"`); Approve disabled until the phrase matches. Once the typed text is as long as the phrase and still differs, the field is `aria-invalid` with a `FieldError` (`toolApproval.phraseMismatch`).
- `editable` + `pending`: a monospace `Textarea` labelled `Arguments` under the body, inside Details, growing to 12 lines, then scrolling; disabled while `loading`.
- `invalid` (with `editable` + `pending`): the field is `aria-invalid` with its `FieldError`; Approve is disabled (with `confirmationPhrase`, it also needs the phrase).
- `editable` once resolved: the field stays `readonly` as the record of the arguments that ran.
- `disabled`, `readonly`, `empty` and `error` do not apply: `status` carries the decision lifecycle (`pending`, `approved`, `denied`, `expired`) and `loading` the decision being sent; an `invalid` arguments field is the only validation state.
- `approved` (success), `denied` (warning), `expired` (neutral): the header's `StatusIndicator` names the outcome; the typed phrase resets when the card returns to `pending`. When the status leaves `pending` while focus was inside the card (or on the page body), focus moves to the heading so it never falls to the page.

## Accessibility

- Keyboard map: `Tab` through the Details toggle (`Enter` / `Space` open and close it), the body, the arguments field (with `editable`), the phrase field, Deny, Approve; in the arguments field `Enter` adds a line and `Tab` leaves it; `Enter` / `Space` activate Deny and Approve. No focus trap, no initial focus (Cloudscape: the one-time decision card is not a dialog).
- ARIA: the Details toggle is a `button` with `aria-expanded` and `aria-controls` on its region; the tool glyph is `aria-hidden`; `role="group"` labelled by its `h3` title and described by the description; both fields have visible `<label>`s; the invalid arguments field and a mismatched phrase field are `aria-invalid` and described by their `FieldError` (`role="alert"`); the phrase field sets `autocapitalize="off"`; the outcome is announced through the page's one polite live region (`useAnnouncer`); outcomes are text, never color alone.
- WAI-ARIA patterns: `disclosure`. The Details toggle and its region follow it, checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.
- Extension points: the root carries `data-slot="tool-approval"` and the `data-testid` fallback `tool-approval` (a consumer `data-testid` wins), a consumer `class` reaches the root, and `ToolApprovalProps`, `ToolApprovalStatus` and `ToolApprovalVariant` are exported.

## Right-to-left

- Layout: logical utilities; buttons align to the inline end.
- Icons: the shield is not mirrored; the Details chevron is (it points to the inline end and turns down when open).
- Keyboard: none.
- User data: code in the title and body is `dir="ltr"`; the arguments field is `dir="ltr"` (arguments are code).

## Responsive

- Container queries: none.
- Narrow: buttons wrap; the title wraps between words (inline code included, breaking inside a word only when it cannot fit), so a flag such as `--env` is never split and the whole command stays readable. What will run must be readable without scrolling sideways before Approve: prefer a `KeyValueList` (or a `CodeBlock` whose lines are short, such as pretty-printed JSON) in the body, since a `CodeBlock` scrolls a long line inside itself.
- Reflow: no page-level horizontal scroll at 320 px; the arguments field keeps each line of code whole (`wrap="off"`), grows to 12 lines, then scrolls inside itself, sideways for a long line.
- Touch: medium buttons and the Details toggle are 32 px drawn and reach 44 px on coarse pointers (`pointer-coarse:min-h-11`); there the confirmation-phrase field and the arguments field (a `Textarea`) also type at 16 px (`text-body-md`), so iOS Safari does not zoom the page on focus.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `toolApproval.approve` | `Approve` | `approveLabel` |
| `toolApproval.deny` | `Deny` | `denyLabel` |
| `toolApproval.approved` | `Approved` | — |
| `toolApproval.denied` | `Denied` | — |
| `toolApproval.expired` | `Request expired` | — |
| `toolApproval.pending` | `Needs approval` | — |
| `toolApproval.details` | `Details` | — |
| `toolApproval.confirmLabel` | `Type {phrase} to confirm` | — |
| `toolApproval.arguments` | `Arguments` | — |
| `toolApproval.invalidArguments` | `These arguments are not valid. Correct them to approve.` | — |
| `toolApproval.phraseMismatch` | `This does not match {phrase}. Type it exactly to confirm.` | — |

- Formatting: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use when the agent must ask before it runs a command, here a deployment: `variant="primary"` and `status="pending"`, the defaults. The header holds the shield in its box, the question with the command in code, a short description and `Needs approval`; Details opens what will run, here a `KeyValueList` in a framed box whose values wrap, so a phone shows the whole command; Deny and Deploy sit in the footer under one divider. Deciding replaces the footer with the outcome in the header and folds the details.

File: `examples/tool-approval/default.vue`

#### Irreversible

Use `variant="danger"` for a request that cannot be undone, such as deleting a domain: the frame, the icon box and the Delete button turn danger, Delete stays disabled until the reader types the domain name (`confirmation-phrase`), and the deny button says what refusing keeps, `Keep domain`.

File: `examples/tool-approval/irreversible.vue`

### Statuses

#### Approved

Use `status="approved"` for a request the reader allowed; the outcome reads Approved. After a decision the outcome stays in the thread, in the header with its status dot, with no footer and the details folded.

File: `examples/tool-approval/approved.vue`

#### Denied

Use `status="denied"` for a request the reader refused; the outcome reads Denied, in the header with its status dot and no footer.

File: `examples/tool-approval/denied.vue`

#### Expired

Use `status="expired"` for a request nobody answered in time, so it never stays pending; the outcome reads Request expired, in the header with its status dot and no footer.

File: `examples/tool-approval/expired.vue`

### States

#### Loading

Use `loading` while the decision is being sent: Update shows its spinner and both buttons are inert until the parent sets the outcome.

File: `examples/tool-approval/loading.vue`

### Behavior

#### Editable

Use when the reader may correct the arguments before approving, here a list of URLs to purge: the arguments open in a code field under Details, Purge stays disabled while the JSON does not parse, and once approved the field stays read-only with the arguments that ran.

File: `examples/tool-approval/editable.vue`
