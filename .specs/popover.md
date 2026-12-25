---
name: popover
category: overlay
structure: composition
status: implemented
spec_version: 18
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=482-954
  node_id: 482:954
checksum: 160800c57fca79506f47b828d53bc1c5a34309a72a75004352960281b303ee2a
created: 2026-06-30
last_updated: 2026-12-24
---

# Popover — Component Spec

## Purpose

Anchored, **non-modal** overlay that opens from a consumer-supplied trigger and renders rich, interactive content, a header (title + optional description + close), a free-form body, and a footer for actions, in a floating panel anchored to the trigger. Use for inline forms, filter builders, and contextual detail or confirmation that needs interactive children. Unlike `tooltip` (plain text, non-interactive) and `dialog` (modal, centered, focus-trapped), the popover leaves the page interactive, anchors to its trigger, and closes on `Esc` or outside-click. It differs from `dropdown-menu`, which renders a menu of selectable options rather than free-form content.

## When to use

- Use Popover for rich or interactive content (a form, actions) opened by a click and closed on purpose; a one-line hint is a Tooltip and a read-only hover preview is a HoverCard.
- Interactive content anchored to a trigger while the page stays usable: an inline form, a filter builder, a quick edit of one field.
- Contextual detail or a light confirmation that needs buttons or links inside it.

## When NOT to use

- A short, non-interactive hint on hover or focus: use `tooltip`.
- A list of actions or options to pick from: use `dropdown-menu`.
- Choosing a form value from a list: use `select`.
- A blocking task that must be completed or cancelled first: use `dialog`.
- A long form or a secondary workflow: use `drawer`.

## Related

- `tooltip`: plain text only and non-interactive; opens on hover and focus, not on click.
- `dropdown-menu`: same trigger and anchoring model, but renders option rows and emits `select`.
- `dialog`: modal and centered, traps focus and locks scroll; the popover does neither.
- `drawer`: edge-anchored modal panel for longer content.

## Best practices

- Place `Popover.Trigger` first and `Popover.Content` after it. The trigger wires `aria-expanded`, `aria-controls` and the click toggle onto your element, so don't bind them yourself.
- Let `Popover.Trigger` show the pointer: its wrapper sets `cursor-pointer` (`cursor-not-allowed` when disabled), so a `Tag`, `Avatar` or icon slotted in reads as clickable. Don't put `cursor-pointer` on the slotted Azion UI component: `azion-ui/no-style-override` blocks it.
- Include a `Popover.Title`. The panel takes its accessible name from it through `aria-labelledby`.
- Set `size` for forms and filter builders so the panel doesn't resize as content changes. Without it, the panel sizes fluidly between the `--container-3xs` and `--container-xs` tokens.
- Use `side="auto"` for triggers that can sit near a viewport edge.
- Use `side="end"` (or `"start"`) for a trigger in a narrow column or a sidebar, where the panel should open beside the trigger instead of covering the content below it. `start` and `end` follow the text direction, so the panel opens on the inline end in both `ltr` and `rtl`. Type a side held in a variable with the exported `PopoverSide` (and `PopoverAlign` for the alignment), never a cast.
- Bind the open state with `v-model:open` (or `:open` + `@update:open`, whose handler receives a `boolean`).
- Set `dismissible` to `false` only when an outside click would discard input. Then give the user a way out: `Popover.Close` or a footer action.

## Usage

```vue
<script setup>
  import Popover from '@aziontech/ui/popover'
  import Button from '@aziontech/ui/button'
</script>

<template>
  <Popover>
    <Popover.Trigger>
      <Button variant="secondary">Open popover</Button>
    </Popover.Trigger>

    <Popover.Content>
      <Popover.Header>
        <Popover.Title>Popover title</Popover.Title>
        <Popover.Close />
      </Popover.Header>

      <div class="p-(--spacing-md) text-body-sm text-(--text-default)">
        Compose any content here — the body is a free-form slot.
      </div>
    </Popover.Content>
  </Popover>
</template>
```

