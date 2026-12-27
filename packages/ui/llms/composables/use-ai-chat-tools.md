# useAiChatTools

> Turns the pending requests and tool calls of a chat into questions, approvals and editable arguments, and routes each answer.

Composable `@aziontech/ui/use-ai-chat-tools`. The signatures and option tables below are read from its typed source.

```ts
import { useAiChatTools } from '@aziontech/ui/use-ai-chat-tools'
import type { UseAiChatToolsOptions, UseAiChatToolsReturn } from '@aziontech/ui/use-ai-chat-tools'
```

## `useAiChatTools`

```ts
function useAiChatTools(options: UseAiChatToolsOptions): UseAiChatToolsReturn
```

## `UseAiChatToolsOptions`

What `useAiChatTools` reads and whom it tells.

| Field | Type | Description |
| --- | --- | --- |
| `turns` | `MaybeRefOrGetter<ReadonlyArray<AiChatMessage>>` | **Required.** The reader's and the assistant's turns, oldest first. |
| `interrupts` | `MaybeRefOrGetter<ReadonlyArray<AiChatInterrupt>>` | **Required.** Pending requests, as `useChat` returns `interrupts`. |
| `tools` | `MaybeRefOrGetter<Record<string, AiChatTool>>` | **Required.** How each tool reads, by tool name. |
| `onAnswerInterrupt` | `(event: Event, interrupt: AiChatInterrupt, value: AiChatAnswer) => void` | **Required.** An unbound question was answered: the app routes the answer. |
| `onAnswerTool` | `(event: Event, answer: AiChatToolAnswer) => void` | **Required.** An answerable tool was answered: the app calls `addToolResult`. |
| `onApprove` | `(event: MouseEvent, call: AiChatToolCallPart, input?: unknown) => void` | **Required.** A call was approved, with the edited arguments of an editable tool. |
| `onDeny` | `(event: MouseEvent, call: AiChatToolCallPart) => void` | **Required.** A call was denied. |

## `UseAiChatToolsReturn`

What `useAiChatTools` returns.

| Field | Type | Description |
| --- | --- | --- |
| `questions` | `ComputedRef<Record<string, AiChatQuestion[]>>` | **Required.** The questions to ask, grouped by the id of the turn they follow. |
| `answer` | `(event: Event, question: AiChatQuestion, value: AiChatAnswer) => void` | **Required.** Answers a question: a bound one resolves its interrupt, an unbound one goes to the app. |
| `skip` | `(question: AiChatQuestion) => void` | **Required.** Skips a question. |
| `askOf` | `(call: AiChatToolCallPart) => AiChatQuestion` | **Required.** The question an answerable tool call asks, with its status. |
| `answerTool` | `(event: Event, call: AiChatToolCallPart, value: AiChatAnswer) => void` | **Required.** Answers an answerable tool call. |
| `editOf` | `(call: AiChatToolCallPart) => string` | **Required.** The arguments of a call as the reader edited them, as JSON. |
| `setEdit` | `(call: AiChatToolCallPart, text: string) => void` | **Required.** Keeps the reader's edit of a call's arguments. |
| `approve` | `(event: MouseEvent, call: AiChatToolCallPart, text: string) => void` | **Required.** Approves a call and resolves its interrupt. |
| `deny` | `(event: MouseEvent, call: AiChatToolCallPart) => void` | **Required.** Denies a call and resolves its interrupt. |
| `reset` | `() => void` | **Required.** Forgets every answer and edit, for a new chat. |
