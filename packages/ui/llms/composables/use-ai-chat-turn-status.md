# useAiChatTurnStatus

> Works out what each chat turn and the composer show: waiting, streaming, stopped or failed.

Composable `@aziontech/ui/use-ai-chat-turn-status`. The signatures and option tables below are read from its typed source.

```ts
import { useAiChatTurnStatus } from '@aziontech/ui/use-ai-chat-turn-status'
import type { UseAiChatTurnStatusOptions, UseAiChatTurnStatusReturn } from '@aziontech/ui/use-ai-chat-turn-status'
```

## `useAiChatTurnStatus`

```ts
function useAiChatTurnStatus(options: UseAiChatTurnStatusOptions): UseAiChatTurnStatusReturn
```

## `UseAiChatTurnStatusOptions`

| Field | Type | Description |
| --- | --- | --- |
| `turns` | `MaybeRefOrGetter<AiChatMessage[]>` | **Required.** The user and assistant turns, oldest first. |
| `loading` | `MaybeRefOrGetter<boolean>` | **Required.** The assistant is responding. |
| `error` | `MaybeRefOrGetter<unknown>` | **Required.** Why the last response failed. |
| `interruptedText` | `MaybeRefOrGetter<string>` | **Required.** The sentence a failure without a message of its own shows. |
| `stoppedIds` | `MaybeRefOrGetter<ReadonlySet<string>>` | **Required.** Ids of the turns the reader stopped. |

## `UseAiChatTurnStatusReturn`

| Field | Type | Description |
| --- | --- | --- |
| `last` | `ComputedRef<AiChatMessage \| undefined>` | **Required.** The newest turn. |
| `failure` | `ComputedRef<string>` | **Required.** Why the last response failed, or empty. |
| `waiting` | `ComputedRef<boolean>` | **Required.** The last turn is the reader's and no answer has started. |
| `state` | `ComputedRef<PromptInputStatus>` | **Required.** The composer state. |
| `lastAnswer` | `ComputedRef<AiChatMessage \| null>` | **Required.** The newest answer when it finished, or null. |
| `statusOf` | `(turn: AiChatMessage) => ChatMessageStatus` | **Required.** The status a turn renders with. |
| `stopped` | `(turn: AiChatMessage) => boolean` | **Required.** Whether the reader stopped a turn. |
