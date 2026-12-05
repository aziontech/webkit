# Illustrations

> The official product illustration scenes, drawn into the page as inline SVG and repainted from the theme.

Pass the name to `Illustration` (`name`) or to a section that shows one (`illustration`).

70 names. These are the only values the components accept. An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console. The MCP tool `list_assets({ kind: "illustrations" })` returns the same list (with a `query` to filter), and `catalog.json#assets.illustrations` points at it as data.

Used by: [DocMarkdown](../components/doc-markdown.md), [FeatureScrollSection](../components/feature-scroll-section.md), [FeatureTabsSection](../components/feature-tabs-section.md), [FeatureTilesSection](../components/feature-tiles-section.md), [FeatureWidgetsSection](../components/feature-widgets-section.md), [GenerativeView](../components/generative-view.md), [HeroSection](../components/hero-section.md), [Illustration](../components/illustration.md), [MediaSplitSection](../components/media-split-section.md), [MediaSplitStackSection](../components/media-split-stack-section.md), [SitePage](../components/site-page.md).

## Usage

```vue
<script setup>
  import Illustration from '@aziontech/ui/illustration'
</script>

<template>
  <Illustration name="ddos-protection" />
</template>
```

## Names

| Name | Canvas | Draws | Status |
| --- | --- | --- | --- |
| `ai-applications` | 592x300 |  |  |
| `ai-gateway` | 272x295 |  |  |
| `ai-gateway-horizontal-hub` | 592x300 | Three apps call one AI Gateway, which routes to a primary provider and keeps two fallbacks and a self-hosted model ready |  |
| `api-endpoints` | 960x487 |  |  |
| `automate-threat-mitigation` | 592x300 |  |  |
| `azion-highlight` | 170x128 |  |  |
| `azion-rest-api` | 366x176 |  |  |
| `azion-to-akamai` | 592x300 |  |  |
| `azion-to-aws` | 592x300 |  |  |
| `azion-to-cloudflare` | 592x300 |  |  |
| `azion-to-commerce-tiles` | 592x300 |  |  |
| `azion-to-fastly` | 592x300 |  |  |
| `azion-to-vercel` | 592x300 |  |  |
| `branches` | 170x128 |  |  |
| `build-applications` | 592x300 |  |  |
| `chat-and-headset-tiles` | 230x154 |  |  |
| `combine-data-and-vector-search` | 592x300 |  |  |
| `content-and-media-delivery` | 583x296 |  |  |
| `content-and-media-delivery-globe` | 625x317 |  |  |
| `custom-allowed-rules` | 592x300 |  |  |
| `custom-rules-mitigation` | 592x300 |  |  |
| `data-stream-destinations-map` | 592x300 |  |  |
| `ddos-protection` | 186x286 |  |  |
| `deploy-secure-mcp-server` | 592x300 |  |  |
| `detect-and-classify` | 592x300 |  |  |
| `distributed-apis` | 592x300 |  |  |
| `distributed-apis-tile` | 414x148 |  |  |
| `dns-protection` | 592x300 |  |  |
| `edge-dns-nearest-answer` | 592x300 | A resolver asks for shop.example.com and the nearest Edge DNS location answers with the A record in 4 ms |  |
| `edge-pulse-latency-beacons` | 592x300 | Edge Pulse in a browser measures three locations, picks the fastest at 18 ms and charts p95 latency falling |  |
| `fastest-path-to-live-website` | 592x300 |  |  |
| `global-network` | 592x300 |  |  |
| `globe-with-durable-object-home` | 592x300 | Clients around the globe reach one durable object, room-42, which keeps its state in a single home location |  |
| `globe-with-sql-nodes` | 592x300 |  |  |
| `implement-api-gateway-security` | 592x300 |  |  |
| `improve-application-performance-and-reliability` | 592x300 |  |  |
| `infrastructure-as-code` | 667x338 |  |  |
| `intent-to-policy` | 592x300 |  |  |
| `kv-store-replicated-keys` | 592x300 | A KV Store of session keys with one write copied to four regions |  |
| `live-debugging` | 592x300 |  |  |
| `load-balancer-weighted-origins` | 592x300 | Load Balancer sends 60% of traffic to origin-a, 40% to origin-b and none to the unhealthy origin-c |  |
| `low-latency` | 592x300 |  |  |
| `media-streaming-viewer-dot-map` | 592x300 | One live stream fans out across the world map to viewers on every continent |  |
| `mitigation-actions` | 592x300 |  |  |
| `modern-frontends` | 592x300 |  |  |
| `multi-format-optimization-with-automatic-detection` | 592x300 |  |  |
| `network-lists-rules-engine` | 592x300 |  |  |
| `network-shield-allow-deny-lists` | 592x300 | Network Shield lets addresses on the allow list through to the workload and stops the ones on the deny list |  |
| `no-idle-no-waste` | 230x154 |  |  |
| `object-storage-bucket-objects` | 592x300 | A file is uploaded into the site-assets bucket and its objects are served nearby |  |
| `personal-tokens` | 170x128 |  |  |
| `preview` | 592x300 |  |  |
| `profiles-per-application` | 592x300 |  |  |
| `programmable-security` | 592x300 |  |  |
| `protect-financial-applications` | 592x300 |  |  |
| `quick-start-with-templates` | 360x165 |  |  |
| `read-at-the-edge` | 592x300 |  |  |
| `real-time-metrics-error-rate` | 366x193 |  |  |
| `real-time-metrics-status-codes` | 366x250 |  |  |
| `replicated-reads` | 592x300 |  |  |
| `reputation-rings-hub` | 592x300 |  |  |
| `request-inspection` | 754x382 |  |  |
| `retail-application-modernization` | 592x300 |  |  |
| `runtime` | 592x300 |  |  |
| `secure-internet-access-allow-and-block` | 592x300 | Office, remote and branch users reach the web through Secure Internet Access, which allows two sites and blocks malware |  |
| `sql-sdk-code-cards` | 592x300 |  |  |
| `traffic-and-cost-bar-chart` | 230x154 |  |  |
| `url-based-transformations-without-api-complexity` | 592x300 |  |  |
| `usage-chart` | 170x128 |  |  |
| `waf-threat-families-panel` | 592x300 |  |  |
