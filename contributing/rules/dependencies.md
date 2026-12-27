---
paths:
  - '**/package.json'
  - 'pnpm-workspace.yaml'
  - 'packages/ui/src/composables/use-anchored-popover/**'
---

# Rule: dependencies — CSS-only, zero external positioning/animation libs

The Azion UI layer **must not** depend on external libraries for positioning, anchoring, or animation. We control these concerns via plain CSS + the design tokens in [`packages/theme/src/tokens/`](../../packages/theme/src/tokens/). This rule is non-negotiable and exists for three reasons:

1. **Predictable surface.** External positioning libs (`@floating-ui/*`, `popper.js`, `tippy.js`) ship their own behavior tree, their own classes, their own conventions. Each one fights against TOKENS.md. We are the design system; we do not delegate.
2. **Smaller bundles.** Every external positioning/animation lib adds 5–30kb of runtime that CSS already handles.
3. **A11y owned by us.** When a third-party lib places an element, it decides focus, escape, scroll lock. We need those to follow our tokens and our patterns.

## Forbidden — never install or import

| Concern                 | Forbidden                                                                                                                                   | Use instead                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Positioning / anchoring | `@floating-ui/vue`, `@floating-ui/dom`, `@floating-ui/core`, `popper.js`, `@popperjs/core`, `tippy.js`, `@radix-ui/popper`, `@vue/popperjs` | Native CSS (`position: absolute/fixed`, `transform`, container queries, CSS anchor positioning, Popover API), Vue `<Teleport>`                                                                                                                                                                                                                                     |
| Animation runtime       | `gsap`, `framer-motion`, `motion`, `@motionone/vue`, `@vueuse/motion`, `@formkit/auto-animate`, `lottie-web`, `lottie-react`, `popmotion`   | The semantic utilities in [`primitives/animations/animate.js`](../../packages/theme/src/tokens/primitives/animations/animate.js), Tailwind `transition-*` / `duration-*` / `ease-*` utilities, Vue `<Transition>` / `<TransitionGroup>`, the easing primitives in [`primitives/animations/ease.js`](../../packages/theme/src/tokens/primitives/animations/ease.js) |
| Drag & drop             | `react-dnd`, `@vueuse/gesture`, `interact.js`, `sortablejs`                                                                                 | Native HTML5 DnD, Pointer Events                                                                                                                                                                                                                                                                                                                                   |
| Form field engines      | additional form engines beyond what `core/form/*` already wraps (VeeValidate is the established choice)                                     | Existing `core/form/*`                                                                                                                                                                                                                                                                                                                                             |
| Scroll virtualization   | `@tanstack/virtual`, `vue-virtual-scroller`                                                                                                 | Native scroll + CSS `content-visibility: auto`                                                                                                                                                                                                                                                                                                                     |

## Allowed (already installed, used as building blocks)

- **Vue 3** primitives: `<Teleport>`, `<Transition>`, `<TransitionGroup>`, `defineModel`, `provide`/`inject`.
- **`clsx` + `tailwind-merge`** via [`@aziontech/ui/utils/cn`](../../packages/ui/src/utils/cn.ts): class merging only.
- **`@vueuse/core`**: small reactive utilities (e.g. `useElementVisibility`). **Not** `@vueuse/motion`.
- **VeeValidate**: only inside `core/form/*` per existing pattern.
- **`@tanstack/ai`**: TanStack AI's message, part, interrupt-error and source **types**, imported type-only (`import type`) **only** in `utils/ai-chat` (`@aziontech/ui/utils/ai-chat`), so the AI blocks bind `useChat` output with TanStack's own interface. An optional peer (`^1.5.0`) and a dev dependency pinned to `1.15.0`; no runtime import anywhere in `src/` or `blocks/`. Granted via the **Exceptions** process below.
- **`@tanstack/vue-table`**: headless table state engine (sorting, pagination, row selection, column models) **only** inside the `data/data-table` component (the data-driven table, `data` + `columns`). The hand-composed `data/table` root and its parts never import it, so a composed table does not bundle it. Granted via the **Exceptions** process below. This is `@tanstack/vue-table` / `@tanstack/table-core` (headless logic), **not** `@tanstack/virtual` (scroll virtualization), which remains forbidden in the table above.
- **`katex`**: maths typesetting (`$…$`, `$$…$$`, `\(…\)`, `\[…\]`) **only** in `src/components/ai/lib/katex-renderer.ts`, reached **only** through the dynamic `import('./katex-renderer')` of `MathFormula` (`ai/lib/math-formula.ts`), so it loads the first time a formula mounts in `StreamingResponse`, `DocMarkdown` or `ArticleBodySection` and is never in any other bundle. Granted via the **Exceptions** process below.

## How to anchor / position without a lib

For overlays (tooltip, popover, dropdown, menu):

```html
<!-- Anchored via CSS — works in all evergreen browsers -->
<button class="anchor"><!-- trigger --></button>
<div class="absolute left-0 top-full mt-(--spacing-2xs)"><!-- popover --></div>

<!-- Or via the native Popover API + CSS anchor positioning -->
<button popovertarget="menu">Open</button>
<div
  id="menu"
  popover
  class="absolute"
>
  <!-- ... -->
</div>
```

