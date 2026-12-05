---
name: asset-create
description: Contributor workflow for adding or changing a visual asset in Azion UI (product visual, scene, diagram, backdrop, brand mark; illustrations are deprecated). Picks the kind, builds it from the shared visual-language parts, registers it and regenerates the catalog so Marketing › Assets, catalog.json and the MCP list it.
status: active
last_updated: 2026-12-05
scope: ui
enforced_by: [review]
---

# Skill: asset-create

Part of [Build a component or a block](../../docs/BUILD_GUIDE.md), step 5 (build): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

## Purpose

Every visual asset is code built with an agent from one standard,
[`packages/ui/docs/VISUAL_LANGUAGE.md`](../../../packages/ui/docs/VISUAL_LANGUAGE.md) (Foundations ›
Visual language on the docs site). This skill is the one recipe for all kinds, so a product visual, a
scene and a diagram come out as one family. Illustrations are deprecated: never add one.

## When to use

- A page, a section or a feature card needs a picture that is not in the bank (Marketing › Assets).
- An existing asset is wrong, out of date or draws console UI that has changed.

## Steps

1. **Check the bank first.** `list_assets` (MCP) or `catalog.json#assets` for the kind. Reuse beats a
   near-duplicate.
2. **Pick the kind** (VISUAL_LANGUAGE.md › Which kind to use). A picture of a screen is always a
   product visual. A product visual is named after its product, which files it in its category
   (`workloads`, `applications`, `functions`, `firewall`, `metrics`, `events`, `storage`, `dns`, `ai`,
   `platform`; `VISUAL_CATEGORIES` in `scripts/build-catalog.mjs` and `apps/docs/src/lib/areas.ts`).
   Replacing an illustration: add it to `ILLUSTRATION_REPLACEMENTS` in `scripts/build-catalog.mjs`.
3. **Build from the shared parts.**

   | Kind           | Where                                                                                                     | Registry                                                                                                                       | Built from                                                                                                                                       |
   | -------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
   | Product visual | `packages/ui/src/components/content/console-mockup/widgets/<name>-widget.vue` (screen) or `-fragment.vue` | `console-mockup/registry.ts` (`consoleMockupScreens` / `consoleMockupFragments`), `plates.ts` and the `ConsoleMockupName` type | Real Azion UI components inside the mockup shell, a `hovered`-driven beat (`useMockupFrames`) whose last frame is the still picture, sample data |
   | Scene          | `packages/ui/src/assets/scenes/<name>/`                                                                   | `assets/scene-registry.ts`, the `./assets/<name>` export, `SCENE_ITEMS` in `scripts/build-catalog.mjs`                         | Product visuals and components, scripted moves, `active` replay                                                                                  |
   | Diagram        | `packages/ui/src/assets/diagrams/<name>.ts`                                                               | `diagrams/registry.ts`                                                                                                         | Node and edge data with an `ariaLabel`                                                                                                           |
   | Backdrop       | `Texture` variant, `NetworkMap`, globe                                                                    | `BACKDROP_ITEMS` in `scripts/build-catalog.mjs`                                                                                | Theme ink, ambient motion only                                                                                                                   |
   | Brand mark     | `packages/ui/src/assets/logos/<group>/` and `brands/`                                                     | `brands/registry.ts`                                                                                                           | The owner's artwork, theme-aware variants                                                                                                        |
   - Colors from theme roles only; no hex, no `rgb()`.
   - Motion from `animate-*` and the `duration-*` / `ease-*` tokens, `transform` and `opacity` only,
     with a `motion-reduce:*` escape that lands on the final beat.
   - Sample data from `rules/azion-ui-example-data.md`.

4. **Register and regenerate.** Add the name to the registry, then run
   `pnpm --filter @aziontech/ui build:catalog`. Commit `catalog.json`, `catalog/` and `llms/`.
5. **Check.** Render it in light, dark, `motion="play"` (it must move on a phone as well as with a
   mouse) and `motion="still"` (the last beat, used for PDF and slides), at the smallest size a section
   shows it. Run the asset's tests (`illustration.test.ts`, `console-mockup.test.ts`, the
   scene's own test) and the visual suite for the pages that use it.
6. **Review.** The `ui-craft` review applies to product visuals and scenes like any component.

## Never

- Add an illustration, or draw console UI as SVG.
- Hand-draw a control, chart or table that Azion UI has as a component.
- Add a component per drawing; add a name to the kind's registry.
- Use an asset name that is not in its registry.