Tree-shaking alternative: the standalone root + each sub-component from its own entry (no `Object.assign` compound pulled in):

```vue
<script setup>
  import Popover from '@aziontech/ui/popover-root'
  import PopoverTrigger from '@aziontech/ui/popover-trigger'
  import PopoverContent from '@aziontech/ui/popover-content'
  import PopoverHeader from '@aziontech/ui/popover-header'
  import PopoverTitle from '@aziontech/ui/popover-title'
  import PopoverDescription from '@aziontech/ui/popover-description'
  import PopoverClose from '@aziontech/ui/popover-close'
  import PopoverFooter from '@aziontech/ui/popover-footer'
</script>
```

## Sub-components

The root `Popover` renders an `inline-flex` box aligned to the middle of the line, so it is exactly as tall as its trigger: in a centred row (a header, a toolbar) the trigger lines up with its neighbours, with no baseline gap below it.

The root `Popover` owns open/closed state, anchoring/placement (exposing the computed `panelStyle`), outside-click + `Esc` dismissal, focus entry on open, Tab hand-off and focus return. Shared state flows through `provide`/`inject` (`isOpen`, `triggerId`, `contentId`, `titleId`, `descriptionId`, `setOpen`, resolved `side` and `align`, `size`, `panelStyle`, and the `panelEl` that `Popover.Content` assigns), so every sub-component is context-aware and the consumer wires nothing. The root wrapper carries `data-slot="popover"`. **`Popover.Content` renders the single teleported, animated floating panel with its content inline** (the Select / Tooltip pattern: one `<Teleport>` + `<Transition>`, so the scale animation carries the whole panel on enter/leave); the panel element carries `role="dialog"`, the surface/border/radius/shadow tokens, the open/close `animate-popup-scale-*`, `--popup-origin` (via `panelStyle`), and `data-state` / `data-side` / `data-align`, and assigns itself to the root's `panelEl` so the root's placement/focus logic operates on it. Member names mirror this component's anatomy; `Trigger` / `Content` are valid here because the popover has a real `data-state="open|closed"`.

