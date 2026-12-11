# useAiChatTurnStatus

Composable `@aziontech/ui/use-ai-chat-turn-status`. The signatures and option tables below are read from its typed source, [`src/composables/use-ai-chat-turn-status/index.ts`](https://github.com/aziontech/webkit/blob/main/packages/ui/src/composables/use-ai-chat-turn-status/index.ts).

```ts
import { useAiChatTurnStatus } from '@aziontech/ui/use-ai-chat-turn-status'
import type { UseAiChatTurnStatusOptions, UseAiChatTurnStatusReturn } from '@aziontech/ui/use-ai-chat-turn-status'
```

## `useAiChatTurnStatus`

```ts
function useAiChatTurnStatus(options: UseAiChatTurnStatusOptions): UseAiChatTurnStatusReturn
```

## `UseAiChatTurnStatusOptions`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `turns` | `MaybeRefOrGetter<AiChatMessage[]>` | yes | The user and assistant turns, oldest first. |
| `loading` | `MaybeRefOrGetter<boolean>` | yes | The assistant is responding. |
| `error` | `MaybeRefOrGetter<unknown>` | yes | Why the last response failed. |
| `interruptedText` | `MaybeRefOrGetter<string>` | yes | The sentence a failure without a message of its own shows. |
| `stoppedIds` | `MaybeRefOrGetter<ReadonlySet<string>>` | yes | Ids of the turns the reader stopped. |

## `UseAiChatTurnStatusReturn`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `last` | `ComputedRef<AiChatMessage \| undefined>` | yes | The newest turn. |
| `failure` | `ComputedRef<string>` | yes | Why the last response failed, or empty. |
| `waiting` | `ComputedRef<boolean>` | yes | The last turn is the reader's and no answer has started. |
| `state` | `ComputedRef<PromptInputStatus>` | yes | The composer state. |
| `lastAnswer` | `ComputedRef<AiChatMessage \| null>` | yes | The newest answer when it finished, or null. |
| `statusOf` | `(turn: AiChatMessage) => ChatMessageStatus` | yes | The status a turn renders with. |
| `stopped` | `(turn: AiChatMessage) => boolean` | yes | Whether the reader stopped a turn. |
