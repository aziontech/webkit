---
title: "Tool Call"
description: "One tool or command the agent invoked, shown in the conversation (AI Elements Tool, Cloudscape progressive steps): a row with the tool name in code font, an optional plain description, and a status (`Waiting`, `Prepar…"
import: "@aziontech/ui/tool-call"
structure: monolithic
stability: preview
url: https://design.azion.run/components/tool-call
md_url: https://design.azion.run/components/tool-call.md
json_url: https://design.azion.run/components/tool-call.json
---

# Tool Call

> One tool or command the agent invoked, shown in the conversation (AI Elements Tool, Cloudscape progressive steps): a row with the tool name in code font, an optional plain description, and a status (`Waiting`, `Preparing…`, `Running…`, `Completed`, `Failed`, `Canceled`, `Denied`), with the call's input and output in a collapsible panel. It is the record of what the agent did; authorization before it runs is `ToolApproval`.

- Import: `import ToolCall from '@aziontech/ui/tool-call'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [tool-call.json](tool-call.json)

## Usage

```vue
<script setup>
  import ToolCall from '@aziontech/ui/tool-call'
  import CodeBlock from '@aziontech/ui/code-block'
</script>

<template>
  <ToolCall
    name="list_workloads"
    title="Listing your workloads"
    status="success"
  >
    <template #input>
      <CodeBlock
        :tabs="[
          { label: 'JSON', value: 'in', code: '{ &quot;limit&quot;: 10 }', language: 'json' }
        ]"
        :show-line-numbers="false"
        show-label
      />
    </template>
  </ToolCall>
</template>
```

## When to use

- An agent calls a tool, an MCP server, an API or a CLI command during a response, and the reader should see what ran and what came back.

## When not to use

- Asking the reader to allow a call: `tool-approval` (then a `tool-call` records it).
- The model's reasoning: `reasoning`.
- A long-running job outside a chat: `progress` / `status-indicator` on the resource.

## Do

- Name the tool exactly as it is (`list_workloads`) and describe it in plain words (`Listing your workloads`).
- Collapse details by default; open them on error so the reader sees why.
- Redact secrets from inputs and outputs.
- Map an SDK's states: arguments arriving: `streaming`; executing: `running`; awaiting approval: `pending`; result: `success`; failure: `error`; stopped by the reader (outcome cancelled): `canceled`; approval refused (outcome denied): `denied`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `state` is now `status`.

## Related

- [tool-approval](tool-approval.md): the authorization step before a sensitive call.
- [status-indicator](status-indicator.md): the status the row shows.
- [code-block](code-block.md), `key-value-list`: what goes in the input and output slots.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` |  | **Required.** The tool or command identifier, shown in code font (`list_workloads`). |
| `title` | `string` | `''` | What the call does in the reader's words (`Listing your workloads`). Empty shows only the name. |
| `status` | `'pending' \| 'streaming' \| 'running' \| 'success' \| 'error' \| 'canceled' \| 'denied'` | `'running'` | `pending` waits for authorization, `streaming` receives its arguments, `running` is in flight, then `success`, `error`, `canceled` (stopped before it finished) or `denied` (the reader refused it). |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled; details start collapsed. |

