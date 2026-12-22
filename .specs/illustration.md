---
name: illustration
category: content
structure: monolithic
status: implemented
spec_version: 4
figma:
  url: https://www.figma.com/design/aerxJReCkLz3x3z29IERE9/Assets?node-id=1901-225133
  node_id: 1901:225133
checksum: e8bf8d5a44a95e4fd4f9fbf5876f4f582eb9963960b5d17cb2675f3a83e79f35
created: 2026-08-05
last_updated: 2026-12-22
---

# Illustration — Component Spec

## Purpose

Renders an **official product illustration**: one of the scenes that ships with this
package as an SVG. **Illustrations are deprecated as a kind (ASSET-6, 2026-12-05):** the
names keep rendering so live pages do not break, but no new page takes one and no new
scene is added; show the product with `ConsoleMockup` (a product visual) instead. `name` selects a
scene from a closed registry; there is no way to assemble artwork out of markup, so a
page can only render illustrations design has actually signed off, and a scene can never
drift between the screens that use it.

The library is drawn once, in dark mode. The scene is drawn into the page as inline SVG
and every colour it carries is repainted from the `illustration` theme foundation of
`@aziontech/theme` (`--illustration-*` roles that alias the global tokens) so the one
export follows light and dark like the rest of the page.

## When to use

- Use Illustration for a static official scene.
- An empty state, error page, onboarding step, or marketing tile needs a diagrammatic illustration of a product concept (a deploy, a request path, a connected service).
- The same concept appears on more than one screen and must be the same drawing every time.
- The artwork must scale to its container without rasterizing or re-exporting.

## When NOT to use

- A single glyph is enough: use an icon from `@aziontech/icons` (`<i class="az az-…">`).
- The artwork is a brand mark (a client logo, a framework mark): those are brand assets, not illustrations.
- The whole component is "no data here, with a title and an action": use `empty-state`, which already owns that layout and may embed an `Illustration`.
- The graphic is a live data visualization: that is a chart, not an illustration.
- The scene you need is not in the registry: no new scene is added (illustrations are deprecated); use a product visual (`ConsoleMockup`) or a `Diagram`. Do not approximate a scene in markup.

## Related

- `empty-state`: the surrounding layout (illustration + title + description + actions); reach for it first and put an `Illustration` inside it.
- `flow-diagram`: a real interactive node/edge diagram driven by data; `Illustration` is decorative and static by comparison.
- `skeleton`: the loading placeholder; an illustration is never a loading state.
- `brand`: the Azion mark; an illustration never draws it.

## Best practices

- Leave the illustration decorative (no `ariaLabel`) unless it carries information the surrounding copy does not. A decorative illustration is hidden from assistive tech, which keeps screen readers out of a graphic that adds nothing.
- Size the illustration from the call site with a class. The root is `w-full` at the canvas aspect ratio, so a narrower column simply gets a smaller scene.
- Pick the scene that draws the claim next to it, not the one whose filename matches the page title.
- Find the names in `llms/foundations/illustrations.md` (installed under `node_modules/@aziontech/ui/llms/`), the MCP tool `list_assets` (`kind: "illustration"`) or the Assets example. Never guess a name from a file name or a page title: an unknown name renders the placeholder.
- No scene is added any more (ASSET-6). The registry is closed: the test still fails if a drawing in `src/assets/illustrations/` is unregistered, and the catalog marks every name `deprecated`, with `replacedBy` naming the product visual that takes its place.
- Leave `<Illustration />` unnamed where a scene is still being drawn: the placeholder frame reserves the space and reads as unfinished on the screen, which is louder than a gap nobody notices.

## Usage

```vue
<script setup>
  import Illustration from '@aziontech/ui/illustration'
</script>

<template>
  <!-- Decorative: the copy beside it already carries the meaning. -->
  <Illustration name="modern-frontends" />

  <!-- Named: the scene is the only thing saying what this is. -->
  <Illustration
    name="deploy-secure-mcp-server"
    aria-label="An MCP server deployed behind the firewall"
  />

  <!-- No name: the placeholder frame, for a scene design has not drawn yet. -->
  <Illustration />
</template>
```