In a component, an anchored overlay (menu, select list, combobox list, tooltip, popover, hover card, date panel, suggestions) goes through the one shared composable, `useAnchoredPopover` (`src/composables/use-anchored-popover`), never its own placement code. Where the browser has the Popover API and CSS anchor positioning (`CSS.supports('anchor-name: --a')`), it shows the panel in the top layer with `popover="manual"` (no `z-index`, nothing clips it), gives the trigger an `anchor-name` built from `useId()`, and places the panel with `position-anchor`, a physical `position-area` resolved from `side` / `align` and the text direction, margins for `sideOffset` / `alignOffset`, and `position-try-fallbacks` (`@position-try` rules: the opposite side, the mirrored alignment, then size-capped last resorts with the roomiest side first). Elsewhere it falls back to the script placement of `usePlacement` (`position: fixed` + `translate`). The component keeps its own dismissal (outside press, `Esc`, the overlay layer stack): `popover="manual"` adds no light dismiss. `Dialog` and `Drawer` are not anchored and keep `<Teleport>` and their `z-index` stack.

Use Vue `<Teleport to="body">` when the overlay must escape an `overflow: hidden` ancestor in the script fallback, and to keep the panel's events out of the trigger's ancestors. Combine with `position: fixed` + CSS variables (`--popup-origin`) to anchor the transform.

## How to animate without a runtime lib

```html
<!-- Tailwind utilities composed with our tokens -->
<div class="transition-opacity duration-moderate-01 ease-productive-entrance motion-reduce:transition-none">
  <!-- The semantic animation utilities -->
  <div class="animate-popup-scale-in motion-reduce:animate-none">
    <!-- Vue <Transition> binding to the semantic classes -->
    <Transition
      enter-active-class="animate-fade-in"
      leave-active-class="animate-fade-out"
    >
      <div v-if="open">...</div>
    </Transition>
  </div>
</div>
```

The catalog is in [`contributing/docs/TOKENS.md`](../docs/TOKENS.md#animations).

## Hook coverage

[`validate-references.mjs`](../hooks/validate-references.mjs) already blocks imports for any package not present in `node_modules/`. The simplest enforcement is therefore "do not install the lib in the first place." If a sub-agent needs an animation/positioning behavior and proposes installing a lib, emit:

```
BLOCKED: forbidden dependency <name>. Use CSS + tokens per contributing/rules/dependencies.md.
```

## Exceptions

If a future component genuinely cannot be built without an external lib (e.g. an embedded code editor like Monaco), it requires (a) a written rationale in the spec's **Purpose** section, (b) explicit human approval, and (c) an entry in this file's **Allowed** section.

### Granted exceptions

| Lib                                                                             | Scope                                                                                                                                                                                                                                                    | Rationale                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Approved                  |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| `@tanstack/vue-table` 9 (`@tanstack/table-core`, and its own `@tanstack/store`) | `data/data-table` only (the data-driven table; split from `data/table` in 6.0)                                                                                                                                                                           | A correct, accessible, headless table state engine (sorting / pagination / row selection / column visibility, client- and server-side) is large surface to own in-house and is a pure-logic library — it ships **no** markup, styles, positioning, or animation, so it does not fight TOKENS.md. Rendering stays 100% in our own `data/table` sub-components (our tokens, our a11y). Rationale recorded in `.specs/data-table.md` § Purpose. Version 9 (decision F12-DEPS-2) registers only the features the table uses, from `data-table/lib/table-features.ts`; `@tanstack/store` comes in as the engine's own dependency and is never imported by Azion UI.                                                                                                                       | Human-approved 2026-06-15 |
| `@tanstack/ai` (types only)                                                     | `utils/ai-chat` only (`@aziontech/ui/utils/ai-chat`); optional peer `^1.5.0`, dev dependency pinned `1.15.0`                                                                                                                                             | The AI blocks (`ai/ai-chat`, `ai/ai-chat-drawer`, `ai/ai-action-approval`) bind TanStack AI's `useChat` output directly, so their message types must follow TanStack's interface instead of a hand-written copy that drifts; bumping the version updates them. The import is `import type`: it ships no markup, styles, positioning, animation or runtime code, and the bundle is unchanged. Recorded as AI-05 in `contributing/docs/DECISIONS.md`.                                                                                                                                                                                                                                                                                                                                  | Owner-approved 2026-11-21 |
| `katex` (`^0.19.1`, with its stylesheet `katex/dist/katex.min.css` and fonts)   | `ai/lib/katex-renderer.ts` (and `src/styles/katex.js`, which imports the stylesheet) only, loaded lazily by `MathFormula` when a chat answer (`StreamingResponse`), a docs page (`DocMarkdown`) or a site article (`ArticleBodySection`) holds a formula | Correct TeX layout is a typesetting engine, not something CSS and tokens can do: an in-house subset would draw fractions, roots and matrices wrong. KaTeX renders synchronously with no positioning, animation or runtime UI, outputs MathML beside its HTML (the HTML `aria-hidden`), so screen readers read the formula, and inherits `currentColor`, so it follows both themes. It is a lazy chunk with its own budget (`katex-renderer` in `.size-limit.json`), its stylesheet travels in that chunk (never in `@aziontech/ui/styles` or an app's main sheet), it runs with `trust: false`, and `test/standards/katex-scope.test.mjs` fails any other import. Rationale in `.specs/streaming-response.md` § Purpose; recorded as OD-1129-16 in `contributing/docs/DECISIONS.md`. | Owner-approved 2026-11-29 |

> The `katex` exception is **lazy-only**: a static import of `katex` or `katex/*` outside `katex-renderer.ts` and `src/styles/katex.js`, a static import of `katex-renderer` anywhere, or a KaTeX stylesheet in a shared stylesheet, needs a new exception row.

> The `@tanstack/ai` exception is **type-only**: a runtime import of it (or of `@tanstack/ai-vue` / `@tanstack/ai-client`) in any component, block or util needs a new exception row.

> The exception is **narrow**: `@tanstack/vue-table` is permitted only as the state engine behind the single `data/data-table` component. Do not import it in `data/table`, its parts, `data/data-grid` or any other component, and do not pull in `@tanstack/virtual` or any other `@tanstack/*` package without a new exception row.
