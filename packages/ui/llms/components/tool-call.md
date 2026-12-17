# Tool Call

> One tool or command the agent invoked, shown in the conversation (AI Elements Tool, Cloudscape progressive steps): a row with the tool name in code font, an optional plain description, and a status (`Waiting`, `Preparing…`, `Running…`, `Completed`, `Failed`, `Canceled`, `Denied`), with the call's input and output in a collapsible panel. It is the record of what the agent did; authorization before it runs is `ToolApproval`.

- Import: `import ToolCall from '@aziontech/ui/tool-call'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [tool-call.json](tool-call.json)

## When to use

- An agent calls a tool, an MCP server, an API or a CLI command during a response, and the reader should see what ran and what came back.

## Do

- Name the tool exactly as it is (`list_workloads`) and describe it in plain words (`Listing your workloads`).
- Collapse details by default; open them on error so the reader sees why.
- Redact secrets from inputs and outputs.
- Map an SDK's states: arguments arriving: `streaming`; executing: `running`; awaiting approval: `pending`; result: `success`; failure: `error`; stopped by the reader (outcome cancelled): `canceled`; approval refused (outcome denied): `denied`.

## Don’t

- Asking the reader to allow a call: `tool-approval` (then a `tool-call` records it).
- The model's reasoning: `reasoning`.
- A long-running job outside a chat: `progress` / `status-indicator` on the resource.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [tool-approval](tool-approval.md): the authorization step before a sensitive call.
- [status-indicator](status-indicator.md): the status the row shows.
- [code-block](code-block.md), `key-value-list`: what goes in the input and output slots.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | `—` | true | The tool or command identifier, shown in code font (`list_workloads`). |
| `title` | `string` | `''` | false | What the call does in the reader's words (`Listing your workloads`). Empty shows only the name. |
| `status` | `'pending' \| 'streaming' \| 'running' \| 'success' \| 'error' \| 'canceled' \| 'denied'` | `'running'` | false | `pending` waits for authorization, `streaming` receives its arguments, `running` is in flight, then `success`, `error`, `canceled` (stopped before it finished) or `denied` (the reader refused it). |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled; details start collapsed. |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `input` | — | The parameters the tool is called with (`CodeBlock` with `show-label`, so its title bar holds the Copy, or `KeyValueList`). |
| `output` | — | What the tool returned, or the error it failed with: a `CodeBlock` with `show-label`, or plain text. |

## Sub-components

_None. Exports: `"./tool-call"`; type `ToolCallStatus`. Composed DS components: `status-indicator`._

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                     |
| -------------- | --------- | ----------- | ------------- | ----------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Details expanded or collapsed. Unbound, the state is local and starts from `defaultOpen`. |

## States

- `data-status` mirrors `status`; `data-state="open|closed"` only when a slot makes it expandable.
- Status mapping: `pending` neutral, `streaming` neutral with spinner (`Preparing…`), `running` info with spinner (`Running…`), `success` success, `error` danger, `canceled` neutral, `denied` warning. Every status is distinct in text, never by color or spinner alone.
- Without `input` / `output` the row is static (no button).

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color)` on the trigger.
- Keyboard map: `Tab` to the trigger, `Enter` / `Space` toggles the details.
- ARIA: the trigger is a `button` with `aria-expanded` / `aria-controls`; the status is a `StatusIndicator` inside a `role="status"` region the ToolCall owns (StatusIndicator itself is not live), so a change from Preparing to Running to Completed (or Canceled) is announced; Input and Output are `section`s labelled by their `h4`.
- Status is conveyed in text, never by color alone.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities (`ms-auto` on the chevron, `text-start`).
- Icons: wrench and chevron-down are not mirrored.
- Keyboard: none.
- User data: the tool name is `dir="ltr"` code.

## Internationalization

| Key                  | English source | Override prop |
| -------------------- | -------------- | ------------- |
| `toolCall.pending`   | `Waiting`      | —             |
| `toolCall.streaming` | `Preparing`    | —             |
| `toolCall.running`   | `Running`      | —             |
| `toolCall.success`   | `Completed`    | —             |
| `toolCall.error`     | `Failed`       | —             |
| `toolCall.canceled`  | `Canceled`     | —             |
| `toolCall.denied`    | `Denied`       | —             |
| `toolCall.input`     | `Input`        | —             |
| `toolCall.output`    | `Output`       | —             |

- Formatting: none.

## Responsive

- Container queries: none.
- Narrow: when the row has less than 12rem for the title beside the status, the status drops to its own line under the title, so the title keeps the row's width. The title wraps to two lines before it clamps, and the tool name drops to its own line under it when the row has no room for both, breaking anywhere instead of truncating, so the whole name always shows; the status stays visible.
- Touch: 40 px row.
- Reflow: code in details scrolls inside its block.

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
