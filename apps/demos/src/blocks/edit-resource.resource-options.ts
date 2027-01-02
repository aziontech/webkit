import type { TableColumn } from '@aziontech/ui/data-table'
import type { SelectOptionItem } from '@aziontech/ui/select'

import type { ResourceCopy } from './edit-resource.resource-copy'
import type { PolicyModuleField } from './edit-resource-policy-groups.vue'

/** One module row of a project. */
export interface ProjectModuleField {
  /** The key in the project's modules. */
  key: string
  /** The row title. */
  title: string
  /** The sentence under the title. */
  description: string
}

/** One choice card: an option with the sentence that explains it. */
export interface DescribedOption {
  /** What the record stores. */
  value: string
  /** The card title. */
  label: string
  /** The sentence under the title. */
  description: string
}

export const projectModules = (copy: ResourceCopy): ProjectModuleField[] => [
  {
    key: 'compression',
    title: copy.moduleCompression,
    description: copy.moduleCompressionDescription
  },
  { key: 'caching', title: copy.moduleCaching, description: copy.moduleCachingDescription },
  {
    key: 'device_detection',
    title: copy.moduleDeviceDetection,
    description: copy.moduleDeviceDetectionDescription
  },
  {
    key: 'custom_code',
    title: copy.moduleCustomCode,
    description: copy.moduleCustomCodeDescription
  },
  {
    key: 'image_optimization',
    title: copy.moduleImageOptimization,
    description: copy.moduleImageOptimizationDescription
  },
  {
    key: 'load_balancing',
    title: copy.moduleLoadBalancing,
    description: copy.moduleLoadBalancingDescription
  }
]

export const subscriptionModules = (copy: ResourceCopy): ProjectModuleField[] => [
  {
    key: 'web_socket_proxy',
    title: copy.moduleWebSocketProxy,
    description: copy.moduleWebSocketProxyDescription
  }
]

export const policyTabs = (copy: ResourceCopy) => [
  { value: 'overview', label: copy.tabOverview },
  { value: 'rules', label: copy.policyTabRules },
  { value: 'main-settings', label: copy.tabSettings }
]

export const policyModules = (copy: ResourceCopy): PolicyModuleField[] => [
  {
    key: 'ddos',
    title: copy.policyModuleDdos,
    description: copy.policyModuleDdosDescription,
    locked: true
  },
  {
    key: 'request-inspection',
    title: copy.policyModuleRequestInspection,
    description: copy.policyModuleRequestInspectionDescription
  },
  {
    key: 'ip-blocking',
    title: copy.policyModuleIpBlocking,
    description: copy.policyModuleIpBlockingDescription
  },
  {
    key: 'bot-protection',
    title: copy.policyModuleBotProtection,
    description: copy.policyModuleBotProtectionDescription
  },
  {
    key: 'custom-code',
    title: copy.policyModuleCustomCode,
    description: copy.policyModuleCustomCodeDescription
  }
]

export const cacheEdgeBehaviors = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'honor', label: copy.cacheHonorOrigin },
  { value: 'override', label: copy.cacheOverride }
]

export const cacheBrowserBehaviors = (copy: ResourceCopy): SelectOptionItem[] => [
  ...cacheEdgeBehaviors(copy),
  { value: 'no-cache', label: copy.cacheNoCache }
]

export const cacheTopologies = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'nearest-region', label: copy.cacheNearestRegion },
  { value: 'south-america', label: copy.cacheSouthAmerica },
  { value: 'north-america', label: copy.cacheNorthAmerica }
]

export const cacheVaryBehaviors = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'ignore', label: copy.cacheVaryIgnore },
  { value: 'all', label: copy.cacheVaryAll },
  { value: 'allowlist', label: copy.cacheVaryAllowlist },
  { value: 'denylist', label: copy.cacheVaryDenylist }
]

export const CACHE_METHODS: SelectOptionItem[] = ['POST', 'OPTIONS'].map((method) => ({
  value: method,
  label: method
}))

const portOptions = (
  [first, ...others]: [number, ...number[]],
  defaultLabel: (label: number) => string
): SelectOptionItem<number>[] => [
  { value: first, label: defaultLabel(first) },
  ...others.map((value) => ({ value, label: String(value) }))
]

export const protocolPorts = (copy: ResourceCopy) => ({
  http: portOptions([80, 8008, 8080, 8880], copy.optionDefault),
  https: portOptions([443, 8443, 9440, 9443], copy.optionDefault),
  http3: portOptions([443, 8443, 9443], copy.optionDefault)
})

export const protocolTlsVersions = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'tls_1_3', label: copy.optionDefault(copy.tlsVersion('1.3')) },
  { value: 'tls_1_2', label: copy.tlsVersion('1.2') },
  { value: 'tls_1_1', label: copy.optionDeprecated(copy.tlsVersion('1.1')) }
]

export const protocolCipherSuites = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'modern-2025', label: copy.cipherSuiteModern },
  { value: 'compatible-2025', label: copy.cipherSuiteCompatible },
  { value: 'legacy-2025', label: copy.cipherSuiteLegacy }
]

