---
title: "Network Map"
description: "A decorative, full-bleed layer that draws the dotted world with Azion's network lit in the brand accent: hubs that pulse, cities, the field of edge locations between them and, on request, traffic arcing between hubs."
import: "@aziontech/ui/network-map"
structure: monolithic
stability: ga
url: https://design.azion.run/components/network-map
md_url: https://design.azion.run/components/network-map.md
json_url: https://design.azion.run/components/network-map.json
---

# Network Map

> A decorative, full-bleed layer that draws the dotted world with Azion's network lit in the brand accent: hubs that pulse, cities, the field of edge locations between them and, on request, traffic arcing between hubs. It draws the world flat (`map`) or as a sphere (`globe`), framed on any region. It is a material: it takes no content and claims no space, but the consumer tunes it (projection, region, density, cities, labels, traffic, opacity, placement, motion) to sit behind a band's copy.

- Import: `import NetworkMap from '@aziontech/ui/network-map'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX), site pages (page JSON)
- API as JSON: [network-map.json](network-map.json)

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

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<NetworkMap>` tag `DocMarkdown` mounts (braced attribute values are JSON, so `region={{"longitude": -40, "latitude": 0, "zoom": 2}}` works), set in a framed 2:1 box because the layer fills its container. The site places it through `network-section` and `backdrop`.

## When to use

- Use NetworkMap as a decorative world map or globe backdrop; for data by location use MapChart.
- As the backdrop of a band whose subject is the network (reach, data centers, latency, resilience), composed as a sibling under the band's copy inside a positioned, clipping ancestor.
- When a band is about one part of the network: frame it with `region`, a named region or any `{ longitude, latitude, zoom }`.
- When the same artwork has to read with more or less of the network lit, with named cities, or with a custom list of cities, from one component instead of separate exports.

## When not to use

- For a real node/edge diagram driven by data: use `flow-diagram`.
- For values by country or by point: use `map-chart`.
- As a wrapper around content. The layer is absolutely positioned and paints only itself; content is a sibling above it.

## Do

- Give the layer a positioned ancestor (`relative overflow-hidden`); it fills that box and nothing else.
- Never offset or resize the layer with utilities (`left-*`, `w-*`, `inset-*`). It always fills its positioned ancestor, and `position` + `fade` place the drawing inside that box, so a fade measures from the band's own edges.
- To make the drawing smaller or larger inside its box, set `scale` instead of resizing the layer; to nudge it or let it run off the band, set `offsetX` / `offsetY`.
- Keep `opacity` low (the default `0.4`) when copy sits over the landmass; the network keeps full strength so it still reads.
- For copy on one side of a band, park the drawing on the other side with `position` and fade it toward the copy (`position="right"` + `fade="left"`).
- Tune where a fade holds and ends with `--network-map-fade-start` / `--network-map-fade-end` only when the default stops do not fit, instead of adding masks.
- Use `globe` when the band is about reach (the whole network at a glance) and `map` when it needs every continent at once or sits in a wide, short band.
- Turn `labels` on only where the copy talks about places and the drawing is large enough to read them; labels that do not fit, collide or sit on the far side of the globe are skipped.
- Leave `animated` off by default; turn it on for the one band per page whose subject is the network.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `tilt` was removed: the NetworkMap globe keeps its own tilt; drop the prop.
- `longitude` was removed: set region to a named region or to { longitude, latitude, zoom } to face another part of the world.

## Related

