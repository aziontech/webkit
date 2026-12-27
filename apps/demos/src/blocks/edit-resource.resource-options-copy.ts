export const RESOURCE_OPTIONS_COPY = {
  noRecordTitle: 'No settings to edit',
  noRecordDescription: 'Open a resource to see and change its settings here.',

  optionDefault: (label: string | number) => `${label} (default)`,
  optionDeprecated: (label: string) => `${label} (deprecated)`,

  moduleCompression: 'Compression',
  moduleCompressionDescription: 'Compress responses with gzip and Brotli before they are sent.',
  moduleCaching: 'Caching',
  moduleCachingDescription: 'Customize advanced cache settings.',
  moduleDeviceDetection: 'Device detection',
  moduleDeviceDetectionDescription: 'Expose device variables to build responsive rules.',
  moduleCustomCode: 'Custom code',
  moduleCustomCodeDescription: 'Run your own code on each request, close to the user.',
  moduleImageOptimization: 'Image optimization',
  moduleImageOptimizationDescription: 'Resize and convert images on the fly.',
  moduleLoadBalancing: 'Load balancing',
  moduleLoadBalancingDescription:
    'Balance traffic across your upstreams for reliability and network congestion control.',
  moduleWebSocketProxy: 'WebSocket Proxy',
  moduleWebSocketProxyDescription:
    'Enhance real-time data exchange between your project and its backends using the WebSocket protocol.',

  policyTabRules: 'Rules',
  policyModuleDdos: 'DDoS Protection',
  policyModuleDdosDescription: 'Absorbs volumetric attacks at the network layer.',
  policyModuleRequestInspection: 'Request inspection',
  policyModuleRequestInspectionDescription:
    'Inspects each request and blocks the OWASP Top 10 attack classes.',
  policyModuleIpBlocking: 'IP Blocking',
  policyModuleIpBlockingDescription:
    'Blocks traffic by country, ASN or IP range using access lists.',
  policyModuleBotProtection: 'Bot protection',
  policyModuleBotProtectionDescription:
    'Scores automated traffic and challenges the requests that fail.',
  policyModuleCustomCode: 'Custom code',
  policyModuleCustomCodeDescription:
    'Runs your own code inside the policy, before the request is served.',

  cacheHonorOrigin: 'Honor origin cache headers',
  cacheOverride: 'Override cache settings',
  cacheNoCache: 'No cache',
  cacheNearestRegion: 'Nearest region',
  cacheSouthAmerica: 'South America',
  cacheNorthAmerica: 'North America',
  cacheVaryIgnore: 'Ignore all, best cache rate',
  cacheVaryAll: 'Vary by all',
  cacheVaryAllowlist: 'Vary by some (allowlist)',
  cacheVaryDenylist: 'Vary by all except some (denylist)',

  cipherSuiteModern: 'Modern 2025',
  cipherSuiteCompatible: 'Compatible 2025',
  cipherSuiteLegacy: 'Legacy 2025',
  mtlsEnforce: 'Enforce',
  mtlsEnforceDescription:
    'Stops the TLS handshake when the client certificate cannot be verified against the trusted CA.',
  mtlsPermissive: 'Permissive',
  mtlsPermissiveDescription:
    'Tries to verify the client certificate but lets the handshake finish either way. The firewall sees which certificate was presented.',

  tlsVersion: (version: string) => `TLS ${version}`,
  deployableTlsVersion: (version: string) => `TLS v${version}`,
  deployableOptionDefault: (label: string | number) => `${label} (Default)`,
  deployableOptionDeprecated: (label: string) => `${label} (Deprecated)`,
  deployableMtlsEnforceDescription:
    'Blocks the client certificate during the TLS handshake when the Trusted CA can’t be validated.',
  deployableMtlsPermissiveDescription:
    'Attempts to verify the client certificate, but allows the handshake even when the Trusted CA can’t be validated. Check which certificate attempted the request in the request logs.',
  deployableCipherModern2025: 'Modern v2025Q1',
  deployableCipherCompatible2025: 'Compatible v2025Q1',
  deployableCipherLegacy2025: 'Legacy v2025Q1',
  deployableCipherModern2022Migration: 'Modern v2022Q1: TLS 1.3 migration',
  deployableCipherModern2022: 'Modern v2022Q1: TLS 1.2',
  deployableCipherCompatible2018: 'Compatible v2018Q1: TLS 1.2',
  deployableCipherLegacy2018: 'Legacy v2018Q1: TLS 1.2',
  domainColumn: 'Domain',
  environmentColumn: 'Environment',
  policyColumn: 'Policy',
  certificateColumn: 'Certificate',

  sourceApplications: 'Applications',
  sourceFunctions: 'Functions',
  sourceFirewall: 'Firewall',
  sourceActivity: 'Activity history',
  scopeAll: 'All current and future workloads',
  scopeAllDescription:
    'Collect from every workload, including the ones created later. Unlocks sampling.',
  scopeFiltered: 'Selected workloads',
  scopeFilteredDescription: 'Collect only from the workloads you list.',
  templateHttpRequests: 'HTTP requests',
  templateFunctionRuns: 'Function runs',
  templateFirewallEvents: 'Firewall events',
  templateCustom: 'Custom template',
  connectorStandard: 'Standard HTTP/HTTPS POST',
  connectorKafka: 'Apache Kafka',
  connectorS3: 'S3-compatible storage',
  connectorAnalytics: 'Log analytics service'
}
