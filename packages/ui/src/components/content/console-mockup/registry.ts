import type { Component } from 'vue'

import type { ConsoleMockupName } from './console-mockup.vue'

export type ConsoleMockupLoader = () => Promise<{ default: Component }>

const consoleMockupScreens = {
  'application-version': () => import('../../../assets/visuals/application-version-widget.vue'),
  'cli-terminal-deploy': () => import('../../../assets/visuals/cli-terminal-deploy-widget.vue'),
  'cli-terminal-staging': () => import('../../../assets/visuals/cli-terminal-staging-widget.vue'),
  'cli-terminal-start': () => import('../../../assets/visuals/cli-terminal-start-widget.vue'),
  'workload-create-template': () =>
    import('../../../assets/visuals/workload-create-template-widget.vue'),
  'workload-deploy-logs': () => import('../../../assets/visuals/workload-deploy-logs-widget.vue'),
  'workload-deployments': () => import('../../../assets/visuals/workload-deployments-widget.vue'),
  'workload-domains': () => import('../../../assets/visuals/workload-domains-widget.vue'),
  'workload-overview': () => import('../../../assets/visuals/workload-overview-widget.vue'),
  'workload-rollout-rows': () => import('../../../assets/visuals/workload-rollout-rows-widget.vue'),
  'workload-topology-chain': () =>
    import('../../../assets/visuals/workload-topology-chain-widget.vue'),
  'workload-topology': () => import('../../../assets/visuals/workload-topology-widget.vue'),
  'workload-topology-flow': () =>
    import('../../../assets/visuals/workload-topology-flow-widget.vue'),
  'workloads-list': () => import('../../../assets/visuals/workloads-list-widget.vue')
} satisfies Partial<Record<ConsoleMockupName, ConsoleMockupLoader>>

