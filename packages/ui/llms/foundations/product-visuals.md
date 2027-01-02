# Product visuals

> The official product visuals: small, animated mocks of an Azion Console screen or fragment, built from real Azion UI components and sample data, that a marketing band or a feature card shows next to its claim.

Pass the name to `ConsoleMockup` (`name`) or to a section that shows one (`widget` on a `FeatureWidgetsSection` item). A `screen` is a full console page; a `fragment` is the one part of a screen a sentence talks about.

80 names. These are the only values the components accept. An unknown name renders nothing and warns in the console. The MCP tool `list_assets({ kind: "productVisuals" })` returns the same list (with a `query` to filter), and `catalog.json#assets.productVisuals` points at it as data.

Used by: [CliTerminalSection](../components/cli-terminal-section.md), [ConsoleMockup](../components/console-mockup.md), [DocMarkdown](../components/doc-markdown.md), [FeatureScrollSection](../components/feature-scroll-section.md), [FeatureTabsSection](../components/feature-tabs-section.md), [FeatureTilesSection](../components/feature-tiles-section.md), [FeatureWidgetsSection](../components/feature-widgets-section.md), [GenerativeView](../components/generative-view.md), [MediaSplitSection](../components/media-split-section.md), [MediaSplitStackSection](../components/media-split-stack-section.md), [SitePage](../components/site-page.md).

## Usage

```vue
<script setup>
  import ConsoleMockup from '@aziontech/ui/console-mockup'
</script>

<template>
  <ConsoleMockup name="waf-threat" />
  <ConsoleMockup name="waf-threat" motion="still" />
</template>
```

## Names

| Name | Category | Product | Type |
| --- | --- | --- | --- |
| `ai-inference-function` | ai | ai-inference | fragment |
| `ai-inference-model` | ai | ai-inference | fragment |
| `ai-inference-template` | ai | ai-inference | fragment |
| `application-accelerator-cookie` | applications | application-accelerator | fragment |
| `application-accelerator-method` | applications | application-accelerator | fragment |
| `application-accelerator-query-string` | applications | application-accelerator | fragment |
| `application-cache` | applications | applications | fragment |
| `application-function` | applications | applications | fragment |
| `application-rule` | applications | applications | fragment |
| `application-version` | applications | applications | screen |
| `applications-create-method` | applications | applications | fragment |
| `applications-device-group` | applications | applications | fragment |
| `applications-rule-phases` | applications | applications | fragment |
| `bot-manager-metrics` | firewall | bot-manager | fragment |
| `bot-manager-rule` | firewall | bot-manager | fragment |
| `bot-manager-traffic` | firewall | bot-manager | fragment |
| `cli-terminal-deploy` | platform | cli | screen |
| `cli-terminal-staging` | platform | cli | screen |
| `cli-terminal-start` | platform | cli | screen |
| `data-stream-connector` | events | data-stream | fragment |
| `data-stream-sampling` | events | data-stream | fragment |
| `data-stream-source` | events | data-stream | fragment |
| `ddos-firewall-modules` | firewall | ddos-protection | fragment |
| `ddos-http-events` | firewall | ddos-protection | fragment |
| `ddos-requests-metric` | firewall | ddos-protection | fragment |
| `edge-dns-dnssec` | dns | edge-dns | fragment |
| `edge-dns-nameserver` | dns | edge-dns | fragment |
| `edge-dns-record` | dns | edge-dns | fragment |
| `environment-summary` | platform | platform | fragment |
| `firewall-function` | firewall | firewall | fragment |
| `firewall-modules` | firewall | firewall | fragment |
| `firewall-rules-order` | firewall | firewall | fragment |
| `function-code` | functions | functions | fragment |
| `functions-start` | functions | functions | fragment |
| `image-processor-events` | applications | image-processor | fragment |
| `image-processor-module` | applications | image-processor | fragment |
| `image-processor-rule` | applications | image-processor | fragment |
| `kv-store-function` | storage | kv-store | fragment |
| `kv-store-key` | storage | kv-store | fragment |
| `kv-store-security-list` | storage | kv-store | fragment |
| `load-balancer-address` | applications | load-balancer | fragment |
| `load-balancer-method` | applications | load-balancer | fragment |
| `load-balancer-origins` | applications | load-balancer | fragment |
| `network-shield-ip-list` | firewall | network-shield | fragment |
| `network-shield-lists` | firewall | network-shield | fragment |
| `network-shield-rule` | firewall | network-shield | fragment |
| `object-storage-access` | storage | object-storage | fragment |
| `object-storage-browser` | storage | object-storage | fragment |
| `object-storage-buckets` | storage | object-storage | fragment |
| `personal-tokens-list` | platform | platform | fragment |
| `real-time-events-filter` | events | real-time-events | fragment |
| `real-time-events-log` | events | real-time-events | fragment |
| `real-time-events-volume` | events | real-time-events | fragment |
| `real-time-metrics-dashboard` | metrics | real-time-metrics | fragment |
| `real-time-metrics-error-rate` | metrics | real-time-metrics | fragment |
| `real-time-metrics-filter` | metrics | real-time-metrics | fragment |
| `real-time-metrics-panel` | metrics | real-time-metrics | fragment |
| `real-time-metrics-performance-score` | metrics | real-time-metrics | fragment |
| `real-time-metrics-status-codes` | metrics | real-time-metrics | fragment |
| `sql-database-query` | storage | sql-database | fragment |
| `sql-database-row` | storage | sql-database | fragment |
| `sql-database-table` | storage | sql-database | fragment |
| `sso-sign-in` | platform | platform | fragment |
| `team-permissions` | platform | platform | fragment |
| `variables-list` | platform | platform | fragment |
| `waf-allowed-rule` | firewall | web-application-firewall | fragment |
| `waf-firewall-rule` | firewall | web-application-firewall | fragment |
| `waf-threat` | firewall | web-application-firewall | fragment |
| `workload-create-template` | workloads | workloads | screen |
| `workload-deploy` | workloads | workloads | fragment |
| `workload-deploy-logs` | workloads | workloads | screen |
| `workload-deployments` | workloads | workloads | screen |
| `workload-domain` | workloads | workloads | fragment |
| `workload-domains` | workloads | workloads | screen |
| `workload-overview` | workloads | workloads | screen |
| `workload-rollout-rows` | workloads | workloads | screen |
| `workload-topology` | workloads | workloads | screen |
| `workload-topology-chain` | workloads | workloads | screen |
| `workload-topology-flow` | workloads | workloads | screen |
| `workloads-list` | workloads | workloads | screen |
