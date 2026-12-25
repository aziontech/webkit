---
name: network-map
category: content
structure: monolithic
status: implemented
spec_version: 5
checksum: c0cb3a4511258ac2313da39c29c08523f208daae363b8eee70fac4f272ebfcad
created: 2026-09-26
last_updated: 2026-12-22
---

# Network Map — Component Spec

## Purpose

A decorative, full-bleed layer that draws the dotted world with Azion's network lit in the brand accent: hubs that pulse, cities, the field of edge locations between them and, on request, traffic arcing between hubs. It draws the world flat (`map`) or as a sphere (`globe`), framed on any region. It is a material: it takes no content and claims no space, but the consumer tunes it (projection, region, density, cities, labels, traffic, opacity, placement, motion) to sit behind a band's copy.

## When to use

- Use NetworkMap as a decorative world map or globe backdrop; for data by location use MapChart.
- As the backdrop of a band whose subject is the network (reach, data centers, latency, resilience), composed as a sibling under the band's copy inside a positioned, clipping ancestor.
- When a band is about one part of the network: frame it with `region`, a named region or any `{ longitude, latitude, zoom }`.
- When the same artwork has to read with more or less of the network lit, with named cities, or with a custom list of cities, from one component instead of separate exports.

## When NOT to use

- For a real node/edge diagram driven by data: use `flow-diagram`.
- For values by country or by point: use `map-chart`.
- As a wrapper around content. The layer is absolutely positioned and paints only itself; content is a sibling above it.

## Related

- `registration-frame`: the ruled box a network band usually sits in; it supplies the positioned, clipping ancestor.
- `map-chart`: the chart for data by location, on the same continents.
- `backdrop`: the site's ready-made band backdrops, two of which are a NetworkMap.

## Best practices

- Give the layer a positioned ancestor (`relative overflow-hidden`); it fills that box and nothing else.
- Never offset or resize the layer with utilities (`left-*`, `w-*`, `inset-*`). It always fills its positioned ancestor, and `position` + `fade` place the drawing inside that box, so a fade measures from the band's own edges.
- To make the drawing smaller or larger inside its box, set `scale` instead of resizing the layer; to nudge it or let it run off the band, set `offsetX` / `offsetY`.
- Keep `opacity` low (the default `0.4`) when copy sits over the landmass; the network keeps full strength so it still reads.
- For copy on one side of a band, park the drawing on the other side with `position` and fade it toward the copy (`position="right"` + `fade="left"`).
- Tune where a fade holds and ends with `--network-map-fade-start` / `--network-map-fade-end` only when the default stops do not fit, instead of adding masks.
- Use `globe` when the band is about reach (the whole network at a glance) and `map` when it needs every continent at once or sits in a wide, short band.
- Turn `labels` on only where the copy talks about places and the drawing is large enough to read them; labels that do not fit, collide or sit on the far side of the globe are skipped.
- Leave `animated` off by default; turn it on for the one band per page whose subject is the network.

## Usage

```vue
<script setup>
  import NetworkMap from '@aziontech/ui/network-map'
</script>

<template>
  <div class="relative overflow-hidden">
    <NetworkMap
      projection="globe"
      region="atlantic"
      density="medium"
      :opacity="0.4"
      position="right"
      fade="left"
      traffic
      animated
    />
  </div>
</template>
```

**Three ways in** (decision RV-K2-1, rule `azion-ui-content-channels`). The same data renders from a docs page as the `<NetworkMap>` tag `DocMarkdown` mounts (braced attribute values are JSON, so `region={{"longitude": -40, "latitude": 0, "zoom": 2}}` works), set in a framed 2:1 box because the layer fills its container. The site places it through `network-section` and `backdrop`.

## Props

