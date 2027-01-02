# useShortcuts

> Registers keyboard shortcuts for the page, and turns them off with the app's shortcut setting.

Composable `@aziontech/ui/use-shortcuts`. The signatures and option tables below are read from its typed source.

```ts
import { useShortcuts, matchesShortcut, parseShortcutKeys, shortcutKeyList, toAriaKeyshortcuts, isTypingTarget, createShortcutRegistry, provideShortcuts, useShortcutList, provideShortcutsEnabled, useShortcutsEnabled, ShortcutsInjectionKey, ShortcutsEnabledInjectionKey } from '@aziontech/ui/use-shortcuts'
import type { UseShortcutsReturn, ShortcutCombination, Shortcut, ShortcutListGroup, ShortcutListItem, ShortcutRegistry, ShortcutRegistryEntry, UseShortcutListReturn, UseShortcutsEnabledReturn } from '@aziontech/ui/use-shortcuts'
```

## `useShortcuts`

```ts
function useShortcuts(shortcuts: Shortcut | Shortcut[]): UseShortcutsReturn
```

## `UseShortcutsReturn`

What `useShortcuts` returns.

| Field | Type | Description |
| --- | --- | --- |
| `stop` | `() => void` | **Required.** Removes the shortcuts before the scope ends. |

## `matchesShortcut`

```ts
function matchesShortcut(event: KeyboardEvent, combination: ShortcutCombination): boolean
```

## `parseShortcutKeys`

```ts
function parseShortcutKeys(keys: string): ShortcutCombination | null
```

## `shortcutKeyList`

```ts
function shortcutKeyList(keys: string): string[]
```

## `toAriaKeyshortcuts`

```ts
function toAriaKeyshortcuts(keys: string): string
```

## `isTypingTarget`

```ts
function isTypingTarget(target: Element | null): boolean
```

## `createShortcutRegistry`

```ts
function createShortcutRegistry(): ShortcutRegistry
```

## `provideShortcuts`

```ts
function provideShortcuts(): ShortcutRegistry
```

## `useShortcutList`

```ts
function useShortcutList(): UseShortcutListReturn
```

## `provideShortcutsEnabled`

```ts
function provideShortcutsEnabled(enabled: MaybeRefOrGetter<boolean>): ComputedRef<boolean>
```

## `useShortcutsEnabled`

```ts
function useShortcutsEnabled(): UseShortcutsEnabledReturn
```

## `ShortcutCombination`

A parsed key combination.

| Field | Type | Description |
| --- | --- | --- |
| `meta` | `boolean` | **Required.** Command on Apple platforms, Control elsewhere. |
| `ctrl` | `boolean` | **Required.** Control on every platform. |
| `shift` | `boolean` | **Required.** Shift. |
| `alt` | `boolean` | **Required.** Alt, Option on Apple platforms. |
| `key` | `string` | **Required.** The key, lowercase, as `KeyboardEvent.key` names it (`s`, `enter`, `/`). |

## `Shortcut`

One keyboard shortcut a screen offers.

| Field | Type | Description |
| --- | --- | --- |
| `keys` | `MaybeRefOrGetter<string>` | **Required.** Keys joined with `+`: `meta+s`, `meta+enter`, `/`, `?`. `meta` is Command on Apple platforms and Control elsewhere; `ctrl` is always Control. |
| `label` | `MaybeRefOrGetter<string>` | What the shortcut does, as the shortcuts list shows it. Empty keeps it out of the list. |
| `group` | `MaybeRefOrGetter<string>` | Heading the list files it under. Empty files it under the general group. |
| `handler` | `(event: KeyboardEvent) => void` | Runs on the key press, after the browser default is prevented. Omitted, the shortcut is only listed: another part (Command, a field) binds it. |
| `when` | `MaybeRefOrGetter<boolean>` | The shortcut works and is listed only while this is true. |
| `element` | `MaybeRefOrGetter<HTMLElement \| null \| undefined>` | The element the shortcut belongs to. While a modal layer is open, only shortcuts whose element sits inside that layer fire. |
| `priority` | `MaybeRefOrGetter<number>` | When two enabled shortcuts share keys, the higher priority runs; a tie goes to the latest registered. Defaults to 0. |

## `ShortcutListGroup`

One group of the shortcuts list.

| Field | Type | Description |
| --- | --- | --- |
| `group` | `string` | **Required.** The group heading; empty for the general group. |
| `items` | `ShortcutListItem[]` | **Required.** The shortcuts in the group, in registration order. |

## `ShortcutListItem`

One row of the shortcuts list.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Stable id of the row. |
| `keys` | `string` | **Required.** The keys as registered (`meta+s`). |
| `keyList` | `string[]` | **Required.** Each key on its own, for `Kbd` (`['meta', 's']`). |
| `label` | `string` | **Required.** What the shortcut does. |

## `ShortcutRegistry`

The shortcuts of one app: provided by `provideShortcuts`, or the page-wide default.

| Field | Type | Description |
| --- | --- | --- |
| `entries` | `readonly ShortcutRegistryEntry[]` | **Required.** Registered shortcuts, in registration order. |
| `register` | `(shortcut: Shortcut) => () => void` | **Required.** Adds a shortcut and returns its remover. |

## `ShortcutRegistryEntry`

A shortcut as the registry holds it.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `number` | **Required.** Registration order. |
| `shortcut` | `Shortcut` | **Required.** The shortcut as registered. |

## `UseShortcutListReturn`

What `useShortcutList` returns.

| Field | Type | Description |
| --- | --- | --- |
| `groups` | `ComputedRef<ShortcutListGroup[]>` | **Required.** Every listed shortcut that is enabled now, grouped in first-registration order. |

## `ShortcutsInjectionKey`

```ts
const ShortcutsInjectionKey: InjectionKey<ShortcutRegistry>
```

## `UseShortcutsEnabledReturn`

What `useShortcutsEnabled` returns.

| Field | Type | Description |
| --- | --- | --- |
| `enabled` | `ComputedRef<boolean>` | **Required.** Whether keyboard shortcuts are on: the `keyboardShortcuts` of the nearest `ConfigProvider` chain, on with none. |

## `ShortcutsEnabledInjectionKey`

```ts
const ShortcutsEnabledInjectionKey: InjectionKey<ComputedRef<boolean>>
```
