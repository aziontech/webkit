import type { SelectOptionItem } from '@aziontech/ui/select'

import type { CacheSettingRecord } from './edit-resource.use-cache-settings'
import type { DataStreamRecord } from './edit-resource.use-data-stream'
import type {
  DeployableDomainRow,
  DeployableEnvironment,
  DeployableLinkedEnvironment,
  DeployableResourceRecord
} from './edit-resource.use-deployable-settings'
import type { ProtocolSettingsRecord, ProtocolsTrustedCa } from './edit-resource.use-protocols-settings'
import type { EditResourceProject } from './edit-resource.vue'
import type { PolicySettingsRecord } from './edit-resource-policy-groups.vue'
import type { ResourceSettingsRecord } from './edit-resource-resource-settings-page.vue'
import type { WafRuleSet } from './edit-resource-waf-settings-page.vue'

export const sampleProject: EditResourceProject = {
  name: 'web-app',
  active: true,
  modules: {
    compression: true,
    caching: true,
    device_detection: false,
    custom_code: true,
    image_optimization: false,
    load_balancing: false,
    web_socket_proxy: false
  }
}

export const sampleProjectDraft: Partial<EditResourceProject> = {
  modules: { ...sampleProject.modules, device_detection: true }
}

export const sampleStaleProject: EditResourceProject = {
  ...sampleProject,
  modules: { ...sampleProject.modules, image_optimization: true }
}

export const samplePolicy: PolicySettingsRecord = {
  name: 'production-policy',
  active: true,
  debugRules: false,
  modules: ['ddos', 'request-inspection', 'ip-blocking', 'bot-protection']
}

export const samplePolicyProjectName = 'web-app'

export const sampleCacheSetting: CacheSettingRecord = {
  name: 'static-assets',
  browserBehavior: 'override',
  browserMaxAge: 604800,
  edgeBehavior: 'override',
  edgeMaxAge: 2592000,
  staleCache: true,
  largeFileCache: false,
  largeFileOffset: 1024,
  tieredCache: true,
  tieredTopology: 'nearest-region',
  varyByMethod: [],
  queryStringBehavior: 'allowlist',
  queryStringFields: 'v, lang',
  cookieBehavior: 'ignore',
  cookieNames: ''
}

export const sampleTrustedCas: ProtocolsTrustedCa[] = [
  { value: 'partners-ca', label: 'partners-ca', expires: 'Expires Mar 2027' },
  { value: 'devices-ca', label: 'devices-ca', expires: 'Expires Aug 2026' }
]

export const sampleRevocationLists: SelectOptionItem[] = [
  { value: 'partners-crl', label: 'partners-crl' },
  { value: 'devices-crl', label: 'devices-crl' }
]

export const sampleProtocolSettings: ProtocolSettingsRecord = {
  httpPorts: [80],
  useHttps: true,
  httpsPorts: [443],
  useHttp3: false,
  http3Ports: [443],
  minimumTls: 'tls_1_3',
  cipherSuite: 'modern-2025',
  mtls: false,
  mtlsMode: 'enforce',
  trustedCa: '',
  crl: []
}

export const sampleDeployableEnvironments: DeployableEnvironment[] = [
  { name: 'Production', policy: 'Single' },
  { name: 'Preview', policy: 'Versioned' }
]

export const sampleDeployableDomains: DeployableDomainRow[] = [
  {
    id: 'generated',
    domain: 'resource-01.azion.app',
    environment: 'Production',
    policy: 'Single',
    certificate: 'Platform (free)',
    generated: true
  },
  {
    id: 'd-7731',
    domain: 'www.example.com',
    environment: 'Production',
    policy: 'Single',
    certificate: 'example.com wildcard',
    generated: false
  },
  {
    id: 'd-7732',
    domain: 'shop.example.com',
    environment: 'Production',
    policy: 'Single',
    certificate: '',
    generated: false
  }
]

