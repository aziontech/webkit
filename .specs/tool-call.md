---
name: tool-call
category: ai
structure: monolithic
status: implemented
checksum: 70baceddfb787d9383992619848fa247f421a95bd0d2287773d823b032e0f712
stability: preview
spec_version: 14
template: 2
created: 2026-11-11
last_updated: 2026-12-28
---

# ToolCall — Component Spec

## Purpose

One tool or command the agent invoked, shown in the conversation. It is a row with the tool name in code font, an optional plain description, and a status
(`Waiting`, `Preparing…`, `Running…`, `Completed`, `Failed`, `Canceled`, `Denied`), with the call's
input and output in a collapsible panel. It is the record of what the agent did; authorization before it runs is
`ToolApproval`.

## When to use

- An agent calls a tool, an MCP server, an API or a CLI command during a response, and the reader should see what ran and what came back.

## When NOT to use

- Asking the reader to allow a call: `tool-approval` (then a `tool-call` records it).
- The model's reasoning: `reasoning`.
- A long-running job outside a chat: `progress` / `status-indicator` on the resource.

## Related

- `tool-approval`: the authorization step before a sensitive call.
- `status-indicator`: the status the row shows.
- `code-block`, `key-value-list`: what goes in the input and output slots.

## Best practices

- Name the tool exactly as it is (`list_workloads`) and describe it in plain words (`Listing your workloads`).
- Collapse details by default; open them on error so the reader sees why.
- Redact secrets from inputs and outputs.
- Map an SDK's states: arguments arriving: `streaming`; executing: `running`; awaiting approval: `pending`; result: `success`; failure: `error`; stopped by the reader (outcome cancelled): `canceled`; approval refused (outcome denied): `denied`.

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
      />
    </template>
  </ToolCall>
</template>
```

## Props

| Prop          | Type                                                                                      | Default     | Required | JSDoc                                                                                                                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------- | ----------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`        | `string`                                                                                  | —           | true     | The tool or command identifier, shown in code font (`list_workloads`).                                                                                                                               |
| `title`       | `string`                                                                                  | `''`        | false    | What the call does in the reader's words (`Listing your workloads`). Empty shows only the name.                                                                                                      |
| `status`      | `'pending' \| 'streaming' \| 'running' \| 'success' \| 'error' \| 'canceled' \| 'denied'` | `'running'` | false    | `pending` waits for authorization, `streaming` receives its arguments, `running` is in flight, then `success`, `error`, `canceled` (stopped before it finished) or `denied` (the reader refused it). |
| `defaultOpen` | `boolean`                                                                                 | `false`     | false    | Initial open state when uncontrolled; details start collapsed.                                                                                                                                       |

Exports: `"./tool-call"`; types `ToolCallStatus` and `ToolCallProps`. Composed DS components: `status-indicator`.

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                     |
| -------------- | --------- | ----------- | ------------- | ----------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Details expanded or collapsed. Unbound, the state is local and starts from `defaultOpen`. |

## Events

_No events._

## Slots

| Slot     | Scope | Notes                                                                                                    |
| -------- | ----- | -------------------------------------------------------------------------------------------------------- |
| `input`  | —     | The parameters the tool is called with (`CodeBlock`, whose title bar holds the Copy, or `KeyValueList`). |
| `output` | —     | What the tool returned, or the error it failed with: a `CodeBlock`, or plain text.                       |

## States

