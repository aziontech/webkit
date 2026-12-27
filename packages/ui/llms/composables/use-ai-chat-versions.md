# useAiChatVersions

> Keeps earlier versions of a chat answer when a message is edited or tried again, and switches between them.

Composable `@aziontech/ui/use-ai-chat-versions`. The signatures and option tables below are read from its typed source.

```ts
import { useAiChatVersions } from '@aziontech/ui/use-ai-chat-versions'
import type { UseAiChatVersionsReturn, AiChatVersions } from '@aziontech/ui/use-ai-chat-versions'
```

## `useAiChatVersions`

```ts
function useAiChatVersions(messages: MaybeRefOrGetter<ReadonlyArray<AiChatMessage>>): UseAiChatVersionsReturn
```

## `UseAiChatVersionsReturn`

What `useAiChatVersions` returns.

| Field | Type | Description |
| --- | --- | --- |
| `versionsOf` | `(message: AiChatMessage) => AiChatVersions \| null` | **Required.** The versions of a message, or `null` while it has only one. |
| `fork` | `(message: AiChatMessage) => void` | **Required.** Keeps the conversation from `message` on as a version before an edit or Try again replaces it. |
| `select` | `(message: AiChatMessage, index: number) => AiChatMessage[] \| null` | **Required.** Shows another version of `message`; returns the whole conversation to hand to `setMessages`, or `null` when nothing changes. |
| `clear` | `() => void` | **Required.** Forgets every version, for a new chat. |

## `AiChatVersions`

Where a message stands among its versions.

| Field | Type | Description |
| --- | --- | --- |
| `count` | `number` | **Required.** How many versions the message has. |
| `index` | `number` | **Required.** Zero-based index of the version shown. |