const consoleMockupFragments = {
  'ai-inference-function': () =>
    import('../../../assets/visuals/ai-inference-function-fragment.vue'),
  'ai-inference-model': () => import('../../../assets/visuals/ai-inference-model-fragment.vue'),
  'ai-inference-template': () =>
    import('../../../assets/visuals/ai-inference-template-fragment.vue'),
  'application-accelerator-cookie': () =>
    import('../../../assets/visuals/application-accelerator-cookie-fragment.vue'),
  'application-accelerator-method': () =>
    import('../../../assets/visuals/application-accelerator-method-fragment.vue'),
  'application-accelerator-query-string': () =>
    import('../../../assets/visuals/application-accelerator-query-string-fragment.vue'),
  'application-cache': () => import('../../../assets/visuals/application-cache-fragment.vue'),
  'application-function': () => import('../../../assets/visuals/application-function-fragment.vue'),
  'application-rule': () => import('../../../assets/visuals/application-rule-fragment.vue'),
  'applications-create-method': () =>
    import('../../../assets/visuals/applications-create-method-fragment.vue'),
  'applications-device-group': () =>
    import('../../../assets/visuals/applications-device-group-fragment.vue'),
  'applications-rule-phases': () =>
    import('../../../assets/visuals/applications-rule-phases-fragment.vue'),
  'bot-manager-metrics': () => import('../../../assets/visuals/bot-manager-metrics-fragment.vue'),
  'bot-manager-rule': () => import('../../../assets/visuals/bot-manager-rule-fragment.vue'),
  'bot-manager-traffic': () => import('../../../assets/visuals/bot-manager-traffic-fragment.vue'),
  'data-stream-connector': () =>
    import('../../../assets/visuals/data-stream-connector-fragment.vue'),
  'data-stream-sampling': () => import('../../../assets/visuals/data-stream-sampling-fragment.vue'),
  'data-stream-source': () => import('../../../assets/visuals/data-stream-source-fragment.vue'),
  'ddos-firewall-modules': () =>
    import('../../../assets/visuals/ddos-firewall-modules-fragment.vue'),
  'ddos-http-events': () => import('../../../assets/visuals/ddos-http-events-fragment.vue'),
  'ddos-requests-metric': () => import('../../../assets/visuals/ddos-requests-metric-fragment.vue'),
  'edge-dns-dnssec': () => import('../../../assets/visuals/edge-dns-dnssec-fragment.vue'),
  'edge-dns-nameserver': () => import('../../../assets/visuals/edge-dns-nameserver-fragment.vue'),
  'edge-dns-record': () => import('../../../assets/visuals/edge-dns-record-fragment.vue'),
  'environment-summary': () => import('../../../assets/visuals/environment-summary-fragment.vue'),
  'firewall-function': () => import('../../../assets/visuals/firewall-function-fragment.vue'),
  'firewall-modules': () => import('../../../assets/visuals/firewall-modules-fragment.vue'),
  'firewall-rules-order': () => import('../../../assets/visuals/firewall-rules-order-fragment.vue'),
  'function-code': () => import('../../../assets/visuals/function-code-fragment.vue'),
  'functions-start': () => import('../../../assets/visuals/functions-start-widget.vue'),
  'image-processor-events': () =>
    import('../../../assets/visuals/image-processor-events-fragment.vue'),
  'image-processor-module': () =>
    import('../../../assets/visuals/image-processor-module-fragment.vue'),
  'image-processor-rule': () => import('../../../assets/visuals/image-processor-rule-fragment.vue'),
  'kv-store-function': () => import('../../../assets/visuals/kv-store-function-fragment.vue'),
  'kv-store-key': () => import('../../../assets/visuals/kv-store-key-fragment.vue'),
  'kv-store-security-list': () =>
    import('../../../assets/visuals/kv-store-security-list-fragment.vue'),
  'load-balancer-address': () =>
    import('../../../assets/visuals/load-balancer-address-fragment.vue'),
  'load-balancer-method': () => import('../../../assets/visuals/load-balancer-method-fragment.vue'),
  'load-balancer-origins': () =>
    import('../../../assets/visuals/load-balancer-origins-fragment.vue'),
  'network-shield-ip-list': () =>
    import('../../../assets/visuals/network-shield-ip-list-fragment.vue'),
  'network-shield-lists': () => import('../../../assets/visuals/network-shield-lists-fragment.vue'),
  'network-shield-rule': () => import('../../../assets/visuals/network-shield-rule-fragment.vue'),
  'object-storage-access': () =>
    import('../../../assets/visuals/object-storage-access-fragment.vue'),
  'object-storage-browser': () =>
    import('../../../assets/visuals/object-storage-browser-fragment.vue'),
  'object-storage-buckets': () =>
    import('../../../assets/visuals/object-storage-buckets-fragment.vue'),
  'personal-tokens-list': () => import('../../../assets/visuals/personal-tokens-list-fragment.vue'),
  'real-time-events-filter': () =>
    import('../../../assets/visuals/real-time-events-filter-fragment.vue'),
  'real-time-events-log': () => import('../../../assets/visuals/real-time-events-log-fragment.vue'),
  'real-time-events-volume': () =>
    import('../../../assets/visuals/real-time-events-volume-fragment.vue'),
  'real-time-metrics-dashboard': () =>
    import('../../../assets/visuals/real-time-metrics-dashboard-fragment.vue'),
  'real-time-metrics-error-rate': () =>
    import('../../../assets/visuals/real-time-metrics-error-rate-fragment.vue'),
  'real-time-metrics-filter': () =>
    import('../../../assets/visuals/real-time-metrics-filter-fragment.vue'),
  'real-time-metrics-panel': () =>
    import('../../../assets/visuals/real-time-metrics-panel-fragment.vue'),
  'real-time-metrics-performance-score': () =>
    import('../../../assets/visuals/real-time-metrics-performance-score-fragment.vue'),
  'real-time-metrics-status-codes': () =>
    import('../../../assets/visuals/real-time-metrics-status-codes-fragment.vue'),
  'sql-database-query': () => import('../../../assets/visuals/sql-database-query-fragment.vue'),
  'sql-database-row': () => import('../../../assets/visuals/sql-database-row-fragment.vue'),
  'sql-database-table': () => import('../../../assets/visuals/sql-database-table-fragment.vue'),
  'sso-sign-in': () => import('../../../assets/visuals/sso-sign-in-fragment.vue'),
  'team-permissions': () => import('../../../assets/visuals/team-permissions-fragment.vue'),
  'variables-list': () => import('../../../assets/visuals/variables-list-fragment.vue'),
  'waf-allowed-rule': () => import('../../../assets/visuals/waf-allowed-rule-fragment.vue'),
  'waf-firewall-rule': () => import('../../../assets/visuals/waf-firewall-rule-fragment.vue'),
  'waf-threat': () => import('../../../assets/visuals/waf-threat-fragment.vue'),
  'workload-deploy': () => import('../../../assets/visuals/workload-deploy-fragment.vue'),
  'workload-domain': () => import('../../../assets/visuals/workload-domain-fragment.vue')
} satisfies Partial<Record<ConsoleMockupName, ConsoleMockupLoader>>

export const productWidgets: Record<ConsoleMockupName, ConsoleMockupLoader> = {
  ...consoleMockupScreens,
  ...consoleMockupFragments
}

const isRegistered = (name: string): name is ConsoleMockupName =>
  Object.hasOwn(productWidgets, name)

export const resolveConsoleMockup = (name: string): ConsoleMockupLoader | null =>
  isRegistered(name) ? productWidgets[name] : null
