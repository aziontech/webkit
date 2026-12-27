import type { BreakdownRow } from './dashboard-analytics.metrics-data'

const statusRows: BreakdownRow[] = [
  [200, 200, 1284310],
  [304, 304, 214880],
  [200, 0, 182410],
  [404, 404, 41620],
  [301, 301, 28940],
  [206, 206, 19330],
  [403, 0, 12780],
  [302, 302, 8210],
  [401, 401, 5140],
  [502, 502, 3410],
  [499, 0, 2960],
  [503, 503, 1870],
  [429, 0, 1420],
  [500, 500, 960],
  [504, 504, 410]
].map(([status, upstreamStatus, requests]) => ({
  id: `${status}-${upstreamStatus}`,
  status: String(status),
  upstreamStatus: upstreamStatus ? String(upstreamStatus) : '—',
  requests: requests ?? 0
}))

const addressRows: BreakdownRow[] = [
  ['203.0.113.10', 'AS64496 Cloud provider', 'United States', 'California', 84120],
  ['198.51.100.212', 'AS64497 Residential ISP', 'United States', 'Texas', 61870],
  ['192.0.2.77', 'AS64498 Cloud provider', 'United States', 'Virginia', 48310],
  ['203.0.113.142', 'AS64499 Mobile carrier', 'Canada', 'Ontario', 37940],
  ['198.51.100.9', 'AS64496 Cloud provider', 'Germany', 'Hesse', 29660],
  ['192.0.2.2', 'AS64500 Content network', 'United States', 'California', 22180],
  ['203.0.113.88', 'AS64501 Residential ISP', 'United Kingdom', 'England', 18420],
  ['198.51.100.48', 'AS64496 Cloud provider', 'India', 'Maharashtra', 12870],
  ['192.0.2.12', 'AS64502 Transit network', 'Netherlands', 'North Holland', 9350],
  ['203.0.113.5', 'AS64501 Residential ISP', 'United Kingdom', 'Scotland', 7210],
  ['198.51.100.1', 'AS64503 Search crawler', 'United States', 'Oregon', 6480],
  ['192.0.2.20', 'AS64504 Search crawler', 'United States', 'Washington', 4120]
].map(([remoteAddress, asn, country, region, requests]) => ({
  id: String(remoteAddress),
  remoteAddress: remoteAddress ?? '',
  asn: asn ?? '',
  country: country ?? '',
  region: region ?? '',
  requests: requests ?? 0
}))

const sourceRows: BreakdownRow[] = [
  ['203.0.113.233', 'AS64505 Hosting provider', 'Netherlands', 'SQL injection', 9120],
  ['198.51.100.47', 'AS64506 Anonymizing proxy', 'Germany', 'Cross-site scripting', 7640],
  ['192.0.2.159', 'AS64507 Unmanaged network', 'Romania', 'Path traversal', 6210],
  ['203.0.113.172', 'AS64505 Hosting provider', 'Netherlands', 'Bad bots', 5480],
  ['198.51.100.139', 'AS64508 VPN service', 'Seychelles', 'SQL injection', 4360],
  ['192.0.2.221', 'AS64509 Research scanner', 'United States', 'Bad bots', 3790],
  ['198.51.100.130', 'AS64510 Cloud provider', 'United States', 'Path traversal', 2810],
  ['192.0.2.23', 'AS64511 Residential ISP', 'United States', 'Cross-site scripting', 1960]
].map(([remoteAddress, asn, country, threat, requests]) => ({
  id: String(remoteAddress),
  remoteAddress: remoteAddress ?? '',
  asn: asn ?? '',
  country: country ?? '',
  threat: threat ?? '',
  requests: requests ?? 0
}))

export const sampleBreakdownRows: Record<string, BreakdownRow[]> = {
  'status-upstream': statusRows,
  addresses: addressRows,
  sources: sourceRows
}
