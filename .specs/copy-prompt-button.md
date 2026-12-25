---
name: copy-prompt-button
category: action
structure: monolithic
status: implemented
spec_version: 20
template: 2
checksum: 20c6a26d262e4e52acb74ed0bbb83c1a18385bd2d94bdf390294145402c963fc
created: 2026-11-12
last_updated: 2026-12-24
---

# CopyPromptButton — Component Spec

## Purpose

The "Copy prompt" button of a docs or product home: one dark chip that copies a ready-made prompt for a coding agent and, after its label, shows the marks of the agents it works with (Claude, ChatGPT, Gemini and Cursor by default). It carries the look it was first drawn with, which sets it apart from every other button (owner decision CPB-3, 2026-12-24): a blurred glow of white, brand blue and the logo orange that keeps turning behind a dark scrim, one turn every 8 seconds, so its colours travel through the chip and along its edge for as long as it is on screen. It is dark in both themes: its surface and label render under `data-theme="dark"`, while the button, its frame and its focus ring stay in the page theme. A tooltip says what it does, and the copied state blurs the label out and the check with `Copied` in, in the same place. The marks are decorative: an agent given as an `az-color` icon glyph keeps its brand colours, and an agent given as a `logo` file is drawn by `ThirdPartyLogo` flattened to the label's ink; their names reach screen readers as the button's description ("Works with Claude, ChatGPT, Gemini, and Cursor", the names joined as a list in the locale with `Intl.ListFormat`). With `closable` a dismiss button sits inside the chip's end edge, shown on hover and focus, and dismissing removes the chip from the layout.

## When to use

- Use CopyPromptButton to copy a ready-made agent prompt without showing its text; a visible value gets a CopyButton.
- The hero of a documentation home or a product landing, beside the primary action (`Get started`), when the page hands its reader a prompt for their agent.
- Inside `DocAgentCard`, the "Your AI agent, fluent in Azion" card of a docs home (it renders this button by default).

## When NOT to use

- To show the prompt text itself on the page: use `DocPrompt` (it renders the text with its own copy control).
- To copy a value, a token or a code snippet: use `CopyButton`.
- As a generic dark button: use `Button variant="secondary"`.

## Related

- `DocPrompt`: the prompt rendered in full, with a copy control.
- `DocAgentCard`: the docs-home card that places this button in its left column.
- `DocHero`: the docs-home masthead whose `actions` slot holds `Get started` and this button.
- `CopyButton`: the icon-only copy control; this button shares its clipboard fallback.
- `HighlightButton`: the AI-flow action button whose glow turns once and which follows the page theme; this chip is dark in both themes, keeps moving and only copies a prompt.
- `ThirdPartyLogo`: draws an agent mark from its asset file in the chip's ink.

## Best practices

