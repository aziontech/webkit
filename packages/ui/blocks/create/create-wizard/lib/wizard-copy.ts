export const WIZARD_COPY = {
  console: 'Console',
  home: 'Azion home',
  accountSettings: 'Account settings',
  shortcutGroup: 'Page',
  nextStep: 'Next step',
  required: 'This field is required.',
  retry: 'Retry',
  edit: 'Edit',
  loadMore: (count: number) => `Load ${count} more`,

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

  searchPolicies: 'Search policies',
  policies: 'Policies',
  moduleOffTag: 'IP filtering off',
  morePolicies: (count: number) => `${count} more. Type to narrow the list.`,
  noPolicyMatch: (query: string) => `No policy matches “${query}”.`,
  policyMissing: 'Select a policy, or continue without one.',
  createPolicy: 'Create a policy',
  continueWithoutPolicy: 'Continue without a policy',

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
  entriesLabel: (count: number) => `${count} entries`,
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
  deploymentMissing: 'Select the deployment the first release lands in.',

  projectNoun: 'project',
  deploymentNoun: 'deployment',
  pickerLoading: (count: number, noun: string) => `Loading ${count} more ${noun}s`,
  pickerNoMatch: (noun: string, query: string) => `No ${noun} matches ${query}`,
  pickerPage: (visible: number, matches: number, noun: string) =>
    `${visible} of ${matches} ${noun}s`,
  pickerTotal: (count: number, noun: string) => `${count} ${noun}s`,

  projectIntro:
    'What this service serves on each environment, so one service can serve different projects on Production and Preview.',
  projectModeLabel: 'Where the project comes from',
  projectExistingNote:
    'The release serves the latest ready version of the selected project, and an older one can be pinned from the deployment.',
  projectNamePlaceholder: 'my-project',
  projectNameHint: 'Lowercase letters, numbers, and hyphens.',
  searchProjects: 'Search projects',
  projects: 'Projects',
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
  noDeploymentMatch: (query: string) =>
    `No deployment matches “${query}”. Create one instead, or clear the search.`,

  cacheSettings: 'Cache Settings',
  addOrigin: 'Add an origin',
  addOriginDescription:
    'Where the project fetches from when the cache does not already hold the answer. Add one now, or bind one later.',
  originTypeHint:
    'Decides what the origin is addressed by: a host, a storage location, or a region.',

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
  certificateHint: 'One certificate per service, not per domain on it.'
}

export type WizardCopy = typeof WIZARD_COPY
