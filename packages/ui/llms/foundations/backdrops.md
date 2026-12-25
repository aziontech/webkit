# Backdrops

> The ambient layers that sit behind content: the `Texture` patterns, the dotted world map (`NetworkMap`) and the globe.

A backdrop sits behind words only, never behind a chart, a diagram or a stat. Use them through `Backdrop` (`kind`), `Texture` (`variant`) or `NetworkMap`.

7 names. These are the only values the components accept. An unknown variant falls back to the component default. The MCP tool `list_assets({ kind: "backdrops" })` returns the same list (with a `query` to filter), and `catalog.json#assets.backdrops` points at it as data.

Used by: [ArchitectureTabsSection](../components/architecture-tabs-section.md), [Backdrop](../components/backdrop.md), [CliTerminalSection](../components/cli-terminal-section.md), [ClosingCallToActionSection](../components/closing-call-to-action-section.md), [ComplianceLogosSection](../components/compliance-logos-section.md), [ConsoleMockup](../components/console-mockup.md), [ConsoleShowcaseSection](../components/console-showcase-section.md), [DocAgentCard](../components/doc-agent-card.md), [DocMarkdown](../components/doc-markdown.md), [FeatureScrollSection](../components/feature-scroll-section.md), [FeatureTabsSection](../components/feature-tabs-section.md), [FeatureTilesSection](../components/feature-tiles-section.md), [FeatureWidgetsSection](../components/feature-widgets-section.md), [GenerativeView](../components/generative-view.md), [Hero](../components/hero.md), [HeroFormSection](../components/hero-form-section.md), [HeroSection](../components/hero-section.md), [MapChart](../components/map-chart.md), [MediaScroll](../components/media-scroll.md), [MediaSplit](../components/media-split.md), [MediaSplitSection](../components/media-split-section.md), [MediaSplitStackSection](../components/media-split-stack-section.md), [MediaTabs](../components/media-tabs.md), [NetworkMap](../components/network-map.md), [NetworkSection](../components/network-section.md), [NewsletterSection](../components/newsletter-section.md), [ProcessScrollSection](../components/process-scroll-section.md), [SitePage](../components/site-page.md), [Spacer](../components/spacer.md), [TemplateGallerySection](../components/template-gallery-section.md), [Texture](../components/texture.md).

## Usage

```vue
<script setup>
  import Texture from '@aziontech/ui/texture'
  import NetworkMap from '@aziontech/ui/network-map'
</script>

<template>
  <Texture variant="dots" />
  <NetworkMap />
</template>
```

## Names

| Name | Component | Description |
| --- | --- | --- |
| `texture-dots` | `Texture` (`variant="dots"`) | Sparse or dense dots behind a hero, a call to action or a newsletter band |
| `texture-grid` | `Texture` (`variant="grid"`) | A fine grid behind content |
| `texture-lines` | `Texture` (`variant="lines"`) | Fine parallel lines |
| `texture-dither` | `Texture` (`variant="dither"`) | A dithered field that fades out |
| `texture-pixelate` | `Texture` (`variant="pixelate"`) | A pixelated field that fades out |
| `network-map` | `NetworkMap` | The dotted world map with the Azion network, full-bleed and decorative |
| `network-globe` | `NetworkMap` | The dotted globe with the Azion network, turning into place once |