- Match `size` to the row: `large` beside a large primary `Button` in a hero, `medium` inside a console card or beside other 32px controls; never mix two heights in one row.
- Put it second, after the primary `Button` (`Get started`), and explain what the prompt does in one line below the row (`DocHero`'s `note` slot).
- Keep the default agents unless the product supports a different set; pass `:agents="[]"` to draw the label alone.
- Pass the exact prompt in `value`; the button copies it as it stands.
- One rule for the marks: an `icon` agent (`az-color az-claude`) keeps its brand colours; a `logo` agent (`@aziontech/ui/assets/claude-symbol-color.svg`) goes through `ThirdPartyLogo`, which flattens it to the label's ink, so pick `icon` for colour and `logo` for a single-colour mark.
- Set `closable` where the chip is guidance the reader can put away (a first-use overview), not where it is part of a page's composition (a hero). Bind `v-model:open` to remember or restore the choice (`close` still fires with the click).

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'

  const prompt = 'Set up the Azion CLI, connect the Azion docs over MCP and link this project.'
</script>

<template>
  <div class="flex flex-wrap gap-(--spacing-sm)">
    <Button
      label="Get started"
      size="large"
      href="https://example.com/docs"
    />
    <CopyPromptButton :value="prompt" />
  </div>
</template>
```

## Props

| Prop             | Type                      | Default                         | Required | JSDoc                                                                                                                                                                                                                                                                                     |
| ---------------- | ------------------------- | ------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`          | `string`                  | —                               | true     | The prompt copied to the clipboard on activation.                                                                                                                                                                                                                                         |
| `label`          | `string`                  | `''`                            | false    | Visible text and accessible name while idle; empty uses the catalog's `Copy prompt`.                                                                                                                                                                                                      |
| `copiedLabel`    | `string`                  | `''`                            | false    | Visible text announced after a copy; empty uses the catalog's `Copied`.                                                                                                                                                                                                                   |
| `agents`         | `CopyPromptButtonAgent[]` | Claude, ChatGPT, Gemini, Cursor | false    | The agents whose marks follow the label, in order; each is `{ name, icon?, logo? }`, drawn from `logo` through `ThirdPartyLogo` when set and from the `icon` glyph otherwise (the default marks are `az` glyphs; `az-color` icons keep their brand colour); an empty list draws no marks. |
| `size`           | `CopyPromptButtonSize`    | `'large'`                       | false    | Size token, the steps of `Button`: `large` (40px) beside a large primary action, `medium` (32px) in a console card or toolbar, `small` (28px) in a dense row. `CopyPromptButtonSize` is `'small' \| 'medium' \| 'large'`.                                                                 |
| `disabled`       | `boolean`                 | `false`                         | false    | Disables the button; `copy` is not emitted.                                                                                                                                                                                                                                               |
| `disabledReason` | `string`                  | `''`                            | false    | Why the copy is unavailable. While `disabled`, the button stays focusable and carries this text as its title.                                                                                                                                                                             |
| `closable`       | `boolean`                 | `false`                         | false    | Shows a dismiss button inside the chip's end edge, on hover and focus; activating it removes the chip from the layout and emits `close`.                                                                                                                                                  |

## v-model

| Model          | Type      | Default | Emits         | Notes                                                                                                                                                                             |
| -------------- | --------- | ------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `true`  | `update:open` | Whether the chip is shown, via `defineModel('open')`. The dismiss button sets it to `false`; set it back to `true` to show the chip again. Unbound, the chip keeps its own state. |

## Events

| Event   | Payload                              | Notes                                                                                                                                                                                                                                             |
| ------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `copy`  | `(event: MouseEvent, value: string)` | Fires with the click and `value` after the clipboard write succeeds (the async clipboard, or the copy-command fallback of `@aziontech/ui/utils/clipboard` on an insecure origin). When both are refused, the copy fallback popover opens instead. |
| `close` | `MouseEvent`                         | Fires with the click on the dismiss button (`closable`), after the chip removes itself; whether it stays away is the page's decision.                                                                                                             |

## Slots

_none_

## States

- Visual states: `idle`, `hover` (the scrim fades to 75 % and the glow shows through), `active` (pressed: the `--bg-hover` layer adds one step, and the content shrinks to 97 %, except under reduced motion), `focus-visible` (ring), `copied` (for two seconds the idle label and marks blur out and lift 4px while the check and `Copied` blur in from 4px below, both in one grid cell, so the width does not change; the check grows from half size; each state is centred in the cell, so the shorter copied label sits in the middle of the chip), `disabled` (the dark surface is not drawn, the chip leaves `data-theme="dark"` and takes the page theme's disabled fill and text, like a disabled `Button`; the cursor is `not-allowed` and there is no hover, press or shrink; an `az-color` glyph keeps its brand colours), `dismissed` (`open` is false: the chip and its dismiss button unmount).
- `data-size` on the button mirrors `size` and switches its height, label type, padding, gap and mark size.
- `data-state` on the button is `idle` or `copied`, and it alone drives both label states: the idle label is shown and the copied one hidden while `idle`, and the reverse while `copied`; the hidden one rests above (idle label) or below (copied), is `opacity-0`, `pointer-events-none` and `aria-hidden`. `data-disabled` mirrors `disabled`.
- Not applicable: `loading`, `empty`, `error`, `readonly`, `invalid`, `open`/`closed` (the tooltip owns its own open state).

## Motion & Animations

| Trigger               | Animation / Transition                                                                                                                                                                                                                                                                                                             | Token (see `contributing/docs/TOKENS.md` § Animations)                                  | Reduced-motion fallback                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| while shown           | the glow layer turns, one turn every 8 s, without stopping: `animate-spin-slow`                                                                                                                                                                                                                                                    | catalog `spin-slow`, owned by this component                                            | `motion-reduce:animate-none` (the glow rests on its first frame) |
| hover / press         | the scrim's `transition-opacity duration-moderate-02 ease-productive-entrance`, the pressed layer's `transition-opacity duration-fast-02 ease-productive-entrance`, and the content's `transition-transform duration-fast-02 ease-productive-entrance` to `scale-97` while pressed                                                 | semantic (fast-02, moderate-02 · productive entrance)                                   | `motion-reduce:transition-none`                                  |
| copied / back to idle | the shown label: `transition duration-moderate-02 ease-productive-entrance` to `opacity-100 blur-none`; the hidden one: `duration-moderate-01 ease-productive-exit` to `opacity-0 blur-xs` and `translate-y-1` / `-translate-y-1`; the check: `transition-transform duration-moderate-02 ease-expressive-entrance` from `scale-50` | semantic (moderate-01, moderate-02 · productive entrance and exit, expressive entrance) | `motion-reduce:transition-none` (the label swaps at once)        |
| dismiss reveal        | the close button fades in while the frame is hovered or holds focus: `transition-opacity duration-fast-02 ease-productive-entrance` from `opacity-0` to `opacity-100`; always shown on a coarse pointer                                                                                                                            | semantic (fast-02 · productive entrance)                                                | `motion-reduce:transition-none`                                  |
| tooltip open / close  | owned by `Tooltip` (its popup scale-in and scale-out)                                                                                                                                                                                                                                                                              | semantic                                                                                | `motion-reduce:animate-none` (in `Tooltip`)                      |

## Tokens

| Region   | Token (TOKENS.md)                                                                                                                                                                                                                                                      |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| frame    | `var(--secondary-mask)` 1px border                                                                                                                                                                                                                                     |
| surface  | `var(--bg-canvas)` of the dark theme                                                                                                                                                                                                                                   |
| glow     | `var(--text-default)`, `var(--brand-blue)` and `var(--primary)` on a 90° axis, blurred                                                                                                                                                                                 |
| scrim    | `var(--bg-backdrop)`, 1px inside the edge so the glow lights the edge                                                                                                                                                                                                  |
| pressed  | `var(--bg-hover)` state layer                                                                                                                                                                                                                                          |
| label    | `.text-button-lg` at `large`, `.text-button-md` at `medium` and `small`; `var(--text-default)`                                                                                                                                                                         |
| copied   | the check at `.text-body-sm`, the label in `var(--text-default)`                                                                                                                                                                                                       |
| marks    | the agent's mark (an `az` glyph at `.text-label-lg` at `large` and `.text-label-md` below, or an `az-color` glyph), or a `logo` file through `ThirdPartyLogo variant="current"`, in the label's ink; each in a box of 20px at `large` and 16px at `medium` and `small` |
| shape    | `var(--shape-button)`                                                                                                                                                                                                                                                  |
| spacing  | on both sides `var(--spacing-md)` at `large`, `var(--spacing-sm)` at `medium`, `var(--spacing-xs)` at `small`; `var(--spacing-xs)` gap (`var(--spacing-sm)` from `sm` at `large`); 36px reserved at the end for the dismiss button with `closable`                     |
| focus    | `var(--ring-color)` ring, offset on `var(--bg-canvas)`                                                                                                                                                                                                                 |
| disabled | `var(--bg-disabled)`, `var(--text-disabled)`                                                                                                                                                                                                                           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Pattern: a WAI-ARIA APG **button** (`<button type="button">`); its accessible name is the label (`Copy prompt`, then `Copied` while the copied state shows). A `Tooltip` on hover and focus says what it does (`Copies a setup prompt for your AI coding tool`).
- With `closable`, the dismiss control is a separate `IconButton` laid over the chip's end edge (a sibling of the chip's button, never nested in it), named `Dismiss`; it fades in on hover and focus inside the frame and stays visible on a coarse pointer; dismissing unmounts both, so neither stays in the tab order. When focus was inside (the dismiss was pressed from the keyboard), it moves to the next tabbable element after the chip, else the last one before it, else the chip's container (given `tabindex="-1"`), never to `body`.
- The agent marks are `aria-hidden`; their names form the description through `aria-describedby` ("Works with Claude, ChatGPT, Gemini, and Cursor"; the names are joined with `Intl.ListFormat` in the locale, so pt-BR reads "Claude, ChatGPT, Gemini e Cursor").
- After a successful copy, `Copied` is announced through the shared `useAnnouncer` region (one polite live region per page, `CODE_QUALITY.md` 3.8); the button renders no live region of its own.
- Disabled with a reason: with `disabledReason` on a `disabled` chip, the button carries `aria-disabled` instead of the native `disabled` attribute, keeps its tab stop, shows the disabled look (`data-disabled`) and the reason as its `title`; nothing is copied and `copy` is not emitted.
- Keyboard map: `Tab` focuses the chip, then the dismiss button when `closable`; `Enter` and `Space` copy on the chip and dismiss on the dismiss button; `Esc` closes an open tooltip (owned by `Tooltip`).
- Visible focus: the `focus-ring-offset` theme utility (a 2px `--ring-color` ring, offset on `--bg-canvas`).
- Contrast: the white label and marks sit on the 80% black scrim at rest; on hover the scrim keeps 60% black, which holds white text above 4.5:1 even over the white end of the glow, at every point of its turn, in both page themes.
- Motion: the glow does not stop by itself. The owner accepted it as an exception to the 5-second stop of WCAG 2.2.2 (CPB-3); under `prefers-reduced-motion` it never turns.
- Touch target: 40, 32 or 28 px tall by `size`; on a coarse pointer an invisible touch-target layer reaches 44 px (`--height-touch`) and the drawn size stays.
- Extension points: the inner button carries `data-slot="copy-prompt-button"` and the `data-testid` fallback `copy-prompt-button` (the consumer's `data-testid` wins; the frame, label, agents, tooltip, close button and fallback popover derive `copy-prompt-button__frame`, `__label`, `__agents`, `__tooltip`, `__close` and `__fallback` from it). Consumer attributes and `class` land on the inner button, not on the frame span; the frame is not a styling surface. The typed surface is the exported `CopyPromptButtonProps`, `CopyPromptButtonSize` and `CopyPromptButtonAgent`.
- `motion-reduce:transition-none` on every transition: under reduced motion the label swaps at once and nothing scales (the pressed content keeps `scale-100` with `motion-reduce:`).

## Internationalization

| Key                            | English source                                         | Override prop         |
| ------------------------------ | ------------------------------------------------------ | --------------------- |
| `copyPromptButton.label`       | `Copy prompt`                                          | `label`               |
| `copyPromptButton.copied`      | `Copied`                                               | `copiedLabel`         |
| `copyPromptButton.worksWith`   | `Works with {agents}`                                  | `agents`              |
| `copyPromptButton.tooltip`     | `Copies a setup prompt for your AI coding tool`        | — (provider messages) |
| `copyPromptButton.dismiss`     | `Dismiss`                                              | — (provider messages) |
| `copyButton.fallbackTitle`     | `Copy manually`                                        | — (provider messages) |
| `copyButton.fallbackField`     | `Value to copy`                                        | — (provider messages) |
| `copyButton.fallbackHint`      | `Press Ctrl+C to copy.` (`Press ⌘C to copy.` on macOS) | — (provider messages) |
| `copyButton.fallbackHintTouch` | `Touch and hold the text, then choose Copy.`           | — (provider messages) |

- Agent names are brand names and are not translated.

## Right-to-left

- Layout: logical utilities only (`ps-`/`pe-`, `gap-`); the label leads at the inline start, the marks follow it and the dismiss button sits at the inline end. The glow turns the same way in both directions, and the copied swap moves only on the block axis.
- Icons: brand marks and the dismiss `×` are not mirrored.
- Keyboard: no arrow keys.

## Responsive

- The chip keeps its intrinsic width; the label truncates with an ellipsis before the marks shrink when the row is narrower than the chip.
- Touch: 40, 32 or 28 px tall by `size`, 44 px on `pointer: coarse`.
- Reflow: no horizontal scroll at 320 px; the chip wraps to its own line inside a wrapping action row.

## Performance

- Bundle budget: 11.2 KB gzip for `./copy-prompt-button` in `.size-limit.json`, initial chunks only (the entry and the chunks it imports statically); `Tooltip` is the growth.
- Runtime budget: none; one timer while the copied state shows.
- Heavy parts: the copy fallback popover is an async component, requested only when the clipboard write is refused. The dismiss `IconButton` loads only when `closable` is set and `ThirdPartyLogo` only when an agent sets `logo`; each keeps its box with an empty placeholder of the same size until its chunk arrives, and server rendering resolves both before it writes the HTML.

## Examples

- Default: the chip with the default agents, beside a primary `Get started`.
- Sizes: `small`, `medium` and `large` side by side.
- Disabled: `disabled`: the dark surface goes, the chip takes the disabled fill and text, and nothing is copied.
- DisabledReason: `disabled-reason` says why the prompt is unavailable: the chip stays focusable, carries the reason as its title and copies nothing, and the reason is also shown beside it so keyboard and touch users can read it.
- Agents: a custom agent list.
- LabelOnly: use where agent marks would crowd the row: `:agents="[]"` leaves the label alone, with no description.
- Closable: `closable` with the agent marks drawn from their asset files through `ThirdPartyLogo`; the dismiss button inside its end edge removes the chip, and a Show again button restores it through `v-model:open`.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
