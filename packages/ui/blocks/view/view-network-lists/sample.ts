import type { NetworkList } from './view-network-lists.vue'

const at = (month: number, day: number, hour: number, minute = 0) =>
  new Date(Date.UTC(2026, month, day, hour, minute))

export const sampleNetworkLists: NetworkList[] = [
  {
    id: '7412',
    name: 'Blocked scanners',
    type: 'ip-cidr',
    entries: ['192.0.2.0/24', '198.51.100.14', '203.0.113.0/25', '2001:db8::/48'],
    active: true,
    modifiedAt: at(10, 20, 14, 32),
    modifiedBy: 'Jane Doe'
  },
  {
    id: '7398',
    name: 'Office egress',
    type: 'ip-cidr',
    entries: ['198.51.100.0/28', '203.0.113.200'],
    active: true,
    modifiedAt: at(10, 18, 9, 5),
    modifiedBy: 'John Smith'
  },
  {
    id: '7355',
    name: 'Allowed countries',
    type: 'countries',
    entries: ['US', 'CA', 'GB', 'DE', 'FR', 'JP'],
    active: true,
    modifiedAt: at(10, 12, 17, 48),
    modifiedBy: 'Alex Morgan'
  },
  {
    id: '7301',
    name: 'Hosting providers',
    type: 'asn',
    entries: ['64496', '64497', '64500', '64511'],
    active: true,
    modifiedAt: at(10, 3, 11, 20),
    modifiedBy: 'Sam Lee'
  },
  {
    id: '7288',
    name: 'Partner API clients',
    type: 'ip-cidr',
    entries: ['192.0.2.32/27', '192.0.2.64/27', '2001:db8:10::/64'],
    active: false,
    modifiedAt: at(9, 29, 8, 10),
    modifiedBy: 'Priya Patel'
  },
  {
    id: '7240',
    name: 'Blocked countries',
    type: 'countries',
    entries: ['KP', 'IR', 'SY', 'CU'],
    active: true,
    modifiedAt: at(9, 21, 15),
    modifiedBy: 'Jane Doe'
  },
  {
    id: '7197',
    name: 'Staging allowlist',
    type: 'ip-cidr',
    entries: ['203.0.113.10', '203.0.113.11'],
    active: false,
    modifiedAt: at(9, 14, 13, 37),
    modifiedBy: 'John Smith'
  },
  {
    id: '7150',
    name: 'Known bot networks',
    type: 'asn',
    entries: ['64502', '64503', '64505', '64506', '64508'],
    active: true,
    modifiedAt: at(9, 2, 19, 45),
    modifiedBy: 'Alex Morgan'
  },
  {
    id: '7102',
    name: 'Monitoring probes',
    type: 'ip-cidr',
    entries: ['198.51.100.64/26'],
    active: true,
    modifiedAt: at(8, 25, 7, 30),
    modifiedBy: 'Sam Lee'
  },
  {
    id: '7066',
    name: 'EU only',
    type: 'countries',
    entries: ['DE', 'FR', 'ES', 'IT', 'NL', 'PT', 'BE', 'IE'],
    active: true,
    modifiedAt: at(8, 17, 10, 12),
    modifiedBy: 'Priya Patel'
  },
  {
    id: '7019',
    name: 'Legacy blocklist',
    type: 'ip-cidr',
    entries: ['192.0.2.200', '192.0.2.201', '192.0.2.202'],
    active: false,
    modifiedAt: at(7, 30, 16, 5),
    modifiedBy: 'Jane Doe'
  },
  {
    id: '6987',
    name: 'Origin networks',
    type: 'asn',
    entries: ['64499', '64510'],
    active: true,
    modifiedAt: at(7, 11, 12),
    modifiedBy: 'John Smith'
  }
]