| Prop            | Type                                                                                                                                                                                         | Default    | Required | JSDoc                                                                                                                                                                                                       |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `projection`    | `'map' \| 'globe'`                                                                                                                                                                           | `'map'`    | false    | `map` lays the world flat; `globe` draws it as a sphere that turns into place.                                                                                                                              |
| `region`        | `'world' \| 'atlantic' \| 'americas' \| 'north-america' \| 'latin-america' \| 'south-america' \| 'brazil' \| 'europe' \| 'africa' \| 'middle-east' \| 'asia' \| 'oceania' \| NetworkMapView` | `'world'`  | false    | A named region, or any `{ longitude, latitude, zoom }`, that the view centers and zooms to.                                                                                                                 |
| `density`       | `'none' \| 'low' \| 'medium' \| 'high'`                                                                                                                                                      | `'medium'` | false    | How much of the network is lit: `low` the hubs, `medium` adds the cities, `high` adds the field of edge locations; `none` draws the landmass alone.                                                         |
| `cities`        | `NetworkMapCity[]`                                                                                                                                                                           | `[]`       | false    | Cities drawn on top of the built-in ones; a city with a built-in name replaces it.                                                                                                                          |
| `replaceCities` | `boolean`                                                                                                                                                                                    | `false`    | false    | Draws only the cities given in `cities`, without the built-in list.                                                                                                                                         |
| `labels`        | `'none' \| 'hubs' \| 'all'`                                                                                                                                                                  | `'none'`   | false    | Names drawn next to the cities: `hubs` names the hubs, `all` every city that fits.                                                                                                                          |
| `traffic`       | `boolean`                                                                                                                                                                                    | `false`    | false    | Draws traffic: an arc from each hub to its two nearest hubs, with packets crossing them while `animated`.                                                                                                   |
| `animated`      | `boolean`                                                                                                                                                                                    | `false`    | false    | Plays the motion once when the drawing comes into view: the globe turns into place, the hubs pulse and packets cross the arcs, all settling within five seconds. Static when false or under reduced motion. |
| `duration`      | `number`                                                                                                                                                                                     | `60`       | false    | Pace of the globe's turn into place: the seconds one full turn would take at its average speed.                                                                                                             |
| `opacity`       | `number`                                                                                                                                                                                     | `0.4`      | false    | Opacity of the landmass dots, from 0 to 1; the network stays at full strength.                                                                                                                              |
| `position`      | `'center' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'`                                                                         | `'center'` | false    | Where the drawing parks in the space the box leaves over.                                                                                                                                                   |
| `scale`         | `number`                                                                                                                                                                                     | `0.85`     | false    | Size relative to the box; 1 fits it, below 1 shrinks it toward its position, above 1 lets it overflow.                                                                                                      |
| `offsetX`       | `number`                                                                                                                                                                                     | `0`        | false    | Horizontal shift as a fraction of the drawing's width; negative moves it left, positive right.                                                                                                              |
| `offsetY`       | `number`                                                                                                                                                                                     | `0`        | false    | Vertical shift as a fraction of the drawing's height; negative moves it up, positive down.                                                                                                                  |
| `fade`          | `'none' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'edges' \| 'vignette'`                                                                                                                  | `'none'`   | false    | Fades the drawing out along an axis so it meets content without a hard edge.                                                                                                                                |

`NetworkMapView` is `{ longitude: number; latitude: number; zoom: number }` (zoom 1 shows the whole globe, or the whole world on the flat map). `NetworkMapCity` is `{ name: string; longitude: number; latitude: number; tier?: 'hub' | 'city' }`; a city with no `tier` is a hub. Both types are exported from the component.

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- The root mirrors `data-projection`, `data-region` (the region name, or `custom` for a view object), `data-density` and `data-fade`; `data-fade` drives the mask that fades the layer out. `data-moving` is present only while the motion plays.
- The drawing is a `<canvas>` (`data-testid="<testid>__canvas"`) painted on mount, on resize, on a theme change and when a prop changes. The server renders the empty layer; nothing is drawn before the component mounts.
- Built-in network: 43 hubs and 56 cities across the Americas, Europe, Africa, the Middle East, Asia and Oceania, plus a field of 407 edge locations. `density` is cumulative: `low` the hubs, `medium` adds the cities, `high` adds the edge locations. `traffic` and `labels` follow what `density` lights.
- `cities` merges by name over the built-in list; `replaceCities` drops the built-in list. A `hub` draws a halo, carries traffic and is named first; a `city` is a smaller point.
- `region` centers the view on its longitude and latitude and magnifies it by its zoom. On `map`, `world` frames the whole landmass; on `globe`, it shows the Americas and the Atlantic. A named region's view is the same on both projections.
- `globe` hides the far side; dots, cities and labels fade toward the rim. `map` wraps the world at 180° from the view's center.
- `scale` sizes the drawing around the `position` anchor (the globe's diameter, or the whole world's width on the map, relative to the box); 0 or below falls back to `1`. `offsetX` / `offsetY` move it after that by a fraction of its own width / height.
- `top` / `bottom` / `left` / `right` fade the layer toward that edge: full ink from the opposite edge up to `--network-map-fade-start`, zero at `--network-map-fade-end`. `top` / `bottom` default to 16% / 55%; `left` / `right` to 50% / 80%; `edges` to 12% at both sides; `vignette` to 40% / 100% from the center.
- The landmass dots and edge locations behind a label are left out, so the name reads on the plain ground.
- Labels are drawn in the root's `text-label-sm` type, skipped when they would leave the box, collide with a label already drawn, or sit near the globe's rim. A name always starts at the right of its dot, in right-to-left too, because the map does not mirror.

