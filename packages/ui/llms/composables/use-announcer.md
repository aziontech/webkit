# useAnnouncer

> Speaks a status to screen readers through the page's one polite live region.

Composable `@aziontech/ui/use-announcer`. The signatures and option tables below are read from its typed source.

```ts
import { useAnnouncer } from '@aziontech/ui/use-announcer'
import type { UseAnnouncerReturn } from '@aziontech/ui/use-announcer'
```

## `useAnnouncer`

```ts
function useAnnouncer(): UseAnnouncerReturn
```

## `UseAnnouncerReturn`

| Field | Type | Description |
| --- | --- | --- |
| `announce` | `(message: string) => void` | **Required.** Speaks the message through the page's one polite live region. |
| `prepare` | `() => void` | **Required.** Puts the live region in the page ahead of a first message, since a region inserted already filled is often not spoken. |
| `withdraw` | `(message: string) => void` | **Required.** Empties the live region when it still holds this message, so a status that ended is not read again. |
