export const REACH_SECTION = {
  _id: 'stats-band',
  props: {
    items: [
      { value: '100', suffix: 'ms', label: 'Median response, worldwide' },
      { value: '24', suffix: '/7', label: 'Support on every plan' },
      { value: '99.99', suffix: '%', label: 'Availability, contractual' }
    ]
  }
}

export const PARTNERS_SECTION = {
  _id: 'stats-band',
  props: {
    items: [
      { prefix: '+', value: '100', label: 'Data centers worldwide' },
      { prefix: '+', value: '3k', label: 'ASNs directly connected to Azion' },
      { value: '100', suffix: '%', label: 'Availability, guaranteed by SLA' }
    ]
  }
}

export const MARKETPLACE_SECTION = {
  _id: 'stats-band',
  props: {
    kind: 'horizontal',
    size: 'large',
    title: 'A catalog that grows with every publisher',
    description:
      'Every listing runs on the same distributed network as the applications it serves, and reaches customers inside Azion Console.',
    primaryAction: {
      label: 'Explore the Marketplace',
      href: 'https://console.azion.com/marketplace',
      trailing: true,
      target: '_blank'
    },
    items: [
      { value: '12', label: 'Software vendors already publishing' },
      { value: '4', label: 'Ways to charge, from free to BYOL' },
      { prefix: '+', value: '100', label: 'Data centers every listing runs on' }
    ]
  }
}