export const sampleLinkedEnvironments: DeployableLinkedEnvironment[] = [
  {
    name: 'Production',
    policy: 'Single',
    settingsId: 's1',
    auto: true,
    options: [
      { value: 'default', label: 'Default' },
      { value: 's1', label: 'storefront-production' },
      { value: 's2', label: 'storefront-legacy' }
    ]
  },
  {
    name: 'Preview',
    policy: 'Versioned',
    settingsId: 's5',
    auto: true,
    options: [
      { value: 's5', label: 'analytics-canary' },
      { value: 's10', label: 'blog-platform-stage' }
    ]
  }
]

export const sampleDeployableTrustedCas: SelectOptionItem[] = [
  { value: 'cert-8804', label: 'legacy origin CA' },
  { value: 'cert-8806', label: 'partner mTLS CA' }
]

export const sampleDeployableRevocationLists: SelectOptionItem[] = [
  { value: 'cert-8807', label: 'partner revocation list' }
]

export const sampleDeployableResource: Omit<DeployableResourceRecord, 'domains'> = {
  name: 'resource-01',
  active: true,
  deploymentSettings: {},
  protocols: {
    httpPorts: [80],
    useHttps: true,
    httpsPorts: [443],
    useHttp3: false,
    http3Ports: [443],
    minimumTlsVersion: 'tls_1_3',
    cipherSuite: 7
  },
  mtls: { enabled: false, mode: 'enforce', certificate: '', crl: [] }
}

export const sampleDeployableRecord: DeployableResourceRecord = {
  ...sampleDeployableResource,
  domains: sampleDeployableDomains
}

export const sampleDataStream: DataStreamRecord = {
  name: 'http-to-collector',
  active: true,
  source: 'applications',
  scope: 'all',
  workloads: '',
  sampling: true,
  samplingRate: 25,
  template: 'custom',
  templateName: 'http-compact',
  dataSet: JSON.stringify(
    {
      time: '$time',
      host: '$host',
      status: '$status',
      request_uri: '$request_uri',
      request_time: '$request_time',
      upstream_cache_status: '$upstream_cache_status'
    },
    null,
    2
  ),
  connector: 'standard',
  url: 'https://collector.example.com/ingest',
  payloadFormat: '$dataset',
  lineSeparator: '\\n',
  headers: [
    { name: 'X-Stream-Source', value: 'acme-edge' },
    { name: 'Authorization', value: 'Bearer example-token' }
  ],
  bootstrapServers: '',
  topic: '',
  bucket: '',
  region: '',
  accessKey: '',
  secretKey: '',
  analyticsUrl: '',
  apiKey: ''
}

export const sampleWafRuleSet: WafRuleSet = {
  name: 'Core protection',
  active: true,
  mode: 'blocking',
  threats: [
    { id: 'sql-injection', enabled: true, sensitivity: 'high' },
    { id: 'remote-file-inclusion', enabled: true, sensitivity: 'high' },
    { id: 'directory-traversal', enabled: true, sensitivity: 'high' },
    { id: 'cross-site-scripting', enabled: true, sensitivity: 'high' },
    { id: 'file-upload', enabled: false, sensitivity: 'medium' },
    { id: 'evading-tricks', enabled: false, sensitivity: 'medium' },
    { id: 'unwanted-access', enabled: false, sensitivity: 'medium' },
    { id: 'identified-attack', enabled: true, sensitivity: 'high' }
  ]
}

export const sampleAccessList: ResourceSettingsRecord = {
  name: 'office-ranges',
  type: 'ip_cidr',
  items: '192.0.2.10\n198.51.100.24\n203.0.113.7 #comment'
}

export const sampleLogsHref = (filter: string, name: string) =>
  `/real-time-events?${new URLSearchParams({ [filter]: name, period: '15m' })}`

export const sampleMetricsHref = (filter: string, name: string) =>
  `/real-time-metrics?${new URLSearchParams({ product: 'applications', [filter]: name })}`