- `popover-trigger/popover-trigger.vue`: as-child trigger. Reads `inject` for `isOpen`, `triggerId`, `contentId`, `setOpen`. Renders a non-interactive inline wrapper (no `role`, no `tabindex`) with the pointer cursor (`not-allowed` when disabled) that carries `data-testid`, `data-state` and `data-disabled` and toggles the panel on the bubbling `click`. It gives `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `aria-disabled` (when the root is disabled) and the trigger `id` (unless the control already has one) to the slotted control, which is the one tab stop, the anchor the popover positions against and the focus-return target. When the first node in the slot is an Azion UI `Button` / `IconButton` or a native control (`button`, `a[href]`, form controls, `[role=button]`, `[tabindex]` ≥ 0), or one of those as the first node inside a `Tooltip` (the trigger looks through the `Tooltip` to its slotted control), the ARIA and `id` are merged into that control at render, so server-rendered HTML already carries them on the control; for anything else (a control nested in another component) the trigger forwards them onto the first focusable element in its slot after mount and on every update. When the slot holds no focusable element (plain text, an icon, an `Avatar`, or a `Badge` / `Tag` / `SeverityTag` without slot content), the wrapper itself becomes the control: `role="button"`, `tabindex="0"` (`-1` when disabled), opening on `Enter` / `Space`; for these and for native elements this is in the server HTML too.
  - Props: _none_.
  - Events: _none_ (the root handles `update:open`).
  - Slots: `default` with scope `{ isOpen: boolean }`, the consumer's trigger element. The trigger forwards aria + click; the consumer must not bind those itself.
- `popover-content/popover-content.vue`: renders the floating panel via a single `<Teleport to="body">` + `<Transition>`, with its default slot (`Popover.Header`, the free-form body, `Popover.Footer`) arranged inline as a flex column inside the panel. It owns the panel element and its surface/border/radius/shadow, its anchoring from the injected `panelStyle` (the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback), `role="dialog"` + `aria-modal="false"`, `aria-labelledby` / `aria-describedby` (from injected `titleId`/`descriptionId`), the open/close `animate-popup-scale-in` / `animate-popup-scale-out`, and `data-state` / `data-side` / `data-align`. It assigns the panel element to the injected `panelEl` (function ref) so the root's placement, focus, `Esc`/`Tab` and outside-click logic operate on it. Because the content lives in the same teleported element as the animation, the scale animation carries the whole panel on enter/leave. Its test id falls back to its own name, `popover-content` (the slot wrapper is `popover-content__body`), and a `data-testid` passed to it wins. Every other consumer attribute reaches the panel element: `class` is merged into the panel classes, `id`, `data-*` and listeners are bound before the context-owned `id`, `role` and `aria-*`, so those still win. An `aria-label` names a panel that has no `Popover.Title` (the panel then drops the fallback `aria-labelledby` to the trigger).
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: the popover anatomy (`Popover.Header`, body content, `Popover.Footer`).
- `popover-header/popover-header.vue`: full-width header region with a bottom divider and `py var(--spacing-sm)` / `px var(--spacing-md)` padding, laid out as a row with the title/description block on the left and the close affordance on the right.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: `Popover.Title`, optional `Popover.Description`, and `Popover.Close`.
- `popover-title/popover-title.vue`: title text (`.text-title-sm`, `var(--text-default)`). Registers its element id with the injected context so `Popover.Content` can reference it via `aria-labelledby`.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: plain-text title.
- `popover-description/popover-description.vue`: supporting description text (`.text-body-xs`, `var(--text-muted)`). Optional: omit it for a title-only header. Registers its element id with the injected context so `Popover.Content` can reference it via `aria-describedby`.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: plain-text description.
- `popover-close/popover-close.vue`: close control. Renders an `IconButton` (`az az-x`, `aria-label="Close"` from the locale catalog) that calls the injected `setOpen(false)` on activation; focus returns to the trigger. Optional: omit when the popover is dismissed only by outside-click / `Esc` / a footer action.
  - Props: `ariaLabel?: string` (default `''`): accessible label for the close control, written `aria-label="Close filters"`; empty uses the locale catalog (`Close`). Two popovers on one screen can name their close buttons apart.
  - Events: _none_ (root handles `update:open`).
  - Slots: _none_.
- `popover-footer/popover-footer.vue`: full-width footer region with a top divider and `py var(--spacing-sm)` / `px var(--spacing-md)` padding. Renders its default slot as a right-aligned button group (`gap var(--spacing-xs)`). Optional.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: action buttons (e.g. Cancel / Apply).

<!-- Resulting layout (composition, canonical):

  packages/ui/src/components/overlay/popover/
  ├── popover.vue
  ├── index.ts                    (compound: Object.assign attaches every sub-component; vue-tsc emits index.d.ts)
  ├── injection-key.ts            (shared by every sub-component)
  ├── popover-trigger/popover-trigger.vue
  ├── popover-content/popover-content.vue
  ├── popover-header/popover-header.vue
  ├── popover-title/popover-title.vue
  ├── popover-description/popover-description.vue
  ├── popover-close/popover-close.vue
  └── popover-footer/popover-footer.vue

  The root export (`./popover`) points at `index.ts`; `./popover-root` points at `popover.vue`.
  Sub-component exports stay flat (`./popover-trigger`) and point at their `.vue`. -->

<!-- index.ts
```ts
import Popover from './popover.vue'
import PopoverTrigger from './popover-trigger/popover-trigger.vue'
import PopoverContent from './popover-content/popover-content.vue'
import PopoverHeader from './popover-header/popover-header.vue'
import PopoverTitle from './popover-title/popover-title.vue'
import PopoverDescription from './popover-description/popover-description.vue'
import PopoverClose from './popover-close/popover-close.vue'
import PopoverFooter from './popover-footer/popover-footer.vue'