## Motion & Animations

| Trigger                                                                                                                     | Animation / Transition                                                                                                                                                                           | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                      |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------------- |
| `animated` set, the first time the layer is in view: the globe turns into place, hubs pulse, packets cross the traffic arcs | One 4.8 s Web Animation on the canvas is the clock; each frame reads its time. The turn eases out over 4.2 s (`duration` sets how far it turns); pulses and packets ease out over the last 1.2 s | — (one-off canvas motion, no token)                    | No clock: the settled frame is drawn at once |
| `region` or `projection` changes while `animated` and in view                                                               | The view eases to the new region over 1.6 s on a new 4.8 s clock                                                                                                                                 | —                                                      | The view jumps to the new region             |

Static by default. The motion plays once per mount (and again when `animated` is switched on or the region changes; a new view object with the same numbers is no change), ends on the same frame a static layer draws, and runs only while the canvas is animating, so an idle layer costs nothing. `map` has no turn; its hubs pulse and its packets cross the arcs.

## Tokens

| Region        | Token (TOKENS.md)                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| landmass dots | `var(--text-default)` in light, `var(--text-muted)` in dark (one step stronger in light so the continents read) |
| globe rim     | the landmass colour at 14%                                                                                      |
| network       | `var(--primary)` (hubs, halos, cities, edge locations, arcs, packets, the globe's glow)                         |
| labels        | `var(--text-muted)`, in `text-label-sm`                                                                         |

The canvas reads these from the computed colour of the root and the canvas, so it follows the theme; it repaints when `data-theme` or the root class changes.

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Decorative: the root is `aria-hidden="true"` and `pointer-events-none`; the network's claims, and the names of any labelled city, are carried by the band's copy, never by the artwork
- Keyboard map: none: the layer is not focusable and has no interactive parts
- Visible focus: not applicable (nothing receives focus)
- Contrast: not applicable to the artwork (decorative); the copy above it keeps its own ≥4.5:1 against the band, which the low default `opacity` protects
- Reduced motion: no motion plays; the settled frame is drawn at once, and motion stops at once if the preference turns on mid-play
- Pause, Stop, Hide (WCAG 2.2.2): with `animated`, every motion stops by itself within 4.8 s and rests on the static drawing, so the layer needs no pause control
- Touch target: not applicable (no interactive parts)

## Examples

`projection` is the type axis, so each value gets its own story (Default is `map`, Globe is `globe`). `density` is an ordered scale, so it gets one comparison story; `region` (twelve views) and `fade` (seven mask edges, several of them picture edges named `left` / `right`) each get one composite story to pick from. `cities` (with `replaceCities` and `labels`) gets one story because a custom list is the main way a consumer changes the content. `animated` is the one state prop, so it gets the one state story, and `traffic` gets one because it only shows its packets in motion. `position`, `scale`, `offsetX`, `offsetY`, `opacity` and `duration` are left to the Default story's controls, since they are continuous ranges or placements.

- Default
- Globe: `projection="globe"` framing Latin America, with hubs named and traffic on.
- Regions: composite story rendering every named `region` on the globe.
- Densities: composite story rendering every `density` value side by side.
- Cities: a custom city list with `replaceCities` and `labels="all"` over the Atlantic.
- Fades: composite story rendering every `fade` value side by side.
- Animated: state story; the globe turning into place.
- Traffic: `traffic` with `animated` over the Atlantic at high density.
- Markdown: a `<NetworkMap />` tag in its frame rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel (RV-K2-1).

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