export const protocolMtlsModes = (copy: ResourceCopy): DescribedOption[] => [
  { value: 'enforce', label: copy.mtlsEnforce, description: copy.mtlsEnforceDescription },
  { value: 'permissive', label: copy.mtlsPermissive, description: copy.mtlsPermissiveDescription }
]

export const deployableTabs = (copy: ResourceCopy) => [
  { value: 'overview', label: copy.tabOverview },
  { value: 'deployments', label: copy.tabDeployments },
  { value: 'settings', label: copy.tabSettings }
]

export const deployableDomainColumns = (copy: ResourceCopy): TableColumn[] => [
  { accessorKey: 'domain', header: copy.domainColumn, principal: true, grow: 2 },
  { accessorKey: 'environment', header: copy.environmentColumn, minWidth: 104 },
  { accessorKey: 'policy', header: copy.policyColumn },
  { accessorKey: 'certificate', header: copy.certificateColumn },
  { id: 'actions', type: 'action', hideable: false }
]

export const deployablePorts = (copy: ResourceCopy) => ({
  http: portOptions([80, 8008, 8080, 8880], copy.deployableOptionDefault),
  https: portOptions(
    [443, 8443, 9440, 9441, 9442, 9443, 7777, 8888, 9553, 9653, 8035, 8090],
    copy.deployableOptionDefault
  ),
  http3: portOptions(
    [443, 7777, 8035, 8090, 8443, 8888, 9440, 9441, 9442, 9443, 9553, 9653],
    copy.deployableOptionDefault
  )
})

export const deployableTlsVersions = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'tls_1_3', label: copy.deployableOptionDefault(copy.deployableTlsVersion('1.3')) },
  { value: 'tls_1_2', label: copy.deployableTlsVersion('1.2') },
  { value: 'tls_1_1', label: copy.deployableOptionDeprecated(copy.deployableTlsVersion('1.1')) },
  { value: 'tls_1_0', label: copy.deployableOptionDeprecated(copy.deployableTlsVersion('1.0')) }
]

export const deployableCipherSuites = (copy: ResourceCopy): SelectOptionItem<number>[] => [
  { value: 7, label: copy.deployableCipherModern2025 },
  { value: 6, label: copy.deployableCipherCompatible2025 },
  { value: 5, label: copy.deployableCipherLegacy2025 },
  { value: 4, label: copy.deployableCipherModern2022Migration },
  { value: 3, label: copy.deployableCipherModern2022 },
  { value: 2, label: copy.deployableCipherCompatible2018 },
  { value: 1, label: copy.deployableCipherLegacy2018 }
]

export const deployableMtlsModes = (copy: ResourceCopy): DescribedOption[] => [
  { value: 'enforce', label: copy.mtlsEnforce, description: copy.deployableMtlsEnforceDescription },
  {
    value: 'permissive',
    label: copy.mtlsPermissive,
    description: copy.deployableMtlsPermissiveDescription
  }
]

export const dataStreamSources = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'applications', label: copy.sourceApplications },
  { value: 'functions', label: copy.sourceFunctions },
  { value: 'firewall', label: copy.sourceFirewall },
  { value: 'activity', label: copy.sourceActivity }
]

export const dataStreamScopes = (copy: ResourceCopy): DescribedOption[] => [
  { value: 'all', label: copy.scopeAll, description: copy.scopeAllDescription },
  { value: 'filtered', label: copy.scopeFiltered, description: copy.scopeFilteredDescription }
]

const dataSetOf = (...variables: string[]): Record<string, string> =>
  Object.fromEntries(variables.map((name) => [name, `$${name}`]))

export const DATA_STREAM_DATA_SETS: Record<string, Record<string, string>> = {
  'http-requests': dataSetOf(
    'time',
    'host',
    'request_method',
    'request_uri',
    'status',
    'bytes_sent',
    'request_time',
    'upstream_cache_status',
    'remote_addr',
    'geoip_country'
  ),
  'function-runs': dataSetOf(
    'time',
    'function_id',
    'function_name',
    'duration_ms',
    'status',
    'log_level',
    'message'
  ),
  'firewall-events': dataSetOf(
    'time',
    'host',
    'rule_id',
    'rule_action',
    'threat_family',
    'remote_addr',
    'request_uri'
  )
}

export const dataStreamTemplates = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'http-requests', label: copy.templateHttpRequests },
  { value: 'function-runs', label: copy.templateFunctionRuns },
  { value: 'firewall-events', label: copy.templateFirewallEvents },
  { value: 'custom', label: copy.templateCustom }
]

export const dataStreamConnectors = (copy: ResourceCopy): SelectOptionItem[] => [
  { value: 'standard', label: copy.connectorStandard },
  { value: 'kafka', label: copy.connectorKafka },
  { value: 's3', label: copy.connectorS3 },
  { value: 'analytics', label: copy.connectorAnalytics }
]