export default Object.assign(Popover, {
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Header: PopoverHeader,
  Title: PopoverTitle,
  Description: PopoverDescription,
  Close: PopoverClose,
  Footer: PopoverFooter
})
```
-->

**Context export.** `./popover` also exports `usePopoverContext` and the `PopoverContext` type (`composables/use-popover-context.ts`, `CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Popover>`.

## Props

| Prop          | Type                                             | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------- | ------------------------------------------------ | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `side`        | `PopoverSide \| 'auto'`                          | `'bottom'`  | false    | Side of the trigger the panel opens on, flipped when it does not fit; `'start'` and `'end'` fall back below, then above, the trigger when neither horizontal side fits (a phone); `'auto'` opens below, or above when there is no room below inside the clipping boundary (the viewport for a top-layer panel; the window, or the scrolling ancestor that holds the trigger, for the script fallback). |
| `align`       | `PopoverAlign`                                   | `'start'`   | false    | Alignment along the trigger edge.                                                                                                                                                                                                                                                                                                                                                                      |
| `sideOffset`  | `number`                                         | `4`         | false    | Pixel gap between the trigger and the panel.                                                                                                                                                                                                                                                                                                                                                           |
| `disabled`    | `boolean`                                        | `false`     | false    | Prevents the trigger from opening the panel and applies disabled tokens.                                                                                                                                                                                                                                                                                                                               |
| `size`        | `PopoverSize` (`'small' \| 'medium' \| 'large'`) | `undefined` | false    | Panel width preset mapped to container tokens: `'small'` (`var(--container-xs)`), `'medium'` (`var(--container-sm)`), `'large'` (`var(--container-md)`). When omitted, the panel sizes fluidly between `var(--container-3xs)` and `var(--container-xs)`. Same name as the size preset of `Dialog`, `Drawer` and `ConfirmDialog`.                                                                       |
| `defaultOpen` | `boolean`                                        | `false`     | false    | Initial open state when uncontrolled (`v-model:open` unbound).                                                                                                                                                                                                                                                                                                                                         |
| `dismissible` | `boolean`                                        | `true`      | false    | Light-dismiss: when `true`, the panel closes on outside-click, `Esc` and a scroll that moves the trigger. Set `false` to keep it open until the trigger or `PopoverClose` closes it.                                                                                                                                                                                                                   |

Types (exported from `@aziontech/ui/popover`): `PopoverSide` is `'top' | 'bottom' | 'start' | 'end'`; `PopoverAlign` is `'start' | 'center' | 'end'`. `start` and `end` follow the text direction: under `dir="rtl"`, `side="start"` opens on the right and `align="start"` lines the panel up with the trigger's right edge. On `start`/`end` sides, `align` runs top to bottom.

## v-model

| Model          | Type                   | Default     | Emits         | Notes                                                                                                                                                                                                                                                                                                               |
| -------------- | ---------------------- | ----------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean \| undefined` | `undefined` | `update:open` | Open state via `defineModel('open')`, the only declaration of `open`, so `@update:open` is typed `(value: boolean) => void`. Fires on every open/closed transition: trigger toggle, `Popover.Close`, `Esc`, and outside-click. While unbound (`undefined`) the popover is uncontrolled and starts at `defaultOpen`. |

## Events

_No events of its own: `update:open` comes from `v-model:open` (see v-model above)._

## Slots

