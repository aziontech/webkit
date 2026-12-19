import type { NetworkList } from './view-network-lists.vue'

const MINUTE = 60_000
const referenceTime = Date.UTC(2026, 10, 10, 12)
const before = (days: number, hours = 0, minutes = 0) =>
  new Date(referenceTime - ((days * 24 + hours) * 60 + minutes) * MINUTE)

export const sampleNetworkLists: NetworkList[] = [
  {
    id: '7412',
    name: 'Blocked scanners',
    type: 'ip-cidr',
    entries: ['192.0.2.0/24', '198.51.100.14', '203.0.113.0/25', '2001:db8::/48'],
    active: true,
    modifiedAt: before(0, 21, 28),
    modifiedBy: 'Jane Doe'
  },
  {
    id: '7398',
    name: 'Office egress',
    type: 'ip-cidr',
    entries: ['198.51.100.0/28', '203.0.113.200'],
    active: true,
    modifiedAt: before(3, 2, 55),
    modifiedBy: 'John Smith'
  },
  {
    id: '7355',
    name: 'Allowed countries',
    type: 'countries',
    entries: ['US', 'CA', 'GB', 'DE', 'FR', 'JP'],
    active: true,
    modifiedAt: before(8, 18, 12),
    modifiedBy: 'Alex Morgan'
  },
  {
    id: '7301',
    name: 'Hosting providers',
    type: 'asn',
    entries: ['64496', '64497', '64500', '64511'],
    active: true,
    modifiedAt: before(18, 0, 40),
    modifiedBy: 'Sam Lee'
  },
  {
    id: '7288',
    name: 'Partner API clients',
    type: 'ip-cidr',
    entries: ['192.0.2.32/27', '192.0.2.64/27', '2001:db8:10::/64'],
    active: false,
    modifiedAt: before(23, 3, 50),
    modifiedBy: 'Priya Patel'
  },
  {
    id: '7240',
    name: 'Blocked countries',
    type: 'countries',
    entries: ['KP', 'IR', 'SY', 'CU'],
    active: true,
    modifiedAt: before(30, 21),
    modifiedBy: 'Jane Doe'
  },
  {
    id: '7197',
    name: 'Staging allowlist',
    type: 'ip-cidr',
    entries: ['203.0.113.10', '203.0.113.11'],
    active: false,
    modifiedAt: before(37, 22, 23),
    modifiedBy: 'John Smith'
  },
  {
    id: '7150',
    name: 'Known bot networks',
    type: 'asn',
    entries: ['64502', '64503', '64505', '64506', '64508'],
    active: true,
    modifiedAt: before(49, 16, 15),
    modifiedBy: 'Alex Morgan'
  },
  {
    id: '7102',
    name: 'Monitoring probes',
    type: 'ip-cidr',
    entries: ['198.51.100.64/26'],
    active: true,
    modifiedAt: before(57, 4, 30),
    modifiedBy: 'Sam Lee'
  },
  {
    id: '7066',
    name: 'EU only',
    type: 'countries',
    entries: ['DE', 'FR', 'ES', 'IT', 'NL', 'PT', 'BE', 'IE'],
    active: true,
    modifiedAt: before(65, 1, 48),
    modifiedBy: 'Priya Patel'
  },
  {
    id: '7019',
    name: 'Legacy blocklist',
    type: 'ip-cidr',
    entries: ['192.0.2.200', '192.0.2.201', '192.0.2.202'],
    active: false,
    modifiedAt: before(82, 19, 55),
    modifiedBy: 'Jane Doe'
  },
  {
    id: '6987',
    name: 'Origin networks',
    type: 'asn',
    entries: ['64499', '64510'],
    active: true,
    modifiedAt: before(102),
    modifiedBy: 'John Smith'
  }
]
