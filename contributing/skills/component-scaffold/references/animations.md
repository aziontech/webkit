# Animations in a scaffolded component

Apply the spec's Motion & Animations table verbatim.

- Every animation class **must** come from `packages/theme/src/tokens/primitives/animations/animate.js` (for example `animate-fade-in`, `animate-fade-out`, `animate-popup-scale-in`, `animate-popup-scale-out`, `animate-blink-settle`, `animate-spin-settle`; read the file for the full list); see the Animations section of [`contributing/docs/TOKENS.md`](../../../docs/TOKENS.md#animations).
- A transition uses a named utility, never a `transition-[…]` list: `transition-transform` for a move, scale or turn, `transition` when it also fades, `transition-opacity`, `transition-colors`, and `transition-all` only on a box that changes its size ([`styling-utilities.md`](../../../rules/styling-utilities.md)).
- Every motion-bearing class pairs with the reduced-motion escape in the same class string:
  ```
  transition-colors duration-moderate-01 ease-productive-entrance motion-reduce:transition-none
  animate-popup-scale-in motion-reduce:animate-none
  ```
- `<style>` blocks are forbidden; **never** declare component-local `@keyframes`.
- For data-state-driven animations, use Tailwind variants on the same element:
  ```html
  data-[state=open]:animate-popup-scale-in data-[state=closed]:animate-popup-scale-out
  motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none
  ```
- Loading indicators reuse `@aziontech/ui/spinner` (see the reuse-audit output) and carry `aria-hidden="true"` + `motion-reduce:animate-none`.
- Set `--popup-origin` per instance when using `animate-popup-scale-*`, anchored to the trigger:
  ```html
  :style="{ '--popup-origin': originFromTrigger }"
  ```
- If the spec's Motion & Animations section is `_none_`, the `.vue` must contain **zero** `animate-*` or `transition-*` classes; `validate-spec-compliance.mjs` enforces this.