| Slot      | Scope | Notes                                                      |
| --------- | ----- | ---------------------------------------------------------- |
| `default` | —     | Place `<Popover.Trigger>` followed by `<Popover.Content>`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values (root, trigger, floating panel): `open` | `closed`
- `data-disabled` mirrors the `disabled` prop on root and trigger
- Cursor: the trigger wrapper shows `pointer`, and `not-allowed` with `data-disabled`
- `data-size` on the floating panel mirrors `size`
- `data-side` / `data-align` on the root mirror the `side` / `align` props (`'auto'` stays as `'auto'`)
- `data-side` / `data-align` on the floating panel mirror the resolved side and alignment after flipping (`'auto'` resolves to `'bottom'` or `'top'`)

## Motion & Animations

| Trigger                       | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                |
| ----------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------- |
| panel open                    | `animate-popup-scale-in` (origin from `--popup-origin`)           | semantic (`moderate-01` · `productive-entrance`)       | `motion-reduce:animate-none` (instant) |
| panel close                   | `animate-popup-scale-out`                                         | semantic (`fast-02` · `productive-exit`)               | `motion-reduce:animate-none` (instant) |
| trigger / close hover / focus | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none`        |

`--popup-origin` is set per instance from the resolved side and alignment (e.g. `bottom` + `start` > `top left`, `top right` under `rtl`).

## Tokens

| Region                    | Token (TOKENS.md)           |
| ------------------------- | --------------------------- |
| panel surface             | `var(--bg-surface-raised)`  |
| panel border              | `var(--border-default)`     |
| panel shape               | `var(--shape-control)`      |
| panel shadow              | `var(--shadow-sm)`          |
| header / footer divider   | `border-(--border-default)` |
| header / footer spacing.y | `var(--spacing-sm)`         |
| header / footer spacing.x | `var(--spacing-md)`         |
| title typography          | `.text-title-sm`            |
| title text                | `var(--text-default)`       |
| description typography    | `.text-body-xs`             |
| description text          | `var(--text-muted)`         |
| footer button gap         | `var(--spacing-xs)`         |
| close button shape        | `var(--shape-button)`       |
| popup origin              | `var(--popup-origin)`       |
| focus ring                | `var(--ring-color)`         |

## Theme gaps

_None._ Resolved 2026-11-18: the title uses `.text-title-sm`, the flat 14px medium-weight title role, in place of `.text-body-sm` and then `.text-heading-2xs` (regular weight, which still read as body text), so a popover title stands out by weight like the `Dialog` and `Drawer` titles (`.text-title-lg`).

## Accessibility (WCAG 2.1 AA)

- Visible focus: the close button draws `focus-ring-offset`; the trigger is the host control and keeps its own focus ring.
- Keyboard map:
  - On the trigger: `Enter` / `Space` toggles the panel. When it opens (by click or key), focus **moves to the first focusable element in the panel**; when the panel has none, focus stays where it was. On a touch screen a text field never takes that focus, since it would open the on-screen keyboard over the panel: the panel itself does (A9-TCH-1). A panel that is open on first render (`defaultOpen`, a bound `open`) does not take focus.
  - `Esc` closes the panel and returns focus to the trigger, from anywhere (trigger or panel). An `Escape` pressed while an input method is still composing text belongs to the input method and closes nothing.
  - `Tab` from the trigger moves to the first panel control. `Shift+Tab` on the first panel control returns to the trigger and keeps the panel open. `Tab` past the last panel control closes the panel and moves focus to the next focusable element after the trigger in the page (or, inside a `Dialog` / `Drawer`, inside that overlay, wrapping to its first control), so keyboard users can always leave a non-modal popover.
  - Outside-click closes the panel; focus is not forced back to the trigger on outside-click.
  - Nested overlays: the popover joins the shared overlay layer stack (`useOverlayLayer`) while open, so only the top layer handles `Esc` and `Tab`. An outside press closes the whole chain of popovers nested in each other at once: a pointer-down outside every open popover closes them all, and one inside an outer panel closes only the popovers above that panel. Any other layer above a popover (a `Dialog` opened from its panel, a `DropdownMenu`) stops the chain, so the press is that layer's alone. A popover opened from a `Dialog` closes on `Esc` without closing the dialog. A `Select`, `MultiSelect`, `DropdownMenu`, `Combobox` or `Tooltip` opened inside the panel is a higher layer even though it teleports to `body`: a pointer-down inside its list never counts as outside the popover, and `Esc` closes that list first, the popover on the next `Esc`.
  - Tests: `popover.test.ts` › keyboard map (spec), portalled children (overlay layer stack), nested popovers.
  - A text `<input>` or `<textarea>` as the trigger control keeps its textbox role and gets none of `aria-haspopup`, `aria-expanded` or `aria-controls`, which ARIA does not allow on a textbox (`aria-allowed-attr`); a field that opens suggestions should be a `Combobox`.
- ARIA: the slotted control (or the wrapper, when the slot has none) exposes `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, with a single tab stop and in the server HTML; the floating panel (rendered by the root) uses `role="dialog"` with `aria-modal="false"`, `aria-labelledby` pointing at the `Popover.Title` id (without a title, at the trigger control's id, so the dialog always has a name, unless the consumer passes `aria-label` to `Popover.Content`) and `aria-describedby` pointing at the `Popover.Description` id (when present); `Popover.Close` is an `IconButton` with `aria-label="Close"`, or the `aria-label` the consumer passes.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons), including the disabled trigger state (validated via `--text-muted` / `--text-disabled` tokens).
- `motion-reduce:animate-none` on `animate-popup-scale-*`; `motion-reduce:transition-none` on `transition-colors` for hover/focus states.
- Touch target: the trigger is the consumer's control and keeps its own target; the close `IconButton` follows `IconButton`'s own target sizing.
- Teleported content: the teleported `role="dialog"` panel binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- `PopoverHeader` and `PopoverFooter` keep their `header` and `footer` tags with `role="none"`, so an open popover does not expose a `banner` or `contentinfo` landmark (pinned by `src/test/screen-reader.test.ts`).
- WAI-ARIA patterns: `popover` (a non-modal dialog). Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

Canonical layout: composite stories render every variant of one axis side-by-side in a single frame; state stories use the reusable `Template` with an args delta. Popover is a composition overlay whose visual identity lives in its side and optional regions, not in a `variant`/`size` axis, so the extra stories below are justified per axis.

- Default: one `Button` trigger that opens the popover, and a `Popover.Content` with a `Popover.Header` (`Popover.Title` + `Popover.Close`) and a free-form body. The canonical minimal usage: a button that calls a popover whose contents are composed by part.
- Placements: composite story rendering the four vertical corners (`bottom` / `top` × `start` / `end`) and the two inline sides (`end` + `start`, `start` + `start`) side-by-side. Required because `side` × `align` is a multi-value prop axis with no other coverage; consumers need to see how each anchors against its trigger.
- AutoPlacement: composite story demonstrating `side="auto"`: a scrolling list of rows, each with a trigger, so the rows near the top open below and a row near the bottom edge of the clipping boundary opens above (the screen for a top-layer panel, the list for the script fallback). Required because `'auto'` is the only `side` value not covered by `Placements` and is the recommended default for consumer-positioned triggers.
- Anatomy: composite story rendering panels with different region combinations side-by-side: header + body + footer, header (title only, no description) + body, and body-only (no header, no footer). Required because `Popover.Header`, `Popover.Description`, and `Popover.Footer` are optional composition that `Default` does not exercise on its own.
- Sizes: composite story (`sizes.vue`) rendering the `size` presets (`small`, `medium`, `large`) side-by-side. Required because `size` is a multi-value prop axis no other example covers.
- FilterBuilder: a filter builder composed from `Popover`, `Select`, `Input` and `Button`, driven by `v-model:open`. Required because it shows a nested teleported `Select` counting as inside the panel, the real case light-dismiss has to handle.
- Disabled: trigger present, panel never opens. Required because the root declares a `disabled` prop.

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
