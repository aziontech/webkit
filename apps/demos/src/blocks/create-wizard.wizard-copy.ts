import type {
  ServiceWizardCachePolicy,
  ServiceWizardOriginField,
  ServiceWizardOriginType
} from './create-wizard.service-wizard'

export const WIZARD_COPY = {
  console: 'Console',
  home: 'Azion home',
  accountSettings: 'Account settings',
  account: '',
  shortcutGroup: 'Page',
  nextStep: 'Next step',
  required: 'This field is required.',
  retry: 'Try again',
  edit: 'Edit',

  accessLists: 'Access Lists',
  title: 'Create access list',
  backLabel: 'Back to access lists',
  description:
    'An access list groups IP addresses, countries or ASNs that policy rules match on. Answer each step, review, then create it.',
  createError: (name: string) => `Could not create ${name || 'the access list'}.`,
  serviceCreateError: (name: string) => `Could not create ${name || 'the service'}.`,

  whereTitle: 'Where it runs',
  whereDescription: 'Select the policy whose rules match it. It needs IP filtering on.',
  moduleTitle: 'IP filtering',
  moduleDescription: (policy: string) => `Off on ${policy}.`,
  generalTitle: 'General',
  generalDescription:
    'Build allowlists, blocklists and greylists from IP addresses, countries or ASNs, and use them in policy rules.',
  settingsTitle: 'List settings',
  settingsDescription:
    'The kind of entry the list holds, and the entries themselves. The type cannot be changed after the list is created, because every entry is validated against it.',
  reviewTitle: 'Review',
  reviewDescription:
    'Check what is created and where it runs. Edit any part, then create the list.',

  moduleAlert: (policy: string) =>
    `An access list is only read by policy rules, and ${policy} has IP filtering off, so nothing reads this one until the module is on.`,
  moduleSwitchTitle: 'Turn on IP filtering',
  moduleSwitchDescription: (policy: string) =>
    `Turns on IP filtering for ${policy} when this access list is created.`,
  moduleNote:
    'Leaving it off still creates the access list. It is not read until someone turns IP filtering on.',

  nameTitle: 'Name',
  nameDescription: 'Give a unique and descriptive name to identify the access list.',
  namePlaceholder: 'office-ranges',
  typeTitle: 'Type',
  typeAsn: 'ASN',
  typeAsnDescription: 'Identify networks by Autonomous System Number. Suited to grouping traffic.',
  typeIpCidr: 'IP/CIDR',
  typeIpCidrDescription:
    'Specific IP addresses or ranges in CIDR notation, for precise traffic segmentation.',
  typeCountries: 'Countries',
  typeCountriesDescription: 'Group traffic by country, for location-based rules.',
  listLabel: 'List',
  asnPlaceholder: '13335\n53331',
  asnHelper:
    'One ASN per line, such as 13335. Public ASNs run from 1 to 64511, private ones from 64512 to 65535. Duplicate entries are removed.',
  ipCidrPlaceholder: '192.0.2.10\n198.51.100.24\n203.0.113.7 #comment',
  ipCidrHelper:
    'One address or range per line. Add a comment after #, and a date with --LT. Duplicate entries are removed.',
  countriesLabel: 'Countries',
  countriesPlaceholder: 'US\nCA',
  countriesHelper: 'One or more countries, one two-letter ISO 3166-1 code per line, such as US.',

  choosePolicy: 'Select a policy to continue',
  findPolicy: 'Find policy',
  policies: 'Policies',
  moduleOffTag: 'IP Filtering Off',
  morePolicies: (count: number) => `${count} more. Type to narrow the list.`,
  noPolicies: 'No policies yet. Create one, or continue without it.',
  noPolicyMatch: (query: string) => `No policy matches “${query}”.`,
  createPolicy: 'Create policy',
  continueWithoutPolicy: 'Continue without a policy',

  pipeline: 'Progress',
  stagePending: 'Waiting',
  stageRunning: 'Running',
  stageSuccess: 'Done',
  stageError: 'Failed',
  stageAnnouncement: (stage: string, status: string) => `${stage}: ${status}`,
  stagesDone: (done: number, total: number) => `${done} of ${total} done`,

  editWhere: 'Edit where it runs',
  unboundAlert:
    'Bound to no policy. The list is created, but no rule can match on it until a policy uses it.',
  moduleOffAlert: (policy: string) =>
    `IP filtering is off on ${policy}, so no rule reads this list until it is on.`,
  runsOn: (policy: string) => `Runs on ${policy}.`,
  reviewGeneralDescription: 'The name the new access list is listed under.',
  editName: 'Edit name',
  reviewSettingsDescription: 'What the new access list holds.',
  editSettings: 'Edit list settings',
  moreEntries: (count: number) => `and ${count} more`,
  entriesCount: (count: number) => (count === 1 ? '1 entry' : `${count} entries`),
  consumersTitle: 'What can reference it',
  consumersDescription:
    'Everything that can point at this list once it exists, and the field that carries the reference.',
  consumerPolicyRules: 'Policy rules',
  consumerRuleSets: 'Rule sets',
  consumerNetworkList: 'Network list',

  services: 'Services',
  serviceTitle: 'Create service',
  serviceBackLabel: 'Back to services',
  serviceDescription:
    'A service is the public entry point: what it serves, and the domain traffic arrives on. The last step provisions both.',
  createAndDeploy: 'Create and deploy',
  projectTitle: 'Project',
  projectDescription: 'What this service serves, an existing project or a new one.',
  domainStepTitle: 'Domain and deployment',
  domainStepDescription:
    'Where traffic arrives, and the deployment the first release is cut against.',
  noProject: 'No project',
  change: 'Change',
  projectSummaryEmpty: 'Not chosen yet. Pick one, or create it with the service.',
  projectSummaryExisting: 'Serving its latest ready version. The domain answers with this.',
  projectSummaryNew: 'Created with the service and built before the release is cut.',
  projectNameMissing: 'Name the project, or select one that already exists.',
  projectMissing: 'Select the project this service serves, or create a new one.',
  domainHostMissing: 'Enter the hostname that points at this service.',
  serviceNameMissing: 'Name the service.',
  domainPrefixMissing: 'Enter the prefix for the platform domain.',
  nameUnusable: 'Use at least one letter from a to z or one number.',
  deploymentMissing: 'Select the deployment the first release lands in.',

  projectIntro:
    'What this service serves on each environment, so one service can serve different projects on Production and Preview.',
  projectModeLabel: 'Where the project comes from',
  projectExistingNote:
    'The release serves the latest ready version of the selected project, and an older one can be pinned from the deployment.',
  projectNamePlaceholder: 'my-project',
  projectNameHint: 'Lowercase letters, numbers, and hyphens.',
  searchProjects: 'Search projects',
  projects: 'Projects',
  noProjects: 'No projects yet. Create one with New project.',
  noProjectMatch: (query: string) =>
    `No project matches “${query}”. Create one instead, or clear the search.`,

  deploymentTitle: 'Deployment',
  deploymentIntro:
    'The deployment settings the first release is cut against: what it binds, and how versions are promoted into it.',
  deploymentModeLabel: 'Where the deployment comes from',
  deploymentFromDomain: 'Named from the domain',
  deploymentNewNote:
    'Created with the service, on the default settings. Change them from Deployments once it exists.',
  searchDeployments: 'Search deployments',
  deployments: 'Deployments',
  noDeployments: 'No deployments yet. One can be created with the service.',
  noDeploymentMatch: (query: string) =>
    `No deployment matches “${query}”. Create one instead, or clear the search.`,

  cacheSettings: 'Cache Settings',
  addOrigin: 'Add an origin',
  addOriginDescription:
    'Where the project fetches from when the cache does not already hold the answer. Add one now, or bind one later.',
  originTypeHint:
    'Decides what the origin is addressed by: a host, a storage location, or a region.',

  noStorageLocations: 'No storage location yet. Create one first, or select another type.',

  advanced: 'Advanced',
  advancedHint:
    "Every field here already carries the endpoint's own default, and all of them can be changed once the service exists.",
  minimumTls: 'Minimum TLS version',
  minimumTlsHint: 'Connections negotiating below this version are refused.',
  errorPage: 'Error page',
  errorPagePlaceholder: 'Not bound',
  errorPageHint: 'Optional. Without one, the service falls back to the default pages.',
  behavior: 'Behavior',
  allowPlatformDomain: 'Allow the platform domain',
  allowPlatformDomainDescription: (domain: string) =>
    `Serve traffic on the provisioned ${domain} alongside your own. Turn it off once your own domain answers instead.`,
  platformDomain: 'platform domain',
  active: 'Active',
  activeDescription: 'When disabled, the service is created but does not serve traffic.',

  domainTitle: 'Domain',
  domainTypeLabel: 'Where the domain comes from',
  domainPrefix: 'Domain prefix',
  appPlaceholder: 'my-first-app',
  domainSuffix: (suffix: string) => `Ends in ${suffix}`,
  domainPrefixHint:
    'Lowercase letters, numbers and hyphens. Anything else is folded into a hyphen. It also names the service and its deployment.',
  domainHostPlaceholder: 'www.example.com',
  domainHostHint:
    'A full hostname, like www.example.com. Add its DNS record once the service exists. The run does not wait on it.',
  serviceNameHint:
    'Lowercase letters, numbers and hyphens. It also names the deployment created for it.',
  trafficArrivesOn: 'Traffic arrives on',
  prefixPreviewEmpty: 'Type a prefix to see the domain.',
  hostPreviewEmpty: 'Type a hostname to see the address.',
  serviceCreatedAs: 'The service is created as',
  serviceCreatedAsEnd: '. Add more domains to it once it exists.',
  unnamed: 'unnamed',

  environmentCertificate: 'Environment and certificate',
  environment: 'Environment',
  environmentHint: 'Which environment this binding lands on.',
  environmentHelper: 'The domain answers on the environment it is bound to.',
  certificate: 'Certificate',
  certificateHint: 'One certificate per service, not per domain on it.',

  projectModes: [
    { label: 'Existing project', value: 'existing' },
    { label: 'New project', value: 'new' }
  ],
  cachePolicies: [
    {
      value: 'images',
      label: 'Image caching',
      description:
        'Caches images for a long TTL and ignores the query string, so one object serves every variation of the same file.',
      fields: [
        {
          name: 'extensions',
          label: 'Extension matches',
          placeholder: 'jpg, jpeg, png, gif, webp, avif, svg, ico, bmp, tiff',
          required: true,
          description:
            'Comma-separated. The policy applies to requests whose path ends in one of them.'
        }
      ]
    },
    {
      value: 'files-optimization',
      label: 'File optimization',
      description:
        'Caches static assets and compresses them on the way out. The template carries the TTLs and the cache key.',
      fields: []
    }
  ] as ServiceWizardCachePolicy[],
  originTypes: [
    { value: 'http', label: 'HTTP', description: 'An origin server, reached by host name.' },
    {
      value: 'storage',
      label: 'Storage',
      description: 'A storage location in this workspace, read by name and prefix.'
    },
    {
      value: 'live-ingest',
      label: 'Live Ingest',
      description: 'A region a live stream is ingested from.'
    }
  ],
  originFields: {
    http: [
      {
        kind: 'text',
        name: 'address',
        label: 'Origin address',
        placeholder: 'origin.example.com',
        required: true,
        description: 'The host the project fetches from. No scheme.'
      },
      {
        kind: 'text',
        name: 'path',
        label: 'Path',
        placeholder: '/',
        description: 'Prefixed to the request path before it reaches the origin.'
      },
      {
        kind: 'text',
        name: 'uriPrefix',
        label: 'Apply when $uri starts with',
        placeholder: '/api',
        description: 'Leave it empty to send every request to this origin.'
      }
    ],
    storage: [
      {
        kind: 'select',
        name: 'location',
        label: 'Location',
        placeholder: 'Select a location',
        options: [],
        required: true,
        description: 'A storage location in this workspace.'
      },
      {
        kind: 'text',
        name: 'prefix',
        label: 'Prefix',
        placeholder: 'assets/',
        description: 'The folder inside the location the origin reads from.'
      }
    ],
    'live-ingest': [
      {
        kind: 'select',
        name: 'region',
        label: 'Region',
        placeholder: 'Select a region',
        options: [
          { value: 'br-east-1', label: 'br-east-1, South America' },
          { value: 'us-east-1', label: 'us-east-1, North America' }
        ],
        required: true,
        description: 'Where the stream is ingested. Select the one closest to the broadcaster.'
      }
    ]
  } as Record<ServiceWizardOriginType, ServiceWizardOriginField[]>,
  domainTypes: [
    { label: 'Free platform domain', value: 'platform' },
    { label: 'Your own domain', value: 'own' }
  ],
  deploymentModes: [
    { label: 'Create one', value: 'auto' },
    { label: 'Use existing', value: 'existing' }
  ],
  environmentOptions: [
    {
      value: 'Production',
      label: 'Production',
      description: 'Live traffic. One version serves the domain, and deploying replaces it.'
    },
    {
      value: 'Preview',
      label: 'Preview',
      description:
        'Every other branch. Each version keeps its own URL, so a build can be read before it is live.'
    }
  ],
  certificateOptions: [
    { value: 'lets_encrypt', label: 'Let’s Encrypt' },
    { value: 'shared_san', label: 'Shared SAN' },
    { value: 'own', label: 'A certificate you upload' }
  ],
  tlsVersionOptions: [
    { value: 'tls_1_0', label: 'TLS 1.0' },
    { value: 'tls_1_1', label: 'TLS 1.1' },
    { value: 'tls_1_2', label: 'TLS 1.2' },
    { value: 'tls_1_3', label: 'TLS 1.3' }
  ]
}

export type WizardCopy = typeof WIZARD_COPY