Every drawing in the illustration folder is a registered scene, so any name in the list below works
with `name`. The drawings a section shows as a picture also ship as files; import one by its final
name (the folder it lives in is not part of the path, so the file can move without breaking the
import) when an image, not an inline themed scene, is wanted.

```vue
<script setup>
  import ddosProtection from '@aziontech/ui/assets/ddos-protection.svg'
</script>

<template>
  <img
    :src="ddosProtection"
    alt=""
  />
</template>
```

**Three ways in** (decision RV-K2-1, rule `azion-ui-content-channels`). The same data renders from a docs page as the `<Illustration>` tag `DocMarkdown` mounts (braced attribute values are JSON). The site draws it as the `Illustration` scene.

## Props

| Prop        | Type     | Default | Required | JSDoc                                                                                    |
| ----------- | -------- | ------- | -------- | ---------------------------------------------------------------------------------------- |
| `name`      | `string` | `''`    | no       | Name of an official scene in the illustration asset library.                             |
| `ariaLabel` | `string` | `''`    | no       | Accessible name; empty keeps the illustration decorative and hidden from assistive tech. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`: an illustration is decorative and has no `hover`, `focus-visible`, `disabled`, `loading`, or `active` state, and is never interactive.
- Most scenes are drawn on the one 592×300 canvas, so they line up with each other in a grid; a few tiles and crops (listed with their canvas in `src/assets/illustrations/frames.ts`, which the component test checks against every SVG) keep the canvas they were drawn on. The root is in the page from the first render, before the scene's SVG loads, and declares the canvas that scene was drawn on as its intrinsic `width`/`height` from the start (592×300 for the placeholder and every scene on the shared canvas), so the box has its final size and nothing below it moves when the scene arrives. It renders at its container's width at that aspect ratio. Until a scene is painted the empty root stays decorative (`aria-hidden`), and takes its `ariaLabel` once the scene is drawn. A call site that wants it smaller caps it with a class.
- A `name` that resolves to no scene (empty, or not in the registry) renders the **placeholder**: a tinted frame reading `PLACE DESIGN ASSET`, marked `data-placeholder`, on the 592×300 canvas. An unregistered `name` also warns in the console, naming where the valid names are listed; neither case throws, and neither collapses the layout. The placeholder is always decorative, `ariaLabel` or not: it draws no scene, so announcing a description of the missing artwork would describe something that is not on the page.
- While a registered scene's SVG is still resolving, the frame already on screen stays: the placeholder never flashes in front of a scene that is about to arrive.
- Theme: each colour of the export palette maps to one `--illustration-*` role, a status mark to its `-mark` token (see § Tokens), resolved where the scene renders, so a scene inside a `[data-theme]` subtree follows that subtree. A translucent ground colour is a drop shadow and stays as drawn; colours that read the same in both themes (window controls, framework marks, the dot map) stay as drawn too. Masks, clip paths and filters are never repainted.
- A dotted scene (a dot map, a pixel grid) is stored with the dots of one paint merged into one path, so it draws a few hundred nodes; a standards test caps every inline asset at 200 paths.
- Every scene fills its frame: the asset's `viewBox` is cropped to the drawn artwork (glows included) with a small margin, at the frame's aspect ratio. Artwork that runs off an edge on purpose keeps the full frame.
- Direction: the root carries the SVG presentation attribute `direction="ltr"`. A drawing does not mirror in right-to-left, so on a right-to-left page its text keeps the anchors it was drawn with and stays inside its boxes.
- Every instance scopes the SVG's internal ids, so two scenes (or two copies of one) on the same page never resolve each other's gradients, masks or filters.

## Motion & Animations

| Trigger | Animation / Transition                                                                     | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback |
| ------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ----------------------- |
| _none_  | The scene is a static SVG; any motion belongs to the artwork itself, not to the component. | —                                                      | —                       |

## Tokens

| Region | Token (TOKENS.md) |
| ------ | ----------------- |
| _none_ | —                 |

The component declares no utility that resolves a token, and the canvas each scene is drawn on
reaches the root as the intrinsic `width`/`height` the frame already carries.

The scene's own paint resolves through the `illustration` theme foundation, keyed by the
export palette in `src/assets/illustrations/palette.ts`. Each role aliases a global token:

- `--illustration-ground` > `--bg-canvas`: window bodies and fades painted in the page colour.
- `--illustration-surface` > `--bg-surface`: boxes, nodes, cards.
- `--illustration-surface-raised` > `--bg-surface-raised`: stacked panels.
- `--illustration-block` > `--bg-selected`: content blocks and guides.
- `--illustration-line` > `--border-default`: outlines and connectors.
- `--illustration-line-muted` > `--border-muted`: subtle columns and rules.
- `--illustration-line-strong` > `--text-disabled`: strong strokes.
- `--illustration-highlight` > `--border-strong`: rim light, glass, grid lines.
- `--illustration-ink` > `--text-default`: glyphs and outlined labels.
- `--illustration-ink-muted` > `--text-muted`: secondary labels.
- `--illustration-primary` > `--primary`: brand marks, active rims, connectors.
- `--illustration-accent` > `--accent`: accent marks.
- `--illustration-code-punctuation` > `--code-syntax-punctuation`, `--illustration-code-keyword` > `--code-syntax-keyword`: code samples.
- `--illustration-success` / `--illustration-warning` / `--illustration-danger` / `--illustration-info` > `--success-foreground` / `--warning-foreground` / `--danger-foreground` / `--info-foreground`, and `--illustration-success-surface` / `--illustration-warning-surface` / `--illustration-danger-surface` / `--illustration-info-surface` > `--success` / `--warning` / `--danger` / `--info`: status badges (`#5B0B0B`, the error band of `real-time-metrics-error-rate`, maps to `--illustration-danger-surface`).
- `--success-mark` / `--warning-mark` / `--danger-mark` / `--info-mark`: a status colour drawn straight on the scene (a series line, a dot, a blocked connector) instead of on its own status fill, so it reads as its status in both themes. A label on a status fill, and any `text`, keeps the `--illustration-*` status role.

