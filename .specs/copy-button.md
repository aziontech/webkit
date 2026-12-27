---
name: copy-button
category: action
structure: monolithic
status: implemented
spec_version: 14
template: 2
checksum: 547356f29221aa8a967ccb031a4d33061023059203b8faa3ddd8c7431b66153b
created: 2026-06-02
last_updated: 2026-12-27
---

# CopyButton — Component Spec

## Purpose

Icon-only control that copies a string to the clipboard and briefly confirms success. Composes `IconButton` for visuals and interaction tokens, and `Tooltip` for its name: an icon-only button is silent to a pointer user until hovered, so the glyph is always labelled on hover/focus. The tooltip text is the same string as the accessible name (`ariaLabel` while idle, `copiedLabel` for the two seconds after a write) so the confirmation is seen as well as announced. It is suppressed with `disabled`.

## When to use

- Use CopyButton next to any value (API key, ID, snippet) to copy it; to copy a ready-made agent prompt without showing it use CopyPromptButton.
- Next to a value the user will paste elsewhere: an ID, a domain, a token, a CLI command.
- Inside key/value rows, terminal mocks and code samples that need a one-click copy.

## When NOT to use

- The action is anything other than copying: use `icon-button`.
- A labelled "Copy" action in a form or dialog footer: use `button`.
- A full code sample with its own copy control: use `code-block`.

## Related

- `icon-button`: the control it composes; `variant` and `size` are forwarded to it.
- `tooltip`: composed to show `ariaLabel` and then `copiedLabel` on hover and focus.
- `code-block`: already embeds a copy-button for its content.

## Best practices

- Pass the exact text in `value`; an empty `value` makes the click a no-op.
- Localize `ariaLabel` and `copiedLabel`: each is both the accessible name and the tooltip text.
- Listen to `copy` for analytics or a toast; it fires only after the clipboard write succeeds.
- The click stops propagation, so it is safe inside clickable rows and cards.
- Set `size="small"` in dense rows; the default is `large`, the house size of an action.

## Props

| Prop             | Type                                                           | Default        | Required | JSDoc                                                                                                         |
| ---------------- | -------------------------------------------------------------- | -------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| `value`          | `string`                                                       | `—`            | true     | Text copied to the clipboard on activation.                                                                   |
| `ariaLabel`      | `string`                                                       | `''`           | false    | Accessible name while idle. Empty uses the locale catalog (`Copy`).                                           |
| `copiedLabel`    | `string`                                                       | `''`           | false    | Accessible name while the copied state is shown. Empty uses the locale catalog (`Copied`).                    |
| `variant`        | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `'ghost'`      | false    | Visual variant forwarded to `IconButton`.                                                                     |
| `size`           | `'small' \| 'medium' \| 'large'`                               | `'large'`      | false    | Size token forwarded to `IconButton`.                                                                         |
| `disabled`       | `boolean`                                                      | `false`        | false    | Disables interaction and applies disabled tokens.                                                             |
| `disabledReason` | `string`                                                       | `''`           | false    | Why the copy is unavailable. While `disabled`, the button stays focusable and carries this text as its title. |
| `icon`           | `string`                                                       | `'az az-copy'` | false    | Idle glyph; `az az-link` when the value is a link to a section. The check glyph replaces it after a copy.     |

## Events

| Event  | Payload                              | Notes                                                                   |
| ------ | ------------------------------------ | ----------------------------------------------------------------------- |
| `copy` | `(event: MouseEvent, value: string)` | Emitted after a successful clipboard write; `value` is the copied text. |

## Slots

| _none_ | — | — |

## States

- Visual states: `idle`, `copied`, `disabled`
- `data-state` mirrors `idle` or `copied`
- `data-disabled` mirrors the `disabled` prop
- The composed `Tooltip` carries its own `data-state` (`open` | `closed`) and is disabled with the button
- Not applicable: `loading`, `empty`, `readonly` and `invalid` (the button holds no data, value or validation); a refused clipboard write opens the manual-copy popover below, it is not an error state.
- Fallback: the button first writes with `navigator.clipboard.writeText`; when that API is missing (a page served over plain `http`) or rejects, it copies silently through a hidden selected field, the browser's older copy path, and confirms as usual. Only when both fail (permission denied, unfocused document) does the button load a small `Popover` anchored to itself (lazily, through `defineAsyncComponent`, so entries that copy do not grow): the title `Copy manually`, the value in a read-only small `Input` labelled `Value to copy`, focused and selected, and `Press Ctrl+C to copy.` (`⌘C` on macOS); on a coarse pointer (a phone or tablet, which has neither key) the hint is `Touch and hold the text, then choose Copy.` instead. The field is focused through its own component ref, never a document query, so two buttons that share a `data-testid` focus their own field. `copy` is not emitted and the state stays `idle`. `Esc` or a click outside closes it and returns focus to the button. Strings come from `copyButton.fallbackTitle`, `fallbackField`, `fallbackHint` and `fallbackHintTouch`.

## Motion & Animations

