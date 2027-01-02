# useColorMode

> Reads and sets the light, dark or system theme, and stores the choice.

Composable `@aziontech/ui/use-color-mode`. The signatures and option tables below are read from its typed source.

```ts
import { useColorMode, setColorMode, COLOR_MODE_STORAGE_KEY, colorModeScript } from '@aziontech/ui/use-color-mode'
import type { UseColorModeReturn, ColorMode, ResolvedColorMode } from '@aziontech/ui/use-color-mode'
```

## `useColorMode`

```ts
function useColorMode(): UseColorModeReturn
```

## `UseColorModeReturn`

What `useColorMode()` returns.

| Field | Type | Description |
| --- | --- | --- |
| `mode` | `WritableComputedRef<ColorMode>` | **Required.** The stored choice; bind it to ThemeSwitcher with v-model. Writing it stores and applies the choice. |
| `resolved` | `Readonly<Ref<ResolvedColorMode>>` | **Required.** The theme on screen: `mode`, or the operating-system preference when `mode` is `system`. |
| `setMode` | `(next: ColorMode) => void` | **Required.** Stores the choice and sets `data-theme` on the document element. |

## `setColorMode`

```ts
function setColorMode(next: ColorMode): void
```

## `ColorMode`

A theme choice: follow the operating system, or force light or dark.

```ts
type ColorMode = 'system' | 'light' | 'dark'
```

## `ResolvedColorMode`

The theme that is on screen once `system` is resolved.

```ts
type ResolvedColorMode = 'light' | 'dark'
```

## `COLOR_MODE_STORAGE_KEY`

## `colorModeScript`
