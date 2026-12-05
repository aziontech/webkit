import type { IllustrationAssetName } from './registry'

export const illustrationLabels: Partial<Record<IllustrationAssetName, string>> = {
  'ai-gateway-horizontal-hub':
    'Three apps call one AI Gateway, which routes to a primary provider and keeps two fallbacks and a self-hosted model ready',
  'edge-dns-nearest-answer':
    'A resolver asks for shop.example.com and the nearest Edge DNS location answers with the A record in 4 ms',
  'edge-pulse-latency-beacons':
    'Edge Pulse in a browser measures three locations, picks the fastest at 18 ms and charts p95 latency falling',
  'globe-with-durable-object-home':
    'Clients around the globe reach one durable object, room-42, which keeps its state in a single home location',
  'kv-store-replicated-keys': 'A KV Store of session keys with one write copied to four regions',
  'load-balancer-weighted-origins':
    'Load Balancer sends 60% of traffic to origin-a, 40% to origin-b and none to the unhealthy origin-c',
  'media-streaming-viewer-dot-map':
    'One live stream fans out across the world map to viewers on every continent',
  'network-shield-allow-deny-lists':
    'Network Shield lets addresses on the allow list through to the workload and stops the ones on the deny list',
  'object-storage-bucket-objects':
    'A file is uploaded into the site-assets bucket and its objects are served nearby',
  'secure-internet-access-allow-and-block':
    'Office, remote and branch users reach the web through Secure Internet Access, which allows two sites and blocks malware'
}
