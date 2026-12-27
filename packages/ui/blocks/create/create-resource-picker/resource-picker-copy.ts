/** One module a new firewall can turn on; a locked one is always on. */
export interface ResourcePickerFirewallModule {
  /** Stable key, listed in `v-model:module-keys` while the module is on. */
  key: string
  /** Module name. */
  title: string
  /** What it does, in one sentence. */
  description: string
  /** Always on, so its switch is disabled. */
  locked?: boolean
}

const FIREWALL_MODULES: ResourcePickerFirewallModule[] = [
  {
    key: 'ddos',
    title: 'DDoS Protection',
    description: 'Absorbs volumetric attacks at the network layer. Always on.',
    locked: true
  },
  {
    key: 'waf',
    title: 'WAF',
    description: 'Inspects each request and blocks the OWASP Top 10 attack classes.'
  },
  {
    key: 'networkShield',
    title: 'Network Shield',
    description: 'Blocks traffic by country, ASN or IP range using network lists.'
  },
  {
    key: 'botManager',
    title: 'Bot Manager',
    description: 'Scores automated traffic and challenges the requests that fail.'
  }
]

export const RESOURCE_PICKER_COPY = {
  projectTitle: 'Project',
  projectIntro:
    'What this service serves on each environment, so one service can serve different projects on Production and Preview.',
  existingProject: 'Existing project',
  newProject: 'New project',
  projectSourceLabel: 'Where the project comes from',
  noProjectYet: 'There is no project to bind yet, so a new one is created with this service.',
  existingProjectHint:
    'The release serves the latest ready version of the selected project, and an older one can be pinned from the deployment.',
  nameLabel: 'Name',
  namePlaceholder: 'my-project',
  nameHint: 'Lowercase letters, numbers, and hyphens.',
  searchProjects: 'Search projects',
  projectsLabel: 'Projects',
  projectNoMatch: (query: string) =>
    `No project matches “${query}”. Create one instead, or clear the search.`,

  firewallToggle: 'Protect with a firewall',
  firewallToggleDescription:
    'Filters requests before they reach your code. Off by default. Turn it on to bind an existing firewall, or create one with the project.',
  existingFirewall: 'Existing firewall',
  newFirewall: 'New firewall',
  noFirewallYet: 'There is no firewall to bind yet, so a new one is created with this resource.',
  firewallSourceLabel: 'Where the firewall comes from',
  firewallNameLabel: 'Firewall name',
  firewallNameHint: 'Created alongside the resource this flow provisions.',
  firewallNamePlaceholder: 'my-firewall',
  searchFirewalls: 'Search firewalls',
  firewallsLabel: 'Firewalls',
  firewallNoMatch: (query: string) =>
    `No firewall matches “${query}”. Create one instead, or clear the search.`,
  firewallModules: 'Firewall modules',
  firewallModuleList: FIREWALL_MODULES
}

export type ResourcePickerCopy = typeof RESOURCE_PICKER_COPY
