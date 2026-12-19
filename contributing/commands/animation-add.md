# /animation-add <name> [component]

Part of [Build a component or a block](../docs/BUILD_GUIDE.md), step 5 (build): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

Scaffold a **new** Azion UI animation in the one correct place — the semantic animation
catalog — so components never ship a component-local `@keyframes` or an off-catalog
`animate-[…]`. Triggered by hand, or pointed at by `validate-spec-compliance` when a
component uses an `animate-*` that is not yet in the catalog.

Run the **animation-add** skill (`contributing/skills/animation-add/SKILL.md`). It:

1. Adds an `animate-<name>` utility to the `animate` map of
   `packages/theme/src/tokens/primitives/animations/animate.js` and its `@keyframes` to the
   sibling `keyframes.js`, using the `duration` / `curve` tokens from `animate.js` — published as `@aziontech/theme/animations` — (never a raw ms / cubic-bezier literal).
2. Records a **Theme gaps** row in the component's `.specs/<component>.md` (when a
   component is given) so the addition is tracked.
3. Regenerates the catalog (`pnpm --filter @aziontech/ui build:catalog`) so
   `tokens.animations` includes `<name>` and the compliance cross-check passes.
4. Reminds you to pair the class with `motion-reduce:*` in the component.

Do **not** edit `contributing/docs/TOKENS.md` — the catalog + `primitives/animations/animate.js` are the
source of truth; TOKENS.md is a human mirror updated separately.

`<name>` is kebab-case (e.g. `slide-left`). The keyframe name is its camelCase form.
