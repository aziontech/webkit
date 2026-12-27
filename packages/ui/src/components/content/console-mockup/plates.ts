import type { Component } from 'vue'

import type { MessageKey } from '../../../i18n/types'
import type { ConsoleMockupName } from './console-mockup.vue'
import type { ConsoleMockupShellVariant } from './parts/console-mockup-shell.vue'
import ConsoleMockupPlate from './parts/widget-plate.vue'

export interface ConsoleMockupPlating {
  /** How the fragment is plated when the host leaves variant unset. */
  variant: ConsoleMockupShellVariant
  /** Catalog key of the module label on the console bar of the window a framed fragment is drawn in. */
  title: MessageKey
}

const consoleMockupPlates = {
  'ai-inference-function': { variant: 'bare', title: 'consoleMockup.aiInference' },
  'ai-inference-model': { variant: 'bare', title: 'consoleMockup.aiInference' },
  'ai-inference-template': { variant: 'bare', title: 'consoleMockup.aiInference' },
  'application-accelerator-cookie': {
    variant: 'bare',
    title: 'consoleMockup.applicationAccelerator'
  },
  'application-accelerator-method': {
    variant: 'bare',
    title: 'consoleMockup.applicationAccelerator'
  },
  'application-accelerator-query-string': {
    variant: 'bare',
    title: 'consoleMockup.applicationAccelerator'
  },
  'application-cache': { variant: 'window', title: 'consoleMockup.applications' },
  'application-function': { variant: 'bare', title: 'consoleMockup.applications' },
  'application-rule': { variant: 'window', title: 'consoleMockup.applications' },
  'applications-create-method': { variant: 'bare', title: 'consoleMockup.applications' },
  'applications-device-group': { variant: 'window', title: 'consoleMockup.applications' },
  'applications-rule-phases': { variant: 'bare', title: 'consoleMockup.applications' },
  'bot-manager-metrics': { variant: 'bare', title: 'consoleMockup.botManager' },
  'bot-manager-rule': { variant: 'window', title: 'consoleMockup.botManager' },
  'bot-manager-traffic': { variant: 'bare', title: 'consoleMockup.botManager' },
  'data-stream-connector': { variant: 'window', title: 'consoleMockup.dataStream' },
  'data-stream-sampling': { variant: 'window', title: 'consoleMockup.dataStream' },
  'data-stream-source': { variant: 'window', title: 'consoleMockup.dataStream' },
  'ddos-firewall-modules': { variant: 'bare', title: 'consoleMockup.ddosProtection' },
  'ddos-http-events': { variant: 'bare', title: 'consoleMockup.ddosProtection' },
  'ddos-requests-metric': { variant: 'bare', title: 'consoleMockup.ddosProtection' },
  'edge-dns-dnssec': { variant: 'window', title: 'consoleMockup.edgeDns' },
  'edge-dns-nameserver': { variant: 'window', title: 'consoleMockup.edgeDns' },
  'edge-dns-record': { variant: 'window', title: 'consoleMockup.edgeDns' },
  'environment-summary': { variant: 'bare', title: 'consoleMockup.environment' },
  'firewall-function': { variant: 'window', title: 'consoleMockup.firewall' },
  'firewall-modules': { variant: 'bare', title: 'consoleMockup.firewall' },
  'firewall-rules-order': { variant: 'window', title: 'consoleMockup.firewall' },
  'image-processor-events': { variant: 'window', title: 'consoleMockup.imageProcessor' },
  'image-processor-module': { variant: 'bare', title: 'consoleMockup.imageProcessor' },
  'image-processor-rule': { variant: 'window', title: 'consoleMockup.imageProcessor' },
  'kv-store-function': { variant: 'bare', title: 'consoleMockup.kvStore' },
  'kv-store-key': { variant: 'window', title: 'consoleMockup.kvStore' },
  'kv-store-security-list': { variant: 'bare', title: 'consoleMockup.kvStore' },
  'load-balancer-address': { variant: 'bare', title: 'consoleMockup.loadBalancer' },
  'load-balancer-method': { variant: 'window', title: 'consoleMockup.loadBalancer' },
  'load-balancer-origins': { variant: 'bare', title: 'consoleMockup.loadBalancer' },
  'network-shield-ip-list': { variant: 'window', title: 'consoleMockup.networkShield' },
  'network-shield-lists': { variant: 'bare', title: 'consoleMockup.networkShield' },
  'network-shield-rule': { variant: 'window', title: 'consoleMockup.networkShield' },
  'object-storage-access': { variant: 'window', title: 'consoleMockup.objectStorage' },
  'object-storage-browser': { variant: 'bare', title: 'consoleMockup.objectStorage' },
  'object-storage-buckets': { variant: 'bare', title: 'consoleMockup.objectStorage' },
  'personal-tokens-list': { variant: 'bare', title: 'consoleMockup.personalTokens' },
  'real-time-events-filter': { variant: 'window', title: 'consoleMockup.realTimeEvents' },
  'real-time-events-log': { variant: 'window', title: 'consoleMockup.realTimeEvents' },
  'real-time-events-volume': { variant: 'window', title: 'consoleMockup.realTimeEvents' },
  'real-time-metrics-dashboard': { variant: 'window', title: 'consoleMockup.realTimeMetrics' },
  'real-time-metrics-error-rate': { variant: 'bare', title: 'consoleMockup.realTimeMetrics' },
  'real-time-metrics-filter': { variant: 'bare', title: 'consoleMockup.realTimeMetrics' },
  'real-time-metrics-panel': { variant: 'bare', title: 'consoleMockup.realTimeMetrics' },
  'real-time-metrics-performance-score': {
    variant: 'bare',
    title: 'consoleMockup.realTimeMetrics'
  },
  'real-time-metrics-status-codes': { variant: 'bare', title: 'consoleMockup.realTimeMetrics' },
  'sql-database-query': { variant: 'bare', title: 'consoleMockup.sqlDatabase' },
  'sql-database-row': { variant: 'bare', title: 'consoleMockup.sqlDatabase' },
  'sql-database-table': { variant: 'bare', title: 'consoleMockup.sqlDatabase' },
  'sso-sign-in': { variant: 'bare', title: 'consoleMockup.securityAndAccess' },
  'team-permissions': { variant: 'bare', title: 'consoleMockup.teamsAndPermissions' },
  'variables-list': { variant: 'bare', title: 'consoleMockup.variables' },
  'waf-allowed-rule': { variant: 'window', title: 'consoleMockup.waf' },
  'waf-firewall-rule': { variant: 'window', title: 'consoleMockup.waf' },
  'waf-threat': { variant: 'bare', title: 'consoleMockup.waf' },
  'workload-deploy': { variant: 'bare', title: 'consoleMockup.workloads' },
  'workload-domain': { variant: 'bare', title: 'consoleMockup.workloads' }
} satisfies Partial<Record<ConsoleMockupName, ConsoleMockupPlating>>

const plates: {
  ConsoleMockupPlate: Component
  consoleMockupPlates: typeof consoleMockupPlates
} = { ConsoleMockupPlate, consoleMockupPlates }

export default plates
