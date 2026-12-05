# Product visuals

> The official product visuals: small, animated mocks of an Azion Console screen or fragment, built from real Azion UI components and sample data, that a marketing band or a feature card shows next to its claim.

Pass the name to `ConsoleMockup` (`name`) or to a section that shows one (`widget` on a `FeatureWidgetsSection` item). A `screen` is a full console page; a `fragment` is the one part of a screen a sentence talks about.

70 names. These are the only values the components accept. An unknown name renders nothing and warns in the console. The MCP tool `list_assets({ kind: "productVisuals" })` returns the same list (with a `query` to filter), and `catalog.json#assets.productVisuals` points at it as data.

Used by: [CliTerminalSection](../components/cli-terminal-section.md), [ConsoleMockup](../components/console-mockup.md), [DocMarkdown](../components/doc-markdown.md), [FeatureScrollSection](../components/feature-scroll-section.md), [FeatureTabsSection](../components/feature-tabs-section.md), [FeatureWidgetsSection](../components/feature-widgets-section.md), [GenerativeView](../components/generative-view.md), [MediaSplitSection](../components/media-split-section.md), [MediaSplitStackSection](../components/media-split-stack-section.md), [SitePage](../components/site-page.md).

## Usage

```vue
<script setup>
  import ConsoleMockup from '@aziontech/ui/console-mockup'
</script>

<template>
  <ConsoleMockup name="function-code" />
</template>
```

## Names

| Name | Product | Type |
| --- | --- | --- |
| `ai-inference-function` | ai-inference | fragment |
| `ai-inference-model` | ai-inference | fragment |
| `ai-inference-template` | ai-inference | fragment |
| `application-accelerator-cookie` | application-accelerator | fragment |
| `application-accelerator-method` | application-accelerator | fragment |
| `application-accelerator-query-string` | application-accelerator | fragment |
| `application-cache` | applications | fragment |
| `application-function` | applications | fragment |
| `application-rule` | applications | fragment |
| `application-version` | applications | screen |
| `applications-create-method` | applications | fragment |
| `applications-device-group` | applications | fragment |
| `applications-rule-phases` | applications | fragment |
| `bot-manager-metrics` | bot-manager | fragment |
| `bot-manager-rule` | bot-manager | fragment |
| `bot-manager-traffic` | bot-manager | fragment |
| `cli-terminal-deploy` | cli | screen |
| `cli-terminal-start` | cli | screen |
| `data-stream-connector` | data-stream | fragment |
| `data-stream-sampling` | data-stream | fragment |
| `data-stream-source` | data-stream | fragment |
| `ddos-firewall-modules` | ddos-protection | fragment |
| `ddos-http-events` | ddos-protection | fragment |
| `ddos-requests-metric` | ddos-protection | fragment |
| `edge-dns-dnssec` | edge-dns | fragment |
| `edge-dns-nameserver` | edge-dns | fragment |
| `edge-dns-record` | edge-dns | fragment |
| `firewall-function` | firewall | fragment |
| `firewall-modules` | firewall | fragment |
| `firewall-rules-order` | firewall | fragment |
| `function-code` | functions | fragment |
| `functions-start` | functions | fragment |
| `image-processor-events` | image-processor | fragment |
| `image-processor-module` | image-processor | fragment |
| `image-processor-rule` | image-processor | fragment |
| `kv-store-function` | kv-store | fragment |
| `kv-store-key` | kv-store | fragment |
| `kv-store-security-list` | kv-store | fragment |
| `load-balancer-address` | load-balancer | fragment |
| `load-balancer-method` | load-balancer | fragment |
| `load-balancer-origins` | load-balancer | fragment |
| `network-shield-ip-list` | network-shield | fragment |
| `network-shield-lists` | network-shield | fragment |
| `network-shield-rule` | network-shield | fragment |
| `object-storage-access` | object-storage | fragment |
| `object-storage-browser` | object-storage | fragment |
| `object-storage-buckets` | object-storage | fragment |
| `real-time-events-filter` | real-time-events | fragment |
| `real-time-events-log` | real-time-events | fragment |
| `real-time-events-volume` | real-time-events | fragment |
| `real-time-metrics-dashboard` | real-time-metrics | fragment |
| `real-time-metrics-filter` | real-time-metrics | fragment |
| `real-time-metrics-panel` | real-time-metrics | fragment |
| `sql-database-query` | sql-database | fragment |
| `sql-database-row` | sql-database | fragment |
| `sql-database-table` | sql-database | fragment |
| `waf-allowed-rule` | web-application-firewall | fragment |
| `waf-firewall-rule` | web-application-firewall | fragment |
| `waf-threat` | web-application-firewall | fragment |
| `workload-deploy` | workloads | fragment |
| `workload-deploy-logs` | workloads | screen |
| `workload-deployments` | workloads | screen |
| `workload-domain` | workloads | fragment |
| `workload-domains` | workloads | screen |
| `workload-overview` | workloads | screen |
| `workload-rollout-rows` | workloads | screen |
| `workload-topology` | workloads | screen |
| `workload-topology-chain` | workloads | screen |
| `workload-topology-flow` | workloads | screen |
| `workloads-list` | workloads | screen |