- [registration-frame](registration-frame.md): the ruled box a network band usually sits in; it supplies the positioned, clipping ancestor.
- [map-chart](map-chart.md): the chart for data by location, on the same continents.
- [backdrop](backdrop.md): the site's ready-made band backdrops, two of which are a NetworkMap.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `projection` | `'map' \| 'globe'` | `'map'` | `map` lays the world flat; `globe` draws it as a sphere that turns into place. |
| `region` | `'world' \| 'atlantic' \| 'americas' \| 'north-america' \| 'latin-america' \| 'south-america' \| 'brazil' \| 'europe' \| 'africa' \| 'middle-east' \| 'asia' \| 'oceania' \| NetworkMapView` | `'world'` | A named region, or any `{ longitude, latitude, zoom }`, that the view centers and zooms to. |
| `density` | `'none' \| 'low' \| 'medium' \| 'high'` | `'medium'` | How much of the network is lit: `low` the hubs, `medium` adds the cities, `high` adds the field of edge locations; `none` draws the landmass alone. |
| `cities` | `NetworkMapCity[]` | `[]` | Cities drawn on top of the built-in ones; a city with a built-in name replaces it. |
| `replaceCities` | `boolean` | `false` | Draws only the cities given in `cities`, without the built-in list. |
| `labels` | `'none' \| 'hubs' \| 'all'` | `'none'` | Names drawn next to the cities: `hubs` names the hubs, `all` every city that fits. |
| `traffic` | `boolean` | `false` | Draws traffic: an arc from each hub to its two nearest hubs, with packets crossing them while `animated`. |
| `animated` | `boolean` | `false` | Plays the motion once when the drawing comes into view: the globe turns into place, the hubs pulse and packets cross the arcs, all settling within five seconds. Static when false or under reduced motion. |
| `duration` | `number` | `60` | Pace of the globe's turn into place: the seconds one full turn would take at its average speed. |
| `opacity` | `number` | `0.4` | Opacity of the landmass dots, from 0 to 1; the network stays at full strength. |
| `position` | `'center' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `'center'` | Where the drawing parks in the space the box leaves over. |
| `scale` | `number` | `0.85` | Size relative to the box; 1 fits it, below 1 shrinks it toward its position, above 1 lets it overflow. |
| `offsetX` | `number` | `0` | Horizontal shift as a fraction of the drawing's width; negative moves it left, positive right. |
| `offsetY` | `number` | `0` | Vertical shift as a fraction of the drawing's height; negative moves it up, positive down. |
| `fade` | `'none' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'edges' \| 'vignette'` | `'none'` | Fades the drawing out along an axis so it meets content without a hard edge. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- The root mirrors `data-projection`, `data-region` (the region name, or `custom` for a view object), `data-density` and `data-fade`; `data-fade` drives the mask that fades the layer out. `data-moving` is present only while the motion plays.
- The drawing is a `<canvas>` (`data-testid="<testid>__canvas"`) painted on mount, on resize, on a theme change and when a prop changes. The server renders the empty layer; nothing is drawn before the component mounts.
- Built-in network: 43 hubs and 56 cities across the Americas, Europe, Africa, the Middle East, Asia and Oceania, plus a field of 407 edge locations. `density` is cumulative: `low` the hubs, `medium` adds the cities, `high` adds the edge locations. `traffic` and `labels` follow what `density` lights.
- `cities` merges by name over the built-in list; `replaceCities` drops the built-in list. A `hub` draws a halo, carries traffic and is named first; a `city` is a smaller point.
- `region` centers the view on its longitude and latitude and magnifies it by its zoom. On `map`, `world` frames the whole landmass; on `globe`, it shows the Americas and the Atlantic. A named region's view is the same on both projections.
- `globe` hides the far side; dots, cities and labels fade toward the rim. `map` wraps the world at 180° from the view's center.
- `scale` sizes the drawing around the `position` anchor (the globe's diameter, or the whole world's width on the map, relative to the box); 0 or below falls back to `1`. `offsetX` / `offsetY` move it after that by a fraction of its own width / height.
- The landmass dots and edge locations behind a label are left out, so the name reads on the plain ground.

## Accessibility

- Decorative: the root is `aria-hidden="true"` and `pointer-events-none`; the network's claims, and the names of any labelled city, are carried by the band's copy, never by the artwork
- Keyboard map: none: the layer is not focusable and has no interactive parts
- Reduced motion: no motion plays; the settled frame is drawn at once, and motion stops at once if the preference turns on mid-play
- Pause, Stop, Hide (WCAG 2.2.2): with `animated`, every motion stops by itself within 4.8 s and rests on the static drawing, so the layer needs no pause control

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Types

#### Default

Use the default `map` projection to lay the whole world flat behind a band, here at medium density. The layer fills its nearest positioned ancestor, so the box it sits in is what gives it a size; `position` parks the drawing in the room `scale` leaves, and `offsetX` / `offsetY` shift it from there, past the box edge when large enough.

File: `examples/network-map/default.vue`

#### Globe

Use `projection="globe"` to draw the world as a sphere; it takes the same region, density, cities, labels and traffic as `map`. Here the view frames Latin America with its hubs named and traffic on.

File: `examples/network-map/globe.vue`

### Content

#### Densities

The whole scale side by side, to pick how much of the network to light. Levels are cumulative: `low` lights the hubs, `medium` adds the cities and `high` adds the field of edge locations between them. `none` draws the landmass alone.

File: `examples/network-map/densities.vue`

#### Cities

Use `cities` to show your own locations: it adds cities to the built-in list, and a city with a built-in name replaces it; `replaceCities` draws only yours. A `hub` pulses, carries traffic and is named first; a `city` is a smaller point. `labels` names the hubs or every city that fits.

File: `examples/network-map/cities.vue`

#### Traffic

Use `traffic` to show requests moving between hubs: it draws an arc from each hub to its two nearest hubs; while `animated`, packets cross them until the motion settles. Over the Atlantic at high density.

File: `examples/network-map/traffic.vue`

### Layout

#### Regions

Every named `region` side by side, to pick the view a band needs: the view centers and zooms on it. Pass `{ longitude, latitude, zoom }` instead for any other view.

File: `examples/network-map/regions.vue`

#### Fades

Every `fade` side by side, to pick the edge where the layer meets copy without a hard edge. `--network-map-fade-start` is where the fade still holds full ink and `--network-map-fade-end` is where it reaches zero, both set from the consumer’s class.

File: `examples/network-map/fades.vue`

### Behavior

#### Animated

Use `animated` on a hero or a feature band: when the drawing comes into view the globe turns into place, the hubs pulse and, with `traffic`, packets cross the arcs; everything settles within five seconds. Under reduced motion it draws the settled frame at once.

File: `examples/network-map/animated.vue`

### Compositions

#### Markdown

Use this in a docs page: `DocMarkdown` turns a `<NetworkMap>` tag into a real `NetworkMap`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component. `NetworkMap` is a background layer, so `DocMarkdown` sets it in a framed 2:1 box.

File: `examples/network-map/markdown.vue`
