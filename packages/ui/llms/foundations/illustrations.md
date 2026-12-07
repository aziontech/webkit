# Illustrations

> Deprecated: the product illustration scenes, drawn into the page as inline SVG and repainted from the theme.

Do not add new ones or put them on new pages: show a screen with a product visual (`ConsoleMockup`) and a concept with a diagram (`Diagram`). The names still render so existing page data keeps working, and each moves to a product visual as one is built (`replacedBy`). Pass the name to `Illustration` (`name`) or to a section that shows one (`illustration`).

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
| `ai-applications` | 592x300 |  | Deprecated. |
| `ai-gateway` | 272x295 |  | Deprecated. |
| `ai-gateway-horizontal-hub` | 592x300 | Three apps call one AI Gateway, which routes to a primary provider and keeps two fallbacks and a self-hosted model ready | Deprecated. |
| `api-endpoints` | 960x487 |  | Deprecated. |
| `automate-threat-mitigation` | 592x300 |  | Deprecated. |
| `azion-highlight` | 170x128 |  | Deprecated. |
| `azion-rest-api` | 366x176 |  | Deprecated. |
| `azion-to-akamai` | 592x300 |  | Deprecated. |
| `azion-to-aws` | 592x300 |  | Deprecated. |
| `azion-to-cloudflare` | 592x300 |  | Deprecated. |
| `azion-to-commerce-tiles` | 592x300 |  | Deprecated. |
| `azion-to-fastly` | 592x300 |  | Deprecated. |
| `azion-to-vercel` | 592x300 |  | Deprecated. |
| `branches` | 170x128 |  | Deprecated. |
| `build-applications` | 592x300 |  | Deprecated. |
| `chat-and-headset-tiles` | 230x154 |  | Deprecated. |
| `combine-data-and-vector-search` | 592x300 |  | Deprecated. |
| `content-and-media-delivery` | 583x296 |  | Deprecated. |
| `content-and-media-delivery-globe` | 625x317 |  | Deprecated. |
| `custom-allowed-rules` | 592x300 |  | Deprecated. |
| `custom-rules-mitigation` | 592x300 |  | Deprecated. |
| `data-stream-destinations-map` | 592x300 |  | Deprecated. |
| `ddos-protection` | 186x286 |  | Deprecated. |
| `deploy-secure-mcp-server` | 592x300 |  | Deprecated. |
| `detect-and-classify` | 592x300 |  | Deprecated. |
| `distributed-apis` | 592x300 |  | Deprecated. |
| `distributed-apis-tile` | 414x148 |  | Deprecated. |
| `dns-protection` | 592x300 |  | Deprecated. |
| `edge-dns-nearest-answer` | 592x300 | A resolver asks for shop.example.com and the nearest Edge DNS location answers with the A record in 4 ms | Deprecated. |
| `edge-pulse-latency-beacons` | 592x300 | Edge Pulse in a browser measures three locations, picks the fastest at 18 ms and charts p95 latency falling | Deprecated. |
| `fastest-path-to-live-website` | 592x300 |  | Deprecated. |
| `global-network` | 592x300 |  | Deprecated. |
| `globe-with-durable-object-home` | 592x300 | Clients around the globe reach one durable object, room-42, which keeps its state in a single home location | Deprecated. |
| `globe-with-sql-nodes` | 592x300 |  | Deprecated. |
| `implement-api-gateway-security` | 592x300 |  | Deprecated. |
| `improve-application-performance-and-reliability` | 592x300 |  | Deprecated: use the product visual `real-time-metrics-performance-score`. |
| `infrastructure-as-code` | 667x338 |  | Deprecated. |
| `intent-to-policy` | 592x300 |  | Deprecated. |
| `kv-store-replicated-keys` | 592x300 | A KV Store of session keys with one write copied to four regions | Deprecated. |
| `live-debugging` | 592x300 |  | Deprecated. |
| `load-balancer-weighted-origins` | 592x300 | Load Balancer sends 60% of traffic to origin-a, 40% to origin-b and none to the unhealthy origin-c | Deprecated. |
| `low-latency` | 592x300 |  | Deprecated. |
| `media-streaming-viewer-dot-map` | 592x300 | One live stream fans out across the world map to viewers on every continent | Deprecated. |
| `mitigation-actions` | 592x300 |  | Deprecated. |
| `modern-frontends` | 592x300 |  | Deprecated. |
| `multi-format-optimization-with-automatic-detection` | 592x300 |  | Deprecated. |
| `network-lists-rules-engine` | 592x300 |  | Deprecated. |
| `network-shield-allow-deny-lists` | 592x300 | Network Shield lets addresses on the allow list through to the workload and stops the ones on the deny list | Deprecated. |
| `no-idle-no-waste` | 230x154 |  | Deprecated. |
| `object-storage-bucket-objects` | 592x300 | A file is uploaded into the site-assets bucket and its objects are served nearby | Deprecated. |
| `personal-tokens` | 170x128 |  | Deprecated. |
| `preview` | 592x300 |  | Deprecated. |
| `profiles-per-application` | 592x300 |  | Deprecated. |
| `programmable-security` | 592x300 |  | Deprecated. |
| `protect-financial-applications` | 592x300 |  | Deprecated. |
| `quick-start-with-templates` | 360x165 |  | Deprecated. |
| `read-at-the-edge` | 592x300 |  | Deprecated. |
| `real-time-metrics-error-rate` | 366x193 |  | Deprecated: use the product visual `real-time-metrics-error-rate`. |
| `real-time-metrics-status-codes` | 366x250 |  | Deprecated: use the product visual `real-time-metrics-status-codes`. |
| `replicated-reads` | 592x300 |  | Deprecated. |
| `reputation-rings-hub` | 592x300 |  | Deprecated. |
| `request-inspection` | 754x382 |  | Deprecated. |
| `retail-application-modernization` | 592x300 |  | Deprecated. |
| `runtime` | 592x300 |  | Deprecated. |
| `secure-internet-access-allow-and-block` | 592x300 | Office, remote and branch users reach the web through Secure Internet Access, which allows two sites and blocks malware | Deprecated. |
| `sql-sdk-code-cards` | 592x300 |  | Deprecated. |
| `traffic-and-cost-bar-chart` | 230x154 |  | Deprecated. |
| `url-based-transformations-without-api-complexity` | 592x300 |  | Deprecated. |
| `usage-chart` | 170x128 |  | Deprecated. |
| `waf-threat-families-panel` | 592x300 |  | Deprecated. |