## Theme gaps

| Figma variable                                       | Temporary primitive                              | Follow-up                                                                                                                                                |
| ---------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--bg-surface-overlay` / `--surface-700` (`#4D4D4D`) | `--illustration-line-strong` → `--text-disabled` | The export binds thin strokes to the overlay fill, whose light value (`#FAFAFA`) would erase them; the role follows the stroke's reading weight instead. |
| `Global/textColor` (`#EDEDED`)                       | `--illustration-ink`                             | An off-token ink from an older library; folded into the ink role, which moves that path to `#FAFAFA` in dark.                                            |
| `--surface-600` (`#666666`)                          | stays as drawn                                   | The dot map is bound to a fixed ramp step; it reads in both themes, so it has no role until design asks for one.                                         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: _not applicable_: an illustration is never focusable or interactive, so it declares no focus ring.
- Keyboard map: _none_: no interactive elements, nothing in the tab order.
- ARIA: the root is an inline `<svg>`. With no `ariaLabel` it carries `aria-hidden="true"` and no role, so assistive tech skips a purely decorative graphic; with an `ariaLabel` it carries `role="img"` and the label as its `aria-label`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the component declares no text and no colour. An exported scene is decorative shape, not information: no meaning is conveyed by the artwork alone, so the copy beside it must carry the claim.
- Touch target: _not applicable_, nothing here is a target.

## Examples

- Default: the `name`-driven form.
- Assets: composite story rendering every registered scene side-by-side, one per drawing in the folder. **Justified addition:** `name` is the whole public API and its valid values are a closed registry, so the story is the only place a consumer can see what `name` accepts.
- Labeled: the accessible-name form (an args delta of `ariaLabel`).
- Placeholder: the fallback frame, rendered by an unnamed `Illustration`. **Justified addition:** it is a rendered state of the component (see § States), not a variant, and it is the one thing in the component a consumer cannot reach through `name`: every value of its type resolves to a scene.
- Files: the drawings that also ship as files, each imported by its final name from `@aziontech/ui/assets/` and rendered as an image. **Justified addition:** the file import is a second way to use a drawing that neither Default nor `Assets` shows, and the import path is the one thing a consumer has to know to use one. The files are drawn for the dark theme and cannot follow it, so the example sets them on a `data-theme="dark"` panel.
- Markdown: an `<Illustration name="…" />` tag rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel (RV-K2-1).

There is no `Types` or `Sizes` story: the root declares neither `kind` nor `size`. There are no `Loading` / `Disabled` stories: the component declares neither prop (see § States).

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