- `data-status` mirrors `status`; `data-state="open|closed"` only when a slot makes it expandable.
- Status mapping: `pending` neutral, `streaming` neutral with spinner (`Preparing…`), `running` info with spinner (`Running…`), `success` success, `error` danger, `canceled` neutral, `denied` warning. Every status is distinct in text, never by color or spinner alone.
- Without `input` / `output` the row is static (no button).
- `loading`, `disabled`, `readonly`, `invalid` and `empty` do not apply: `status` carries the call's progress (`streaming`, `running`) and its outcome, and the trigger is the only control.
- Row anatomy: the tool glyph in a 24 px box (the same box as `ToolApproval`'s, one step smaller for a row), the title and the name, the chevron (only when expandable), the status at the inline end. The details hang under a rule that runs from the centre of the glyph box.

## Motion & Animations

| Trigger                     | Animation / Transition                                                                                                                                                                                                                                                                                                                                                                                                                         | Token                                               | Reduced-motion fallback         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------- |
| details open/close          | Vue `Transition` on the details panel: `grid-rows-[0fr]` ↔ `grid-rows-[1fr]`, its child fading `opacity-0` ↔ `opacity-100` with `*:transition-opacity`; enter `transition-all duration-fast-02 ease-productive-entrance`, leave the same with `ease-productive-exit` (one class string per state, the shared disclosure form); the gap above the panel is its own `var(--spacing-2xs)` margin inside the clipping wrapper, so it grows with it | `fast-02`, `productive-entrance`, `productive-exit` | `motion-reduce:transition-none` |
| chevron open/close          | `transition-transform duration-fast-02 ease-productive-entrance`, `data-[state=open]:rotate-90`, `rtl:data-[state=open]:-rotate-90`                                                                                                                                                                                                                                                                                                            | `fast-02`                                           | `motion-reduce:transition-none` |
| title hover                 | `transition-colors duration-fast-02 ease-productive-entrance`                                                                                                                                                                                                                                                                                                                                                                                  | `fast-02`                                           | `motion-reduce:transition-none` |
| running / streaming spinner | `Spinner` inside `StatusIndicator`                                                                                                                                                                                                                                                                                                                                                                                                             | component                                           | handled by `Spinner`            |

## Tokens

| Region        | Token                                                                                                                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| frame         | none: a quiet row in the assistant column, at least 40 px tall; details hang under a 1 px `border-s var(--border-default)` rule set `var(--spacing-sm)` in (the centre of the glyph box), content `var(--spacing-md)` after it |
| title | `.text-body-sm`, `var(--text-muted)` → hover `var(--text-default)` |
| wrench glyph  | `az az-wrench` `.text-body-xs`, `var(--text-muted)`, centred in a 24 px box: `var(--shape-control)`, `var(--bg-surface-raised)`, 1 px `var(--border-default)`                                                                  |
| chevron       | `az az-chevron-right` `.text-body-xs` in a 16 px box                                                                                                                                                                           |
| name          | `.text-body-code-sm` with a 1 px block padding (room for descenders), `var(--bg-surface-raised)` with a `var(--border-default)` inset ring, `var(--text-muted)`                                                                |
| section label | `.text-label-sm`, `var(--text-muted)`                                                                                                                                                                                          |
| padding       | `var(--spacing-sm)`, `var(--spacing-xs)`                                                                                                                                                                                       |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Visible focus: the theme focus ring (`focus-ring`, the ring token) on the trigger.
- Keyboard map: `Tab` to the trigger, `Enter` / `Space` toggles the details.
- ARIA: the trigger is a `button` with `aria-expanded` / `aria-controls`; the status is a `StatusIndicator` inside a `role="status"` region the ToolCall owns (StatusIndicator itself is not live), so a change from Preparing to Running to Completed (or Canceled) is announced; Input and Output are `section`s labelled by their `h4`.
- Status is conveyed in text, never by color alone.
- Contrast: documented token pairs only. `--text-muted` on the canvas (`--bg-canvas`) for the title and the tool name, and on `--bg-surface-raised` for the name chip and the wrench box, pass WCAG 2.1 AA and their APCA targets; the hover colour is `--text-default`; the status is `StatusIndicator`'s own pair and always text.
- Extension points: the root carries `data-slot="tool-call"` and the `data-testid` fallback `tool-call` (a consumer `data-testid` wins), a consumer `class` reaches the root, and `ToolCallProps` and `ToolCallStatus` are exported.
- WAI-ARIA patterns: `disclosure`.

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

## Right-to-left

- Layout: logical utilities (`ms-auto` on the status, `text-start`, `ms` and `border-s` on the details rule).
- Icons: the wrench is not mirrored; the chevron is (it points to the inline end and turns down when open).
- Keyboard: none.
- User data: the tool name is `dir="ltr"` code.

## Responsive

- Container queries: none.
- Narrow: when the row has less than 12rem for the title beside the status, the status drops to its own line under the title, so the title keeps the row's width. The title wraps to two lines before it clamps, and the tool name drops to its own line under it when the row has no room for both, breaking anywhere instead of truncating, so the whole name always shows; the status stays visible.
- Touch: the trigger is 40 px tall and reaches 44 px on coarse pointers (`--height-touch`), as in `SubagentCard`.
- Reflow: code in details scrolls inside its block.

## Performance

- Bundle budget: see `.size-limit.json` (`tool-call`).
- Runtime budget: static.
- Heavy parts: none (slot content is the owner's).

## Examples

_Examples in `packages/ui/examples/tool-call/`: Default (running), one per status in lifecycle order: Pending (waiting), Streaming (preparing), Success (completed), Error (failed), Canceled, Denied; With details (input and output, error open); Controlled (`v-model:open` bound to the parent, one button shows or hides every call's details; a call with no title shows its name alone)._

Controlled is justified because the page, not the row, owns the open state: it is the only example where one outside control opens several calls' details through `v-model:open`, and the call with no `title` shows the name-only row that the other examples never draw.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
