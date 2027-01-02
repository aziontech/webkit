import type { PageCopy } from './page-copy'

export const protocolUsageOptions = (copy: PageCopy) => [
  { value: 'http', label: copy.protocolHttp, description: copy.protocolHttpDescription },
  { value: 'https', label: copy.protocolHttps, description: copy.protocolHttpsDescription },
  { value: 'http3', label: copy.protocolHttp3, description: copy.protocolHttp3Description }
]
export const httpPortOptions = (copy: PageCopy) => [
  { label: copy.defaultPort('80'), value: '80' },
  { label: '8080', value: '8080' },
  { label: '8008', value: '8008' }
]
export const httpsPortOptions = (copy: PageCopy) => [
  { label: copy.defaultPort('443'), value: '443' },
  { label: '8443', value: '8443' }
]
export const protocolPolicyOptions = (copy: PageCopy) => [
  { value: 'preserve', label: copy.policyPreserve },
  { value: 'http', label: copy.policyHttp },
  { value: 'https', label: copy.policyHttps }
]
export const browserCacheOptions = (copy: PageCopy) => [
  { value: 'override', label: copy.cacheOverride },
  { value: 'honor', label: copy.cacheHonor, description: copy.browserCacheHonorDescription }
]
export const cacheOptions = (copy: PageCopy) => [
  { value: 'override', label: copy.cacheOverride },
  { value: 'honor', label: copy.cacheHonor, description: copy.cacheHonorDescription }
]
