# Scenes

> The large, choreographed product compositions: a whole console page, a trace or the runtime hero, playing a scripted sequence of moves.

Each scene is its own component under `@aziontech/ui/assets/<name>`; a site section names it in its scene slot or in page data (`component`).

4 names. These are the only values the components accept. An unknown scene name in page data draws nothing. The MCP tool `list_assets({ kind: "scenes" })` returns the same list (with a `query` to filter), and `catalog.json#assets.scenes` points at it as data.

Used by: [FeatureScrollSection](../components/feature-scroll-section.md), [FeatureTabsSection](../components/feature-tabs-section.md), [FeatureWidgetsSection](../components/feature-widgets-section.md), [GenerativeView](../components/generative-view.md), [MediaSplitSection](../components/media-split-section.md), [MediaSplitStackSection](../components/media-split-stack-section.md), [SitePage](../components/site-page.md).

## Usage

```vue
<script setup>
  import ConsoleApplicationScene from '@aziontech/ui/assets/console-application-scene'
</script>

<template>
  <ConsoleApplicationScene tab="rules-engine" active />
</template>
```

## Names

| Name | Component | Description |
| --- | --- | --- |
| `console-application-scene` | `ConsoleApplicationScene` | The console Application page for a chosen tab: plays the page, then opens the create drawer on list tabs or raises the save bar on form tabs |
| `console-trace-scene` | `ConsoleTraceScene` | A request trace: the flow diagram, the run trace and its logs, revealed step by step |
| `runtime-api-scene` | `FunctionsHeroCanvas` | The Functions hero: the runtime API cloud drawn on scroll |
| `brand-globe-scene` | `BrandGlobeScene` | The brand globe with the network points, for a hero or a closing band |