Two-way values (`v-model:open`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `input` | — | The parameters the tool is called with (`CodeBlock` with `show-label`, so its title bar holds the Copy, or `KeyValueList`). |
| `output` | — | What the tool returned, or the error it failed with: a `CodeBlock` with `show-label`, or plain text. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Details expanded or collapsed. Unbound, the state is local and starts from `defaultOpen`. |

## States

- `data-status` mirrors `status`; `data-state="open|closed"` only when a slot makes it expandable.
- Status mapping: `pending` neutral, `streaming` neutral with spinner (`Preparing…`), `running` info with spinner (`Running…`), `success` success, `error` danger, `canceled` neutral, `denied` warning. Every status is distinct in text, never by color or spinner alone.
- Without `input` / `output` the row is static (no button).
- `loading`, `disabled`, `readonly`, `invalid` and `empty` do not apply: `status` carries the call's progress (`streaming`, `running`) and its outcome, and the trigger is the only control.
- Row anatomy: the tool glyph in a 24 px box (the same box as `ToolApproval`'s, one step smaller for a row), the title and the name, the chevron (only when expandable), the status at the inline end. The details hang under a rule that runs from the centre of the glyph box.

## Accessibility

- Keyboard map: `Tab` to the trigger, `Enter` / `Space` toggles the details.
- ARIA: the trigger is a `button` with `aria-expanded` / `aria-controls`; the status is a `StatusIndicator` inside a `role="status"` region the ToolCall owns (StatusIndicator itself is not live), so a change from Preparing to Running to Completed (or Canceled) is announced; Input and Output are `section`s labelled by their `h4`.
- Status is conveyed in text, never by color alone.
- Extension points: the root carries `data-slot="tool-call"` and the `data-testid` fallback `tool-call` (a consumer `data-testid` wins), a consumer `class` reaches the root, and `ToolCallProps` and `ToolCallStatus` are exported.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities (`ms-auto` on the status, `text-start`, `ms` and `border-s` on the details rule).
- Icons: the wrench is not mirrored; the chevron is (it points to the inline end and turns down when open).
- Keyboard: none.
- User data: the tool name is `dir="ltr"` code.

## Responsive

- Container queries: none.
- Narrow: when the row has less than 12rem for the title beside the status, the status drops to its own line under the title, so the title keeps the row's width. The title wraps to two lines before it clamps, and the tool name drops to its own line under it when the row has no room for both, breaking anywhere instead of truncating, so the whole name always shows; the status stays visible.
- Touch: the trigger is 40 px tall and reaches 44 px on coarse pointers (`pointer-coarse:min-h-11`), as in `SubagentCard`.
- Reflow: code in details scrolls inside its block.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `toolCall.pending` | `Waiting` | — |
| `toolCall.streaming` | `Preparing` | — |
| `toolCall.running` | `Running` | — |
| `toolCall.success` | `Completed` | — |
| `toolCall.error` | `Failed` | — |
| `toolCall.canceled` | `Canceled` | — |
| `toolCall.denied` | `Denied` | — |
| `toolCall.input` | `Input` | — |
| `toolCall.output` | `Output` | — |

- Formatting: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use one row for each tool an agent calls, shown while the tool works: `status="running"` is the default, the tool name sits in code and the title says what the call does. The status cards that follow go in the order an agent goes through them, each with its status in text.

File: `examples/tool-call/default.vue`

### Statuses

#### Pending

Use `status="pending"` while the call waits for the reader to authorize it, before it starts. The status reads Waiting.

File: `examples/tool-call/pending.vue`

#### Streaming

Use `status="streaming"` while the arguments of the call still arrive. The status reads Preparing, so the reader tells it apart from a call that already runs.

File: `examples/tool-call/streaming.vue`

#### Success

Use `status="success"` once the tool answered. The status reads Completed.

File: `examples/tool-call/success.vue`

#### Error

Use `status="error"` when the tool failed. The status reads Failed; put the error in the `output` slot so the reader can see why, as WithDetails does.

File: `examples/tool-call/error.vue`

#### Canceled

Use `status="canceled"` when the call was stopped before it finished.

File: `examples/tool-call/canceled.vue`

#### Denied

Use `status="denied"` when the reader refused the call, such as a request to delete a domain.

File: `examples/tool-call/denied.vue`

### Content

#### With details

Use when the reader may need to check what the tool received and returned: a completed call whose input and output open under the row as code, and a failed call opened by default so the reader sees the error.

File: `examples/tool-call/with-details.vue`

### Behavior

#### Controlled

Use `v-model:open` when the page owns which details are open: two calls whose details open from the parent, so one button shows or hides every input at once. The first call has no title and shows only the tool name.

File: `examples/tool-call/controlled.vue`