| Trigger                      | Animation / Transition                                                                                                                                                                                                                                       | Token                                        | Reduced-motion fallback                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- | -------------------------------------------- |
| hover / active and icon swap | inherited from `IconButton` (`before:transition-opacity before:duration-fast-02`, and the copy-to-check swap: the two glyphs cross-fade with a blur, the check from `scale-50 opacity-0 blur-xs`, the same motion as the copy prompt in the console sidebar) | `@aziontech/theme` semantic duration + curve | `motion-reduce:transition-none`              |
| tooltip open / close         | popup scale-in / scale-out, owned by the composed `Tooltip` (see `.specs/tooltip.md`)                                                                                                                                                                        | `primitives/animations/animate.js`           | reduced-motion fallback handled by `Tooltip` |

## Tokens

| Region                   | Token (TOKENS.md)                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| typography               | .text-button-lg                                                                             |
| surface (ghost, default) | none: transparent; `outline` draws `var(--bg-surface)` with a `var(--border-default)` frame |
| text / icon              | `var(--text-default)`; `var(--text-disabled)` when disabled                                 |
| hover / pressed layers   | `var(--bg-mask)` / `var(--bg-hover)` (from `IconButton`)                                    |
| spacing                  | none: the square `IconButton` box per `size`                                                |
| shape                    | `var(--shape-button)`                                                                       |
| ring                     | `var(--ring-color)`                                                                         |
| tooltip surface / text   | `var(--bg-contrast)` / `var(--text-contrast)` (via `Tooltip`)                               |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.1 AA)

- Visible focus: inherited from `IconButton`, the `focus-ring-offset` theme utility (a 2px `--ring-color` ring, offset on `--bg-canvas`).
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates copy.
- Disabled with a reason: with `disabledReason` on a `disabled` button, the `IconButton` carries `aria-disabled` instead of the native `disabled` attribute, keeps its tab stop and shows the reason as its `title`; nothing is copied and `copy` is not emitted.
- ARIA: `aria-label` toggles between `ariaLabel` and `copiedLabel` when copied, and the copied label is announced through the shared `useAnnouncer` region (one polite live region per page, `CODE_QUALITY.md` 3.8), since a name change on the focused button is not announced by most screen readers. The button renders no live region of its own.
- Attributes: consumer `class`, `id`, `aria-describedby` and listeners land on the root `span` (`inheritAttrs: false` + `v-bind="$attrs"`).
- Fallback popover: `role="dialog"` named by its title and described by the key hint; focus moves into the selected read-only field and returns to the button on close.
- Contrast on documented pairs only: the glyph is `--text-default` on the page surface (ghost) or on `--bg-surface` (outline), `--text-disabled` on the same surface when disabled; the tooltip is `--text-contrast` on `--bg-contrast`.
- `motion-reduce:transition-none` on animated states (the icon swap comes from IconButton).
- Touch target: 28 / 32 / 40 px drawn by `size`, and 44 × 44 px on a coarse pointer through `IconButton`'s `[data-slot=touch-target]` span.
- Extension points: the root `span` carries `data-slot="copy-button"` and the `data-testid` fallback `copy-button` (the consumer's `data-testid` wins; the tooltip and fallback popover derive `copy-button__tooltip` and `copy-button__fallback` from it); consumer `class` and attributes land on the root `span`, not on the inner button. The typed surface is the exported `CopyButtonProps`.

## Usage

```vue
<script setup>
  import CopyButton from '@aziontech/ui/copy-button'
</script>

<template>
  <CopyButton
    value="https://example.com/deploy/abc123"
    aria-label="Copy URL"
  />
</template>
```

## Right-to-left

- Layout: a single icon button; nothing to mirror. The copy, link and check glyphs do not mirror.
- Keyboard: no arrow-key logic.
- User data: the copied value is not rendered.

## Internationalization

| Key                            | English source                                         | Override prop            |
| ------------------------------ | ------------------------------------------------------ | ------------------------ |
| `common.copy`                  | `Copy`                                                 | `ariaLabel`              |
| `common.copied`                | `Copied`                                               | `copiedLabel`            |
| `copyButton.fallbackTitle`     | `Copy manually`                                        | none (provider messages) |
| `copyButton.fallbackField`     | `Value to copy`                                        | none (provider messages) |
| `copyButton.fallbackHint`      | `Press Ctrl+C to copy.` (`Press ⌘C to copy.` on macOS) | none (provider messages) |
| `copyButton.fallbackHintTouch` | `Touch and hold the text, then choose Copy.`           | none (provider messages) |

## Responsive

- Size follows `size` (IconButton 28 / 32 / 40 px) with IconButton's 44 px coarse-pointer target.
- The tooltip opens on focus as well as hover.

## Performance

- Bundle budget: see `.size-limit.json` entry `copy-button`; the manual-copy fallback popover is an async chunk loaded only when the clipboard is blocked.
- Runtime: one timer for the 2 s copied state, cleared on unmount.

## Examples

- Default
- Outline: beside outlined controls in a toolbar or next to a CLI command, where a ghost button would read as plain text.
- Sizes: the whole scale side by side: `small` (28px) in dense rows such as key-value lists and tables, `medium` (32px) beside medium fields, `large` (40px, the default) on its own.
- Disabled
- DisabledReason: `disabled-reason` says why copying is unavailable: the button stays focusable, carries the reason as its title, and the reason is also shown beside it so keyboard and touch users can read it.
- WithLinkIcon: use when the value is a link to a section, such as a heading anchor: `icon="az az-link"` replaces the copy glyph.
- BesideValue: a value with its copy action in a key-value row or a table cell: the value in the code body style, then a `small` CopyButton named after what it copies.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
